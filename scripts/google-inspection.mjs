// Read-only diagnostics for the Homeoffice-Teilzeit Search Console property.
import { GoogleAuth } from "google-auth-library";

const BASE = "https://homeoffice-teilzeit.pages.dev";
const SITEMAP_URL = `${BASE}/sitemap.xml`;
const auth = new GoogleAuth({
  scopes: [
    "https://www.googleapis.com/auth/cloud-platform",
    "https://www.googleapis.com/auth/webmasters.readonly"
  ]
});
const client = await auth.getClient();

const sitemapResponse = await fetch(SITEMAP_URL, {
  headers: { accept: "application/xml,text/xml" }
});
if (!sitemapResponse.ok) {
  console.error(`Search Console inspection skipped: sitemap returned HTTP ${sitemapResponse.status}.`);
  process.exit(0);
}
const sitemap = await sitemapResponse.text();
const urls = [...sitemap.matchAll(/<loc>\\s*([\\s\\S]*?)\\s*<\\/loc>/gi)]
  .map(match => match[1].trim().replace(/&amp;/g, "&"))
  .filter(url => url.startsWith(BASE + "/") || url === BASE);

try {
  const sitesResponse = await client.request({
    url: "https://www.googleapis.com/webmasters/v3/sites",
    method: "GET"
  });
  const sites = sitesResponse.data.siteEntry || [];
  const property = sites.find(site => {
    const siteUrl = site.siteUrl || "";
    if (siteUrl === `sc-domain:${new URL(BASE).hostname}`) return true;
    try {
      const parsed = new URL(siteUrl);
      return parsed.hostname === new URL(BASE).hostname &&
        (parsed.protocol === "https:" || parsed.protocol === "http:");
    } catch {
      return false;
    }
  });

  if (!property) {
    console.log("SEARCH_CONSOLE_PROPERTY_ACCESS: NOT_CONFIRMED");
    console.log(`The authenticated Google identity does not list a Search Console property for ${new URL(BASE).hostname}.`);
    console.log("The read-only API scope is active, but Search Console property permission must be granted to this service account before URL inspection can return data.");
    process.exit(0);
  }

  console.log(`SEARCH_CONSOLE_PROPERTY_ACCESS: CONFIRMED (${property.siteUrl}; permission: ${property.permissionLevel || "not reported"})`);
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
}
