import {json} from './_shared.js';

const SLUG = 'online-verkauf-kundenbetreuung';
const TITLE = 'Mitarbeiterin im Homeoffice – Online-Verkauf und Kundenbetreuung';
const DESCRIPTION = `Zur Unterstützung meines bestehenden Einzelhandels- und Online-Geschäfts suche ich eine zuverlässige Mitarbeiterin für den Online-Verkauf und die schriftliche Kundenbetreuung.

Über mich
Ich habe mir eine Community mit über 60.000 Followern aufgebaut und suche Unterstützung für die weitere Entwicklung meines Online-Geschäfts.

Ihre Aufgaben
- Verkaufsanzeigen mit bereitgestellten Vorlagen erstellen und veröffentlichen
- Kundenanfragen schriftlich beantworten
- Interessentinnen bei Produktfragen unterstützen
- Nachrichten bearbeiten und Kaufinteressentinnen begleiten

Das bieten wir
- 100 % Homeoffice – deutschlandweit
- Flexible Zeiteinteilung
- Keine festen täglichen Arbeitszeiten und keine festgelegte Mindeststundenzahl
- Keine Telefonate oder Kaltakquise
- Texte, Produktbilder, Preise und Informationen werden bereitgestellt
- Versand und Logistik übernehme ich
- Keine Investitions- oder Einstiegskosten
- Quereinsteigerinnen willkommen

Ihre Vergütung
- 603 € monatliche Festvergütung
- Zusätzlich 10 % Provision pro erfolgreich abgeschlossenem Verkauf
- 300 € Sonderbonus bei drei erfolgreich abgeschlossenen Thermomix-TM7-Verkäufen

Das sollten Sie mitbringen
- Mindestens 18 Jahre alt
- Gute Deutschkenntnisse
- Zuverlässige und sorgfältige Arbeitsweise
- Smartphone, Tablet oder Computer mit Internetzugang

Keine Vorkenntnisse erforderlich. Eine langfristige Zusammenarbeit ist erwünscht.`;

export async function onRequestGet({request,env}) {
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
        SLUG,TITLE,'Stellenangebot','Deutschlandweit',DESCRIPTION,'lina.soung35@gmail.com'
      ).run();

    const item = await env.DB.prepare(
      'SELECT title,category,location,description,email FROM fixed_job_pages WHERE slug=?'
    ).bind(SLUG).first();

    if (!item) return json({error:'Anzeige nicht gefunden'},404);
    return json(item,200,{'Cache-Control':'no-store'});
  } catch (e) {
    return json({error:'Anzeige derzeit nicht verfügbar'},503);
  }
}
