import {json, validSession} from '../_shared.js';

const FIXED_SLUG = 'online-angebotsbetreuung';
const FIXED_TITLE = 'Mitarbeiter/in (m/w/d) für Online-Angebotsbetreuung – 100 % Homeoffice';
const FIXED_DESCRIPTION_OLD = `Kurzbeschreibung
Wir suchen zuverlässige Unterstützung für die Betreuung unserer Online-Angebote und die schriftliche Kundenkommunikation. Der Schwerpunkt liegt auf Kundenanfragen, Interessentenbetreuung und der Unterstützung bei der Kauf- und Bestellabwicklung.

Aufgaben
- Schriftliche Beantwortung eingehender Kundenanfragen
- Betreuung von Interessenten bei Produktfragen
- Unterstützung bei Kauf- und Bestellabwicklung
- Pflege und Aktualisierung von Online-Angeboten
- Weitergabe bereitgestellter Produktinformationen

Das bieten wir
- 100 % Homeoffice – deutschlandweit
- Flexible Zeiteinteilung, besonders nachmittags und abends
- Gut neben einem Hauptberuf ausübbar
- Keine Mindeststunden und kein Mindestverkauf
- Keine Investitionskosten, Gebühren oder Startkapital
- Ein Smartphone mit Internetzugang reicht aus
- Keine Telefonate und keine Kaltakquise; Kommunikation schriftlich
- Produktinformationen, Bilder und Vorlagen werden gestellt
- Versand, Lagerhaltung und Logistik übernehmen wir

Vergütung
1.500 € monatliches Pauschalhonorar plus 10 % Provision für jeden erfolgreich vermittelten Verkauf.

Hinweis
Die Tätigkeit ist als Minijob vorgesehen. Die monatliche Festvergütung beträgt 603 €; zusätzlich wird eine Provision von 10 % je erfolgreich abgeschlossenem Verkauf gezahlt.`;
const FIXED_DESCRIPTION = `Kurzbeschreibung
Wir suchen zuverlässige Unterstützung für die Betreuung unserer Online-Angebote und die schriftliche Kundenkommunikation. Der Schwerpunkt liegt auf Kundenanfragen, Interessentenbetreuung und der Unterstützung bei der Kauf- und Bestellabwicklung.

Aufgaben
- Schriftliche Beantwortung eingehender Kundenanfragen
- Betreuung von Interessenten bei Produktfragen
- Unterstützung bei Kauf- und Bestellabwicklung
- Pflege und Aktualisierung von Online-Angeboten
- Weitergabe bereitgestellter Produktinformationen

Das bieten wir
- 100 % Homeoffice – deutschlandweit
- Flexible Zeiteinteilung, besonders nachmittags und abends
- Gut neben einem Hauptberuf ausübbar
- Keine Mindeststunden und kein Mindestverkauf
- Keine Investitionskosten, Gebühren oder Startkapital
- Ein Smartphone mit Internetzugang reicht aus
- Keine Telefonate und keine Kaltakquise; Kommunikation schriftlich
- Produktinformationen, Bilder und Vorlagen werden gestellt
- Versand, Lagerhaltung und Logistik übernehmen wir

Vergütung
603 € monatliche Festvergütung plus 10 % Provision für jeden erfolgreich abgeschlossenen Verkauf.

Hinweis
Die Tätigkeit ist als Minijob vorgesehen. Die monatliche Festvergütung beträgt 603 €; zusätzlich wird eine Provision von 10 % je erfolgreich abgeschlossenem Verkauf gezahlt.`;


