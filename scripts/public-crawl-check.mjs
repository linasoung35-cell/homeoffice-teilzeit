// Public crawlability diagnostics for Homeoffice-Teilzeit.
// No Search Console account access is required. This checks what a generic HTTP client can fetch,
// not whether Googlebot can reach the site or whether Google has indexed a URL.
const BASE = "https://homeoffice-teilzeit.pages.dev";
const HEADERS = {
  "user-agent": "HomeofficeTeilzeit-CrawlCheck/1.0 (+https://homeoffice-teilzeit.pages.dev/)",
  "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
};

async function get(url, accept = HEADERS.accept) {
  let response;
  for (let attempt = 1; attempt <= 3; attempt++) {
    response = await fetch(url, { redirect: "follow", headers: { ...HEADERS, accept } });
    if (response.status < 500 || attempt === 3) return response;
    console.log(`RETRY_HTTP_5XX: ${url}; status: ${response.status}; next attempt: ${attempt + 1}/3`);
    await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
  }
  return response;
}

function canonicalFrom(html, fallback) {
  const tags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of tags) {
    if (!/\brel=["']canonical["']/i.test(tag)) continue;
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (href) return new URL(href, fallback).href;
  }
  return null;
}

function hasJobPosting(html) {
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const root = JSON.parse(match[1]);
      const visit = value => {
        if (!value) return false;
        if (Array.isArray(value)) return value.some(visit);
        if (typeof value !== "object") return false;
        const types = Array.isArray(value["@type"]) ? value["@type"] : [value["@type"]];
        return types.includes("JobPosting") || visit(value["@graph"]);
      };
      if (visit(root)) return true;
    } catch {}
  }
  return false;
}

