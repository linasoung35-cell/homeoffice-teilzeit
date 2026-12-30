const BASE = 'https://homeoffice-teilzeit.pages.dev';

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

function inferCategory(job) {
  const title = [job?.category, job?.title].filter(Boolean).join(' ');
  const text = [title, job?.description].filter(Boolean).join(' ');
  if (/minijob/i.test(title) || /minijob/i.test(text)) return /teilzeit/i.test(title) ? 'Minijob / Teilzeit' : 'Minijob';
  if (/freie Mitarbeit|freiberuf|selbstständig|selbststaendig/i.test(text)) return 'Freie Mitarbeit';
  if (/vollzeit/i.test(title)) return 'Vollzeit';
  if (/teilzeit/i.test(title) || /teilzeit/i.test(text)) return 'Teilzeit';
  return 'Flexible Beschäftigung';
}

function excerpt(value, max = 260) {
  const clean = String(value ?? '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max).replace(/\s+\S*$/, '') + ' …' : clean;
}

export async function onRequestGet({ env }) {
  const fixed = [
    {
      url: '/stellenangebot/online-verkauf-kundenbetreuung',
      title: 'Mitarbeiterin im Homeoffice – Online-Verkauf und Kundenbetreuung',
      category: 'Minijob',
      location: 'Deutschlandweit · 100 % Homeoffice',
      description: 'Vorbereitete Verkaufsanzeigen veröffentlichen und Kundenanfragen ausschließlich schriftlich beantworten. Produktinformationen und Vorlagen werden bereitgestellt.'
    },
    {
      url: '/stellenangebot/online-angebotsbetreuung',
      title: 'Mitarbeiter/in (m/w/d) für Online-Angebotsbetreuung',
      category: 'Flexible Teilzeittätigkeit',
      location: 'Deutschlandweit · 100 % Homeoffice',
      description: 'Online-Angebote betreuen, schriftliche Kundenanfragen beantworten und Interessenten bei Produktfragen unterstützen.'
    },
    {
      url: '/stellenangebot/verkaufsbetreuung-flexibel',
      title: 'Mitarbeiter/in (m/w/d) für Verkaufsbetreuung',
      category: 'Flexible Teilzeittätigkeit',
      location: 'Deutschlandweit · 100 % Homeoffice',
      description: 'Kaufinteressenten schriftlich begleiten, Produktfragen beantworten und vorhandene Online-Angebote pflegen.'
    }
  ];

  let dynamic = [];
  if (env.DB) {
    try {
      const { results = [] } = await env.DB.prepare(
        "SELECT id, title, category, location, description FROM listings WHERE status = 'approved' AND is_primary = 0 ORDER BY created_at DESC LIMIT 100"
      ).all();
      dynamic = results
        .filter(job => Number.isSafeInteger(Number(job.id)) && Number(job.id) > 0)
        .map(job => ({
          url: '/stellenangebot/' + Number(job.id),
          title: job.title || 'Freigegebenes Stellenangebot',
          category: job.category && !/^(stellenangebot|job)$/i.test(String(job.category).trim()) ? job.category : inferCategory(job),
          location: job.location || 'Deutschlandweit',
          description: job.description || ''
        }));
    } catch (error) {
      // Fixed pages remain discoverable if the listings database is unavailable.
    }
  }

  const seen = new Set(fixed.map(job => job.url));
  const jobs = [...fixed, ...dynamic.filter(job => !seen.has(job.url) && seen.add(job.url))];
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': 'Stellenangebote bei Homeoffice-Teilzeit',
    'itemListElement': jobs.map((job, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'url': BASE + job.url,
      'name': job.title
    }))
  };
  const schema = JSON.stringify(itemList).replace(/</g, '\\u003c');

  const cards = jobs.map(job => `
    <article class="job-card">
      <h2><a href="${esc(job.url)}">${esc(job.title)}</a></h2>
      <p class="meta"><strong>${esc(job.category)}</strong> · ${esc(job.location)}</p>
      <p>${esc(excerpt(job.description))}</p>
      <a class="detail-link" href="${esc(job.url)}">Stellenangebot vollständig ansehen</a>
    </article>
  `).join('');

  const html = `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="index,follow">
  <meta name="description" content="Alle aktuellen Stellenangebote bei Homeoffice-Teilzeit: Minijobs und Tätigkeiten im 100-%-Homeoffice deutschlandweit.">
  <link rel="canonical" href="${BASE}/stellenangebote">
  <title>Alle Stellenangebote | Homeoffice-Teilzeit</title>
  <script type="application/ld+json">${schema}</script>
  <style>
    *{box-sizing:border-box}
    body{margin:0;padding:24px;font:16px/1.65 system-ui,sans-serif;color:#242424;background:#f7f7f7}
    main{max-width:980px;margin:24px auto}
    .intro,.job-card{background:#fff;border:1px solid #e5dfd2;border-radius:14px;padding:22px;margin-bottom:16px}
    h1{line-height:1.2}
    h2{font-size:1.2rem;line-height:1.35;margin-top:0}
    a{color:#254d79}
    .meta{color:#555}
    .detail-link{display:inline-block;margin-top:8px;font-weight:650}
    @media(max-width:600px){body{padding:12px}.intro,.job-card{padding:18px}}
  </style>
</head>
<body>
<main>
  <p><a href="/">← Zur Startseite</a></p>
  <header class="intro">
    <p>Homeoffice-Teilzeit · Deutschlandweit</p>
    <h1>Alle aktuellen Stellenangebote</h1>
    <p>Hier findest du die freigegebenen Stellenanzeigen mit Beschäftigungsart, Arbeitsort und Kurzbeschreibung. Jede Anzeige führt direkt zur vollständigen Detailseite.</p>
    <p><strong>${jobs.length} Stellenangebote</strong></p>
  </header>
  ${cards || '<p>Aktuell sind keine weiteren Stellenangebote freigegeben.</p>'}
</main>
</body>
</html>`;

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=UTF-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
