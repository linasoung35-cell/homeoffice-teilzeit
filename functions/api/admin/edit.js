import {json, validSession} from '../_shared.js';

const INDEXNOW_KEY = '77f03a510991954c9665f318142f23f6';
const SITE = 'https://homeoffice-teilzeit.pages.dev';
const FIXED_ID = 'fixed:online-angebotsbetreuung';
const FIXED_SLUG = 'online-angebotsbetreuung';
const SECOND_FIXED_ID = 'fixed:verkaufsbetreuung-flexibel';
const SECOND_FIXED_SLUG = 'verkaufsbetreuung-flexibel';
const THIRD_FIXED_ID = 'fixed:online-verkauf-kundenbetreuung';
const THIRD_FIXED_SLUG = 'online-verkauf-kundenbetreuung';

async function notifyIndexNow(url) {
  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {'Content-Type': 'application/json; charset=utf-8'},
      body: JSON.stringify({
        host: 'homeoffice-teilzeit.pages.dev',
        key: INDEXNOW_KEY,
        keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`,
        urlList: [url]
      })
    });
  } catch (error) {
    // IndexNow is best-effort; saving an edit must still succeed.
  }
}

export async function onRequestPost({request,env}) {
  if (!await validSession(request,env.SESSION_SECRET)) {
    return json({error:'Nicht angemeldet'},401);
  }

  try {
    const x = await request.json();
    const rawId = String(x.id ?? '');
    const title = String(x.title || '').trim();
    const category = String(x.category || '').trim();
    const location = String(x.location || '').trim();
    const description = String(x.description || '').trim();
    const email = String(x.email || '').trim();

    if (
      title.length < 4 || title.length > 150 ||
      !category || category.length > 100 ||
      location.length < 2 || location.length > 100 ||
      description.length < 20 || description.length > 5000 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254
    ) {
      return json({error:'Bitte prüfe die Pflichtfelder und Mindestlängen.'},400);
    }

    if (rawId === FIXED_ID || rawId === SECOND_FIXED_ID || rawId === THIRD_FIXED_ID) {
      const targetSlug = rawId === FIXED_ID ? FIXED_SLUG : (rawId === SECOND_FIXED_ID ? SECOND_FIXED_SLUG : THIRD_FIXED_SLUG);
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS fixed_job_pages (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT NOT NULL,
        email TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`).run();

      const result = await env.DB.prepare(
        `UPDATE fixed_job_pages
         SET title=?,category=?,location=?,description=?,email=?,updated_at=datetime('now')
         WHERE slug=?`
      ).bind(title,category,location,description,email,targetSlug).run();

      if (!result.meta || result.meta.changes === 0) {
        return json({error:'Anzeige nicht gefunden. Bitte Adminliste neu laden.'},404);
      }

      await notifyIndexNow(`${SITE}/stellenangebot/${targetSlug}`);
      return json({ok:true});
    }

    const id = Number(rawId);
    if (!Number.isInteger(id) || id < 1) {
      return json({error:'Ungültige Anzeige'},400);
    }

    const current = await env.DB.prepare(
      'SELECT status FROM listings WHERE id=?'
    ).bind(id).first();

    if (!current || !['pending','approved'].includes(current.status)) {
      return json({error:'Anzeige nicht gefunden oder nicht bearbeitbar'},404);
    }

    const result = await env.DB.prepare(
      `UPDATE listings
       SET title=?, category=?, location=?, description=?, email=?
       WHERE id=? AND status IN ('pending','approved')`
    ).bind(title,category,location,description,email,id).run();

    if (!result.meta || result.meta.changes === 0) {
      return json({error:'Anzeige nicht gefunden oder nicht bearbeitbar'},404);
    }

    if (current.status === 'approved') {
      await notifyIndexNow(`${SITE}/stellenangebot/${id}`);
    }

    return json({ok:true});
  } catch(e) {
    return json({error:'Speichern derzeit nicht möglich'},503);
  }
}
