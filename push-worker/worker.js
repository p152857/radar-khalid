/* خادم إشعارات رادار المخاطر — Cloudflare Worker
   يستقبل من المنصة رقم البلاغ أو الإخلاء، فيتحقق منه في Firestore، ثم يرسل إشعارًا فوريًا
   (FCM) لكل الأجهزة المسجلة: المتصفحات وتطبيق أندرويد.
   الأسرار (تُضاف من لوحة Cloudflare، ولا تُكتب هنا):
     SA        = محتوى ملف مفتاح الخدمة JSON من Firebase
   متغيرات عادية:
     PROJECT   = radar-khalid
     ORIGIN    = https://p152857.github.io
     TG_TOKEN / TG_CHAT (اختياري) = بوت تيليجرام ومجموعة فريق السلامة */

const LV = { 5: 'حرج', 4: 'مرتفع', 3: 'متوسط', 2: 'منخفض' };
let tok = null, tokExp = 0;

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uStr = s => b64u(new TextEncoder().encode(s));

async function accessToken(env) {
  if (tok && Date.now() < tokExp - 60e3) return tok;
  const sa = JSON.parse(env.SA), now = Math.floor(Date.now() / 1000);
  const head = b64uStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64uStr(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + body));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${head}.${body}.${b64u(sig)}` });
  const j = await r.json(); if (!j.access_token) throw new Error('token: ' + JSON.stringify(j));
  tok = j.access_token; tokExp = Date.now() + j.expires_in * 1000; return tok;
}

const FS = env => `https://firestore.googleapis.com/v1/projects/${env.PROJECT}/databases/(default)/documents`;
const val = v => v == null ? null : v.stringValue ?? (v.integerValue != null ? +v.integerValue : v.doubleValue ?? v.booleanValue ?? null);
async function getDoc(env, path) {
  const r = await fetch(`${FS(env)}/${path}`, { headers: { authorization: 'Bearer ' + await accessToken(env) } });
  if (!r.ok) return null; const j = await r.json(); const o = {};
  for (const [k, v] of Object.entries(j.fields || {})) o[k] = val(v); return o;
}
/* علامة «أُرسل» تُنشأ مرة واحدة فقط؛ تمنع تكرار الإرسال لنفس البلاغ */
async function once(env, key) {
  const r = await fetch(`${FS(env)}/sent?documentId=${encodeURIComponent(key)}`, { method: 'POST', headers: { authorization: 'Bearer ' + await accessToken(env), 'content-type': 'application/json' }, body: JSON.stringify({ fields: { at: { integerValue: String(Date.now()) } } }) });
  return r.ok;
}
async function anyAck(env, id) {
  const r = await fetch(`${FS(env)}/acks?pageSize=300`, { headers: { authorization: 'Bearer ' + await accessToken(env) } });
  const j = await r.json();
  return (j.documents || []).some(d => d.fields && d.fields.m && d.fields.m.mapValue && d.fields.m.mapValue.fields && d.fields.m.mapValue.fields[id]);
}
async function tokens(env) {
  const out = []; let page = '';
  do {
    const r = await fetch(`${FS(env)}/push?pageSize=300${page ? '&pageToken=' + page : ''}`, { headers: { authorization: 'Bearer ' + await accessToken(env) } });
    const j = await r.json(); (j.documents || []).forEach(d => out.push({ name: d.name, t: val(d.fields.t), pos: val(d.fields.pos), kind: val(d.fields.kind) }));
    page = j.nextPageToken || '';
  } while (page);
  return out.filter(x => x.t);
}
async function send(env, list, data) {
  const at = await accessToken(env), url = `https://fcm.googleapis.com/v1/projects/${env.PROJECT}/messages:send`;
  let ok = 0;
  await Promise.all(list.map(async x => {
    const r = await fetch(url, { method: 'POST', headers: { authorization: 'Bearer ' + at, 'content-type': 'application/json' }, body: JSON.stringify({ message: {
      token: x.t, data,
      android: { priority: 'high', ttl: '600s' },
      webpush: { headers: { Urgency: 'high', TTL: '600' } },
      apns: { headers: { 'apns-priority': '10' } }
    } }) });
    if (r.ok) ok++;
    else if (r.status === 404 || r.status === 400) await fetch(`https://firestore.googleapis.com/v1/${x.name}`, { method: 'DELETE', headers: { authorization: 'Bearer ' + at } });
  }));
  return ok;
}
async function telegram(env, text) {
  if (!env.TG_TOKEN || !env.TG_CHAT) return;
  await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.TG_CHAT, text }) }).catch(() => { });
}

