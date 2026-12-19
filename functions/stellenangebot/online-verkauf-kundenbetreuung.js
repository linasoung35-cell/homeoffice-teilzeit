const ACCESS_KEY = '22d33330-6e1b-4706-920c-6ae9ef01c109';
const SLUG = 'online-verkauf-kundenbetreuung';
const DEFAULT_TITLE = 'Mitarbeiterin im Homeoffice – Online-Verkauf und Kundenbetreuung';
const DEFAULT_DESCRIPTION = "Zur Unterstützung meines bestehenden Einzelhandels- und Online-Geschäfts suche ich eine zuverlässige Mitarbeiterin für den Online-Verkauf und die schriftliche Kundenbetreuung.\n\nÜber mich\nIch habe mir eine Community mit über 60.000 Followern aufgebaut und suche Unterstützung für die weitere Entwicklung meines Online-Geschäfts.\n\nIhre Aufgaben\n- Verkaufsanzeigen mit bereitgestellten Vorlagen erstellen und veröffentlichen\n- Kundenanfragen schriftlich beantworten\n- Interessentinnen bei Produktfragen unterstützen\n- Nachrichten bearbeiten und Kaufinteressentinnen begleiten\n\nDas bieten wir\n- 100 % Homeoffice – deutschlandweit\n- Flexible Zeiteinteilung\n- Keine festen täglichen Arbeitszeiten und keine festgelegte Mindeststundenzahl\n- Keine Telefonate oder Kaltakquise\n- Texte, Produktbilder, Preise und Informationen werden bereitgestellt\n- Versand und Logistik übernehme ich\n- Keine Investitions- oder Einstiegskosten\n- Quereinsteigerinnen willkommen\n\nIhre Vergütung\n- 603 € monatliche Festvergütung\n- Zusätzlich 10 % Provision pro erfolgreich abgeschlossenem Verkauf\n- 300 € Sonderbonus bei drei erfolgreich abgeschlossenen Thermomix-TM7-Verkäufen\n\nDas sollten Sie mitbringen\n- Mindestens 18 Jahre alt\n- Gute Deutschkenntnisse\n- Zuverlässige und sorgfältige Arbeitsweise\n- Smartphone, Tablet oder Computer mit Internetzugang\n\nKeine Vorkenntnisse erforderlich. Eine langfristige Zusammenarbeit ist erwünscht.";
const DEFAULT_EMAIL = 'lina.soung35@gmail.com';
const PAGE_URL = 'https://homeoffice-teilzeit.pages.dev/stellenangebot/online-verkauf-kundenbetreuung';

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

export async function onRequestGet({env}) {
  let editable = null;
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
        DEFAULT_DESCRIPTION, DEFAULT_EMAIL
      ).run();
    editable = await env.DB.prepare(
      'SELECT title,category,location,description,email,updated_at FROM fixed_job_pages WHERE slug=?'
    ).bind(SLUG).first();
  } catch (error) {
    // The original job content remains available if the database is temporarily unavailable.
  }

  const title = editable?.title || DEFAULT_TITLE;
  const description = editable?.description || DEFAULT_DESCRIPTION;
  const category = editable?.category || 'Stellenangebot';
  const location = editable?.location || 'Deutschlandweit';
  const dateModified = editable?.updated_at
    ? String(editable.updated_at).replace(' ', 'T').slice(0, 10)
    : null;

  const jobPosting = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title,
    description,
    datePosted: '2026-11-29',
    ...(dateModified ? {dateModified} : {}),
    employmentType: 'PART_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Lina Online Shop',
      sameAs: 'https://homeoffice-teilzeit.pages.dev/'
    },
    directApply: true,
    url: PAGE_URL,
    jobLocationType: 'TELECOMMUTE',
    applicantLocationRequirements: {'@type': 'Country', name: 'DE'}
  };

  const schema = JSON.stringify(jobPosting).replace(/</g, '\\u003c');
  const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="index,follow">
<meta name="description" content="${esc(title)} – 100 % Homeoffice deutschlandweit.">
<link rel="canonical" href="${PAGE_URL}">
<link rel="stylesheet" href="/style.css">
<title>${esc(title)} | Homeoffice-Teilzeit</title>
<script type="application/ld+json">${schema}<\\/script>
</head>
<body>
<main style="max-width:850px;margin:35px auto;padding:20px">
<a href="/">← Zur Startseite</a>
<article style="background:white;border:1px solid #ddd;border-radius:14px;padding:24px">
<p><strong>Aktuelles Stellenangebot · 100 % Homeoffice · Deutschlandweit</strong></p>
<h1>${esc(title)}</h1>
<p><strong>${esc(category)} · ${esc(location)}</strong></p>
<div style="line-height:1.7">${esc(description).replace(/\\r?\\n/g, '<br>')}</div>
<h2>Jetzt bewerben</h2>
<form id="application-form">
<input type="hidden" name="access_key" value="${ACCESS_KEY}">
<input type="hidden" name="subject" value="Bewerbung – Online-Verkauf im Homeoffice">
<label>Name *
<input name="name" required maxlength="120">
</label>
<label>E-Mail-Adresse *
<input name="email" type="email" required maxlength="254">
</label>
<label>Nachricht *
<textarea name="message" required maxlength="5000"></textarea>
</label>
<button type="submit">Bewerbung senden</button>
<p id="status" role="status"></p>
</form>
</article>
</main>
<script>
document.getElementById('application-form').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;
  const button = form.querySelector('button');
  const status = document.getElementById('status');
  button.disabled = true;
  status.textContent = 'Bewerbung wird gesendet …';
  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: new FormData(form)
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error('Bewerbung konnte nicht gesendet werden.');
    form.reset();
    status.textContent = 'Vielen Dank! Ihre Bewerbung wurde gesendet.';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
</script>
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