const SECOND_FIXED_SLUG = 'verkaufsbetreuung-flexibel';
const THIRD_FIXED_SLUG = 'online-verkauf-kundenbetreuung';
const THIRD_FIXED_TITLE = 'Mitarbeiterin im Homeoffice – Online-Verkauf und Kundenbetreuung';
const THIRD_FIXED_DESCRIPTION_OLD = "Zur Unterstützung meines bestehenden Einzelhandels- und Online-Geschäfts suche ich eine zuverlässige Mitarbeiterin für den Online-Verkauf und die schriftliche Kundenbetreuung.\n\nÜber mich\nIch habe mir eine Community mit über 60.000 Followern aufgebaut und suche Unterstützung für die weitere Entwicklung meines Online-Geschäfts.\n\nIhre Aufgaben\n- Verkaufsanzeigen mit bereitgestellten Vorlagen erstellen und veröffentlichen\n- Kundenanfragen schriftlich beantworten\n- Interessentinnen bei Produktfragen unterstützen\n- Nachrichten bearbeiten und Kaufinteressentinnen begleiten\n\nDas bieten wir\n- 100 % Homeoffice – deutschlandweit\n- Flexible Zeiteinteilung\n- Keine festen täglichen Arbeitszeiten und keine festgelegte Mindeststundenzahl\n- Keine Telefonate oder Kaltakquise\n- Texte, Produktbilder, Preise und Informationen werden bereitgestellt\n- Versand und Logistik übernehme ich\n- Keine Investitions- oder Einstiegskosten\n- Quereinsteigerinnen willkommen\n\nIhre Vergütung\n- 603 € monatliche Festvergütung\n- Zusätzlich 10 % Provision pro erfolgreich abgeschlossenem Verkauf\n- 300 € Sonderbonus bei drei erfolgreich abgeschlossenen Thermomix-TM7-Verkäufen\n\nDas sollten Sie mitbringen\n- Mindestens 18 Jahre alt\n- Gute Deutschkenntnisse\n- Zuverlässige und sorgfältige Arbeitsweise\n- Smartphone, Tablet oder Computer mit Internetzugang\n\nKeine Vorkenntnisse erforderlich. Eine langfristige Zusammenarbeit ist erwünscht.";
const THIRD_FIXED_DESCRIPTION = "Zur Unterstützung meines bestehenden Einzelhandels- und Online-Geschäfts suche ich eine zuverlässige und motivierte Mitarbeiterin, die mich beim Online-Verkauf und bei der schriftlichen Kundenbetreuung unterstützt.\n\nWenn Sie gerne mit Menschen kommunizieren, sorgfältig arbeiten und Freude am Umgang mit Kunden haben, könnte diese Tätigkeit gut zu Ihnen passen.\n\nÜber mich\nMein Name ist Lina. Ich bin gelernte Großhandelskauffrau und seit vielen Jahren im Online-Handel tätig. In dieser Zeit habe ich mir ein bestehendes Online-Geschäft sowie eine Community mit über 60.000 Followern aufgebaut.\nDa mein Geschäft weiter wächst, suche ich eine zuverlässige Mitarbeiterin, die mich langfristig im täglichen Online-Verkauf unterstützt.\n\nIhre Aufgaben\n- Verkaufsanzeigen mit fertigen Vorlagen erstellen und veröffentlichen\n- Kundenanfragen schriftlich und freundlich beantworten\n- Interessentinnen bei Fragen zu den Produkten weiterhelfen\n- Nachrichten bearbeiten und Kundenkontakte pflegen\n- Kaufinteressentinnen während des Kaufvorgangs begleiten\n\nWichtig: Alle Texte, Produktbilder, Preise und notwendigen Informationen stelle ich Ihnen zur Verfügung. Sie müssen keine eigenen Anzeigen oder Inhalte erstellen.\n\nIhre Vergütung\n- 603 € monatliche Festvergütung, unabhängig von der Anzahl der Verkäufe\n- Zusätzlich 10 % Provision für jeden erfolgreich abgeschlossenen Verkauf\n- 300 € Sonderbonus bei drei erfolgreich abgeschlossenen Thermomix-TM7-Verkäufen\n\nIhre Vorteile\n- 100 % Homeoffice – Sie können von überall in Deutschland arbeiten\n- Freie und flexible Zeiteinteilung\n- Keine festen täglichen Arbeitszeiten\n- Keine festgelegte Mindeststundenzahl\n- Keine Vorkenntnisse oder Berufserfahrung notwendig\n- Keine Telefonate oder Kaltakquise\n- Keine Investitions- oder Einstiegskosten\n- Alle benötigten Arbeitsmaterialien werden bereitgestellt\n- Versand und Logistik übernehme ich\n- Eine langfristige Zusammenarbeit ist erwünscht\n\nDas sollten Sie mitbringen\n- Sie sind mindestens 18 Jahre alt\n- Sie haben gute Deutschkenntnisse in Wort und Schrift\n- Sie kommunizieren freundlich und höflich mit Kunden\n- Sie arbeiten zuverlässig, sorgfältig und selbstständig\n- Sie besitzen ein Smartphone, Tablet oder einen Computer mit Internetzugang\n\nQuereinsteigerinnen sind herzlich willkommen. Die Tätigkeit eignet sich besonders für Personen, die flexibel von zu Hause aus arbeiten und sich etwas dazuverdienen möchten. Wichtiger als bisherige Berufserfahrung sind Motivation, Zuverlässigkeit und eine sorgfältige Arbeitsweise.\n\nBitte beachten Sie: Kundenanfragen sollten möglichst zeitnah beantwortet werden. Wie viel Zeit dafür benötigt wird, hängt von der Anzahl der eingehenden Nachrichten ab und kann deshalb nicht genau im Voraus festgelegt werden.\n\nInteresse geweckt?\nWenn Sie sich angesprochen fühlen und gerne mit mir zusammenarbeiten möchten, freue ich mich auf Ihre Nachricht. Ein unverbindliches Probearbeiten ist nach Absprache möglich.\nLiebe Grüße\nLina";
const SECOND_FIXED_TITLE = 'Mitarbeiter/in (m/w/d) für Verkaufsbetreuung – 100 % Homeoffice';
const SECOND_FIXED_DESCRIPTION_OLD = `Kurzbeschreibung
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
1.500 € monatliches Pauschalhonorar plus 10 % Provision pro erfolgreich vermitteltem Artikel.

Hinweis
Das Pauschalhonorar und die Provision verstehen sich vor persönlichen Steuern und Abgaben. Die konkrete selbstständige Zusammenarbeit wird vertraglich geregelt.`;
const SECOND_FIXED_DESCRIPTION = `Kurzbeschreibung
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
603 € monatliche Festvergütung plus 10 % Provision pro erfolgreich abgeschlossenem Verkauf.

Hinweis
Die Tätigkeit ist als Minijob vorgesehen.`;