export default {
  async fetch(req, env0) {
    const env = { PROJECT: 'radar-khalid', ORIGIN: 'https://p152857.github.io', ...env0 };
    /* المنصة تعمل من GitHub ومن نطاق صاحب المبادرة: نسمح للأصلين */
    const ALLOW = ['https://p152857.github.io', 'https://radar.alhassanm.sa', env.ORIGIN].filter(Boolean), og = req.headers.get('origin') || '';
    const cors = { 'access-control-allow-origin': ALLOW.includes(og) ? og : ALLOW[0], 'vary': 'origin', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('رادار المخاطر · خادم الإشعارات يعمل', { headers: { ...cors, 'content-type': 'text/plain; charset=utf-8' } });
    try {
      const { kind, id } = await req.json();
      if (!/^[A-Za-z0-9]{6,40}$/.test(id || '')) return new Response('bad id', { status: 400, headers: cors });
      let data, who = 'all', tg = '';
      if (kind === 'alert') {
        const a = await getDoc(env, 'alerts/' + id);
        if (!a || Date.now() - a.at > 5 * 60e3) return new Response('not found', { status: 404, headers: cors });
        const sos = a.code === 'SOS', lv = LV[a.l] || '';
        data = { kind, id, l: String(a.l), code: a.code || '', z: a.z || '', by: a.byName || '', note: a.note || '',
          title: sos ? `نداء استغاثة · ${a.zn || ''}` : `بلاغ ${lv}: ${a.hn || ''}`, body: `${a.zn || ''}${a.byName ? ' · ' + a.byName : ''}${a.note ? '\n' + a.note : ''}`, hn: a.hn || '', zn: a.zn || '' };
        if (a.l <= 3) who = 'off';
        if (a.l >= 4) tg = `🚨 ${data.title}\nالموقع: ${a.zn || a.z}\nبواسطة: ${a.byName || ''}${a.note ? '\n' + a.note : ''}`;
      } else if (kind === 'evac' || kind === 'evacDone') {
        const e = await getDoc(env, 'evac/' + id);
        if (!e) return new Response('not found', { status: 404, headers: cors });
        if (kind === 'evac' && (e.st !== 'active' || Date.now() - e.at > 5 * 60e3)) return new Response('stale', { status: 409, headers: cors });
        if (kind === 'evacDone' && e.st !== 'done') return new Response('not done', { status: 409, headers: cors });
        data = kind === 'evac'
          ? { kind, id, l: '5', title: (e.drill ? 'تمرين إخلاء' : 'إخلاء — توجّهوا إلى نقطة التجمع') + (e.sc ? ': ' + e.sc : ''), body: (e.sc ? 'اتبعوا المسارات المعروضة في المنصة وتجنّبوا موقع الخطر. ' : '') + 'ارصد فصلك في نقطة التجمع من المنصة', drill: e.drill ? '1' : '0' }
          : { kind, id, l: '1', title: 'اكتمل الإخلاء والحصر', body: 'شكرًا لالتزامكم' };
        tg = `${kind === 'evac' ? '🔴' : '✅'} ${data.title}`;
      } else if (kind === 'acked' || kind === 'handled') {
        /* acked: أول استلام لبلاغ — تتوقف الصافرة عند المنسوبين ويتحول جوال المسؤول إلى تذكير كل 20 ثانية
           handled: حدّث مسؤول حالة البلاغ — يتوقف التذكير على كل الأجهزة */
        const a = await getDoc(env, 'alerts/' + id);
        if (!a || Date.now() - a.at > 60 * 60e3) return new Response('not found', { status: 404, headers: cors });
        if (kind === 'handled' && a.st === 'new') return new Response('not handled', { status: 409, headers: cors });
        if (kind === 'acked' && (a.st !== 'new' || !await anyAck(env, id))) return new Response('skip', { status: 409, headers: cors });
        if (!await once(env, kind + '_' + id)) return new Response('already sent', { headers: cors });
        const OFF = ['admin', 'principal', 'vp', 'coord', 'counsel1', 'counsel2', 'activity', 'officer'], all = await tokens(env);
        const stop = { kind: 'stop', id };
        let n = 0;
        if (kind === 'handled') n = await send(env, all, stop);
        else {
          const pend = { kind: 'pend', id, l: String(a.l), code: a.code || '', hn: a.hn || '', zn: a.zn || '', title: `تذكير: حدّث حالة البلاغ · ${a.hn || ''}`, body: `${a.zn || ''} — استُلم البلاغ وينتظر التحقق والمعالجة` };
          n = await send(env, all.filter(x => !OFF.includes(x.pos)), stop) + (a.l >= 3 ? await send(env, all.filter(x => OFF.includes(x.pos)), pend) : 0);
        }
        return new Response(JSON.stringify({ sent: n }), { headers: { ...cors, 'content-type': 'application/json' } });
      } else return new Response('bad kind', { status: 400, headers: cors });
      if (!await once(env, kind + '_' + id)) return new Response('already sent', { headers: cors });
      const OFF = ['admin', 'principal', 'vp', 'coord', 'counsel1', 'counsel2', 'activity', 'officer'];
      const list = (await tokens(env)).filter(x => who === 'all' || OFF.includes(x.pos));
      const n = await send(env, list, data);
      if (tg) await telegram(env, tg);
      return new Response(JSON.stringify({ sent: n, of: list.length }), { headers: { ...cors, 'content-type': 'application/json' } });
    } catch (e) { return new Response('error: ' + e.message, { status: 500, headers: cors }); }
  }
};
