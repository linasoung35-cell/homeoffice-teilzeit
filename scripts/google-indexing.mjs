// Sync all canonical JobPosting pages from the live sitemap with Google's Indexing API.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { GoogleAuth } from "google-auth-library";

const BASE = "https://homeoffice-teilzeit.pages.dev";
const SITEMAP_URL = `${BASE}/sitemap.xml`;
const STATE_PATH = "indexing-state.json";
const RETRY_INTERVAL_MS = 24 * 60 * 60 * 1000;
const auth = new GoogleAuth({
  scopes: ["https://www.googleapis.com/auth/cloud-platform", "https://www.googleapis.com/auth/indexing"]
});
const client = await auth.getClient();

function canonicalFrom(html, fallback) {
  const tags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of tags) {
    if (!/\brel=["']canonical["']/i.test(tag)) continue;
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (href) return new URL(href, fallback).href;
  }
  return fallback;
}

function jobPostingsFrom(html) {
  const found = [];
  const scripts = html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const match of scripts) {
    try {
      const parsed = JSON.parse(match[1]);
      const visit = value => {
        if (!value) return;
        if (Array.isArray(value)) return value.forEach(visit);
        if (typeof value !== "object") return;
        const types = Array.isArray(value["@type"]) ? value["@type"] : [value["@type"]];
        if (types.includes("JobPosting")) found.push(value);
        if (value["@graph"]) visit(value["@graph"]);
      };
      visit(parsed);
    } catch (error) {
      console.warn("Could not parse a JSON-LD block:", error.message);
    }
  }
  return found;
}

async function notify(url, type) {
  try {
    const result = await client.request({
      url: "https://indexing.googleapis.com/v3/urlNotifications:publish",
      method: "POST",
      data: { url, type },
      headers: { "content-type": "application/json" }
    });
    console.log(`Google API accepted ${type}: ${url}; HTTP ${result.status}`);
    return true;
  } catch (error) {
    const status = error.response?.status ?? "unknown";
    const details = typeof error.response?.data === "string"
      ? error.response.data
      : JSON.stringify(error.response?.data ?? error.message);
    console.error(`Google API rejected ${type}: ${url}; HTTP ${status}; ${details}`);
    return false;
  }
}

const sitemapResponse = await fetch(SITEMAP_URL, { headers: { accept: "application/xml,text/xml" } });
if (!sitemapResponse.ok) throw new Error(`Sitemap returned HTTP ${sitemapResponse.status}`);
const sitemap = await sitemapResponse.text();
const sitemapUrls = [...sitemap.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)]
  .map(match => match[1].trim().replace(/&amp;/g, "&"))
  .filter(Boolean);
if (!sitemapUrls.length) throw new Error("The live sitemap contains no <loc> URLs.");

let previous = {};
try { previous = JSON.parse(await readFile(STATE_PATH, "utf8")); } catch {}
let forceSubmit = false;
try { await readFile("force-indexing-once.txt", "utf8"); forceSubmit = true; } catch {}
if (forceSubmit) console.log("One-time forced refresh enabled: notifying Google for every canonical JobPosting URL.");
const next = {};
const active = new Map();
let pagesChecked = 0, postingsFound = 0, updated = 0, unchanged = 0, deleted = 0, failed = 0, skipped = 0;
const now = Date.now();

for (const sitemapUrl of sitemapUrls) {
  try {
    const response = await fetch(sitemapUrl, { redirect: "follow", headers: { accept: "text/html" } });
    if (!response.ok) throw new Error(`page returned HTTP ${response.status}`);
    const html = await response.text();
    pagesChecked++;
    const canonical = canonicalFrom(html, response.url);
    const postings = jobPostingsFrom(html);
    if (!postings.length) {
      skipped++;
      console.log(`No JobPosting structured data; skipped: ${sitemapUrl}`);
      continue;
    }
    for (const posting of postings) {
      const schemaUrl = posting.url ? new URL(posting.url, canonical).href : canonical;
      if (schemaUrl !== canonical) {
        skipped++;
        console.warn(`Canonical/schema URL mismatch; skipped: page=${canonical}; schema=${schemaUrl}`);
        continue;
      }
      const fingerprint = createHash("sha256").update(JSON.stringify(posting)).digest("hex");
      active.set(canonical, { url: canonical, fingerprint, active: true });
      postingsFound++;
    }
  } catch (error) {
    failed++;
    console.error(`Page check failed for ${sitemapUrl}: ${error.message}`);
  }
}

for (const [url, current] of active) {
  const old = previous[url] || Object.values(previous).find(item => item?.url === url);
  const lastNotifiedAt = old?.lastNotifiedAt ? Date.parse(old.lastNotifiedAt) : 0;
  const retryDue = !Number.isFinite(lastNotifiedAt) || !lastNotifiedAt || now - lastNotifiedAt >= RETRY_INTERVAL_MS;
  const unchangedContent = old?.active && old.fingerprint === current.fingerprint;
  if (!forceSubmit && unchangedContent && !retryDue) {
    next[url] = { ...current, lastNotifiedAt: old.lastNotifiedAt };
    unchanged++;
    continue;
  }
  if (await notify(url, "URL_UPDATED")) {
    next[url] = { ...current, lastNotifiedAt: new Date().toISOString() };
    updated++;
  } else {
    failed++;
    if (old) next[url] = old;
  }
}

for (const old of Object.values(previous)) {
  if (old?.active && old.url && !active.has(old.url)) {
    if (await notify(old.url, "URL_DELETED")) {
      next[old.url] = { ...old, active: false };
      deleted++;
    } else {
      failed++;
      next[old.url] = old;
    }
  } else if (old?.url && !next[old.url] && !active.has(old.url) && !old.active) {
    next[old.url] = old;
  }
}

await writeFile(STATE_PATH, JSON.stringify(next, null, 2) + "\n");
console.log(`Finished. Sitemap URLs: ${sitemapUrls.length}; pages checked: ${pagesChecked}; JobPosting records: ${postingsFound}; URL_UPDATED accepted: ${updated}; URL_DELETED accepted: ${deleted}; unchanged: ${unchanged}; skipped: ${skipped}; failures: ${failed}.`);
if (failed > 0) process.exitCode = 1;