function robotsAllows(robots, url) {
  const lines = robots.split(/\r?\n/);
  let applies = false;
  for (const raw of lines) {
    const line = raw.replace(/#.*/, "").trim();
    if (!line) continue;
    if (/^user-agent:/i.test(line)) {
      const agent = line.split(":").slice(1).join(":").trim();
      applies = agent === "*" || /googlebot/i.test(agent);
    } else if (applies && /^disallow:/i.test(line)) {
      const path = line.split(":").slice(1).join(":").trim();
      if (path && new URL(url).pathname.startsWith(path)) return false;
    }
  }
  return true;
}

const [robotsResponse, sitemapResponse, homeResponse] = await Promise.all([
  get(BASE + "/robots.txt", "text/plain"),
  get(BASE + "/sitemap.xml", "application/xml,text/xml"),
  get(BASE + "/", "text/html")
]);
console.log(`ROBOTS_HTTP: ${robotsResponse.status}`);
console.log(`SITEMAP_HTTP: ${sitemapResponse.status}`);
console.log(`HOMEPAGE_HTTP: ${homeResponse.status}`);
console.log(`CRAWLER_USER_AGENT: ${HEADERS["user-agent"]}`);
console.log("CRAWLER_IDENTITY: NOT_VERIFIED");
console.log("CRAWLER_TEST_LIMITATION: Generic HTTP fetch with a self-selected User-Agent only. This does NOT verify Googlebot identity, Googlebot network access, or Google indexing.");
function logResponse(label, response) {
  const headers = Object.fromEntries(
    ["content-type", "content-length", "cache-control", "cf-cache-status", "cf-ray", "server", "location"]
      .map(name => [name, response.headers.get(name)])
      .filter(([, value]) => value !== null)
  );
  console.log(`HTTP_DETAILS ${label} ${JSON.stringify({
    status: response.status,
    finalUrl: response.url,
    redirected: response.redirected,
    headers
  })}`);
}
logResponse("ROBOTS", robotsResponse);
logResponse("SITEMAP", sitemapResponse);
logResponse("HOMEPAGE", homeResponse);
if (!robotsResponse.ok || !sitemapResponse.ok || !homeResponse.ok) {
  console.error("PUBLIC_CRAWL_CHECK: FAILED - robots, sitemap, or homepage could not be fetched.");
  process.exitCode = 1;
} else {
  const robots = await robotsResponse.text();
  const sitemap = await sitemapResponse.text();
  const homeHtml = await homeResponse.text();
  // Count only anchors in the actual HTML document, not template strings or
  // example markup embedded inside JavaScript. Google must receive real links.
  // Count only anchors in the actual HTML document, not template strings or
  // example markup embedded inside JavaScript. Google must receive real links.
  const documentHtml = homeHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
  const homepageLinks = new Set(
    [...documentHtml.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>/gi)]
      .map(m => { try { return new URL(m[1], BASE).href; } catch { return ""; } })
  );
  const urls = [...sitemap.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)]
    .map(m => m[1].trim().replace(/&amp;/g, "&"))
    .filter(url => url.startsWith(BASE + "/") || url === BASE + "/");
  console.log(`SITEMAP_URL_COUNT: ${urls.length}`);
  const xmlChecks = {
    hasXmlDeclaration: sitemap.trimStart().startsWith('<?xml'),
    hasUrlsetRoot: sitemap.includes('<urlset') && sitemap.includes('</urlset>'),
    hasSitemapsNamespace: sitemap.includes('http://www.sitemaps.org/schemas/sitemap/0.9'),
    hasHtmlInsteadOfXml: /<html|<!doctype html/i.test(sitemap),
    contentTypeLooksXml: (sitemapResponse.headers.get("content-type") || "").toLowerCase().includes("xml")
  };
  const duplicateUrls = urls.filter((url, index) => urls.indexOf(url) !== index);
  console.log(`SITEMAP_XML_CHECKS: ${JSON.stringify(xmlChecks)}`);
  console.log(`SITEMAP_DUPLICATE_URLS: ${JSON.stringify([...new Set(duplicateUrls)])}`);
  console.log(`ROBOTS_SITEMAP_DIRECTIVE: ${robots.split(/\r?\n/).find(line => /^\s*sitemap:/i.test(line))?.split(":").slice(1).join(":").trim() || "MISSING"}`);
  console.log(`ROBOTS_ALLOW_HOME: ${robotsAllows(robots, BASE + "/")}`);
  let failed = 0;
  for (const url of urls) {
    try {
      const response = await get(url, "text/html");
      const html = await response.text();
      const canonical = canonicalFrom(html, response.url);
      const noindex = /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html) ||
        /<meta\b[^>]*content=["'][^"']*noindex[^"']*["'][^>]*name=["']robots["']/i.test(html);
      const posting = hasJobPosting(html);
      const linked = homepageLinks.has(url);
      const allowed = robotsAllows(robots, url);
      const row = {
        url,
        http: response.status,
        finalUrl: response.url,
        canonical,
        robotsAllows: allowed,
        noindex,
        jobPosting: posting,
        linkedFromHomepage: linked
      };
      console.log("CRAWL_RESULT " + JSON.stringify(row));
      const isJobDetailPage = url.startsWith(BASE + "/stellenangebot/");
      if (!response.ok || noindex || !allowed || (isJobDetailPage && !posting)) failed++;
    } catch (error) {
      failed++;
      console.error(`CRAWL_ERROR ${url}: ${error.message}`);
    }
  }
  console.log(`PUBLIC_CRAWL_CHECK: ${failed === 0 ? "PASS" : "WARNINGS"}; sitemap URLs: ${urls.length}; flagged pages: ${failed}.`);
}

// Inspect the server-side sitemap request history. This distinguishes requests
// from this generic GitHub runner from requests carrying Google's crawler UA.
try {
  const diagnosticResponse = await get(BASE + "/api/sitemap-diagnostics", "application/json");
  console.log(`SITEMAP_REQUEST_HISTORY_HTTP: ${diagnosticResponse.status}`);
  if (diagnosticResponse.ok) {
    const history = await diagnosticResponse.json();
    console.log(`SITEMAP_REQUEST_HISTORY_COUNT: ${history.count ?? (history.requests || []).length}`);
    for (const request of history.requests || []) {
      console.log("SITEMAP_REQUEST_HISTORY " + JSON.stringify({
        requested_at: request.requested_at || null,
        user_agent: request.user_agent || null,
        status: request.status ?? null
      }));
    }
  } else {
    console.log("SITEMAP_REQUEST_HISTORY_UNAVAILABLE: endpoint returned a non-success status.");
  }
} catch (error) {
  console.log(`SITEMAP_REQUEST_HISTORY_UNAVAILABLE: ${error.message}`);
}
