import {json} from './_shared.js';

const SLUG = 'online-verkauf-kundenbetreuung';
const TITLE = 'Mitarbeiterin im Homeoffice – Online-Verkauf und Kundenbetreuung';
const DESCRIPTION = "Zur Unterstützung meines bestehenden Einzelhandels- und Online-Geschäfts suche ich eine zuverlässige und motivierte Mitarbeiterin, die mich beim Online-Verkauf und bei der schriftlichen Kundenbetreuung unterstützt.\n\nWenn Sie gerne mit Menschen kommunizieren, sorgfältig arbeiten und Freude am Umgang mit Kunden haben, könnte diese Tätigkeit gut zu Ihnen passen.\n\nÜber mich\nMein Name ist Lina. Ich bin gelernte Großhandelskauffrau und seit vielen Jahren im Online-Handel tätig. In dieser Zeit habe ich mir ein bestehendes Online-Geschäft sowie eine Community mit über 60.000 Followern aufgebaut.\nDa mein Geschäft weiter wächst, suche ich eine zuverlässige Mitarbeiterin, die mich langfristig im täglichen Online-Verkauf unterstützt.\n\nIhre Aufgaben\n- Verkaufsanzeigen mit fertigen Vorlagen erstellen und veröffentlichen\n- Kundenanfragen schriftlich und freundlich beantworten\n- Interessentinnen bei Fragen zu den Produkten weiterhelfen\n- Nachrichten bearbeiten und Kundenkontakte pflegen\n- Kaufinteressentinnen während des Kaufvorgangs begleiten\n\nWichtig: Alle Texte, Produktbilder, Preise und notwendigen Informationen stelle ich Ihnen zur Verfügung. Sie müssen keine eigenen Anzeigen oder Inhalte erstellen.\n\nIhre Vergütung\n- 603 € monatliche Festvergütung, unabhängig von der Anzahl der Verkäufe\n- Zusätzlich 10 % Provision für jeden erfolgreich abgeschlossenen Verkauf\n- 300 € Sonderbonus bei drei erfolgreich abgeschlossenen Thermomix-TM7-Verkäufen\n\nIhre Vorteile\n- 100 % Homeoffice – Sie können von überall in Deutschland arbeiten\n- Freie und flexible Zeiteinteilung\n- Keine festen täglichen Arbeitszeiten\n- Keine festgelegte Mindeststundenzahl\n- Keine Vorkenntnisse oder Berufserfahrung notwendig\n- Keine Telefonate oder Kaltakquise\n- Keine Investitions- oder Einstiegskosten\n- Alle benötigten Arbeitsmaterialien werden bereitgestellt\n- Versand und Logistik übernehme ich\n- Eine langfristige Zusammenarbeit ist erwünscht\n\nDas sollten Sie mitbringen\n- Sie sind mindestens 18 Jahre alt\n- Sie haben gute Deutschkenntnisse in Wort und Schrift\n- Sie kommunizieren freundlich und höflich mit Kunden\n- Sie arbeiten zuverlässig, sorgfältig und selbstständig\n- Sie besitzen ein Smartphone, Tablet oder einen Computer mit Internetzugang\n\nQuereinsteigerinnen sind herzlich willkommen. Die Tätigkeit eignet sich besonders für Personen, die flexibel von zu Hause aus arbeiten und sich etwas dazuverdienen möchten. Wichtiger als bisherige Berufserfahrung sind Motivation, Zuverlässigkeit und eine sorgfältige Arbeitsweise.\n\nBitte beachten Sie: Kundenanfragen sollten möglichst zeitnah beantwortet werden. Wie viel Zeit dafür benötigt wird, hängt von der Anzahl der eingehenden Nachrichten ab und kann deshalb nicht genau im Voraus festgelegt werden.\n\nInteresse geweckt?\nWenn Sie sich angesprochen fühlen und gerne mit mir zusammenarbeiten möchten, freue ich mich auf Ihre Nachricht. Ein unverbindliches Probearbeiten ist nach Absprache möglich.\nLiebe Grüße\nLina";
const OLD_DESCRIPTION = "Zur Unterstützung meines bestehenden Einzelhandels- und Online-Geschäfts suche ich eine zuverlässige Mitarbeiterin für den Online-Verkauf und die schriftliche Kundenbetreuung.\n\nÜber mich\nIch habe mir eine Community mit über 60.000 Followern aufgebaut und suche Unterstützung für die weitere Entwicklung meines Online-Geschäfts.\n\nIhre Aufgaben\n- Verkaufsanzeigen mit bereitgestellten Vorlagen erstellen und veröffentlichen\n- Kundenanfragen schriftlich beantworten\n- Interessentinnen bei Produktfragen unterstützen\n- Nachrichten bearbeiten und Kaufinteressentinnen begleiten\n\nDas bieten wir\n- 100 % Homeoffice – deutschlandweit\n- Flexible Zeiteinteilung\n- Keine festen täglichen Arbeitszeiten und keine festgelegte Mindeststundenzahl\n- Keine Telefonate oder Kaltakquise\n- Texte, Produktbilder, Preise und Informationen werden bereitgestellt\n- Versand und Logistik übernehme ich\n- Keine Investitions- oder Einstiegskosten\n- Quereinsteigerinnen willkommen\n\nIhre Vergütung\n- 603 € monatliche Festvergütung\n- Zusätzlich 10 % Provision pro erfolgreich abgeschlossenem Verkauf\n- 300 € Sonderbonus bei drei erfolgreich abgeschlossenen Thermomix-TM7-Verkäufen\n\nDas sollten Sie mitbringen\n- Mindestens 18 Jahre alt\n- Gute Deutschkenntnisse\n- Zuverlässige und sorgfältige Arbeitsweise\n- Smartphone, Tablet oder Computer mit Internetzugang\n\nKeine Vorkenntnisse erforderlich. Eine langfristige Zusammenarbeit ist erwünscht.";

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

    await env.DB.prepare(
      "UPDATE fixed_job_pages SET title=?,category=?,location=?,description=?,email=?,updated_at=datetime('now') WHERE slug=? AND description=?"
    ).bind(TITLE,'Stellenangebot','Deutschlandweit',DESCRIPTION,'lina.soung35@gmail.com',SLUG,OLD_DESCRIPTION).run();

    const item = await env.DB.prepare(
      'SELECT title,category,location,description,email FROM fixed_job_pages WHERE slug=?'
    ).bind(SLUG).first();

    if (!item) return json({error:'Anzeige nicht gefunden'},404);
    return json(item,200,{'Cache-Control':'no-store'});
  } catch (e) {
    return json({error:'Anzeige derzeit nicht verfügbar'},503);
  }
}
