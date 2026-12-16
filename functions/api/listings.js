import {json} from './_shared.js';

function normalizePay(value) {
  return String(value ?? '')
    .replace(/1[.,]?500\s*€/gi, '603 €')
    .replace(/1500\s*€/gi, '603 €')
    .replace(/monatliches Netto-Festgehalt/gi, 'monatliche Festvergütung')
    .replace(/monatliches Festgehalt/gi, 'monatliche Festvergütung')
    .replace(/monatliches Honorar/gi, 'monatliche feste Vergütung');
}

function normalizeListing(row) {
  return row ? {...row, description: normalizePay(row.description)} : row;
}

export async function onRequestGet({env}) {
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS job_page_views (page_key TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0)").run();
    const primary = await env.DB.prepare(
      "SELECT l.id,l.title,l.category,l.location,l.description,l.email,l.created_at,COALESCE(v.views,0) AS views FROM listings l LEFT JOIN job_page_views v ON v.page_key='primary' WHERE l.status='approved' AND l.is_primary=1 LIMIT 1"
    ).first();

    const {results=[]} = await env.DB.prepare(
      "SELECT l.id,l.title,l.category,l.location,l.description,l.email,l.created_at,COALESCE(v.views,0) AS views FROM listings l LEFT JOIN job_page_views v ON v.page_key='job:' || l.id WHERE l.status='approved' AND l.is_primary=0 ORDER BY l.created_at DESC LIMIT 100"
    ).all();

    return json({
      primary: normalizeListing(primary),
      items: results.map(normalizeListing)
    });
  } catch(e) {
    return json({error:'Datenbank noch nicht eingerichtet'},503);
  }
}
