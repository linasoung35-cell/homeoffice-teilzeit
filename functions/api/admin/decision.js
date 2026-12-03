import {json, validSession} from '../_shared.js';

const INDEXNOW_KEY = '77f03a510991954c9665f318142f23f6';
const SITE = 'https://homeoffice-teilzeit.pages.dev';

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
    // IndexNow is best-effort; publishing decisions must still succeed.
  }
}

export async function onRequestPost({request,env}) {
  if (!await validSession(request,env.SESSION_SECRET)) {
    return json({error:'Nicht angemeldet'},401);
  }

  try {
    const x = await request.json();
    const id = Number(x.id);
    const action = String(x.action || '');

    if (!Number.isInteger(id) || id < 1) {
      return json({error:'Ungültige Anzeige'},400);
    }

    if (!['approve','reject','delete'].includes(action)) {
      return json({error:'Ungültige Entscheidung'},400);
    }

    const url = `${SITE}/stellenangebot/${id}`;

    if (action === 'delete') {
      const result = await env.DB.prepare(
        "DELETE FROM listings WHERE id=? AND status='approved' AND is_primary=0"
      ).bind(id).run();

      if (!result.meta || result.meta.changes === 0) {
        return json({error:'Anzeige nicht gefunden oder nicht löschbar'},404);
      }

      await notifyIndexNow(url);
      return json({ok:true});
    }

    const status = action === 'approve' ? 'approved' : 'rejected';

    const result = await env.DB.prepare(
      'UPDATE listings SET status=? WHERE id=? AND status=? AND is_primary=0'
    ).bind(status,id,'pending').run();

    if (!result.meta || result.meta.changes === 0) {
      return json({error:'Anzeige nicht gefunden oder bereits bearbeitet'},404);
    }

    if (action === 'approve') await notifyIndexNow(url);

    return json({ok:true});
  } catch(e) {
    return json({error:'Datenbankfehler'},503);
  }
}
