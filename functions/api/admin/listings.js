import {json, validSession} from '../_shared.js';

export async function onRequestGet({request,env}) {
  if (!await validSession(request,env.SESSION_SECRET)) {
    return json({error:'Nicht angemeldet'},401);
  }

  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS job_page_views (page_key TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0)").run();
    const {results=[]} = await env.DB.prepare(
      "SELECT l.*,COALESCE(v.views,CASE WHEN l.is_primary=1 THEN (SELECT views FROM job_page_views WHERE page_key='primary') ELSE 0 END) AS views FROM listings l LEFT JOIN job_page_views v ON v.page_key='job:' || l.id WHERE l.status IN ('pending','approved') ORDER BY l.created_at ASC"
    ).all();

    return json({items:results});
  } catch(e) {
    return json({error:'Datenbankfehler'},503);
  }
}
