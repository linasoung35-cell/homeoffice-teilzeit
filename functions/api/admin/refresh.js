import {json, validSession} from '../_shared.js';

const INDEXNOW_KEY = '77f03a510991954c9665f318142f23f6';
const SITE = 'https://homeoffice-teilzeit.pages.dev';

async function notifyIndexNow(url) {
  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {'Content-Type': 'application/json; charset=utf-8'},
      body: JSON.stringify({host:'homeoffice-teilzeit.pages.dev',key:INDEXNOW_KEY,keyLocation:`${SITE}/${INDEXNOW_KEY}.txt`,urlList:[url]})
    });
  } catch (error) {}
}

export async function onRequestPost({request,env}) {
  if (!await validSession(request,env.SESSION_SECRET)) return json({error:'Nicht angemeldet'},401);
  try {
    const {id} = await request.json();
    const rawId = String(id || '');
    let url;
    if (rawId.startsWith('fixed:')) {
      const slug = rawId.slice(6);
      if (!['online-angebotsbetreuung','verkaufsbetreuung-flexibel','online-verkauf-kundenbetreuung'].includes(slug)) return json({error:'Ungültige Anzeige'},400);
      const result = await env.DB.prepare("UPDATE fixed_job_pages SET updated_at=datetime('now') WHERE slug=?").bind(slug).run();
      if (!result.meta?.changes) return json({error:'Anzeige nicht gefunden'},404);
      url = `${SITE}/stellenangebot/${slug}`;
    } else {
      const numericId = Number(rawId);
      if (!Number.isInteger(numericId) || numericId < 1) return json({error:'Ungültige Anzeige'},400);
      try { await env.DB.prepare("ALTER TABLE listings ADD COLUMN updated_at TEXT").run(); } catch (e) {}
      const result = await env.DB.prepare("UPDATE listings SET updated_at=datetime('now') WHERE id=? AND status='approved'").bind(numericId).run();
      if (!result.meta?.changes) return json({error:'Freigegebene Anzeige nicht gefunden'},404);
      url = `${SITE}/stellenangebot/${numericId}`;
    }
    await notifyIndexNow(url);
    return json({ok:true});
  } catch (e) { return json({error:'Anzeige konnte nicht aktualisiert werden'},503); }
}