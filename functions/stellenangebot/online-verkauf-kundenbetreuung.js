const ACCESS_KEY = '22d33330-6e1b-4706-920c-6ae9ef01c109';

const title = 'Mitarbeiterin im Homeoffice – Online-Verkauf und Kundenbetreuung';

const description = 'Zur Unterstützung eines bestehenden Einzelhandels- und Online-Geschäfts wird eine zuverlässige Mitarbeiterin für Online-Verkauf und schriftliche Kundenbetreuung gesucht. 100 % Homeoffice deutschlandweit, flexible Zeiteinteilung. Aufgaben: Verkaufsanzeigen mit bereitgestellten Vorlagen erstellen, Kundenanfragen schriftlich beantworten und Interessentinnen begleiten. Keine Telefonate oder Kaltakquise. Smartphone, Tablet oder Computer mit Internetzugang erforderlich. Quereinstieg willkommen. Vergütung: 603 Euro monatliche Festvergütung plus 10 % Provision je erfolgreichem Verkauf. Mindestalter 18 Jahre.';

const pageUrl = 'https://homeoffice-teilzeit.pages.dev/stellenangebot/online-verkauf-kundenbetreuung';

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

export async function onRequestGet() {
  const jobPosting = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title,
    description,
    datePosted: '2026-11-29',
    employmentType: 'PART_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Lina Online Shop',
      sameAs: 'https://homeoffice-teilzeit.pages.dev/'
    },
    directApply: true,
    url: pageUrl,
    jobLocationType: 'TELECOMMUTE',
    applicantLocationRequirements: {
      '@type': 'Country',
      name: 'DE'
    }
  };

  const schema = JSON.stringify(jobPosting).replace(/</g, '\\u003c');

  const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="index,follow">
<meta name="description" content="${esc(title)} – 100 % Homeoffice deutschlandweit.">
<link rel="canonical" href="${pageUrl}">
<link rel="stylesheet" href="/style.css">
<title>${esc(title.length > 35 ? title.slice(0, 35).replace(/\s+\S*$/, '').trim() + '…' : title)} | Homeoffice-Teilzeit</title>
<script type="application/ld+json">${schema}<\/script>
</head>
<body>
<main style="max-width:850px;margin:35px auto;padding:20px">
<a href="/">← Zur Startseite</a>

<article style="background:white;border:1px solid #ddd;border-radius:14px;padding:24px">
<p><strong>Aktuelles Stellenangebot · 100 % Homeoffice · Deutschlandweit</strong></p>

<h1>${esc(title)}</h1>

<p>Zur Unterstützung meines bestehenden Einzelhandels- und Online-Geschäfts suche ich eine zuverlässige Mitarbeiterin für den Online-Verkauf und die schriftliche Kundenbetreuung.</p>

<p>Ich habe mir eine Community mit über 60.000 Followern aufgebaut und suche Unterstützung für die weitere Entwicklung meines Online-Geschäfts.</p>

<h2>Ihre Aufgaben</h2>
<ul>
<li>Verkaufsanzeigen mit bereitgestellten Vorlagen erstellen und veröffentlichen</li>
<li>Kundenanfragen schriftlich beantworten</li>
<li>Interessentinnen bei Produktfragen unterstützen</li>
<li>Nachrichten bearbeiten und Kaufinteressentinnen begleiten</li>
</ul>

<p>Texte, Produktbilder, Preise und Informationen werden bereitgestellt. Versand und Logistik übernehme ich. Keine Telefonate und keine Kaltakquise.</p>

<h2>Ihre Vergütung</h2>
<ul>
<li><strong>603 € monatliche Festvergütung</strong></li>
<li>Zusätzlich <strong>10 % Provision</strong> pro erfolgreich abgeschlossenem Verkauf</li>
<li><strong>300 € Sonderbonus</strong> bei drei erfolgreich abgeschlossenen Thermomix-TM7-Verkäufen</li>
</ul>

<h2>Das sollten Sie mitbringen</h2>
<ul>
<li>Mindestens 18 Jahre alt</li>
<li>Gute Deutschkenntnisse</li>
<li>Zuverlässige und sorgfältige Arbeitsweise</li>
<li>Smartphone, Tablet oder Computer mit Internetzugang</li>
</ul>

<p>Keine Vorkenntnisse erforderlich. Flexible Zeiteinteilung, keine festen täglichen Arbeitszeiten und keine festgelegte Mindeststundenzahl. Eine langfristige Zusammenarbeit ist erwünscht.</p>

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

    if (!response.ok || !result.success) {
      throw new Error('Bewerbung konnte nicht gesendet werden.');
    }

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
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