async function ensureFixedListing(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS fixed_job_pages (
    slug TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    description TEXT NOT NULL,
    email TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`).run();

  await env.DB.prepare("UPDATE fixed_job_pages SET description=?,updated_at=datetime('now') WHERE slug=? AND description=?")
    .bind(FIXED_DESCRIPTION,FIXED_SLUG,FIXED_DESCRIPTION_OLD).run();
  await env.DB.prepare("UPDATE fixed_job_pages SET description=?,updated_at=datetime('now') WHERE slug=? AND description=?")
    .bind(SECOND_FIXED_DESCRIPTION,SECOND_FIXED_SLUG,SECOND_FIXED_DESCRIPTION_OLD).run();

  await env.DB.prepare(`INSERT OR IGNORE INTO fixed_job_pages
    (slug,title,category,location,description,email)
    VALUES (?,?,?,?,?,?)`).bind(
      FIXED_SLUG,
      FIXED_TITLE,
      'Stellenangebot',
      'Deutschlandweit',
      FIXED_DESCRIPTION,
      'lina.soung35@gmail.com'
    ).run();

  await env.DB.prepare(`INSERT OR IGNORE INTO fixed_job_pages
    (slug,title,category,location,description,email)
    VALUES (?,?,?,?,?,?)`).bind(
      SECOND_FIXED_SLUG,
      SECOND_FIXED_TITLE,
      'Stellenangebot',
      'Deutschlandweit',
      SECOND_FIXED_DESCRIPTION,
      'lina.soung35@gmail.com'
    ).run();

  await env.DB.prepare(
    "UPDATE fixed_job_pages SET title=?,category=?,location=?,description=?,email=?,updated_at=datetime('now') WHERE slug=? AND description=?"
  ).bind(THIRD_FIXED_TITLE,'Stellenangebot','Deutschlandweit',THIRD_FIXED_DESCRIPTION,'lina.soung35@gmail.com',THIRD_FIXED_SLUG,THIRD_FIXED_DESCRIPTION_OLD).run();

  await env.DB.prepare(`INSERT OR IGNORE INTO fixed_job_pages
    (slug,title,category,location,description,email)
    VALUES (?,?,?,?,?,?)`).bind(
      THIRD_FIXED_SLUG,
      THIRD_FIXED_TITLE,
      'Stellenangebot',
      'Deutschlandweit',
      THIRD_FIXED_DESCRIPTION,
      'lina.soung35@gmail.com'
    ).run();
}

export async function onRequestGet({request,env}) {
  if (!await validSession(request,env.SESSION_SECRET)) {
    return json({error:'Nicht angemeldet'},401);
  }

  try {
    await ensureFixedListing(env);
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS job_page_views (page_key TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0)").run();

    const {results=[]} = await env.DB.prepare(
      "SELECT l.*,COALESCE(v.views,CASE WHEN l.is_primary=1 THEN (SELECT views FROM job_page_views WHERE page_key='primary') ELSE 0 END) AS views FROM listings l LEFT JOIN job_page_views v ON v.page_key='job:' || l.id WHERE l.status IN ('pending','approved') ORDER BY l.created_at ASC"
    ).all();

    const {results:fixedRows=[]} = await env.DB.prepare(
      "SELECT slug,title,category,location,description,email FROM fixed_job_pages WHERE slug IN (?,?,?) ORDER BY slug"
    ).bind(FIXED_SLUG,SECOND_FIXED_SLUG,THIRD_FIXED_SLUG).all();

    const fixedItems = await Promise.all(fixedRows.map(async fixed => {
      const viewRow = await env.DB.prepare(
        "SELECT views FROM job_page_views WHERE page_key=?"
      ).bind(fixed.slug).first();
      return {
        ...fixed,
        id: 'fixed:' + fixed.slug,
        status: 'approved',
        is_primary: 0,
        is_fixed: 1,
        views: viewRow?.views || 0
      };
    }));

    const items = [...results,...fixedItems];

    return json({items});
  } catch(e) {
    return json({error:'Datenbankfehler'},503);
  }
}
