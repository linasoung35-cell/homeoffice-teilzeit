export async function onRequestGet({ env }) {
  const json = (data, status = 200) => new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'Cache-Control': 'no-store'
    }
  });

  if (!env.DB) return json({ error: 'Datenbankbindung DB fehlt.' }, 503);

  try {
    await env.DB.prepare(
      'CREATE TABLE IF NOT EXISTS sitemap_request_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, requested_at TEXT NOT NULL, user_agent TEXT NOT NULL, status INTEGER NOT NULL)'
    ).run();
    const { results = [] } = await env.DB.prepare(
      'SELECT requested_at, user_agent, status FROM sitemap_request_logs ORDER BY id DESC LIMIT 30'
    ).all();
    return json({
      purpose: 'Diagnose der Sitemap-Aufrufe; keine IP-Adressen werden gespeichert.',
      count: results.length,
      requests: results
    });
  } catch (error) {
    return json({ error: 'Diagnosedaten derzeit nicht verfügbar.' }, 503);
  }
}
