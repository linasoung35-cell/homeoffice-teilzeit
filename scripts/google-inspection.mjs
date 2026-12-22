// Read-only diagnostics for the Homeoffice-Teilzeit Search Console property.
import { GoogleAuth } from "google-auth-library";

const BASE = "https://homeoffice-teilzeit.pages.dev";
const HOST = new URL(BASE).hostname;
const SITEMAP_URL = `${BASE}/sitemap.xml`;
const auth = new GoogleAuth({
  scopes: [
    "https://www.googleapis.com/auth/cloud-platform",
    "https://www.googleapis.com/auth/webmasters"
  ]
});
const client = await auth.getClient();

const sitemapResponse = await fetch(SITEMAP_URL, {
  headers: { accept: "application/xml,text/xml" }
});
if (!sitemapResponse.ok) {
  console.error(`Search Console inspection skipped: sitemap returned HTTP ${sitemapResponse.status}.`);
  process.exitCode = 1;
  process.exit();
}
const sitemap = await sitemapResponse.text();
const urls = [...sitemap.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)]
  .map(match => match[1].trim().replace(/&amp;/g, "&"))
  .filter(url => url === BASE || url.startsWith(BASE + "/"));
let diagnosticFailures = 0;
if (urls.length === 0) {
  console.error("SEARCH_CONSOLE_SITEMAP_EMPTY: no matching canonical URLs were found.");
  diagnosticFailures++;
}

try {
  const sitesResponse = await client.request({
    url: "https://www.googleapis.com/webmasters/v3/sites",
    method: "GET"
  });
  const sites = sitesResponse.data.siteEntry || [];
  console.log(`SEARCH_CONSOLE_PROPERTIES_VISIBLE: ${sites.length}`);
  for (const site of sites) {
    console.log(`SEARCH_CONSOLE_PROPERTY: ${site.siteUrl || "unknown"}; permission: ${site.permissionLevel || "not reported"}`);
  }

  const property = sites.find(site => {
    const siteUrl = site.siteUrl || "";
    if (siteUrl === `sc-domain:${HOST}`) return true;
    try {
      const parsed = new URL(siteUrl);
      return parsed.hostname === HOST &&
        (parsed.protocol === "https:" || parsed.protocol === "http:");
    } catch {
      return false;
    }
  });

  if (!property) {
    console.log("SEARCH_CONSOLE_PROPERTY_ACCESS: NOT_CONFIRMED");
    console.log(`No visible Search Console property matches ${HOST}.`);
    console.log("Compare the property list above with the exact property shown in Search Console. No permissions or properties were changed.");
    diagnosticFailures++;
    process.exitCode = 1;
    throw new Error("Search Console property access is not confirmed.");
  }

  console.log(`SEARCH_CONSOLE_PROPERTY_ACCESS: CONFIRMED (${property.siteUrl}; permission: ${property.permissionLevel || "not reported"})`);
  if (process.env.SUBMIT_SITEMAP === "true") {
    try {
      const submitUrl = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property.siteUrl)}/sitemaps/${encodeURIComponent(SITEMAP_URL)}`;
      const submitResponse = await client.request({
        url: submitUrl,
        method: "PUT"
      });
      console.log(`SEARCH_CONSOLE_SITEMAP_SUBMIT: accepted; HTTP ${submitResponse.status}; ${SITEMAP_URL}`);
    } catch (error) {
      const status = error.response?.status ?? "unknown";
      const details = error.response?.data ? JSON.stringify(error.response.data) : error.message;
      console.error(`SEARCH_CONSOLE_SITEMAP_SUBMIT_FAILED: HTTP ${status}; ${details}`);
      diagnosticFailures++;
    }
  } else {
    console.log("SEARCH_CONSOLE_SITEMAP_SUBMIT: skipped (scheduled/read-only inspection run).");
  }
  try {
    const sitemapApi = await client.request({
      url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property.siteUrl)}/sitemaps`,
      method: "GET"
    });
    const entries = sitemapApi.data.sitemap || [];
    console.log(`SEARCH_CONSOLE_SITEMAPS_VISIBLE: ${entries.length}`);
    for (const entry of entries) {
      console.log("SEARCH_CONSOLE_SITEMAP: " + JSON.stringify({
        path: entry.path || null,
        lastSubmitted: entry.lastSubmitted || null,
        lastDownloaded: entry.lastDownloaded || null,
        isPending: entry.isPending ?? null,
        isSitemapsIndex: entry.isSitemapsIndex ?? null,
        errors: entry.errors ?? null,
        warnings: entry.warnings ?? null,
        contents: entry.contents || []
      }));
    }
    if (!entries.some(entry => entry.path === SITEMAP_URL)) {
      console.log(`SEARCH_CONSOLE_SITEMAP_NOT_LISTED: ${SITEMAP_URL}`);
    }
  } catch (error) {
    const status = error.response?.status ?? "unknown";
    const details = error.response?.data ? JSON.stringify(error.response.data) : error.message;
    console.error(`SEARCH_CONSOLE_SITEMAP_LIST_FAILED: HTTP ${status}; ${details}`);
    diagnosticFailures++;
  }
  for (const inspectionUrl of urls) {
    try {
      const response = await client.request({
        url: "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
        method: "POST",
        data: {
          inspectionUrl,
          siteUrl: property.siteUrl,
          languageCode: "de-DE"
        },
        headers: { "content-type": "application/json" }
      });
      const result = response.data.inspectionResult || {};
      const index = result.indexStatusResult || {};
      console.log(JSON.stringify({
        url: inspectionUrl,
        verdict: index.verdict || "UNKNOWN",
        coverageState: index.coverageState || null,
        indexingState: index.indexingState || null,
        pageFetchState: index.pageFetchState || null,
        robotsTxtState: index.robotsTxtState || null,
        googleCanonical: index.googleCanonical || null,
        userCanonical: index.userCanonical || null,
        lastCrawlTime: index.lastCrawlTime || null,
        sitemap: index.sitemap || []
      }));
    } catch (error) {
      const status = error.response?.status ?? "unknown";
      const details = error.response?.data
        ? JSON.stringify(error.response.data)
        : error.message;
      console.error(`URL_INSPECTION_FAILED: ${inspectionUrl}; HTTP ${status}; ${details}`);
      diagnosticFailures++;
      if (status === 403 || status === 401) {
        console.error("Further URL inspections stopped because the Google identity lacks API/property authorization.");
        break;
      }
    }
  }
  console.log("Note: URL Inspection API reports Google's indexed-version data; it does not run a live URL test or request indexing.");
} catch (error) {
  const status = error.response?.status ?? "unknown";
  const details = error.response?.data
    ? JSON.stringify(error.response.data)
    : error.message;
  console.error(`SEARCH_CONSOLE_ACCESS_CHECK_FAILED: HTTP ${status}; ${details}`);
  console.error("The existing Indexing API sync remains separate; no Search Console property or permission was changed.");
  diagnosticFailures++;
}

if (diagnosticFailures > 0) {
  console.error(`SEARCH_CONSOLE_DIAGNOSTICS_FAILED: ${diagnosticFailures} diagnostic issue(s) detected; GitHub Actions will report failure.`);
  process.exitCode = 1;
} else {
  console.log("SEARCH_CONSOLE_DIAGNOSTICS: completed without API errors.");
}
