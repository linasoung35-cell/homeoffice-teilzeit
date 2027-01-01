const ACCESS_KEY = '22d33330-6e1b-4706-920c-6ae9ef01c109';

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function hideEmails(value) {
  return String(value ?? '').replace(
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,
    '[E-Mail-Adresse ausgeblendet]'
  );
}

function normalizePay(value) {
  return String(value ?? '')
    .replace(/1[.,]?500\s*€/gi, '603 €')
    .replace(/1500\s*€/gi, '603 €')
    .replace(/monatliches Festgehalt/gi, 'monatliche feste Vergütung')
    .replace(/monatliches Honorar/gi, 'monatliche feste Vergütung');
}

function dedupeParagraphs(value) {
  const parts = String(value ?? '').split(/\n\s*\n/);
  const seen = new Set();
  return parts.filter(part => {
    const key = part.trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).join('\n\n');
}

function response(html, status = 200) {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=UTF-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

export async function onRequestGet({ env, params }) {
  const id = Number(params.id);

  if (!Number.isInteger(id) || id < 1) {
    return response('<h1>Stellenanzeige nicht gefunden</h1>', 404);
  }

  try {
    let job;
    try {
      job = await env.DB.prepare(
        `SELECT id, title, category, location, description,
                created_at, updated_at
         FROM listings WHERE id = ? AND status = 'approved' LIMIT 1`
      ).bind(id).first();
    } catch (columnError) {
      job = await env.DB.prepare(
        `SELECT id, title, category, location, description,
                created_at
         FROM listings WHERE id = ? AND status = 'approved' LIMIT 1`
      ).bind(id).first();
    }

    if (!job) {
      return response('<h1>Stellenanzeige nicht gefunden</h1>', 404);
    }

    const title = String(job.title || '');
    const seoTitle = ({
      2: 'Online-Verkauf im Homeoffice',
      6: 'Kundenservice im Homeoffice',
      7: 'Online-Verkauf und Kundenbetreuung',
      8: 'Digitale Auftragsbearbeitung im Homeoffice',
      9: 'Produktrecherche und Angebotsvergleich',
      10: 'Kundenbetreuung im Homeoffice'
    })[id] || title;
    const location = String(job.location || '');
    const expandedDescription = ({
      7: `Für die Unterstützung im digitalen Verkauf werden eingehende schriftliche Anfragen zu ausgewählten Haushalts- und Alltagsprodukten bearbeitet. Du nutzt die bereitgestellten Produktinformationen, Preise, Bilder und Textvorlagen, um Interessenten verständlich über die angebotenen Artikel zu informieren. Du beantwortest Nachrichten, greifst offene Produktfragen auf und begleitest Interessenten im schriftlichen Austausch bis zu ihrer Kaufentscheidung. Dabei ist eine sorgfältige und freundliche Kommunikation wichtig.

Die Tätigkeit findet vollständig im Homeoffice statt und kann deutschlandweit mit flexibler Zeiteinteilung ausgeübt werden. Die benötigten Informationen und Vorlagen werden zur Verfügung gestellt. Telefonate oder Kaltakquise gehören ausdrücklich nicht zu den Aufgaben. Lagerhaltung, Verpackung, Versand und die weitere Logistik werden vom Unternehmen übernommen.

Die Aufgabe eignet sich für Personen, die gerne schriftlich kommunizieren, Informationen zuverlässig weitergeben und selbstständig am Computer, Tablet oder Smartphone arbeiten.

Vergütung
603 € monatliche Festvergütung plus 10 % Verkaufsprovision.`,
      8: `Für die digitale Auftragsbearbeitung werden eingehende Bestellinformationen und schriftliche Kundenanliegen übersichtlich vorbereitet. Du sichtest die übermittelten Angaben, prüfst sie auf erkennbare Vollständigkeit und hältst fehlende oder unklare Informationen fest. Bei Rückfragen oder besonderen Anliegen leitest du die Informationen an die zuständige Stelle weiter. Außerdem unterstützt du dabei, den schriftlichen Überblick über offene Vorgänge zu behalten.

Die Arbeit erfolgt vollständig im Homeoffice und deutschlandweit mit flexibler Zeiteinteilung. Erforderliche Informationen und Vorlagen werden bereitgestellt. Es handelt sich um eine organisatorische und digitale Unterstützung: Lagerarbeit, Verpacken und Versand gehören nicht zu dieser Tätigkeit und werden vom Unternehmen übernommen.

Wichtig sind eine sorgfältige Arbeitsweise, ein guter schriftlicher Umgang mit Informationen und Zuverlässigkeit bei der Bearbeitung übermittelter Angaben. Die Tätigkeit kann mit einem geeigneten Smartphone, Tablet oder Computer und Internetzugang ausgeführt werden.

Vergütung
603 € monatliche Festvergütung plus 10 % Provision.`,
      9: `Bei dieser Tätigkeit unterstützt du die Vorbereitung und Pflege von Online-Angeboten durch strukturierte Produktrecherche. Du sammelst öffentlich zugängliche Informationen zu Produkten, vergleichst die angegebenen Eigenschaften und hältst wichtige Angebotsdetails übersichtlich fest. Dazu gehört, Informationen aus unterschiedlichen Produktdarstellungen zusammenzutragen, Unterschiede nachvollziehbar zu dokumentieren und die Ergebnisse anhand der bereitgestellten Vorlagen aufzubereiten.

Die Tätigkeit erfolgt vollständig im Homeoffice und kann deutschlandweit mit flexibler Zeiteinteilung ausgeübt werden. Benötigte Informationen, Vorgaben und Vorlagen werden bereitgestellt. Im Mittelpunkt steht die sorgfältige digitale Recherche und Dokumentation; ein telefonischer Vertrieb oder eine Kaltakquise sind nicht Bestandteil der Aufgabe.

Geeignet ist die Tätigkeit für Personen, die aufmerksam recherchieren, Angaben vergleichen und Informationen verständlich sowie ordentlich festhalten können. Gearbeitet werden kann mit einem Smartphone, Tablet oder Computer und Internetzugang.

Vergütung
603 € monatliche Festvergütung plus 10 % Provision.`
    })[id] || job.description || '';
    const description = dedupeParagraphs(normalizePay(hideEmails(expandedDescription)));
    const pageUrl =
      'https://homeoffice-teilzeit.pages.dev/stellenangebot/' +
      job.id;

    const created = String(job.created_at || '');
    const parsedDate = new Date(
      created.includes('T') ? created : created.replace(' ', 'T') + 'Z'
    );

    const datePosted = Number.isNaN(parsedDate.getTime())
      ? null
      : parsedDate.toISOString().slice(0, 10);

    // Homeoffice auch in Titel und Beschreibung erkennen
    const isRemote =
      /homeoffice|home-office|remote|deutschlandweit/i.test(
        [title, location, description].join(' ')
      );

    const updatedRaw = String(job.updated_at || '');
    const updatedParsed = updatedRaw ? new Date(updatedRaw.includes('T') ? updatedRaw : updatedRaw.replace(' ', 'T') + 'Z') : null;
    const dateModified = updatedParsed && !Number.isNaN(updatedParsed.getTime()) ? updatedParsed.toISOString().slice(0, 10) : null;

    const jobPosting = {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title,
      description,
      ...(datePosted ? { datePosted } : {}),
      ...(dateModified ? { dateModified } : {}),
      employmentType: (() => {
        const employmentText = [title, job.category, description].join(' ');
        if (/freie Mitarbeit|freiberuf|selbstständig|selbststaendig|honorar|freelance/i.test(employmentText)) return 'CONTRACTOR';
        if (/vollzeit|full[ -]?time/i.test(employmentText)) return 'FULL_TIME';
        if (/praktikum|internship|ausbildung/i.test(employmentText)) return 'INTERN';
        if (/befristet|temporary/i.test(employmentText)) return 'TEMPORARY';
        if (/minijob|teilzeit|part[ -]?time/i.test(employmentText)) return 'PART_TIME';
        return 'OTHER';
      })(),
      ...(/603\s*€\s*(?:monatliche|monatlich)/i.test([title, description].join(' ')) ? {
        baseSalary: {
          '@type': 'MonetaryAmount',
          currency: 'EUR',
          value: { '@type': 'QuantitativeValue', value: 603, unitText: 'MONTH' }
        }
      } : {}),
      hiringOrganization: {
        '@type': 'Organization',
        name: 'Homeoffice-Teilzeit',
        sameAs: 'https://homeoffice-teilzeit.pages.dev/'
      },
      directApply: true,
      url: pageUrl
    };

    if (isRemote) {
      jobPosting.jobLocationType = 'TELECOMMUTE';
      jobPosting.applicantLocationRequirements = {
        '@type': 'Country',
        name: 'Germany'
      };
    }

    const schema = JSON.stringify(jobPosting)
      .replace(/</g, '\\u003c');

    const html = `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="index,follow">
  <meta name="description" content="${esc(description.slice(0,155))}">
  <link rel="canonical" href="${pageUrl}">
  <link rel="stylesheet" href="/style.css">
  <title>${esc(seoTitle)} | Homeoffice-Teilzeit</title>
  <script type="application/ld+json">${schema}</script>
  <style>
    body {
      font-family: system-ui, sans-serif;
      margin: 0;
      padding: 20px;
      color: #242424;
    }
    main {
      max-width: 850px;
      margin: 35px auto;
    }
    .job-card {
      background: white;
      border: 1px solid #ddd;
      border-radius: 14px;
      padding: 24px;
    }
    .description {
      line-height: 1.7;
      margin-top: 24px;
    }
    .contact-form {
      margin-top: 28px;
      padding: 20px;
      background: #faf8f3;
      border: 1px solid #e5dfd2;
      border-radius: 12px;
    }
    label {
      display: block;
      margin: 14px 0;
      font-weight: 600;
    }
    input, textarea {
      display: block;
      box-sizing: border-box;
      width: 100%;
      padding: 12px;
      margin-top: 6px;
      border: 1px solid #ccc;
      border-radius: 7px;
      font: inherit;
    }
    textarea { min-height: 130px; }
    button {
      padding: 12px 20px;
      border: 0;
      border-radius: 7px;
      background: #222;
      color: white;
      cursor: pointer;
      font: inherit;
    }
    .status { margin-top: 12px; }
  </style>
</head>
<body>
<main>
  <a href="/">← Zur Startseite</a>
  <article class="job-card">
    <p><strong>Aktuelles Stellenangebot</strong></p>
    <h1>${esc(title)}</h1>
    <p><strong>${esc(job.category)}</strong> · ${esc(location)}</p>${dateModified ? `<p class="last-updated">Zuletzt aktualisiert am ${esc(new Date(dateModified + 'T00:00:00Z').toLocaleDateString('de-DE'))}</p>` : ''}<p class="job-view-counter">Aufrufe: <strong id="jobViewCount">…</strong></p>
    <div class="description">${esc(description).replace(/\r?\n/g, '<br>')}</div>

    <form class="contact-form" id="application-form">
      <h2>Jetzt bewerben</h2>
      <input type="hidden" name="access_key" value="${ACCESS_KEY}">
      <input type="hidden" name="subject" value="${esc('Bewerbung: ' + title)}">

      <label>Dein Name *
        <input name="name" required maxlength="120">
      </label>

      <label>Deine E-Mail-Adresse *
        <input name="email" type="email" required maxlength="254">
      </label>

      <label>Deine Nachricht *
        <textarea name="message" required maxlength="5000"></textarea>
      </label>

      <button type="submit">Bewerbung senden</button>
      <p class="status" id="form-status" role="status"></p>
    </form>
  </article>
</main>

<script>
document.getElementById('application-form').addEventListener('submit', async event => {
  event.preventDefault();

  const form = event.target;
  const button = form.querySelector('button');
  const status = document.getElementById('form-status');

  button.disabled = true;
  status.textContent = 'Bewerbung wird gesendet …';

  try {
    const result = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: new FormData(form)
    });

    const data = await result.json();

    if (!result.ok || !data.success) {
      throw new Error('Bewerbung konnte nicht gesendet werden.');
    }

    form.reset();
    status.textContent = 'Vielen Dank! Deine Bewerbung wurde gesendet.';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
</script>
<script>(async()=>{const el=document.getElementById('jobViewCount');try{const r=await fetch('/api/visitor-count?jobId=' + ${job.id},{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json();el.textContent=Number(d.count).toLocaleString('de-DE')}catch(e){el.textContent='–'}})();</script></body>
</html>`;

    return response(html);

  } catch (error) {
    return response('<h1>Stellenanzeige momentan nicht verfügbar</h1>', 503);
  }
}
