import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { GoogleAuth } from "google-auth-library";

const BASE = "https://homeoffice-teilzeit.pages.dev";
const LISTINGS_API = BASE + "/api/listings";
const STATE_PATH = "indexing-state.json";
const credentialsText = process.env.GOOGLE_INDEXING_SERVICE_ACCOUNT_JSON;
if (!credentialsText) throw new Error("Missing GitHub secret GOOGLE_INDEXING_SERVICE_ACCOUNT_JSON.");

const credentials = JSON.parse(credentialsText);
const auth = new GoogleAuth({ credentials, scopes: ["https://www.googleapis.com/auth/indexing"] });
const client = await auth.getClient();

async function googleNotify(url, type) {
  await client.request({
    url: "https://indexing.googleapis.com/v3/urlNotifications:publish",
    method: "POST",
    data: { url, type },
    headers: { "content-type": "application/json" }
  });
}

const response = await fetch(LISTINGS_API, { headers: { accept: "application/json" } });
if (!response.ok) throw new Error(`Homeoffice listings API returned HTTP ${response.status}`);
const payload = await response.json();
const listings = [...(payload.primary ? [payload.primary] : []), ...(Array.isArray(payload.items) ? payload.items : [])];
if (!Array.isArray(payload.items)) throw new Error("Homeoffice API response did not contain an items array.");

let previous = {};
try { previous = JSON.parse(await readFile(STATE_PATH, "utf8")); } catch {}
const next = {};
const activeUrls = new Set();
let updated = 0, unchanged = 0, deleted = 0, failed = 0;

for (const job of listings) {
  const id = Number(job.id);
  if (!Number.isSafeInteger(id) || id <= 0) continue;
  const url = `${BASE}/stellenangebot/${id}`;
  activeUrls.add(url);
  const fingerprint = createHash("sha256").update(JSON.stringify({
    title: job.title ?? "", category: job.category ?? "", location: job.location ?? "",
    description: job.description ?? "", created_at: job.created_at ?? ""
  })).digest("hex");

  if (previous[String(id)]?.active && previous[String(id)]?.fingerprint === fingerprint) {
    next[String(id)] = { url, fingerprint, active: true };
    unchanged++;
    continue;
  }
  try {
    await googleNotify(url, "URL_UPDATED");
    next[String(id)] = { url, fingerprint, active: true };
    updated++;
    console.log(`Google accepted notification: URL_UPDATED ${url}`);
  } catch (error) {
    failed++;
    console.error(`Google notification failed for ${url}: ${error.message}`);
    if (previous[String(id)]) next[String(id)] = previous[String(id)];
  }
}

// The sitemap also contains three fixed, slug-based JobPosting pages.
// They are not returned by /api/listings, so submit them separately.
const fixedPages = [
  "online-verkauf-kundenbetreuung",
  "online-angebotsbetreuung",
  "verkaufsbetreuung-flexibel"
];
for (const slug of fixedPages) {
  const url = `${BASE}/stellenangebot/${slug}`;
  activeUrls.add(url);
  const source = await readFile(`functions/stellenangebot/${slug}.js`, "utf8");
  const fingerprint = createHash("sha256").update(source).digest("hex");
  if (previous[slug]?.active && previous[slug]?.fingerprint === fingerprint) {
    next[slug] = { url, fingerprint, active: true };
    unchanged++;
    continue;
  }
  try {
    await googleNotify(url, "URL_UPDATED");
    next[slug] = { url, fingerprint, active: true };
    updated++;
    console.log(`Google accepted notification: URL_UPDATED ${url}`);
  } catch (error) {
    failed++;
    console.error(`Google notification failed for ${url}: ${error.message}`);
    if (previous[slug]) next[slug] = previous[slug];
  }
}

for (const [id, old] of Object.entries(previous)) {
  if (old.active && old.url && !activeUrls.has(old.url)) {
    try {
      await googleNotify(old.url, "URL_DELETED");
      next[id] = { ...old, active: false };
      deleted++;
      console.log(`Google accepted notification: URL_DELETED ${old.url}`);
    } catch (error) {
      failed++;
      console.error(`Google deletion notification failed for ${old.url}: ${error.message}`);
      next[id] = old;
    }
  } else if (!next[id] && !old.active) next[id] = old;
}

await writeFile(STATE_PATH, JSON.stringify(next, null, 2) + "\n");
console.log(`Finished. Approved listings: ${listings.length}; accepted update notifications: ${updated}; accepted delete notifications: ${deleted}; unchanged: ${unchanged}; failed: ${failed}.`);
if (failed > 0) process.exitCode = 1;
