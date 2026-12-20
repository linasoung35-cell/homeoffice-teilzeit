export async function onRequestGet({ env }) {
  const baseUrl = 'https://homeoffice-teilzeit.pages.dev';
  let results = [];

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

  let mainListingLastmod = '';
  if (env.DB) {
    try {
      const fixed = await env.DB.prepare(
        "SELECT updated_at FROM fixed_job_pages WHERE slug = ?"
      ).bind('online-verkauf-kundenbetreuung').first();
      const rawDate = String(fixed?.updated_at || '').slice(0, 10);
      if (/^\\d{4}-\\d{2}-\\d{2}$/.test(rawDate)) {
        mainListingLastmod = '<lastmod>' + rawDate + '</lastmod>';
      }
    } catch (error) {
      // The fixed listing remains in the sitemap without lastmod if D1 is unavailable.
    }
  }

  const fixedUrls = [
    { loc: baseUrl + '/', lastmod: '' },
    { loc: baseUrl + '/stellenangebot/online-verkauf-kundenbetreuung', lastmod: mainListingLastmod },
    { loc: baseUrl + '/stellenangebot/online-angebotsbetreuung', lastmod: '' },
    { loc: baseUrl + '/stellenangebot/verkaufsbetreuung-flexibel', lastmod: '' }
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
