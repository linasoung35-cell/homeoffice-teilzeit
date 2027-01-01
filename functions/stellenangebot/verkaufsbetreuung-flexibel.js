const SLUG = 'verkaufsbetreuung-flexibel';
const DEFAULT_TITLE = 'Mitarbeiter/in (m/w/d) für Verkaufsbetreuung – 100 % Homeoffice';
const DEFAULT_DESCRIPTION = `Kurzbeschreibung
Wir suchen zuverlässige Unterstützung für die schriftliche Verkaufsbetreuung unseres Online-Handels. Sie begleiten Interessenten bei Produktfragen, beantworten Nachrichten und unterstützen bei der Kaufabwicklung – vollständig im Homeoffice.

Aufgaben
- Schriftliche Beantwortung von Kundenanfragen und Nachrichten
- Betreuung von Kaufinteressenten bei Fragen zu Produkten
- Unterstützung bei Kaufanfragen und Bestellungen
- Nachverfolgung offener Anfragen und Bestellschritte
- Aktualisierung und Pflege vorhandener Online-Angebote

Das bieten wir
- 100 % Homeoffice – deutschlandweit
- Freie und flexible Zeiteinteilung, bevorzugt nachmittags und abends
- Als Nebentätigkeit neben dem Hauptberuf möglich
- Keine Mindeststunden und keine festen Schichten
- Kein Mindestverkauf und keine vorgeschriebenen Verkaufszahlen
- Keine Investitionskosten und kein Startkapital
- Smartphone und Internetzugang reichen aus
- Keine Telefonate und keine Kaltakquise
- Produktinformationen, Bilder und Vorlagen werden bereitgestellt
- Versand und Logistik übernehmen wir

Vergütung
633 € monatliche Festvergütung plus 10 % Provision pro erfolgreich vermitteltem Artikel.

Hinweis
Die Beschäftigung erfolgt auf Minijob-Basis mit 633 € monatlicher Festvergütung plus 10 % Provision pro erfolgreich abgeschlossenem Verkauf.`;

function normalizePay(value) {
  return String(value ?? '')
    .replace(/1[.,]?500\s*€/gi, '633 €')
    .replace(/1500\s*€/gi, '633 €')
    .replace(/603\s*€/gi, '633 €')
    .replace(/monatliches Pauschalhonorar/gi, 'monatliche Festvergütung')
    .replace(/Das Pauschalhonorar und die Provision verstehen sich vor persönlichen Steuern und Abgaben\. ?/gi, '');
}

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));

export async function onRequestGet({env}) {
  try {
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS fixed_job_pages (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      email TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`).run();

    await env.DB.prepare(`INSERT OR IGNORE INTO fixed_job_pages
      (slug,title,category,location,description,email)
      VALUES (?,?,?,?,?,?)`).bind(
        SLUG, DEFAULT_TITLE, 'Stellenangebot', 'Deutschlandweit',
        DEFAULT_DESCRIPTION, 'lina.soung35@gmail.com'
      ).run();

    const job = await env.DB.prepare(
      'SELECT title,category,location,description,updated_at FROM fixed_job_pages WHERE slug=?'
    ).bind(SLUG).first();
    if (!job) throw new Error('Anzeige nicht gefunden');

    const description = normalizePay(job.description);

    const schema = {
      '@context':'https://schema.org',
      '@type':'JobPosting',
      title:job.title,
      description,
      datePosted:'2026-12-03',
      dateModified:String(job.updated_at || '').slice(0,10) || '2026-12-03',
      employmentType:'PART_TIME',
      baseSalary:{'@type':'MonetaryAmount',currency:'EUR',value:{'@type':'QuantitativeValue',value:633,unitText:'MONTH'} },
      hiringOrganization:{'@type':'Organization',name:'Homeoffice-Teilzeit',sameAs:'https://homeoffice-teilzeit.pages.dev/'},
      jobLocationType:'TELECOMMUTE',
      applicantLocationRequirements:{'@type':'Country',name:'Germany'},
      url:'https://homeoffice-teilzeit.pages.dev/stellenangebot/verkaufsbetreuung-flexibel'
    };

    const html = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="index,follow"><title>Verkaufsbetreuung im Homeoffice | Homeoffice-Teilzeit</title>
<meta name="description" content="${esc(description.slice(0,155))}">
<link rel="canonical" href="https://homeoffice-teilzeit.pages.dev/stellenangebot/verkaufsbetreuung-flexibel">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>
<style>
body{font:16px/1.7 system-ui,sans-serif;margin:0;padding:24px;color:#242424;background:#f7f7f7}
main{max-width:850px;margin:30px auto;background:#fff;padding:28px;border:1px solid #ddd;border-radius:14px}
h1{line-height:1.25}.meta{color:#555}.job-description{white-space:pre-wrap;overflow-wrap:anywhere}
.counter{max-width:850px;margin:0 auto 30px;padding:12px 28px;color:#667085;font-size:14px}
@media(max-width:600px){main{margin:12px auto;padding:18px}}
</style></head>
<body><main>
<p><a href="/">← Zur Startseite</a></p>
<p class="meta">${esc(job.category)} · 100 % Homeoffice · ${esc(job.location)} · Minijob-Basis</p>
<h1>${esc(job.title)}</h1>
<p class="meta">Zuletzt aktualisiert am ${esc(new Date(String(job.updated_at || '2026-12-03').replace(' ','T')+'Z').toLocaleDateString('de-DE'))}</p>
<div class="job-description">${esc(description)}</div>
<p>Interesse? Nutze bitte das <a href="/#job-contact">Kontaktformular auf unserer Website</a>.</p>
</main>
<div class="counter">Aufrufe dieser Stellenanzeige: <strong id="view-count">…</strong></div>
<script>
fetch('/api/visitor-count?page=verkaufsbetreuung-flexibel',{cache:'no-store'})
.then(r=>r.ok?r.json():Promise.reject())
.then(d=>{document.getElementById('view-count').textContent=Number(d.count).toLocaleString('de-DE')})
.catch(()=>{document.getElementById('view-count').textContent='–'});
</script></body></html>`;

    return new Response(html, {
      headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}
    });
  } catch(error) {
    return new Response('Stellenanzeige momentan nicht verfügbar.', {
      status:503,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'}
    });
  }
}
// SEO-Titel bleiben bewusst getrennt vom sichtbaren Anzeigentitel.
