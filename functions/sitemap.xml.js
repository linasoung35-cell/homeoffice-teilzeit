export async function onRequestGet({ request, env, waitUntil }) {
  const baseUrl = 'https://homeoffice-teilzeit.pages.dev';
  let results = [];

  // Record only timestamp, User-Agent and response status. No IP addresses or
  // visitor identifiers are stored. Logging must never make the sitemap fail.
  if (env.DB) {
    const userAgent = String(request.headers.get('user-agent') || 'not-provided').slice(0, 300);
    const logRequest = (async () => {
      await env.DB.prepare(
        'CREATE TABLE IF NOT EXISTS sitemap_request_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, requested_at TEXT NOT NULL, user_agent TEXT NOT NULL, status INTEGER NOT NULL)'
      ).run();
      await env.DB.prepare(
        'INSERT INTO sitemap_request_logs (requested_at, user_agent, status) VALUES (?, ?, ?)'
      ).bind(new Date().toISOString(), userAgent, 200).run();
    })().catch(() => {
      // Diagnostics are optional and must not interrupt sitemap delivery.
    });
    if (typeof waitUntil === 'function') waitUntil(logRequest);
    else await logRequest;
  }

  // Keep the sitemap available even if D1 is temporarily unavailable.
  if (env.DB) {
    try {
      ({ results = [] } = await env.DB.prepare(
        "SELECT id, created_at, updated_at, is_primary FROM listings WHERE status = 'approved' ORDER BY created_at DESC"
      ).all());
    } catch (error) {
      try {
        ({ results = [] } = await env.DB.prepare(
          "SELECT id, created_at, is_primary FROM listings WHERE status = 'approved' ORDER BY created_at DESC"
        ).all());
      } catch (fallbackError) {
        results = [];
      }
    }
  }

  const fixedLastmods = {};
  if (env.DB) {
    try {
      const { results: fixedListings = [] } = await env.DB.prepare(
        "SELECT slug, updated_at FROM fixed_job_pages WHERE slug IN (?, ?, ?)"
      ).bind(
        'online-verkauf-kundenbetreuung',
        'online-angebotsbetreuung',
        'verkaufsbetreuung-flexibel'
      ).all();
      for (const listing of fixedListings) {
        const rawDate = String(listing.updated_at || '').slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
          fixedLastmods[listing.slug] = '<lastmod>' + rawDate + '</lastmod>';
        }
      }
    } catch (error) {
      // Fixed listings remain in the sitemap without lastmod if D1 is unavailable.
    }
  }

  const fixedUrls = [
    { loc: baseUrl + '/', lastmod: '' },
    { loc: baseUrl + '/stellenangebote', lastmod: '' },
    { loc: baseUrl + '/stellenangebot/online-verkauf-kundenbetreuung', lastmod: fixedLastmods['online-verkauf-kundenbetreuung'] || '' },
    { loc: baseUrl + '/stellenangebot/online-angebotsbetreuung', lastmod: fixedLastmods['online-angebotsbetreuung'] || '' },
    { loc: baseUrl + '/stellenangebot/verkaufsbetreuung-flexibel', lastmod: fixedLastmods['verkaufsbetreuung-flexibel'] || '' }
  ];
  const entries = fixedUrls.map(item => '<url><loc>' + item.loc + '</loc>' + item.lastmod + '</url>');

  for (const job of results) {
    const id = Number(job.id);
    if (Number(job.is_primary) === 1) continue;
    if (!Number.isSafeInteger(id) || id <= 0) continue;
    const rawDate = String(job.updated_at || job.created_at || '').slice(0, 10);
    const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? '<lastmod>' + rawDate + '</lastmod>' : '';
    entries.push('<url><loc>' + baseUrl + '/stellenangebot/' + id + '</loc>' + lastmod + '</url>');
  }

  const xml = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    entries.join('') + '</urlset>';

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=UTF-8',
      'Cache-Control': 'public, max-age=300'
    }
  });
}
