/* رادار المخاطر — واجهة التطبيق */
(() => {
const S = SCHOOL, H = HZ, A = AUDIO, ST = STORE;
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ROLE = k => S.roles[k] || S.roles.staff;
const isTV = () => location.hash === '#tv' || (ST.user && ST.user.pos === 'display');

/* ---------- المواقع ---------- */
const ZONES = {}; S.floors.forEach(f => f.z.forEach(z => { z.f = f; ZONES[z.c] = z; }));
/* فصول الحصر عند الإخلاء: الفصول ذات الشُّعب الدراسية مرتبة حسب الصف */
const GRADE = ['الرابع', 'الخامس', 'السادس'];
const CLASSES = Object.values(ZONES).filter(z => z.g).sort((a, b) => GRADE.indexOf(a.n.split(' ')[0]) - GRADE.indexOf(b.n.split(' ')[0]) || a.n.localeCompare(b.n, 'ar'));
const zName = c => { const z = ZONES[c]; return z ? `${z.n} · ${z.f.n}` : 'موقع غير محدد'; };

/* ---------- أيقونات ---------- */
const IC = {
  5: '<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z" fill="currentColor"/><path d="M12 7v6M12 16.5v.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  4: '<path d="M12 2l11 19H1z" fill="currentColor"/><path d="M12 9v5M12 17.3v.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
  3: '<path d="M12 1l11 11-11 11L1 12z" fill="currentColor"/><path d="M12 7v6M12 16.3v.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
  2: '<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M12 11v6M12 7.3v.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
  1: '<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  0: '<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M8 12h8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'
};
const ico = (l, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24">${IC[l]}</svg>`;
const NI = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  log: '<path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  evac: '<path d="M13 4a2 2 0 1 1 0 .1M10 21l2-6 3 3v4M7 12l3-4 4 1 3 3M12 9l-2 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  more: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 21h8M12 17v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  drill: '<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9v4l3 2M10 2h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  route: '<circle cx="6" cy="18" r="2.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.6 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.5 3"/><path d="M15 1.5l3 2.5-3 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  radar: '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M12 12l7-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  plans: '<path d="M3 4h18v16H3zM3 11h8M11 4v16M11 14h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  mix: '<path d="M3 4h18v16H3zM9 4v16M16 4v16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
};
const ni = (k, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24">${NI[k]}</svg>`;
const MARK = `<svg class="mk" viewBox="0 0 60 60"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3DD6D0"/><stop offset="1" stop-color="#2C7BE5"/></linearGradient></defs>
<rect width="60" height="60" rx="16" fill="#0E1A33" stroke="#23365C"/><circle cx="30" cy="30" r="20" fill="none" stroke="url(#mg)" stroke-width="2.4"/><circle cx="30" cy="30" r="11" fill="none" stroke="url(#mg)" stroke-width="1.6" opacity=".7"/>
<path d="M30 30L47 19A20 20 0 0 1 50 30z" fill="url(#mg)" opacity=".45"/><path d="M30 30L47 19" stroke="#3DD6D0" stroke-width="2.6" stroke-linecap="round"/><circle cx="30" cy="30" r="3.4" fill="#3DD6D0"/><circle cx="41" cy="38" r="3" fill="#F76B15"/></svg>`;

/* ---------- أدوات الوقت ---------- */
const ago = t => { const s = Math.max(0, (Date.now() - t) / 1000); if (s < 60) return 'الآن'; if (s < 3600) return `منذ ${Math.floor(s / 60)} د`; if (s < 86400) return `منذ ${Math.floor(s / 3600)} س`; return new Date(t).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' }); };
const clock = t => new Date(t).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

/* ---------- الحالة ---------- */
let alerts = [], acks = {}, evacs = [], roll = [], roster = [], online = true;
let view = 'home', floor = S.floors[0].id, selZone = null, seen = new Set(), booted = false, lastEsc = {}, evacTimer = null, evacSeen = null;
const me = () => ST.user, role = () => ROLE(me() && me().pos);
const live = () => alerts.filter(a => H.LIVE(a.st));
const activeEvac = () => evacs.find(e => e.st === 'active');
function threat() {
  if (!online) return { l: 0, n: 0 };
  const lv = live(); if (!lv.length) return { l: 1, n: 0 };
  return { l: Math.max(...lv.map(a => a.l)), n: lv.length };
}
const zoneLevel = c => { const l = live().filter(a => a.z === c); return l.length ? Math.max(...l.map(a => a.l)) : 0; };
const officialAcked = a => a.st !== 'new' || Object.values(acks).some(k => k && k.m && k.m[a.id] && ST.OFF.includes(k.pos));
const myAck = a => !!(acks[me().uid] && acks[me().uid].m && acks[me().uid].m[a.id]);

/* ================= الدخول ================= */
function renderLogin() {
  const L = $('#login'); L.classList.remove('hide'); $('#app').classList.add('hide'); $('#tv').classList.add('hide');
  const u = me();
  if (u && u.stale) return renderRejoin();
  if (u && u.pos === 'staff' && !u.name) return renderNamePick();
  const demo = ST.demo;
  L.innerHTML = `<div class="lg-card">
  <div class="brand">${MARK}<div><b>رادار المخاطر</b><small>${esc(S.name)} · ${esc(S.city)}</small></div></div>
  <div class="seg" id="lgSeg"><button data-m="staff" class="on">منسوب المدرسة</button><button data-m="off">المسؤولون</button></div>
  <div id="lgBody"></div>
  <p class="note">${demo ? 'وضع العرض التجريبي: البيانات محفوظة في هذا المتصفح فقط، وتتزامن بين تبويباته لتجربة وصول التنبيهات لأكثر من جهاز.' : 'تصل التنبيهات لجميع الأجهزة المفتوحة على المنصة في اللحظة نفسها.'}</p></div>`;
  const body = $('#lgBody'), seg = $('#lgSeg');
  const draw = m => {
    $$('button', seg).forEach(b => b.classList.toggle('on', b.dataset.m === m));
    if (demo) {
      const opts = Object.entries(S.roles).filter(([k]) => m === 'off' ? ROLE(k).crit : !ROLE(k).crit).map(([k, r]) => `<option value="${k}">${esc(r.t)}${r.n ? ' — ' + esc(r.n) : ''}</option>`).join('');
      body.innerHTML = `<label class="fld"><span>الصفة (تجريبي)</span><select class="inp" id="dRole">${opts}</select></label>
      <label class="fld ${m === 'off' ? 'hide' : ''}" id="dNameW"><span>الاسم</span><input class="inp" id="dName" placeholder="اسمك كما يظهر في البلاغ" maxlength="40"></label>
      <button class="btn pri blk" id="dGo">دخول</button><div class="err" id="lgErr"></div>`;
      $('#dRole').onchange = e => $('#dNameW').classList.toggle('hide', e.target.value !== 'staff');
      $('#dGo').onclick = () => { A.arm(); const r = $('#dRole').value; ST.demoLogin(r, r === 'staff' ? ($('#dName').value.trim() || 'منسوب تجريبي') : '', r === 'display'); };
      return;
    }
    if (m === 'staff') {
      body.innerHTML = `<label class="fld"><span>رمز المدرسة</span><input class="inp" id="code" inputmode="numeric" placeholder="يزوّدك به منسق الأمن والسلامة" autocomplete="off"></label>
      <button class="btn pri blk" id="go">متابعة</button><div class="err" id="lgErr"></div>`;
      $('#go').onclick = async e => { const c = $('#code').value.trim(); if (!c) return; A.arm(); e.target.disabled = true;
        try { await ST.staffJoin(c); } catch (x) { $('#lgErr').textContent = 'الرمز غير صحيح أو تعذّر الاتصال.'; e.target.disabled = false; } };
    } else {
      body.innerHTML = `<label class="fld"><span>البريد الإلكتروني</span><input class="inp" id="em" type="email" dir="ltr" autocomplete="username"></label>
      <label class="fld"><span>كلمة المرور</span><input class="inp" id="pw" type="password" dir="ltr" autocomplete="current-password"></label>
      <button class="btn pri blk" id="go">تسجيل الدخول</button>
      <button class="btn blk" id="rs" style="margin-top:8px">نسيت كلمة المرور</button><div class="err" id="lgErr"></div>`;
      $('#go').onclick = async e => { A.arm(); e.target.disabled = true;
        try { await ST.officialIn($('#em').value, $('#pw').value); } catch (x) { $('#lgErr').textContent = 'بيانات الدخول غير صحيحة.'; e.target.disabled = false; } };
      $('#rs').onclick = async () => { const v = $('#em').value; if (!v) return $('#lgErr').textContent = 'اكتب البريد أولًا.';
        try { await ST.resetPw(v); $('#lgErr').textContent = 'أرسلنا رابط تعيين كلمة المرور إلى بريدك.'; } catch (x) { $('#lgErr').textContent = 'تعذّر الإرسال.'; } };
    }
  };
  $$('button', seg).forEach(b => b.onclick = () => draw(b.dataset.m)); draw('staff');
}
/* تغيّر رمز المدرسة: يُدخل المنسوب الرمز الجديد ويبقى حسابه واسمه وصلاحياته */
function renderRejoin() {
  const L = $('#login'); L.classList.remove('hide'); $('#app').classList.add('hide'); $('#tv').classList.add('hide');
  L.innerHTML = `<div class="lg-card"><div class="brand">${MARK}<div><b>تغيّر رمز المدرسة</b><small>${esc(S.name)}</small></div></div>
  <p style="font-weight:700;line-height:1.8;margin-bottom:12px">حدّث مدير النظام رمز الدخول. أدخل الرمز الجديد للمتابعة، وسيبقى اسمك وصلاحياتك كما هي.</p>
  <label class="fld"><span>الرمز الجديد</span><input class="inp" id="code" inputmode="numeric" autocomplete="off"></label>
  <button class="btn pri blk" id="go">متابعة</button><button class="btn blk" id="lo" style="margin-top:8px">تسجيل الخروج</button><div class="err" id="lgErr"></div></div>`;
  $('#go').onclick = async e => { const c = $('#code').value.trim(); if (!c) return; e.target.disabled = true;
    try { await ST.rejoin(c); } catch (x) { $('#lgErr').textContent = 'الرمز غير صحيح.'; e.target.disabled = false; } };
  $('#lo').onclick = () => ST.signOut();
}
function renderNamePick() {
  const L = $('#login');
  L.innerHTML = `<div class="lg-card"><div class="brand">${MARK}<div><b>اختر اسمك</b><small>${esc(S.name)}</small></div></div>
  <input class="inp" id="nq" placeholder="ابحث عن اسمك" style="margin-bottom:10px">
  <div class="names" id="nl"></div><div class="err" id="lgErr"></div>
  <p class="note">يُحجز الاسم لجهازك عند اختياره، فلا يستخدمه جهاز آخر.</p>
  <button class="btn blk" id="lo" style="margin-top:10px">رجوع</button></div>`;
  let cl = {}; const uid = me() && me().uid;
  const taken = n => cl[n] && cl[n].uid !== uid && !cl[n].multi;
  const draw = () => { const q = $('#nq').value.trim();
    const list = roster.filter(r => !q || r.n.includes(q));
    $('#nl').innerHTML = list.length ? list.map(r => `<button data-n="${esc(r.n)}" class="${taken(r.n) ? 'lk' : ''}"><b>${esc(r.n)}</b><small>${taken(r.n) ? '🔒 محجوز لجهاز آخر' : esc(r.r || '')}</small></button>`).join('') : `<div class="empty">${roster.length ? 'لا يوجد اسم مطابق' : 'قائمة المنسوبين لم تُضف بعد — راجع مدير النظام'}</div>`;
    $$('#nl button').forEach(b => b.onclick = async () => { const n = b.dataset.n; $('#lgErr').textContent = '';
      if (taken(n)) return $('#lgErr').textContent = `اسم «${n}» محجوز لجهاز آخر. إن كان هذا جهازك الجديد فاطلب من مدير النظام إلغاء الحجز أو السماح بأكثر من جهاز.`;
      try { await ST.setName(n); } catch (e) { $('#lgErr').textContent = e.code === 'claimed' ? `اسم «${n}» محجوز لجهاز آخر — راجع مدير النظام.` : 'تعذّر الحفظ، حاول مرة أخرى.'; cl = await ST.claims().catch(() => cl); draw(); } }); };
  $('#nq').oninput = draw; draw(); $('#lo').onclick = () => ST.signOut();
  ST.claims().then(c => { cl = c || {}; draw(); }).catch(() => { });
}

/* ================= الهيكل ================= */
function shell() {
  $('#login').classList.add('hide');
  if (isTV()) { $('#app').classList.add('hide'); return tvShell(); }
  $('#tv').classList.add('hide'); $('#app').classList.remove('hide'); document.body.classList.remove('tv');
  const u = me(), r = role();
  $('#app').innerHTML = `<header class="top">${MARK}<div class="tt"><b>${esc(S.name)}</b><small>رادار المخاطر · ${esc(r.t)}${u.name && u.name !== r.n ? ' · ' + esc(u.name) : r.n ? ' · ' + esc(r.n) : ''}</small></div>
   <span class="pill" id="thP"></span><span class="dot" id="conn" title="الاتصال"></span></header>
   <nav class="tabs">${[['home', 'الموقف'], ['map', 'المخطط'], ['log', 'البلاغات'], ['evac', 'الإخلاء'], ['more', 'الإعدادات']].map(([k, t]) => `<button data-v="${k}">${ni(k === 'more' ? 'more' : k)}<span>${t}</span></button>`).join('')}</nav>
   <main><div class="view" id="vw"></div></main>
   <div class="fab">${r.ro ? '' : '<button class="sos" id="sos" aria-label="نداء استغاثة">SOS</button>'}${r.ro ? '' : `<button class="new" id="nw" aria-label="بلاغ جديد">${ni('plus', 30)}</button>`}</div>`;
  $$('nav.tabs button').forEach(b => b.onclick = () => { A.play('tap'); go(b.dataset.v); });
  $('#nw') && ($('#nw').onclick = () => openReport(selZone));
  $('#sos') && ($('#sos').onclick = sos);
  go(view);
}
function go(v) { view = v; $('.fab') && $('.fab').classList.toggle('hide', v === 'evac' || v === 'more'); $$('nav.tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); render(); $('main') && ($('main').scrollTop = 0); }
function render() {
  if (!me()) return; if (isTV()) return tvRender();
  const th = threat(), L = H.L[th.l], P = $('#thP');
  if (P) { P.style.setProperty('--c', L.c); P.innerHTML = `<i></i>${L.n}${th.n ? ' · ' + th.n : ''}`; }
  $('#conn') && $('#conn').classList.toggle('off', !online);
  const V = $('#vw'); if (!V) return;
  ({ home: vHome, map: vMap, log: vLog, evac: vEvac, more: vMore })[view](V);
}

/* ---------- الرادار ---------- */
function radarSVG(big) {
  const lv = live(), th = threat(), c = H.L[th.l].c, R = 100;
  const band = { F3: [18, 40], F2: [42, 62], G: [64, 84], S1: [86, 96], S2: [86, 96] };
  const blips = {};
  lv.forEach(a => { const z = ZONES[a.z]; if (!z) return; (blips[a.z] ||= { z, l: 0, n: 0 }); blips[a.z].l = Math.max(blips[a.z].l, a.l); blips[a.z].n++; });
  const dots = Object.values(blips).map(({ z, l, n }) => {
    let ang, r; const [r0, r1] = band[z.f.id] || [64, 84];
    if (z.f.id[0] === 'S') { ang = -2.3 + (z.x - 50) / 500 * .6; r = (r0 + r1) / 2; }
    else { const cx = z.x + z.w / 2, cy = z.y + z.h / 2, dx = cx - 342, dy = cy - 307; ang = Math.atan2(dy, dx); const d = Math.min(1, Math.hypot(dx, dy) / (z.f.id === 'G' ? 700 : 260)); r = r0 + (r1 - r0) * d; }
    const x = R + r * Math.cos(ang), y = R + r * Math.sin(ang), s = 4 + Math.min(n, 4) * 1.5, col = H.L[l].c;
    return `<g><circle cx="${x}" cy="${y}" r="${s * 2.4}" fill="${col}" opacity=".18"><animate attributeName="r" values="${s};${s * 3};${s}" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".45;0;.45" dur="1.6s" repeatCount="indefinite"/></circle><circle cx="${x}" cy="${y}" r="${s}" fill="${col}" stroke="#fff" stroke-width="1"/></g>`;
  }).join('');
  return `<svg viewBox="0 0 200 200" class="rad"><defs><radialGradient id="rg${big ? 1 : 0}"><stop offset="0" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="#0C1528" stop-opacity="1"/></radialGradient>
  <linearGradient id="sw${big ? 1 : 0}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></linearGradient></defs>
  <circle cx="100" cy="100" r="98" fill="url(#rg${big ? 1 : 0})" stroke="${c}" stroke-opacity=".6" stroke-width="1.5"/>
  ${[40, 62, 84].map(r => `<circle cx="100" cy="100" r="${r}" fill="none" stroke="#2A3D63" stroke-width="1" stroke-dasharray="${r === 84 ? '0' : '3 3'}"/>`).join('')}
  <path d="M100 2V198M2 100H198" stroke="#2A3D63" stroke-width=".8"/>
  <g style="transform-origin:100px 100px;animation:spin 4s linear infinite"><path d="M100 100L198 100A98 98 0 0 0 169 31z" fill="url(#sw${big ? 1 : 0})" opacity=".8"/><path d="M100 100L198 100" stroke="${c}" stroke-width="1.6"/></g>
  ${dots}<circle cx="100" cy="100" r="3" fill="${c}"/></svg>`;
}
const spinCSS = document.createElement('style'); spinCSS.textContent = '@keyframes spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}'; document.head.appendChild(spinCSS);

function alertCard(a, compact) {
  const h = H.map[a.code] || { t: a.code }, L = H.L[a.l];
  return `<button class="alrt ${H.LIVE(a.st) && a.l >= 4 && a.st === 'new' ? 'pulse' : ''}" style="--c:${L.c}" data-a="${a.id}">
   <span class="ic">${ico(a.l)}</span><span style="flex:1;min-width:0"><b>${esc(h.t)}</b><small>${esc(zName(a.z))}${compact ? '' : ' · ' + esc(a.byName || '')} · ${ago(a.at)}</small></span>
   <span class="st">${H.ST[a.st] || a.st}</span></button>`;
}
function bindCards(root) { $$('[data-a]', root).forEach(b => b.onclick = () => openAlert(b.dataset.a)); }

/* ---------- الموقف ---------- */
/* ---------- تنبيه إصدار أحدث من تطبيق أندرويد ---------- */
const APK = 'https://github.com/p152857/radar-khalid/releases/latest/download/radar-khalid.apk';
const vnum = v => +(String(v || '').split('.').pop()) || 0;
const appVer = () => { try { return ST.native() ? RadarNative.version() : ''; } catch (e) { return ''; } };
let appLatest = (() => { try { return JSON.parse(localStorage.getItem('rk.apkv') || 'null'); } catch (e) { return null; } })();
async function checkAppUpdate() {
  if (!ST.native()) return;
  if (appLatest && Date.now() - appLatest.at < 3 * 36e5) return;
  try {
    const j = await fetch('https://api.github.com/repos/p152857/radar-khalid/releases/latest', { cache: 'no-store' }).then(r => r.json());
    const v = String(j.tag_name || '').replace(/^android-v/, ''); if (!v) return;
    appLatest = { v, at: Date.now() }; localStorage.setItem('rk.apkv', JSON.stringify(appLatest)); me() && render();
  } catch (e) { }
}
setTimeout(checkAppUpdate, 4000); setInterval(checkAppUpdate, 36e5);
function updBanner(force) {
  if (!ST.native() || !appLatest) return '';
  const cur = appVer(); if (vnum(appLatest.v) <= vnum(cur)) return '';
  if (!force && +localStorage.getItem('rk.apkLater') > Date.now()) return '';
  /* الإصدارات قبل 1.0.5 موقّعة بمفاتيح متغيرة: يلزم حذفها مرة واحدة */
  const old = vnum(cur) < 5;
  return `<div class="card upd"><div class="upd-i">⬆</div><div class="upd-t"><b>يتوفر إصدار جديد من التطبيق ${esc(appLatest.v)}</b><small>لديك الإصدار ${esc(cur || 'قديم')}. ${old ? 'لهذه المرة فقط: احذف التطبيق الحالي ثم ثبّت الجديد، وبعدها تعمل التحديثات مباشرة.' : 'حدّثه ليصلك الإنذار بأحدث التحسينات.'}</small></div>
   <div class="upd-a"><a class="btn pri" href="${APK}">تحديث الآن</a>${force ? '' : '<button class="btn" data-later>لاحقًا</button>'}</div></div>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-later]')) { localStorage.setItem('rk.apkLater', Date.now() + 864e5); render(); } });
function vHome(V) {
  const th = threat(), L = H.L[th.l], lv = live(), r = role(), ev = activeEvac();
  const byL = [5, 4, 3, 2].map(l => [l, lv.filter(a => a.l === l).length]).filter(x => x[1]);
  const snd = A.running ? '' : `<div class="card" id="sndOn" style="margin-bottom:14px;border-color:var(--l3);display:flex;gap:12px;align-items:center;cursor:pointer"><span style="font-size:22px">🔈</span><b style="flex:1">الصوت غير مفعّل على هذا الجهاز — اضغط هنا لتفعيل الصافرة والقراءة</b></div>`;
  V.innerHTML = `${ev ? evBanner(ev) : ''}${updBanner()}${snd}${pushNudge()}
  <div class="grid g2"><div class="card threat" style="--c:${L.c}">${radarSVG()}<div><div class="lv">مستوى الخطر الحالي<b>${L.n}</b></div><div class="mute" style="font-weight:700">${th.n ? `${th.n} بلاغ قائم` : L.s}</div>
   <div class="cnt">${byL.map(([l, n]) => `<span><i style="background:${H.L[l].c}"></i>${H.L[l].n} ${n}</span>`).join('') || '<span><i style="background:var(--l1)"></i>لا بلاغات قائمة</span>'}</div></div></div>
  <div class="card"><div class="qa">
   ${r.ro ? '' : `<button id="qN">${ni('plus')}بلاغ جديد</button>`}
   <button id="qM">${ni('map')}المخطط الحي</button>
   ${r.close ? `<button id="qD">${ni('drill')}بدء تمرين إخلاء</button>` : ''}
   <button id="qT">${ni('tv')}شاشة العرض</button></div></div></div>
  <div class="h"><h2>البلاغات القائمة</h2><span class="mute" style="font-weight:700">${lv.length}</span></div>
  <div id="lvL">${lv.length ? lv.map(a => alertCard(a)).join('') : '<div class="card empty">لا توجد بلاغات قائمة — المدرسة في وضع آمن</div>'}</div>`;
  bindCards(V); bindEv(V);
  $('#nudgeGo') && ($('#nudgeGo').onclick = () => go('more'));
  $('#sndOn') && ($('#sndOn').onclick = () => { A.arm(); setTimeout(() => { A.play(1); A.say('تم تفعيل الصوت.', 600); render(); }, 150); });
  $('#nudgeX') && ($('#nudgeX').onclick = () => { sessionStorage.setItem('rk.nudge', '1'); render(); });
  $('#qN') && ($('#qN').onclick = () => openReport()); $('#qM').onclick = () => go('map');
  $('#qD') && ($('#qD').onclick = () => startDrill()); $('#qT').onclick = () => { location.hash = '#tv'; };
}

/* ---------- المخطط ---------- */
function planSVG(f, opts = {}) {
  const ent = (f.ent || []).map(([x, y, d]) => { const rot = { u: 0, d: 180, l: -90, r: 90 }[d]; return `<g transform="translate(${x} ${y}) rotate(${rot})"><circle r="9" fill="#30A46C"/><path d="M0 -5L4.5 1H1.6V5H-1.6V1H-4.5Z" fill="#fff"/></g>`; }).join('');
  const zs = f.z.map(z => {
    const l = zoneLevel(z.c), cls = l >= 4 ? 'hot' : l ? 'warm' : '';
    const cx = z.x + z.w / 2, cy = z.y + z.h / 2, fs = z.t === 'assembly' ? 22 : z.t === 'yard' && z.ring ? 14 : Math.min(12.5, Math.max(8.5, (z.r ? z.h : z.w) / (z.n.length * .62)));
    const rx = z.ring ? 60 : z.t === 'assembly' ? 40 : 6;
    const parts = (z.d || z.n).split('|'), longest = parts.reduce((m, p) => p.length > m.length ? p : m, '');
    const fs2 = parts.length > 1 ? Math.min(12, Math.max(7, (z.r ? z.h : z.w) / (longest.length * .6))) : fs, lh = fs2 * 1.15;
    const tx = parts.length > 1 ? parts.map((p, i) => `<tspan x="${cx}" y="${(cy - lh * (parts.length - 1) / 2 + i * lh).toFixed(1)}">${esc(p)}</tspan>`).join('') : esc(z.n);
    const lbl = z.t === 'cor' ? '' : `<text x="${cx}" y="${z.ring ? z.y + 18 : cy}" font-size="${fs2}" text-anchor="middle" dominant-baseline="central"${z.r ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}>${tx}</text>`;
    return `<g class="z t-${z.t} ${cls} ${selZone === z.c ? 'sel' : ''}" data-z="${z.c}" style="--hc:${l ? H.L[l].c : 'transparent'}"><rect x="${z.x + 1}" y="${z.y + 1}" width="${z.w - 2}" height="${z.h - 2}" rx="${rx}"/>${lbl}</g>`;
  });
  /* الحلقات الخارجية أولًا ثم ما بداخلها */
  zs.sort((a, b) => (b.includes('t-yard') || b.includes('t-cor')) - (a.includes('t-yard') || a.includes('t-cor')));
  const rt = opts.routes && window.ROUTES ? ROUTES.overlay(f, ZONES, opts.routes) : '';
  const vb = rt && f.id !== 'G' ? f.vb.split(' ').map(Number).map((v, i) => i < 2 ? v - 30 : v + 60).join(' ') : f.vb;
  return `<svg viewBox="${vb}" font-family="Cairo"${rt ? ' class="evm"' : ''}>${f.id === 'G' ? '<rect x="10" y="10" width="1052" height="590" rx="14" fill="#0A1322" stroke="#22304D" stroke-dasharray="10 6"/>' : ''}${zs.join('')}${rt ? '' : ent}${rt}</svg>`;
}
/* إظهار مسارات الإخلاء على المخططات: يتذكره كل جهاز، ويُفرض تلقائيًا أثناء الإخلاء */
let rtOn = localStorage.getItem('rk.rt') === '1';
const rtBtn = (on, id = 'rtT') => `<button class="rt-tg ${on ? 'on' : ''}" id="${id}" aria-pressed="${on}" title="${on ? 'إخفاء' : 'إظهار'} مسارات الإخلاء">${ni('route', 20)}<span>${on ? 'إخفاء المسارات' : 'المسارات'}</span></button>`;
function vMap(V) {
  const f = S.floors.find(x => x.id === floor), ev = activeEvac(), on = rtOn || !!ev;
  V.innerHTML = `<div class="ftabs-w"><div class="ftabs">${S.floors.map(x => { const l = Math.max(0, ...x.z.map(z => zoneLevel(z.c))); return `<button data-f="${x.id}" class="${x.id === floor ? 'on' : ''}" style="--c:${l ? H.L[l].c : 'transparent'}">${l ? '<i></i>' : ''}${esc(x.n)}</button>`; }).join('')}</div>${rtBtn(on)}</div>
  <div class="plan${on ? ' rt-plan' : ''}">${planSVG(f, on ? { routes: { hz: evHz(ev), block: evBk(ev) } } : {})}</div><p class="mute" style="font-size:13px;font-weight:700;margin-top:8px">${on ? 'المسارات تتجه من كل موقع إلى أقرب مخرج ثم إلى نقطة التجمع في الملاعب. ' : ''}اضغط على أي موقع لعرض حالته أو الإبلاغ عن خطر فيه. المواقع الوامضة فيها بلاغات قائمة بلون درجتها.</p>`;
  $$('.ftabs button', V).forEach(b => b.onclick = () => { floor = b.dataset.f; render(); });
  $('#rtT', V).onclick = () => { if (ev) return toast('المسارات تظهر تلقائيًا أثناء الإخلاء', 'var(--acc)'); rtOn = !rtOn; localStorage.setItem('rk.rt', rtOn ? '1' : '0'); render(); };
  $$('.z', V).forEach(g => g.onclick = () => { selZone = g.dataset.z; zoneSheet(selZone); render(); });
}
function zoneSheet(c) {
  const z = ZONES[c], lv = live().filter(a => a.z === c), r = role();
  sheet(`<div class="sh-h"><h3>${esc(z.n)}</h3><span class="pill" style="--c:var(--acc)">${esc(z.c)}</span>${xBtn()}</div>
  <p class="mute" style="font-weight:700;margin-bottom:12px">${esc(z.f.n)}</p>
  ${lv.length ? lv.map(a => alertCard(a)).join('') : '<div class="card empty" style="margin-bottom:12px">لا توجد بلاغات قائمة في هذا الموقع</div>'}
  ${r.ro ? '' : '<button class="btn pri blk" id="zr">إبلاغ عن خطر هنا</button>'}`, s => { bindCards(s); $('#zr', s) && ($('#zr', s).onclick = () => { closeSheet(); openReport(c); }); });
}

/* ---------- البلاغات ---------- */
let logF = 'live';
function vLog(V) {
  const list = logF === 'live' ? live() : logF === 'mine' ? alerts.filter(a => a.by === me().uid) : alerts;
  V.innerHTML = `<div class="chips" style="margin-bottom:14px">${[['live', 'القائمة'], ['all', 'الكل'], ['mine', 'بلاغاتي']].map(([k, t]) => `<button data-f="${k}" class="${logF === k ? 'on' : ''}">${t}</button>`).join('')}</div>
  ${list.length ? list.map(a => alertCard(a)).join('') : '<div class="card empty">لا توجد بلاغات</div>'}`;
  $$('.chips button', V).forEach(b => b.onclick = () => { logF = b.dataset.f; render(); }); bindCards(V);
}

/* ---------- نافذة سفلية ---------- */
function xBtn() { return `<button class="x" data-x>${ni('x', 18)}</button>`; }
function sheet(html, after) { closeSheet(); const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = `<div class="in">${html}</div>`; d.onclick = e => { if (e.target === d || e.target.closest('[data-x]')) closeSheet(); }; document.body.appendChild(d); after && after(d); return d; }
function closeSheet() { $$('.sheet').forEach(s => s.remove()); }
function toast(t, c, ms = 4500) { const d = document.createElement('div'); d.className = 'toast'; d.style.setProperty('--c', c || 'var(--acc)'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), ms); }

/* ---------- إنشاء بلاغ ---------- */
function openReport(zc, preset) {
  const r = role(); let z = zc || null, hz = preset || null, lf = 0, q = '';
  const s = sheet('', () => { }), box = $('.in', s);
  const draw = () => {
    const pick = !z;
    box.innerHTML = `<div class="sh-h"><h3>بلاغ جديد</h3>${xBtn()}</div>
    <button class="locb" id="loc">${ni('map', 20)}<b>${z ? esc(zName(z)) : 'اختر موقع الخطر'}</b><span class="mute" style="font-size:12.5px;font-weight:800">${z ? 'تغيير' : ''}</span></button>
    ${pick ? `<input class="inp" id="zq" placeholder="ابحث باسم الموقع أو رمزه (مثال: فصل 204)" style="margin-bottom:8px"><div class="names hide" id="zl" style="margin-bottom:10px;max-height:220px"></div><div class="ftabs" id="rf">${S.floors.map(x => `<button data-f="${x.id}" class="${x.id === floor ? 'on' : ''}">${esc(x.n)}</button>`).join('')}</div><div class="plan" id="rp" style="margin-bottom:12px">${planSVG(S.floors.find(x => x.id === floor))}</div>` : `
    <input class="inp" id="hq" placeholder="ابحث عن نوع الخطر" value="${esc(q)}">
    <div class="lvf">${[0, 5, 4, 3, 2].map(l => `<button data-l="${l}" class="${lf === l ? 'on' : ''}" style="--c:${l ? H.L[l].c : 'var(--acc)'}">${l ? H.L[l].n : 'الكل'}</button>`).join('')}</div>
    ${r.crit ? '' : '<div class="lock">البلاغات المرتفعة والحرجة للمسؤولين فقط — أبلغ أقرب مسؤول فورًا إن كان الخطر كبيرًا.</div>'}
    <div class="hzl" id="hl"></div>
    <label class="fld" style="margin-top:12px"><span>ملاحظة (اختياري)</span><input class="inp" id="nt" maxlength="120" placeholder="تفاصيل تساعد الفريق"></label>
    <button class="btn pri blk" id="sd" ${hz ? '' : 'disabled'}>إرسال البلاغ${hz ? ' · ' + esc(H.map[hz].t) : ''}</button>`}`;
    $('[data-x]', box).onclick = closeSheet;
    $('#loc', box).onclick = () => { z = null; draw(); };
    if (pick) {
      $$('#rf button', box).forEach(b => b.onclick = () => { floor = b.dataset.f; draw(); });
      $$('#rp .z', box).forEach(g => g.onclick = () => { z = g.dataset.z; draw(); });
      $('#zq', box).oninput = e => { const v = e.target.value.trim(), zl = $('#zl', box);
        const m = v ? Object.values(ZONES).filter(x => x.t !== 'cor' && (x.n.includes(v) || x.c.toLowerCase().includes(v.toLowerCase()))).slice(0, 30) : [];
        zl.classList.toggle('hide', !v); zl.innerHTML = m.map(x => `<button data-z="${x.c}"><b>${esc(x.n)}</b><small>${esc(x.f.n)}</small></button>`).join('') || '<div class="empty">لا نتائج</div>';
        $$('button', zl).forEach(b => b.onclick = () => { z = b.dataset.z; draw(); }); };
      return;
    }
    const drawList = () => {
      const list = H.list.filter(h => h.code !== 'SOS' && (!lf || h.l === lf) && (!q || h.t.includes(q)));
      $('#hl', box).innerHTML = list.map(h => `<button class="hz ${hz === h.code ? 'on' : ''}" data-h="${h.code}" style="--c:${H.L[h.l].c}" ${h.l >= 4 && !r.crit ? 'disabled' : ''}><b>${esc(h.t)}</b><small>${H.L[h.l].n}</small></button>`).join('') || '<div class="empty">لا نتائج</div>';
      $$('#hl .hz', box).forEach(b => b.onclick = () => { hz = b.dataset.h; A.play('tap'); const sd = $('#sd', box); sd.disabled = false; sd.textContent = 'إرسال البلاغ · ' + H.map[hz].t; $$('#hl .hz', box).forEach(x => x.classList.toggle('on', x === b)); });
    };
    $('#hq', box).oninput = e => { q = e.target.value.trim(); drawList(); };
    $$('.lvf button', box).forEach(b => b.onclick = () => { lf = +b.dataset.l; $$('.lvf button', box).forEach(x => x.classList.toggle('on', x === b)); drawList(); });
    drawList();
    $('#sd', box).onclick = async e => {
      if (!hz) return; e.target.disabled = true; const h = H.map[hz];
      try { await ST.createAlert({ code: hz, l: h.l, z, hn: h.t.slice(0, 80), zn: zName(z).slice(0, 80), note: $('#nt', box).value.trim().slice(0, 120) }); closeSheet(); toast('أُرسل البلاغ إلى جميع الأجهزة', H.L[h.l].c); }
      catch (x) { e.target.disabled = false; console.error(x); toast(x && x.code === 'permission-denied' ? 'تعذّر الإرسال: لا توجد صلاحية — سجّل الخروج ثم الدخول مجددًا' : 'تعذّر الإرسال — ' + ((x && x.code) || 'تحقق من الاتصال'), 'var(--l5)', 8000); }
    };
  };
  draw();
}
function sos() {
  sheet(`<div class="sh-h"><h3>نداء استغاثة</h3>${xBtn()}</div><p style="font-weight:700;margin-bottom:12px">يصل نداء الاستغاثة لجميع الأجهزة بأعلى درجة. اختر موقعك:</p>
  <div class="ftabs" id="sf">${S.floors.map(x => `<button data-f="${x.id}" class="${x.id === floor ? 'on' : ''}">${esc(x.n)}</button>`).join('')}</div><div class="plan" id="sp">${planSVG(S.floors.find(x => x.id === floor))}</div>`, s => {
    $$('#sf button', s).forEach(b => b.onclick = () => { floor = b.dataset.f; sos(); });
    $$('#sp .z', s).forEach(g => g.onclick = async () => { closeSheet(); try { await ST.createAlert({ code: 'SOS', l: 5, z: g.dataset.z, hn: 'نداء استغاثة', zn: zName(g.dataset.z).slice(0, 80), note: '' }); toast('أُرسل نداء الاستغاثة', 'var(--l5)'); } catch (e) { toast('تعذّر الإرسال', 'var(--l5)'); } });
  });
}

/* ---------- تفاصيل البلاغ وإدارته ---------- */
function openAlert(id) {
  const a = alerts.find(x => x.id === id); if (!a) return;
  const h = H.map[a.code] || { t: a.code }, L = H.L[a.l], r = role(), liveA = H.LIVE(a.st);
  const ackN = Object.values(acks).filter(k => k && k.m && k.m[a.id]).length;
  const acts = [];
  if (liveA && !myAck(a) && !r.ro) acts.push(`<button class="btn blk" data-do="ack">استلمت البلاغ</button>`);
  if (liveA && r.close) {
    if (a.st === 'new') acts.push(`<button class="btn blk" data-do="verify">بدء التحقق</button>`);
    if (['new', 'verify'].includes(a.st)) acts.push(`<div class="fld" style="margin:6px 0 0"><span>تأكيد البلاغ واختيار الاستجابة</span><div class="chips">${H.RESP_BY(a.l).map(x => `<button data-resp="${x}" title="${esc(H.RESP_INFO[x])}">${x}</button>`).join('')}</div><small class="mute" style="display:block;margin-top:6px;font-weight:700;line-height:1.7">${H.RESP_BY(a.l).map(x => `<b>${x}:</b> ${esc(H.RESP_INFO[x])}`).join('<br>')}${a.l < 4 ? '<br>الإخلاء غير متاح لبلاغ بدرجة ' + H.L[a.l].n + '. إذا تفاقم الخطر يُرفع بلاغ جديد بدرجة مرتفع أو حرج.' : ''}</small></div>`);
    if (a.st === 'active') acts.push(`<button class="btn blk" data-do="handle">مباشرة المعالجة</button>`);
    if (['active', 'handle'].includes(a.st)) acts.push(`<button class="btn blk" data-do="watch">تحت المراقبة</button>`);
    if (['active', 'handle', 'watch'].includes(a.st)) acts.push(`<button class="btn grn blk" data-do="closed">إغلاق البلاغ — انتهت الحالة</button>`);
    acts.push(`<div class="fld" style="margin:6px 0 0"><span>إلغاء البلاغ</span><div class="chips">${H.CANCEL.map(x => `<button data-why="${x}">${x}</button>`).join('')}</div></div>`);
  }
  sheet(`<div class="sh-h" style="--c:${L.c}"><span class="ic" style="color:${L.c}">${ico(a.l, 30)}</span><h3>${esc(h.t)}</h3>${xBtn()}</div>
  <div class="cnt" style="margin:0 0 12px"><span style="color:${L.c}">${L.n}</span><span>${H.ST[a.st]}</span>${a.resp ? `<span>${esc(a.resp)}</span>` : ''}<span>استلمه ${ackN}</span></div>
  <div class="card" style="margin-bottom:12px"><b>${esc(zName(a.z))}</b><div class="mute" style="font-weight:600;font-size:13.5px">بلّغ: ${esc(a.byName || '—')} · ${clock(a.at)} · ${ago(a.at)}</div>${a.note ? `<div style="margin-top:6px;font-weight:700">${esc(a.note)}</div>` : ''}</div>
  <div style="display:grid;gap:8px">${acts.join('')}<button class="btn blk" data-do="map">عرض على المخطط</button></div>
  <div class="h"><h2>سجل الإجراءات</h2></div><div class="tl">${(a.hist || []).map(x => `<div><b>${H.ST[x.s] || x.s}</b>${x.x ? ' · ' + esc(x.x) : ''}<br><small>${esc(x.n || '')} · ${clock(x.t)}</small></div>`).join('')}</div>`, s => {
    $$('[data-do]', s).forEach(b => b.onclick = async () => {
      const d = b.dataset.do;
      if (d === 'map') { closeSheet(); const z = ZONES[a.z]; if (z) { floor = z.f.id; selZone = z.c; } return go('map'); }
      b.disabled = true;
      try {
        if (d === 'ack') { A.hush(); await ST.ack(a.id); A.play('ack'); }
        else { await ST.updateAlert(a.id, d === 'closed' ? { st: 'closed', closedAt: Date.now() } : { st: d }, a); }
        closeSheet();
      } catch (x) { b.disabled = false; toast('تعذّر تنفيذ الإجراء', 'var(--l5)'); }
    });
    $$('[data-resp]', s).forEach(b => b.onclick = async () => {
      const resp = b.dataset.resp;
      try {
        await ST.updateAlert(a.id, { st: 'active', resp }, a);
        if (resp === 'إخلاء خارجي' && a.l >= 4 && !activeEvac()) await ST.startEvac({ alertId: a.id, drill: false, total: CLASSES.length });
        closeSheet();
      } catch (x) { toast('تعذّر التأكيد', 'var(--l5)'); }
    });
    $$('[data-why]', s).forEach(b => b.onclick = async () => { try { await ST.updateAlert(a.id, { st: 'cancel', why: b.dataset.why }, a); closeSheet(); } catch (x) { toast('تعذّر الإلغاء', 'var(--l5)'); } });
  });
}

/* ---------- تنبيه ملء الشاشة ---------- */
let ovQ = [];
function showOv(a) {
  if (!a || $('#ov')) { a && ovQ.push(a); return; }
  const h = H.map[a.code] || { t: a.code }, L = H.L[a.l], r = role();
  const d = document.createElement('div'); d.id = 'ov'; d.style.setProperty('--c', L.c);
  d.innerHTML = `<div class="box"><div class="big">${ico(a.l, 50).replace('currentColor', '#fff').replace(/stroke="#fff"/g, `stroke="${L.c}"`)}</div><div class="lvn">${a.code === 'SOS' ? 'نداء استغاثة' : 'بلاغ ' + L.n}</div>
  <h2>${esc(h.t)}</h2><div class="loc">${esc(zName(a.z))}</div><div class="by">${esc(a.byName || '')} · ${clock(a.at)}</div>${a.note ? `<div style="margin-top:8px;font-weight:700">${esc(a.note)}</div>` : ''}
  <div class="acts">${r.ro ? '' : '<button class="btn pri blk" data-k="ack">استلمت</button>'}<button class="btn blk" data-k="open">التفاصيل والإجراءات</button><button class="btn blk" data-k="x">إغلاق</button></div></div>`;
  document.body.appendChild(d);
  const done = () => { d.remove(); const n = ovQ.shift(); n && showOv(n); };
  $$('[data-k]', d).forEach(b => b.onclick = async () => { const k = b.dataset.k; done();
    if (k === 'ack') { A.hush(); try { await ST.ack(a.id); A.play('ack'); } catch (e) { } }
    if (k === 'open') openAlert(a.id); });
}
function announce(a) {
  const h = H.map[a.code] || { t: a.code }, z = ZONES[a.z];
  const txt = a.code === 'SOS' ? `نداء استغاثة في ${z ? z.n + '، ' + z.f.n : 'موقع غير محدد'}.` : H.VOICE[Math.max(2, a.l)](h.t, z ? `${z.n}، ${z.f.n}` : 'موقع غير محدد');
  A.alert(a.l, txt);
}

/* ---------- رصد التغييرات: تنبيه، إغلاق، إخلاء ---------- */
let prevSt = {};
function detect() {
  if (!booted) { alerts.forEach(a => { seen.add(a.id); prevSt[a.id] = a.st; }); booted = true; return; }
  alerts.forEach(a => {
    if (!seen.has(a.id)) {
      seen.add(a.id); prevSt[a.id] = a.st;
      if (H.LIVE(a.st) && Date.now() - a.at < 10 * 60e3) { announce(a); if (a.by !== me().uid || a.l >= 4) showOv(a); else toast('أُرسل بلاغك', H.L[a.l].c); }
    } else if (prevSt[a.id] !== a.st) {
      const was = prevSt[a.id]; prevSt[a.id] = a.st;
      if (a.st === 'closed') { A.play('done'); A.say(H.VOICE.closed, 1500); toast('أُغلق بلاغ: ' + (H.map[a.code] || {}).t, 'var(--l1)'); }
      else if (a.st === 'active' && was !== 'active') { A.play(a.l); toast(`تأكيد البلاغ · ${a.resp || ''}`, H.L[a.l].c); }
    }
  });
}

/* ---------- التكرار والتذكير كل 20 ثانية ----------
   1) قبل أي استلام: تتكرر صافرة البلاغ وقراءته على كل الأجهزة (عدا جهاز المبلّغ).
   2) بعد أول استلام من أي منسوب: تتوقف الصافرة عند المنسوبين، ويستمر التذكير عند المسؤولين
      حتى يحدّث أحدهم حالة البلاغ (بدء التحقق أو التأكيد أو الإلغاء). */
const REP_MS = 20e3;
const anyAck = a => a.st !== 'new' || Object.values(acks).some(k => k && k.m && k.m[a.id]);
setInterval(() => {
  if (!me() || isTV()) return;
  const now = Date.now();
  live().filter(a => a.l >= 3 && a.st === 'new' && now - a.at < 60 * 60e3).forEach(a => {
    if (now - (lastEsc[a.id] || a.at) < REP_MS - 500) return;
    const h = H.map[a.code] || { t: a.code }, z = ZONES[a.z], zn = z ? `${z.n}، ${z.f.n}` : 'موقع غير محدد';
    if (!anyAck(a)) {
      if (a.by === me().uid || role().ro) return;
      lastEsc[a.id] = now; announce(a);
      toast(`بلاغ لم يُستلم بعد — ${h.t}`, H.L[a.l].c, 6000);
    } else if (role().crit) {
      lastEsc[a.id] = now; const d = A.play('esc');
      A.say((officialAcked(a) ? H.VOICE.pend : H.VOICE.esc)(h.t, zn), d + 200);
      toast(`تذكير: حدّث حالة البلاغ — ${h.t} (منذ ${Math.max(1, Math.floor((now - a.at) / 60e3))} د)`, H.L[a.l].c, 8000);
    }
  });
}, 5e3);

/* ================= الإخلاء والحصر ================= */
function evBanner(ev, tv) {
  const rep = roll.filter(x => ZONES[x.z]).length, tot = ev.total || CLASSES.length, miss = roll.reduce((s, x) => s + (x.m || 0), 0), pres = roll.reduce((s, x) => s + (x.n || 0), 0), abs = roll.reduce((s, x) => s + (x.a || 0), 0);
  return `<div class="evb ${ev.drill ? 'drill' : ''}" style="margin-bottom:14px"><div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
   <div style="flex:1;min-width:200px"><div style="font-weight:800;opacity:.85">${ev.drill ? 'تمرين إخلاء' : 'حالة إخلاء'} · بدأ ${clock(ev.at)}</div><h2>${ev.sc ? esc(ev.sc) : 'إخلاء — إلى نقطة التجمع'}</h2>${ev.sc ? `<div style="font-weight:800;margin-top:2px">${evBk(ev).length ? `⛔ مغلق: ${evBk(ev).map(k => 'المخرج ' + EXN[k]).join('، ')} · ` : ''}اتبعوا المسارات إلى نقطة التجمع</div>` : ''}</div>
   <div class="tm" data-t="${ev.at}">${mmss(Date.now() - ev.at)}</div></div>
   <div style="margin-top:10px;font-weight:800">رصد الفصول: ${rep} من ${tot} · الحاضرون ${pres} من ${S.students || '—'}${abs ? ` · الغائبون اليوم ${abs}` : ''}${miss ? ` · <span style="color:#ffd27a">المفقودون ${miss}</span>` : ''}</div>
   <div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, rep / tot * 100)}%"></i></div>
   ${tv ? '' : `<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" data-ev="roll" style="background:#fff;color:#7a1018">رصد فصلي</button><button class="btn" data-ev="board">لوحة الحصر</button></div>`}</div>`;
}
function bindEv(root) { $$('[data-ev]', root).forEach(b => b.onclick = () => b.dataset.ev === 'roll' ? rollSheet() : go('evac')); }
function rollSheet() {
  const ev = activeEvac(); if (!ev) return;
  const mine = roll.filter(x => x.by === me().uid).map(x => x.z);
  sheet(`<div class="sh-h"><h3>رصد الفصل في نقطة التجمع</h3>${xBtn()}</div>
  <label class="fld"><span>الفصل</span><select class="inp" id="rz">${CLASSES.map(z => `<option value="${z.c}">${esc(z.n)} · ${esc(z.f.n)}${roll.find(x => x.z === z.c) ? ' ✓' : ''}</option>`).join('')}<option value="OTHER">مجموعة أخرى (صالة، مختبر، ساحة…)</option></select></label>
  <div class="card" id="rcap" style="margin-bottom:12px;font-weight:800"></div>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px"><label class="fld"><span>الحاضرون</span><input class="inp" id="rn" type="number" min="0" inputmode="numeric"></label>
  <label class="fld"><span>الغائبون اليوم</span><input class="inp" id="ra" type="number" min="0" value="0" inputmode="numeric"></label>
  <label class="fld"><span>المفقودون</span><input class="inp" id="rm" type="number" min="0" value="0" inputmode="numeric"></label></div>
  <label class="fld"><span>ملاحظة</span><input class="inp" id="ro" maxlength="80" placeholder="مثال: طالب في العيادة"></label>
  <button class="btn grn blk" id="rs">تأكيد الرصد</button>${mine.length ? `<p class="note">رصدت سابقًا: ${mine.map(c => esc((ZONES[c] || { n: 'مجموعة أخرى' }).n)).join('، ')}</p>` : ''}`, s => {
    const cap = () => (ZONES[$('#rz', s).value] || {}).cap || 0, auto = { on: true };
    const calc = () => { const c = cap(), n = +$('#rn', s).value || 0, a = +$('#ra', s).value || 0;
      $('#rcap', s).innerHTML = c ? `عدد طلاب الفصل في نور: ${c}` + ($('#rn', s).value !== '' ? ` · المجموع ${n + a + (+$('#rm', s).value || 0)}` : '') : 'مجموعة خارج الفصول — أدخل الأعداد يدويًا';
      if (c && auto.on && $('#rn', s).value !== '') $('#rm', s).value = Math.max(0, c - n - a); };
    $('#rm', s).oninput = () => { auto.on = false; calc(); };
    ['#rz', '#rn', '#ra'].forEach(q => $(q, s).addEventListener('input', calc)); $('#rz', s).onchange = calc; calc();
    $('#rs', s).onclick = async e => { const n = $('#rn', s).value; if (n === '') return toast('اكتب عدد الحاضرين', 'var(--l3)'); e.target.disabled = true;
      let z = $('#rz', s).value; if (z === 'OTHER') z = 'OTHER-' + me().uid.slice(0, 6);
      try { await ST.report(ev.id, z, n, $('#rm', s).value, $('#ro', s).value, $('#ra', s).value); closeSheet(); A.play('ack'); toast('سُجّل الرصد', 'var(--l1)'); } catch (x) { e.target.disabled = false; toast('تعذّر التسجيل', 'var(--l5)'); } };
  });
}
/* بدء التمرين: سيناريو جاهز أو مخصص أو تمرين عام — يحدد موقع الخطر والمخارج المغلقة فتتغير المسارات */
async function startDrill(pick) {
  if (activeEvac()) return go('evac');
  const st = pick || { id: 'none', z: '', bk: [], f: 'G' };
  const scs = S.drills || [];
  const cur = st.id === 'custom' ? { t: 'سيناريو مخصص', z: st.z, bk: st.bk } : scs.find(x => x.id === st.id) || { t: 'تمرين عام', z: '', bk: [] };
  const z = cur.z && ZONES[cur.z], fid = st.id === 'custom' ? st.f : z ? z.f.id : 'G', f = S.floors.find(x => x.id === fid);
  const sh = sheet(`<div class="sh-h"><h3>بدء تمرين إخلاء</h3>${xBtn()}</div>
  <p class="mute" style="font-weight:700;margin-bottom:10px">اختر سيناريو: يُعلَّم موقع الخطر وتُغلق المخارج القريبة منه، فتتغير المسارات على كل الأجهزة ويتدرّب الجميع على المخرج البديل.</p>
  <div class="sc-g">
   <button class="sc-c ${st.id === 'none' ? 'on' : ''}" data-sc="none"><b>تمرين عام</b><small>كل المخارج مفتوحة، دون موقع خطر</small></button>
   ${scs.map(x => `<button class="sc-c ${st.id === x.id ? 'on' : ''}" data-sc="${x.id}"><b>${esc(x.t)}</b><small>${esc(x.d)}</small>${x.bk.length ? `<em>مغلق: ${x.bk.map(k => EXN[k]).join('، ')}</em>` : ''}</button>`).join('')}
   <button class="sc-c ${st.id === 'custom' ? 'on' : ''}" data-sc="custom"><b>سيناريو مخصص</b><small>اختر موقع الخطر من المخطط وأغلق ما تريد من المخارج</small></button>
  </div>
  ${st.id === 'custom' ? `<div class="sc-cu"><div class="ftabs">${S.floors.filter(x => ROUTES.has(x.id)).map(x => `<button data-cf="${x.id}" class="${x.id === fid ? 'on' : ''}">${esc(x.n)}</button>`).join('')}</div>
    <div class="fld" style="margin:8px 0"><span>المخارج المغلقة</span><div class="chips">${[1, 2, 3].map(k => `<button data-bk="${k}" class="${st.bk.includes(k) ? 'on shut' : ''}">${st.bk.includes(k) ? '✕ ' : ''}المخرج ${EXN[k]}</button>`).join('')}</div></div>
    <p class="note" style="margin:0 0 6px">${st.z ? `موقع الخطر: <b>${esc(zName(st.z))}</b> — اضغط موقعًا آخر لتغييره` : 'اضغط على المخطط لتحديد موقع الخطر'}</p></div>` : ''}
  <div class="plan rt-plan sc-pv">${planSVG(f, { routes: { hz: cur.z || null, block: cur.bk } })}</div>
  <button class="btn red blk" id="dg" style="margin-top:14px;padding:16px">بدء التمرين — ${esc(cur.t)}</button>
  <p class="note">تعمل صافرة الإخلاء على جميع الأجهزة مع قراءة السيناريو، ويبدأ المؤقت ورصد الفصول، ويُحفظ السيناريو في سجل التمارين.</p>`, s => {
    $$('[data-sc]', s).forEach(b => b.onclick = () => { const id = b.dataset.sc; startDrill(id === 'custom' ? { id, z: st.z || '', bk: st.bk || [], f: st.f || 'G' } : { id }); });
    $$('[data-cf]', s).forEach(b => b.onclick = () => startDrill({ ...st, f: b.dataset.cf, z: '' }));
    $$('[data-bk]', s).forEach(b => b.onclick = () => { const k = +b.dataset.bk, bk = st.bk.includes(k) ? st.bk.filter(x => x !== k) : [...st.bk, k]; startDrill({ ...st, bk }); });
    st.id === 'custom' && $$('.sc-pv .z', s).forEach(g => g.onclick = () => { const c = g.dataset.z, t = ZONES[c].t; if (['assembly', 'gate'].includes(t) || ZONES[c].ring) return; startDrill({ ...st, z: c }); });
    $('#dg', s).onclick = async e => {
      if (st.id === 'custom' && !st.z && !st.bk.length) return toast('حدد موقع الخطر أو أغلق مخرجًا', 'var(--l3)');
      e.target.disabled = true;
      try {
        await ST.startEvac({ drill: true, total: CLASSES.length, ...(st.id !== 'none' ? { sc: cur.t, hz: cur.z || '', bk: cur.bk || [] } : {}) });
        rtFloor = cur.z && ZONES[cur.z] ? ZONES[cur.z].f.id : 'G'; rtSel = null; rtHide = false;
        closeSheet(); go('evac');
      } catch (x) { toast('تعذّر البدء', 'var(--l5)'); e.target.disabled = false; }
    };
  });
  sh.classList.add('wide');
}
/* ---------- مسارات الإخلاء ---------- */
let rtFloor = 'G', rtSel = null, rtHide = false;
const evHz = ev => { if (!ev) return null; if (ev.hz && ZONES[ev.hz]) return ev.hz; if (!ev.alertId) return null; const a = alerts.find(x => x.id === ev.alertId); return a && ZONES[a.z] ? a.z : null; };
const evBk = ev => (ev && ev.bk) || [];
const EXN = { 1: 'الشرقي', 2: 'الشمالي', 3: 'الجنوبي' };
function routesBlock(box, ev) {
  if (!window.ROUTES) return;
  const fl = S.floors.filter(f => ROUTES.has(f.id)), f = fl.find(x => x.id === rtFloor) || fl[0]; rtFloor = f.id;
  const hz = evHz(ev), bk = evBk(ev), tot = ev ? (ev.total || CLASSES.length) : 0, rep = ev ? roll.filter(x => ZONES[x.z]).length : 0;
  if (rtSel && (!ZONES[rtSel] || ZONES[rtSel].f.id !== f.id)) rtSel = null;
  const ds = rtSel && ROUTES.describe(f.id, rtSel, ZONES, hz, bk);
  const gd = ROUTES.guide(f, ZONES, hz, bk);
  const opts = f.z.filter(z => !['cor', 'stair', 'assembly', 'gate'].includes(z.t) && !z.ring && !(f.id === 'G' && z.y >= 520));
  box.innerHTML = `${ev && ev.sc ? `<div class="sc-bar"><span>سيناريو التمرين</span><b>${esc(ev.sc)}</b><div class="sc-m">${hz ? `<em>موقع الخطر: ${esc(zName(hz))}</em>` : ''}${bk.length ? `<em class="cls">مغلق: ${bk.map(k => 'المخرج ' + EXN[k]).join('، ')}</em>` : ''}</div></div>` : ''}<div class="rt-head"><div><h2>مسارات الإخلاء إلى نقطة التجمع</h2><p>اتبع لون مسارك ورقم المخرج في الأسهم${hz ? ' — المسارات تتجنّب موقع الخطر' : ''}${bk.length ? ' والمخارج المغلقة' : ''}</p></div>
    <div class="rt-ctl">${rtBtn(!rtHide, 'rtH')}<select class="inp" id="rtS"${rtHide ? ' disabled' : ''}><option value="">مسار فصلي أو موقعي…</option>${opts.map(z => `<option value="${z.c}" ${z.c === rtSel ? 'selected' : ''}>${esc(z.n)}</option>`).join('')}</select></div></div>
   <div class="ftabs">${fl.map(x => `<button data-rf="${x.id}" class="${x.id === f.id ? 'on' : ''}">${esc(x.n)}${hz && ZONES[hz].f.id === x.id ? '<i style="background:var(--l5)"></i>' : ''}</button>`).join('')}</div>
   <div class="plan${rtHide ? '' : ' rt-plan'}">${planSVG(f, rtHide ? {} : { routes: { hz, block: bk, sel: rtSel, count: ev ? `${rep} من ${tot} فصلًا وصل` : '' } })}</div>
   ${rtHide ? '' : ds ? `<div class="rt-steps" style="--c:${ds.c}">${ds.steps.map((t, i) => `<span>${esc(t)}</span>${i < ds.steps.length - 1 ? '<i>←</i>' : ''}`).join('')}</div>`
        : `<div class="rt-leg">${({ G: [['1', 'المخرج الشرقي'], ['2', 'المخرج الشمالي'], ['3', 'المخرج الجنوبي']], F2: [['s', 'الدرج ثم مخرج الدور الأول']], F3: [['s', 'الدرج ثم مخرج الدور الأول']], S1: [['1', 'مخرج الصالة ثم الملاعب']], S2: [['s', 'بيت الدرج إلى الأسفل']] }[f.id] || []).map(([k, t]) => `<span style="--c:${ROUTES.color[k]}"><b>${k === 's' ? '⇣' : k}</b>${t}</span>`).join('')}<span class="hint">اضغط على أي فصل لإبراز مساره</span></div>`}
   ${rtHide ? '' : `<details class="rt-guide"${ev ? ' open' : ''}><summary>دليل الاتجاهات · ${esc(f.n)}</summary><div class="rt-gl">${gd.map(g => `<div class="rt-gi" style="--c:${g.c}"><div class="rt-gh"><b>${g.ex.k === 's' ? '⇣' : g.ex.k}</b>${esc(g.ex.n)}${g.ex.k === 's' ? ` <small>ثم المخرج ${EXN[g.ex.to] || ''}</small>` : ''}</div><div class="rt-gz">${g.zs.map(z => `<span class="${z.c === hz ? 'hz' : ''}" data-gz="${z.c}">${esc(z.n)}</span>`).join('')}</div></div>`).join('')}</div></details>`}`;
  $$('[data-rf]', box).forEach(b => b.onclick = () => { rtFloor = b.dataset.rf; rtSel = null; routesBlock(box, ev); });
  $('#rtS', box).onchange = e => { rtSel = e.target.value || null; routesBlock(box, ev); };
  $('#rtH', box).onclick = () => { rtHide = !rtHide; routesBlock(box, ev); };
  $$('[data-gz]', box).forEach(b => b.onclick = () => { rtSel = b.dataset.gz; routesBlock(box, ev); box.scrollIntoView({ behavior: 'smooth' }); });
  $$('.z', box).forEach(g => g.onclick = () => { const c = g.dataset.z; if (opts.some(z => z.c === c)) { rtSel = rtSel === c ? null : c; routesBlock(box, ev); } });
}
function routesSheet() { const s = sheet(`<div class="sh-h"><h3>معاينة مسارات الإخلاء</h3>${xBtn()}</div><div id="rtB"></div>`, s => routesBlock($('#rtB', s), null)); s.classList.add('wide'); }
function vEvac(V) {
  const ev = activeEvac(), r = role();
  if (ev) {
    const byZ = Object.fromEntries(roll.map(x => [x.z, x])), extra = roll.filter(x => !ZONES[x.z]);
    const pend = CLASSES.filter(z => !byZ[z.c]).length;
    V.innerHTML = `${evBanner(ev)}
    <div class="card rt-card" id="rtB"></div>
    <div class="h"><h2>لوحة الحصر</h2><span class="mute" style="font-weight:700">متبقٍ ${pend}</span></div>
    <div class="card"><div class="cls-g">${CLASSES.map(z => { const x = byZ[z.c]; return `<div class="cl ${x ? (x.m ? 'miss' : 'ok') : ''}"><b>${esc(z.n)}</b><small>${x ? `${x.n} من ${z.cap || '—'}${x.a ? ` · غائب ${x.a}` : ''}${x.m ? ` · <b style="display:inline;color:#ff8b8f">${x.m} مفقود</b>` : ''}` : `بانتظار الرصد · ${z.cap || ''}`}</small></div>`; }).join('')}
    ${extra.map(x => `<div class="cl ${x.m ? 'miss' : 'ok'}"><b>أخرى</b><small>${x.n} حاضر${x.m ? ` · ${x.m} مفقود` : ''}</small></div>`).join('')}</div></div>
    ${roll.some(x => x.note || x.m) ? `<div class="h"><h2>ملاحظات الرصد</h2></div><div class="card"><table class="tb"><tr><th>الفصل</th><th>المعلم</th><th>ملاحظة</th></tr>${roll.filter(x => x.note || x.m).map(x => `<tr><td>${esc((ZONES[x.z] || { n: 'أخرى' }).n)}</td><td>${esc(x.byName)}</td><td>${x.m ? `<b style="color:var(--l5)">${x.m} مفقود</b> ` : ''}${esc(x.note || '')}</td></tr>`).join('')}</table></div>` : ''}
    ${r.close ? `<button class="btn grn blk" id="evDone" style="margin-top:16px;padding:16px">تأكيد اكتمال الإخلاء والحصر</button>${pend ? `<p class="note">ما زال ${pend} فصل بانتظار الرصد — يمكنك التأكيد بعد التحقق ميدانيًا.</p>` : ''}` : '<p class="note">يؤكد اكتمال الإخلاء منسق الأمن والسلامة أو المدير أو الوكيل، ويستمر الإنذار حتى ذلك.</p>'}`;
    bindEv(V); routesBlock($('#rtB', V), ev);
    $('#evDone') && ($('#evDone').onclick = async e => { e.target.disabled = true;
      const sum = { dur: Date.now() - ev.at, reported: roll.filter(x => ZONES[x.z]).length, present: roll.reduce((s, x) => s + (x.n || 0), 0), absent: roll.reduce((s, x) => s + (x.a || 0), 0), missing: roll.reduce((s, x) => s + (x.m || 0), 0) };
      try { await ST.finishEvac(ev.id, sum); if (ev.alertId) { const a = alerts.find(x => x.id === ev.alertId); a && H.LIVE(a.st) && await ST.updateAlert(a.id, { st: 'handle' }, a); } }
      catch (x) { e.target.disabled = false; toast('تعذّر التأكيد', 'var(--l5)'); } });
    return;
  }
  const done = evacs.filter(e => e.st === 'done');
  V.innerHTML = `<div class="card"><h2 style="font-size:20px;font-weight:900">الإخلاء والحصر</h2><p class="mute" style="font-weight:700;margin-top:4px">لا توجد حالة إخلاء الآن. يبدأ الإخلاء الحقيقي عند تأكيد بلاغ باستجابة «إخلاء خارجي»، ويبدأ التمرين من هنا.</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">${r.close ? '<button class="btn red" id="dr">بدء تمرين إخلاء</button>' : ''}<button class="btn" id="rtP">معاينة مسارات الإخلاء</button></div></div>
  <div class="h"><h2>سجل التمارين والإخلاءات</h2><span class="mute" style="font-weight:700">${done.length}</span></div>
  ${done.length ? `<div class="card" style="overflow:auto"><table class="tb"><tr><th>التاريخ</th><th>النوع</th><th>السيناريو</th><th>المدة</th><th>الفصول</th><th>الحاضرون</th><th>الغائبون</th><th>المفقودون</th></tr>
  ${done.map(e => `<tr><td>${new Date(e.at).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' })} · ${clock(e.at)}</td><td>${e.drill ? 'تمرين' : '<b style="color:var(--l5)">حقيقي</b>'}</td><td>${esc(e.sc || (e.drill ? 'عام' : '—'))}</td><td dir="ltr" style="text-align:right">${mmss(e.dur || 0)}</td><td>${e.reported ?? '—'} / ${e.total ?? '—'}</td><td>${e.present ?? '—'}</td><td>${e.absent ?? '—'}</td><td>${e.missing ? `<b style="color:var(--l5)">${e.missing}</b>` : '0'}</td></tr>`).join('')}</table></div>` : '<div class="card empty">لم يُسجَّل أي تمرين بعد</div>'}`;
  $('#dr') && ($('#dr').onclick = startDrill);
  $('#rtP').onclick = routesSheet;
}
/* صوت الإخلاء يتكرر على كل الأجهزة حتى التأكيد */
function evacLoop() {
  const ev = activeEvac();
  if (ev && evacSeen !== ev.id) {
    evacSeen = ev.id; clearInterval(evacTimer);
    const ring = () => { const d = A.play('evac'); return d; };
    const sv = ev.sc ? `${ev.drill ? 'تمرين. ' : 'تنبيه. '}${ev.sc}.${evBk(ev).length ? ' ' + evBk(ev).map(k => 'المخرج ' + EXN[k]).join(' و') + ' مغلق.' : ''} توجّهوا بهدوء عبر المسارات المعروضة إلى نقطة التجمع.` : H.VOICE.evac;
    const d = ring(); A.say(sv, d + 300);
    evacTimer = setInterval(ring, 20e3);
    if (view !== 'evac' && !isTV()) toast(ev.drill ? 'بدأ تمرين إخلاء' : 'إخلاء — توجهوا لنقطة التجمع', 'var(--l5)', 6000);
  } else if (!ev && evacSeen) {
    const was = evacs.find(e => e.id === evacSeen); evacSeen = null; clearInterval(evacTimer);
    if (was && was.st === 'done') { A.play('done'); A.say(H.VOICE.evacDone, 1500); toast(`اكتمل ${was.drill ? 'التمرين' : 'الإخلاء'} في ${mmss(was.dur || 0)}`, 'var(--l1)', 7000); }
  }
}
setInterval(() => $$('.tm[data-t]').forEach(t => t.textContent = mmss(Date.now() - +t.dataset.t)), 1000);

/* ================= الإعدادات ================= */
function vMore(V) {
  const u = me(), r = role(), inf = A.info(), p = inf.pref;
  const gl = { m: 'ذكر', f: 'أنثى', '?': '' };
  V.innerHTML = `<div class="card"><div class="row"><div class="lb"><b>${esc(u.name || r.n || r.t)}</b><small>${esc(r.t)}${u.email ? ' · ' + esc(u.email) : ''}</small></div><button class="btn" id="out">تسجيل الخروج</button></div></div>
  ${u.official ? `<div class="card" style="margin-top:12px;border-color:var(--acc)"><div class="row"><div class="lb"><b>التقارير والإحصاءات</b><small>البلاغات، سرعة الاستجابة، المواقع، التمارين، الجاهزية — مع رسوم بيانية وتصدير PDF</small></div><button class="btn pri" id="repGo">فتح التقارير</button></div></div>` : ''}
  <div class="h"><h2>الصوت والقراءة</h2></div><div class="card">
   <div class="row"><div class="lb"><b>صوت القارئ</b><small>${inf.list.length ? `الصوت الحالي: ${esc(inf.current)}${inf.fake ? ' (لا يوجد على هذا الجهاز صوت بالجنس المختار، فقرّبناه بتعديل طبقة الصوت)' : ''}` : 'لا توجد أصوات عربية على هذا الجهاز — يمكن تثبيتها من إعدادات الجهاز'}</small></div>
    <div class="seg" style="margin:0;width:150px"><button data-g="m" class="${p.voice === 'm' ? 'on' : ''}">ذكر</button><button data-g="f" class="${p.voice === 'f' ? 'on' : ''}">أنثى</button></div></div>
   <div class="row"><div class="lb"><b>اختيار صوت محدد</b><small>الأصوات العربية المثبتة على جهازك</small></div>
    <select class="inp" id="vn" style="width:200px"><option value="">تلقائي حسب الجنس</option>${inf.list.map(v => `<option value="${esc(v.name)}" ${p.voiceName === v.name ? 'selected' : ''}>${esc(v.name)}${gl[v.g] ? ' · ' + gl[v.g] : ''}</option>`).join('')}</select></div>
   <div class="row"><div class="lb"><b>القراءة الصوتية للتنبيهات</b><small>قراءة نوع الخطر وموقعه بعد النغمة</small></div><button class="sw ${p.speak ? 'on' : ''}" id="spk"></button></div>
   <div class="row"><div class="lb"><b>سرعة القراءة</b></div><input type="range" id="rt" min=".75" max="1.2" step=".05" value="${p.rate}"></div>
   <div class="row"><div class="lb"><b>مستوى الصوت</b></div><input type="range" id="vl" min=".2" max="1" step=".05" value="${p.vol}"></div>
   <div class="row" style="flex-wrap:wrap"><div class="lb" style="flex-basis:100%"><b>تجربة النغمات</b><small>اضغط لسماع نغمة كل درجة مع القراءة</small></div>
    <div class="chips">${[5, 4, 3, 2].map(l => `<button data-t="${l}" style="color:${H.L[l].c}">${H.L[l].n}</button>`).join('')}<button data-t="evac">الإخلاء</button><button data-t="esc">التذكير</button><button data-t="done">الإغلاق</button></div></div></div>
  <div class="h"><h2>إشعارات الجوال</h2></div><div class="card" id="pushC"></div>
  ${/Android/i.test(navigator.userAgent) && !ST.native() ? `<div class="card" style="margin-top:12px;border-color:var(--acc)"><b>تطبيق أندرويد</b><p class="mute" style="font-weight:700;margin:4px 0 10px">للحصول على الصافرة والقراءة الصوتية حتى مع إغلاق المنصة وقفل الشاشة.</p><a class="btn pri" href="https://github.com/p152857/radar-khalid/releases/latest/download/radar-khalid.apk">تنزيل التطبيق</a></div>` : ''}
  <div class="h"><h2>شاشة العرض</h2></div><div class="card"><p style="font-weight:700">اعرض الرادار والمخططات والبلاغات الحية على شاشة المكتب أو التلفاز. افتح الرابط على الشاشة وسجّل دخولًا عاديًا.</p>
   <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn pri" id="tvGo">${ni('tv', 20)} فتح شاشة العرض</button><button class="btn" id="tvCp">نسخ الرابط</button></div></div>
  ${u.pos === 'admin' ? `<div class="h"><h2>إدارة النظام</h2></div><div class="card adm-c"><div class="row"><div class="lb"><b>المنسوبون والصلاحيات</b><small>${roster.length} منسوبًا · إضافة وحذف، حجز الأسماء، ترقية منسوب إلى مسؤول، وتغيير رمز دخول المدرسة</small></div><button class="btn pri" id="admGo">فتح الإدارة</button></div>
   <div class="adm-g"><button class="adm-t" id="rdGo">${ni('radar', 26)}<b>جاهزية الأجهزة</b><small>من سيصله الإنذار فعلًا</small></button><button class="adm-t" id="qrGo">${ni('plans', 26)}<b>ملصقات QR</b><small>طباعة أو PDF لكل المواقع</small></button><button class="adm-t" id="auGo">${ni('log', 26)}<b>سجل العمليات</b><small>من فعل ماذا ومتى</small></button></div>
   ${ST.demo ? '<button class="btn" id="rst" style="margin-top:10px">مسح بيانات التجربة</button>' : ''}</div>`
   : r.close ? `<div class="h"><h2>المتابعة</h2></div><div class="card"><div class="row"><div class="lb"><b>جاهزية الأجهزة</b><small>من فعّل الإشعارات ومن يحتاج ضبط جهازه</small></div><button class="btn pri" id="rdGo">عرض</button></div></div>` : ''}
  <p class="note" style="text-align:center">رادار المخاطر · ${esc(S.name)} · تصميم وتطوير Kaspersky</p>`;
  $('#out').onclick = () => ST.signOut();
  $('#repGo') && ($('#repGo').onclick = () => openReports());
  drawPush($('#pushC'));
  $$('[data-g]', V).forEach(b => b.onclick = () => { A.setPref('voice', b.dataset.g); A.setPref('voiceName', ''); A.arm(); A.say(b.dataset.g === 'm' ? 'هذا هو الصوت المختار للتنبيهات.' : 'هذا هو الصوت المختار للتنبيهات.'); render(); });
  $('#vn').onchange = e => { A.setPref('voiceName', e.target.value); A.arm(); A.say('تجربة صوت القارئ.'); };
  $('#spk').onclick = () => { A.setPref('speak', !p.speak); render(); };
  $('#rt').onchange = e => A.setPref('rate', +e.target.value);
  $('#vl').oninput = e => A.setVol(+e.target.value);
  $$('[data-t]', V).forEach(b => b.onclick = () => { A.arm(); const k = b.dataset.t; if (/^\d$/.test(k)) A.alert(+k, H.VOICE[k]('تجربة تنبيه', 'فصل 101، الدور الأول')); else { const d = A.play(k); k === 'evac' && A.say(H.VOICE.evac, d + 300); } });
  const url = location.href.split('#')[0] + '#tv';
  $('#tvGo').onclick = () => { location.hash = '#tv'; };
  $('#tvCp').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(url); toast('نُسخ الرابط'); };
  $('#admGo') && ($('#admGo').onclick = () => adminSheet());
  $('#rdGo') && ($('#rdGo').onclick = () => readinessSheet());
  $('#qrGo') && ($('#qrGo').onclick = () => qrSheet());
  $('#auGo') && ($('#auGo').onclick = () => auditSheet());
  $('#rst') && ($('#rst').onclick = () => { ST.resetDemo(); toast('مُسحت بيانات التجربة'); });
}

/* ---------- إدارة المنسوبين والصلاحيات (مدير النظام) ---------- */
const ELEV_POS = ['officer', 'principal', 'vp', 'coord', 'counsel1', 'counsel2', 'activity'];
/* تأكيد بضغطة ثانية بدل نوافذ المتصفح */
function twice(b, msg, fn) {
  b.onclick = async () => {
    if (!b.dataset.arm) { b.dataset.arm = 1; b.dataset.t = b.innerHTML; b.innerHTML = msg; b.classList.add('arm'); setTimeout(() => { if (b.isConnected && b.dataset.arm) { delete b.dataset.arm; b.innerHTML = b.dataset.t; b.classList.remove('arm'); } }, 4000); return; }
    delete b.dataset.arm; b.innerHTML = b.dataset.t; b.classList.remove('arm'); b.disabled = true; try { await fn(); } finally { if (b.isConnected) b.disabled = false; }
  };
}
async function adminSheet(keep) {
  let D;
  try { D = await ST.adminData(); D.claims = await ST.claims(); } catch (e) { return toast('تعذّر تحميل بيانات الإدارة — تأكد من نشر القواعد الجديدة', 'var(--l5)'); }
  const q0 = keep && keep.q || '';
  const devs = n => D.members.filter(m => !m.d && (m.name || '') === n);
  const names = new Set(roster.map(r => r.n));
  const orphans = D.members.filter(m => m.d || !names.has(m.name || ''));
  const posOpts = sel => ELEV_POS.map(k => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(S.roles[k].t)}${S.roles[k].n ? ' — ' + esc(S.roles[k].n) : k === 'officer' ? ' — جميع العمليات' : ''}</option>`).join('');
  const row = r => {
    const ds = devs(r.n), ev = ds.map(d => D.elev[d.id]).find(Boolean), cl = D.claims[r.n];
    return `<div class="mb" data-n="${esc(r.n)}"><div class="mb-h"><div class="lb"><b>${esc(r.n)}</b><small>${esc(r.r || '—')}</small></div>
      <div class="mb-s">${ev ? `<span class="tag up">${esc(S.roles[ev.pos].t)}</span>` : ''}<span class="tag ${ds.length ? 'on' : ''}">${ds.length ? `دخل من ${ds.length === 1 ? 'جهاز' : ds.length + ' أجهزة'}` : 'لم يدخل بعد'}</span>${cl ? `<span class="tag lk">🔒 ${cl.multi ? 'محجوز · مسموح بعدة أجهزة' : 'محجوز لجهاز واحد'}</span>` : ''}</div></div>
      <div class="mb-a">${ds.length ? (ev ? `<button class="btn sm" data-dem>إلغاء الترقية</button>` : `<select class="inp sm" data-pos>${posOpts('officer')}</select><button class="btn sm pri" data-up>ترقية إلى مسؤول</button>`) : '<small class="mute" style="font-weight:700">تتاح الترقية بعد دخوله المنصة بجهازه</small>'}
      ${cl ? `<button class="btn sm" data-cm>${cl.multi ? 'جهاز واحد فقط' : 'السماح بعدة أجهزة'}</button><button class="btn sm" data-cf>إلغاء الحجز</button>` : ''}
      <button class="btn sm red" data-del>حذف</button></div></div>`;
  };
  const sh = sheet(`<div class="sh-h"><h3>المنسوبون والصلاحيات</h3>${xBtn()}</div>
  <div class="card adm-k"><div class="row"><div class="lb"><b>رمز دخول المدرسة</b><small>يدخل به المنسوبون أول مرة</small></div><span class="code-v" id="gv">${esc(D.gate || '—')}</span></div>
   <div class="adm-in"><input class="inp" id="gk" inputmode="numeric" maxlength="12" placeholder="الرمز الجديد (4–12 حرفًا أو رقمًا)" autocomplete="off"><button class="btn" id="gs">تغيير الرمز</button></div>
   <p class="note" style="margin-top:8px">عند التغيير يُطلب الرمز الجديد من جميع المنسوبين مرة واحدة، وتبقى أسماؤهم وصلاحياتهم. غيّره إذا انتشر الرمز أو بعد حذف منسوب لمنع عودته.</p></div>
  <div class="card" style="margin-top:12px"><b>إضافة منسوب</b>
   <div class="adm-in"><input class="inp" id="an" maxlength="60" placeholder="الاسم الكامل"><input class="inp" id="ar" maxlength="40" placeholder="العمل (معلم، إداري…)" style="max-width:170px"><button class="btn pri" id="aa">إضافة</button></div></div>
  <div class="h"><h2>القائمة</h2><span class="mute" style="font-weight:700">${roster.length} منسوبًا · ${Object.keys(D.elev).length} مسؤولًا مرقّى</span></div>
  <input class="inp" id="mq" placeholder="ابحث بالاسم" value="${esc(q0)}" style="margin-bottom:10px">
  <div id="ml"></div>
  ${orphans.length ? `<div class="h"><h2>أجهزة أخرى</h2></div><div class="card">${orphans.map(m => `<div class="row"><div class="lb"><b>${m.d ? 'شاشة عرض' : esc(m.name || 'بلا اسم')}</b><small>${m.d ? '' : 'اسم غير مدرج في القائمة · '}دخل ${new Date(m.at || 0).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' })}</small></div><button class="btn sm red" data-rm="${m.id}">إزالة الجهاز</button></div>`).join('')}</div>` : ''}
  <details class="card" style="margin-top:12px"><summary style="font-weight:800;cursor:pointer">استيراد القائمة كاملة من Excel</summary>
   <p class="mute" style="font-size:13px;font-weight:700;margin:8px 0">كل سطر «الاسم ثم مسافة جدولة (Tab) ثم العمل». تستبدل القائمة الحالية.</p>
   <textarea class="inp" id="rl" rows="7" style="resize:vertical">${esc(roster.map(r => r.n + '\t' + (r.r || '')).join('\n'))}</textarea><button class="btn pri" id="rsv" style="margin-top:10px">حفظ القائمة</button></details>`, s => {
    const draw = () => { const q = $('#mq', s).value.trim(); const list = roster.filter(r => !q || r.n.includes(q));
      $('#ml', s).innerHTML = list.length ? list.map(row).join('') : '<div class="card empty">لا يوجد اسم مطابق</div>'; bindRows(); };
    const again = () => adminSheet({ q: $('#mq', s).value });
    const bindRows = () => $$('.mb', s).forEach(el => {
      const n = el.dataset.n, ds = devs(n);
      const up = $('[data-up]', el), dem = $('[data-dem]', el), del = $('[data-del]', el), cf = $('[data-cf]', el), cm = $('[data-cm]', el), cl = D.claims[n];
      cf && twice(cf, 'تأكيد إلغاء الحجز', async () => { try { await ST.claimSet(n, null); ST.log('إلغاء حجز اسم', n); toast(`أُلغي حجز «${n}» — يحجزه أول جهاز يختاره`, 'var(--l1)', 6000); again(); } catch (e) { toast('تعذّر الإلغاء', 'var(--l5)'); } });
      cm && (cm.onclick = async () => { try { await ST.claimSet(n, { multi: !cl.multi }); ST.log(cl.multi ? 'قصر الاسم على جهاز واحد' : 'السماح بعدة أجهزة', n); toast(cl.multi ? 'أصبح الاسم لجهاز واحد' : 'يمكن الآن اختيار الاسم من أكثر من جهاز', 'var(--l1)'); again(); } catch (e) { toast('تعذّر التعديل', 'var(--l5)'); } });
      up && twice(up, 'تأكيد الترقية', async () => { const pos = $('[data-pos]', el).value;
        try { await Promise.all(ds.map(d => ST.elevate(d.id, pos, n))); ST.log('ترقية إلى مسؤول', `${n} ← ${S.roles[pos].t}`); toast(`رُقّي ${n} إلى ${S.roles[pos].t} — تظهر الصلاحيات عند فتحه المنصة`, 'var(--l1)', 6000); again(); } catch (e) { toast('تعذّرت الترقية', 'var(--l5)'); } });
      dem && twice(dem, 'تأكيد الإلغاء', async () => { try { await Promise.all(ds.map(d => ST.demote(d.id))); ST.log('إلغاء ترقية', n); toast('أُلغيت الترقية', 'var(--l1)'); again(); } catch (e) { toast('تعذّر الإلغاء', 'var(--l5)'); } });
      twice(del, 'تأكيد الحذف', async () => {
        try { await Promise.all(ds.map(d => ST.removeDevice(d.id))); await ST.claimSet(n, null).catch(() => { }); await ST.saveRoster(roster.filter(r => r.n !== n)); ST.log('حذف منسوب', n); toast(`حُذف ${n}${ds.length ? ' وأُخرجت أجهزته' : ''}`, 'var(--l1)'); setTimeout(again, 300); } catch (e) { toast('تعذّر الحذف', 'var(--l5)'); } });
    });
    $('#mq', s).oninput = draw; draw();
    twice($('#gs', s), 'تأكيد تغيير الرمز', async () => { const k = $('#gk', s).value.trim();
      if (!/^[\w\u0600-\u06FF]{4,12}$/.test(k)) return toast('الرمز من 4 إلى 12 حرفًا أو رقمًا بلا مسافات', 'var(--l3)');
      try { await ST.setGate(k); ST.log('تغيير رمز المدرسة', ''); $('#gv', s).textContent = k; $('#gk', s).value = ''; toast('تغيّر رمز المدرسة — زوّد المنسوبين بالرمز الجديد', 'var(--l1)', 6000); } catch (e) { toast('تعذّر تغيير الرمز', 'var(--l5)'); } });
    $('#aa', s).onclick = async () => { const n = $('#an', s).value.trim().replace(/\s+/g, ' '), r = $('#ar', s).value.trim();
      if (n.length < 3) return toast('اكتب الاسم', 'var(--l3)'); if (roster.some(x => x.n === n)) return toast('الاسم موجود في القائمة', 'var(--l3)');
      if (n.includes('/')) return toast('لا يُسمح بالرمز / في الاسم', 'var(--l3)');
      try { await ST.saveRoster([...roster, { n, r }]); ST.log('إضافة منسوب', n + (r ? ` (${r})` : '')); toast(`أُضيف ${n}`, 'var(--l1)'); setTimeout(() => adminSheet({ q: n }), 300); } catch (e) { toast('تعذّرت الإضافة', 'var(--l5)'); } };
    $$('[data-rm]', s).forEach(b => twice(b, 'تأكيد الإزالة', async () => { try { await ST.removeDevice(b.dataset.rm); ST.log('إزالة جهاز', (D.members.find(m => m.id === b.dataset.rm) || {}).name || 'شاشة عرض'); toast('أُزيل الجهاز', 'var(--l1)'); again(); } catch (e) { toast('تعذّرت الإزالة', 'var(--l5)'); } }));
    $('#rsv', s).onclick = async () => {
      const list = $('#rl', s).value.split('\n').map(l => l.split('\t')).map(([n, r]) => ({ n: (n || '').trim().replace(/\//g, '-'), r: (r || '').trim() })).filter(x => x.n).slice(0, 300);
      try { await ST.saveRoster(list); ST.log('استيراد قائمة المنسوبين', `${list.length} اسمًا`); toast(`حُفظت القائمة (${list.length})`, 'var(--l1)'); setTimeout(again, 300); } catch (e) { toast('تعذّر الحفظ', 'var(--l5)'); } };
  });
  sh.classList.add('wide');
}

/* ---------- جاهزية الأجهزة ---------- */
const DEV = { app: 'تطبيق أندرويد', ios: 'آيفون', aweb: 'متصفح أندرويد', pc: 'حاسب' };
/* حالة جهاز: ok جاهز، warn يعمل لكن يحتاج ضبطًا، bad لن يصله الإنذار والمنصة مغلقة */
function devState(r) {
  if (!r) return { k: 'bad', t: 'لم يُسجَّل الجهاز بعد' };
  if (r.dev === 'app') {
    if (!r.an) return { k: 'bad', t: 'الإشعارات مغلقة في التطبيق' };
    if (!r.android) return { k: 'bad', t: 'التطبيق لم يُسجَّل لاستقبال الإنذارات' };
    if (!r.ab) return { k: 'warn', t: 'توفير البطارية قد يؤخر الإنذار' };
    if (!r.af) return { k: 'warn', t: 'شاشة الإنذار الكاملة غير مسموحة' };
    return { k: 'ok', t: 'صافرة كاملة والمنصة مغلقة' };
  }
  if (r.wp === 'on' || (r.web && !r.wp)) return { k: r.dev === 'ios' ? 'warn' : 'ok', t: r.dev === 'ios' ? 'إشعار عادي دون صافرة متكررة (قيود آيفون)' : 'الإشعارات مفعّلة' };
  if (r.android && !r.dev) return { k: 'ok', t: 'تطبيق أندرويد' };
  if (r.wp === 'home') return { k: 'bad', t: 'آيفون: لم تُضف المنصة للشاشة الرئيسية' };
  if (r.wp === 'denied') return { k: 'bad', t: 'رُفض إذن الإشعارات في المتصفح' };
  return { k: 'bad', t: 'الإشعارات غير مفعّلة' };
}
const RK = { ok: 3, warn: 2, bad: 1 };
const seenAgo = t => { if (!t) return ''; const d = (Date.now() - t) / 864e5; return d < 1 ? 'ظهر اليوم' : d < 2 ? 'ظهر أمس' : `آخر ظهور منذ ${Math.floor(d)} أيام`; };
async function readinessSheet(flt = 'all') {
  let R; try { R = await ST.readiness(); } catch (e) { return toast('تعذّر تحميل الجاهزية', 'var(--l5)'); }
  const byUid = Object.fromEntries(R.reach.map(r => [r.id, r]));
  const people = roster.map(p => {
    const ds = R.members.filter(m => !m.d && m.name === p.n).map(m => ({ m, r: byUid[m.id], st: devState(byUid[m.id]) }));
    const best = ds.slice().sort((a, b) => RK[b.st.k] - RK[a.st.k])[0];
    return { n: p.n, role: p.r, ds, k: best ? best.st.k : 'none', why: best ? best.st.t : 'لم يدخل المنصة بعد' };
  });
  const offs = R.reach.filter(r => r.pos && r.pos !== 'staff' && r.pos !== 'display' && !roster.some(p => p.n === r.name)).map(r => { const st = devState(r); return { n: r.name || S.roles[r.pos].n || S.roles[r.pos].t, role: S.roles[r.pos] ? S.roles[r.pos].t : '', ds: [{ r, st }], k: st.k, why: st.t }; });
  const all = [...offs, ...people], cnt = k => all.filter(p => p.k === k).length;
  const pct = all.length ? Math.round(cnt('ok') / all.length * 100) : 0;
  const lab = { ok: 'جاهز', warn: 'يحتاج ضبطًا', bad: 'لن يصله الإنذار', none: 'لم يدخل' };
  const list = all.filter(p => flt === 'all' || (flt === 'fix' ? p.k !== 'ok' : p.k === flt)).sort((a, b) => (RK[a.k] || 0) - (RK[b.k] || 0));
  const sh = sheet(`<div class="sh-h"><h3>جاهزية الأجهزة</h3>${xBtn()}</div>
  <div class="rd-top"><div class="rd-ring" style="--p:${pct}"><b>${pct}%</b><small>جاهز تمامًا</small></div>
   <div class="rd-k">${['ok', 'warn', 'bad', 'none'].map(k => `<button class="rd-c ${k} ${flt === k ? 'on' : ''}" data-f="${k}"><b>${cnt(k)}</b><span>${lab[k]}</span></button>`).join('')}</div></div>
  <p class="note">«جاهز» = يصله الإنذار بصوت حتى والمنصة مغلقة. تتحدّث الحالة كلما فتح المنسوب المنصة أو التطبيق.</p>
  <div class="chips" style="margin:10px 0"><button data-f="all" class="${flt === 'all' ? 'on' : ''}">الكل (${all.length})</button><button data-f="fix" class="${flt === 'fix' ? 'on' : ''}">غير الجاهزين (${all.length - cnt('ok')})</button><button id="rdCp">نسخ قائمة غير الجاهزين للواتساب</button></div>
  <div>${list.map(p => `<div class="rd-row ${p.k}"><i></i><div class="lb"><b>${esc(p.n)}</b><small>${esc(p.role || '')}${p.role ? ' · ' : ''}${esc(p.why)}</small></div>
    <div class="rd-d">${p.ds.map(d => `<span class="tag ${d.st.k}" title="${esc(d.st.t)}">${esc(DEV[(d.r || {}).dev] || (d.r && d.r.android ? 'تطبيق أندرويد' : d.r && d.r.web ? 'متصفح' : 'جهاز'))}${d.r && d.r.seen ? ' · ' + seenAgo(d.r.seen) : ''}</span>`).join('')}</div></div>`).join('') || '<div class="card empty">لا يوجد</div>'}</div>`, s => {
    $$('[data-f]', s).forEach(b => b.onclick = () => readinessSheet(b.dataset.f));
    $('#rdCp', s).onclick = () => {
      const tips = { 'لم يدخل المنصة بعد': 'ادخل المنصة برمز المدرسة واختر اسمك', 'آيفون: لم تُضف المنصة للشاشة الرئيسية': 'من Safari: مشاركة ← إضافة إلى الشاشة الرئيسية، ثم فعّل الإشعارات', 'توفير البطارية قد يؤخر الإنذار': 'من إعدادات التطبيق: استثناء من توفير البطارية', 'الإشعارات غير مفعّلة': 'الإعدادات ← إشعارات الجوال ← تفعيل الإشعارات' };
      const txt = `🔔 رادار المخاطر — ${S.name}\nنرجو ضبط أجهزتكم ليصلكم الإنذار فورًا:\n\n` + all.filter(p => p.k !== 'ok').map(p => `• ${p.n}: ${p.why}${tips[p.why] ? ` ← ${tips[p.why]}` : ''}`).join('\n');
      navigator.clipboard ? navigator.clipboard.writeText(txt).then(() => toast('نُسخت القائمة — الصقها في مجموعة الواتساب', 'var(--l1)')) : toast('النسخ غير متاح على هذا الجهاز', 'var(--l3)');
    };
  });
  sh.classList.add('wide');
}

/* ---------- ملصقات QR للمواقع ---------- */
const QR_GROUPS = [['cls', 'الفصول'], ['lrn', 'القاعات التعليمية'], ['adm', 'المكاتب الإدارية'], ['hlt', 'الصحة والأمن'], ['srv', 'الخدمات ودورات المياه', ['srv', 'wc', 'grd']], ['cor', 'الممرات والدرج', ['cor', 'stair']], ['yard', 'الساحات والصالة والبوابات', ['yard', 'gym', 'gate', 'assembly']]];
function qrSVG(text, size) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), m = 2; let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + m * 2} ${n + m * 2}" width="${size}" height="${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#0B1730"/></svg>`;
}
function qrSheet() {
  const st = { fl: new Set(S.floors.map(f => f.id)), gr: new Set(QR_GROUPS.map(g => g[0])), size: 'a4' };
  const types = g => (QR_GROUPS.find(x => x[0] === g)[2]) || [g];
  const pick = () => S.floors.filter(f => st.fl.has(f.id)).flatMap(f => f.z.filter(z => [...st.gr].some(g => types(g).includes(z.t))));
  const sh = sheet(`<div class="sh-h"><h3>ملصقات QR للمواقع</h3>${xBtn()}</div>
  <p style="font-weight:700;line-height:1.8">يُلصق على باب كل موقع. يمسحه المنسوب بكاميرا الجوال فيفتح نموذج البلاغ والموقع محدد مسبقًا.</p>
  <div class="fld"><span>الأدوار</span><div class="chips" id="qf">${S.floors.map(f => `<button data-v="${f.id}" class="on">${esc(f.n)}</button>`).join('')}</div></div>
  <div class="fld"><span>المواقع</span><div class="chips" id="qg">${QR_GROUPS.map(g => `<button data-v="${g[0]}" class="on">${g[1]}</button>`).join('')}</div></div>
  <div class="fld"><span>الحجم</span><div class="seg" id="qs" style="max-width:420px"><button data-v="a4" class="on">ملصق A4 (موقع في الصفحة)</button><button data-v="a6">بطاقات (4 في الصفحة)</button></div></div>
  <div class="card" id="qn" style="font-weight:800"></div>
  <button class="btn pri blk" id="qp" style="margin-top:12px">معاينة وطباعة · حفظ PDF</button>
  <p class="note">للحفظ PDF: اختر «حفظ بتنسيق PDF» من نافذة الطباعة. ${ST.native() ? 'الطباعة غير متاحة داخل تطبيق أندرويد — افتح المنصة من المتصفح أو الحاسب.' : 'يُفضّل الحاسب للطباعة.'}</p>`, s => {
    const upd = () => { const n = pick().length; $('#qn', s).textContent = `${n} موقعًا · ${st.size === 'a4' ? n : Math.ceil(n / 4)} صفحة`; };
    const tog = (id, set) => $$('#' + id + ' button', s).forEach(b => b.onclick = () => { set.has(b.dataset.v) ? set.delete(b.dataset.v) : set.add(b.dataset.v); b.classList.toggle('on'); upd(); });
    tog('qf', st.fl); tog('qg', st.gr);
    $$('#qs button', s).forEach(b => b.onclick = () => { st.size = b.dataset.v; $$('#qs button', s).forEach(x => x.classList.toggle('on', x === b)); upd(); });
    $('#qp', s).onclick = () => { const zs = pick(); if (!zs.length) return toast('اختر مواقع أولًا', 'var(--l3)'); printQR(zs, st.size); };
    upd();
  });
  sh.classList.add('wide');
}
function printQR(zs, size) {
  if (!window.qrcode) return toast('تعذّر تحميل مولّد الرموز', 'var(--l5)');
  const base = location.href.split('#')[0];
  const card = z => {
    const url = base + '#' + z.c;
    if (size === 'a6') return `<div class="qc"><div class="qc-h">${MARK}<div><b>رادار المخاطر</b><small>${esc(S.name)}</small></div></div><div class="qc-z">${esc(z.n)}</div><div class="qc-f">${esc(z.f.n)}</div>${qrSVG(url, 210)}<div class="qc-t">امسح للإبلاغ عن خطر هنا</div><div class="qc-c">${z.c}</div></div>`;
    return `<section class="qp"><header>${MARK}<div><b>رادار المخاطر</b><small>${esc(S.name)} · ${esc(S.city)}</small></div><span>${z.c}</span></header>
      <h2>هل لاحظت خطرًا هنا؟</h2><div class="qp-z">${esc(z.n)}</div><div class="qp-f">${esc(z.f.n)}</div>
      <div class="qp-q"><i></i><i></i><i></i><i></i>${qrSVG(url, 380)}</div>
      <ol><li><b>١</b>امسح الرمز بكاميرا الجوال</li><li><b>٢</b>اختر نوع الخطر</li><li><b>٣</b>أرسل — يصل فورًا لفريق الأمن والسلامة</li></ol>
      <div class="qp-sos"><b>SOS</b> في الحالات الحرجة استخدم زر الاستغاثة في المنصة</div>
      <footer><span>الدفاع المدني ${S.emergency.civil} · الإسعاف ${S.emergency.ambulance} · الشرطة ${S.emergency.police}</span><span>تصميم وتطوير Kaspersky</span></footer></section>`;
  };
  const pages = size === 'a6' ? Array.from({ length: Math.ceil(zs.length / 4) }, (_, i) => `<section class="qg">${zs.slice(i * 4, i * 4 + 4).map(card).join('')}</section>`).join('') : zs.map(card).join('');
  $('#qrPrint') && $('#qrPrint').remove();
  const d = document.createElement('div'); d.id = 'qrPrint'; d.innerHTML = `<div class="qr-bar"><b>${zs.length} ملصقًا</b><button class="btn pri" id="qrDo">طباعة · حفظ PDF</button><button class="btn" id="qrX">إغلاق</button></div><div class="qr-pages">${pages}</div>`;
  document.body.appendChild(d); document.body.classList.add('qr-open'); closeSheet();
  const close = () => { d.remove(); document.body.classList.remove('qr-open'); };
  $('#qrX').onclick = close; $('#qrDo').onclick = () => window.print();
  ST.log('توليد ملصقات QR', `${zs.length} موقعًا`);
}

/* ---------- سجل العمليات ---------- */
async function auditSheet(range) {
  const day = 864e5, sod = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
  const R = range || { k: '30', from: sod(Date.now()) - 29 * day, to: sod(Date.now()) + day };
  let list; try { list = await ST.auditList(R.from, R.to); } catch (e) { return toast('تعذّر تحميل السجل — تأكد من نشر القواعد الجديدة', 'var(--l5)'); }
  const iso = t => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const pre = [['1', 'اليوم'], ['7', '7 أيام'], ['30', '30 يومًا'], ['all', 'الكل']];
  const sh = sheet(`<div class="sh-h"><h3>سجل العمليات</h3>${xBtn()}</div>
  <p class="mute" style="font-weight:700;margin-bottom:10px">عمليات مدير النظام: الإضافة والحذف والترقية وتغيير الرمز وحجز الأسماء وحذف البيانات.</p>
  <div class="chips">${pre.map(([k, t]) => `<button data-p="${k}" class="${R.k === k ? 'on' : ''}">${t}</button>`).join('')}</div>
  <div class="adm-in"><label class="fld" style="margin:0;flex:1"><span>من</span><input class="inp" type="date" id="af" value="${iso(R.from)}"></label><label class="fld" style="margin:0;flex:1"><span>إلى</span><input class="inp" type="date" id="at" value="${iso(R.to - day)}"></label><button class="btn" id="ago" style="align-self:flex-end">عرض</button></div>
  <div class="h"><h2>${list.length} عملية</h2>${list.length ? `<label class="au-all"><input type="checkbox" id="aa"> تحديد الكل</label>` : ''}</div>
  <div class="card au">${list.length ? list.map(a => `<label class="au-r"><input type="checkbox" value="${a.id}"><div><b>${esc(a.act)}</b>${a.t ? ` <span>${esc(a.t)}</span>` : ''}<small>${esc(a.byName || 'مدير النظام')} · ${new Date(a.at).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' })} · ${clock(a.at)}</small></div></label>`).join('') : '<div class="empty">لا توجد عمليات في هذه الفترة</div>'}</div>
  ${list.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn red" id="adS" disabled>حذف المحدد</button><button class="btn red" id="adA">حذف كل عمليات الفترة (${list.length})</button></div>` : ''}`, s => {
    $$('[data-p]', s).forEach(b => b.onclick = () => { const k = b.dataset.p, t = sod(Date.now()) + day; auditSheet(k === 'all' ? { k, from: 0, to: t } : { k, from: t - (+k) * day, to: t }); });
    $('#ago', s).onclick = () => { const f = $('#af', s).value, t = $('#at', s).value; if (!f || !t) return; auditSheet({ k: 'c', from: +new Date(f + 'T00:00'), to: +new Date(t + 'T00:00') + day }); };
    const boxes = () => $$('.au-r input', s), selIds = () => boxes().filter(x => x.checked).map(x => x.value);
    const sync = () => { const b = $('#adS', s); if (b) { const n = selIds().length; b.disabled = !n; b.textContent = n ? `حذف المحدد (${n})` : 'حذف المحدد'; } };
    boxes().forEach(x => x.onchange = sync);
    $('#aa', s) && ($('#aa', s).onchange = e => { boxes().forEach(x => x.checked = e.target.checked); sync(); });
    const del = async ids => { try { await ST.auditDelete(ids); await ST.log('حذف من سجل العمليات', `${ids.length} عملية`); toast(`حُذفت ${ids.length} عملية`, 'var(--l1)'); auditSheet(R); } catch (e) { toast('تعذّر الحذف', 'var(--l5)'); } };
    $('#adS', s) && twice($('#adS', s), 'تأكيد الحذف', () => del(selIds()));
    $('#adA', s) && twice($('#adA', s), 'تأكيد حذف الفترة كاملة', () => del(list.map(a => a.id)));
  });
  sh.classList.add('wide');
}

/* ---------- إشعارات الجوال ---------- */
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function pushState() {
  if (ST.demo) return 'demo';
  if (ST.native()) return 'native';
  if (isIOS && !standalone) return 'ios-home';
  if (!ST.pushReady()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  return Notification.permission === 'granted' && localStorage.getItem('rk.push') ? 'on' : 'off';
}
function drawPush(box) {
  if (!box) return;
  const st = pushState();
  if (st === 'native') return drawNative(box);
  const msg = {
    demo: 'تعمل الإشعارات بعد ربط المنصة بقاعدة البيانات.',
    'ios-home': 'في آيفون: اضغط زر «مشاركة» في Safari ثم «إضافة إلى الشاشة الرئيسية»، وافتح المنصة من أيقونتها، ثم فعّل الإشعارات من هنا.',
    unsupported: 'هذا المتصفح لا يدعم الإشعارات. استخدم Chrome أو Edge أو Safari حديثًا.',
    denied: 'الإشعارات محظورة لهذا الموقع. افتح إعدادات الموقع في المتصفح واسمح بالإشعارات، ثم عد إلى هنا.',
    off: 'فعّلها ليصلك كل بلاغ مرتفع أو حرج وكل إخلاء ولو كانت المنصة مغلقة. المسؤولون يصلهم كل بلاغ.',
    on: 'الإشعارات مفعّلة على هذا الجهاز ✓'
  }[st];
  box.innerHTML = `<p style="font-weight:700;line-height:1.8">${msg}</p>${st === 'off' ? '<button class="btn pri" id="pushGo" style="margin-top:12px">تفعيل الإشعارات</button>' : st === 'on' ? '<button class="btn" id="pushGo" style="margin-top:12px">إعادة التسجيل</button>' : ''}
  <p class="note">عند وصول الإشعار والمنصة مغلقة يُسمع صوت إشعار الجهاز؛ وعند فتحه تعمل الصافرة والقراءة الصوتية كاملة.</p>`;
  const b = $('#pushGo', box); if (b) b.onclick = async () => { b.disabled = true;
    try { await ST.enablePush(); toast('فُعّلت الإشعارات على هذا الجهاز', 'var(--l1)'); } catch (e) { toast(e.message === 'denied' ? 'لم يُسمح بالإشعارات' : 'تعذّر التفعيل — حاول مجددًا', 'var(--l5)'); }
    drawPush(box); };
}
/* داخل تطبيق أندرويد: حالة الأذونات وتجربة الصافرة واختيار صوت القارئ */
function drawNative(box) {
  let s = {}; try { s = JSON.parse(RadarNative.status()); } catch (e) { }
  const row = (ok, t, d, k) => `<div class="row"><div class="lb"><b>${ok ? '✅' : '⚠️'} ${t}</b><small>${d}</small></div>${ok ? '' : `<button class="btn" data-nv="${k}">فتح الإعدادات</button>`}</div>`;
  const vs = (s.voices || []);
  box.innerHTML = `${updBanner(1)}<p style="font-weight:800;margin-bottom:6px">تطبيق أندرويد ${esc(RadarNative.version())}${appLatest && vnum(appLatest.v) <= vnum(RadarNative.version()) ? ' · أحدث إصدار ✓' : ''} — الصافرة والقراءة تعملان حتى مع إغلاق التطبيق وقفل الشاشة.</p>
  ${row(s.notif, 'الإشعارات', 'ضرورية لوصول التنبيهات', 'notif')}
  ${row(s.fsi, 'شاشة الإنذار الكاملة', 'تظهر فوق قفل الشاشة كمنبّه الساعة', 'fsi')}
  ${row(s.dnd, 'تجاوز «عدم الإزعاج»', 'ليُسمع الإنذار الحرج والجوال في وضع عدم الإزعاج', 'dnd')}
  ${row(s.battery, 'استثناء من توفير البطارية', 'حتى لا يؤخر الجوال وصول الإنذار', 'battery')}
  ${row(s.token, 'تسجيل الجهاز', s.token ? 'الجهاز مسجّل لاستقبال الإنذارات' : 'جارٍ التسجيل… أعد فتح التطبيق إن طال', 'notif')}
  <div class="row"><div class="lb"><b>صوت القارئ في التطبيق</b><small>${vs.length ? 'أصوات المحرك المثبت في الجوال' : 'لا توجد أصوات عربية — ثبّت العربية من إعدادات تحويل النص إلى كلام'}</small></div>
   <div class="seg" style="margin:0;width:150px"><button data-ng="m" class="${s.gender !== 'f' ? 'on' : ''}">ذكر</button><button data-ng="f" class="${s.gender === 'f' ? 'on' : ''}">أنثى</button></div></div>
  ${vs.length ? `<div class="row"><div class="lb"><b>صوت محدد</b><small>جرّب الأصوات واختر الأنسب</small></div><select class="inp" id="nvv" style="width:210px"><option value="">تلقائي حسب الجنس</option>${vs.map(v => `<option value="${esc(v.name)}" ${s.voice === v.name ? 'selected' : ''}>${esc(v.name)}${v.g === 'm' ? ' · ذكر' : v.g === 'f' ? ' · أنثى' : ''}${v.net ? ' (إنترنت)' : ''}</option>`).join('')}</select></div>` : `<div class="row"><div class="lb"><b>تثبيت الصوت العربي</b></div><button class="btn" data-nv="tts">فتح الإعدادات</button></div>`}
  <div class="row"><div class="lb"><b>رفع صوت المنبّه تلقائيًا للإنذار الحرج</b><small>يُعاد لمستواه بعد الإيقاف</small></div><button class="sw ${s.maxvol ? 'on' : ''}" id="nmx"></button></div>
  <div class="row" style="flex-wrap:wrap"><div class="lb" style="flex-basis:100%"><b>تجربة إنذار التطبيق</b><small>تعمل كما تعمل عند وصول بلاغ والتطبيق مغلق</small></div>
   <div class="chips"><button data-nt="5" style="color:var(--l5)">حرج</button><button data-nt="4" style="color:var(--l4)">مرتفع</button><button data-nt="3" style="color:var(--l3)">متوسط</button><button data-nt="evac">الإخلاء</button><button data-nt="stop">إيقاف</button></div></div>`;
  $$('[data-nv]', box).forEach(b => b.onclick = () => RadarNative.open(b.dataset.nv));
  $$('[data-ng]', box).forEach(b => b.onclick = () => { RadarNative.setVoice(b.dataset.ng, ''); drawNative(box); });
  $('#nvv', box) && ($('#nvv', box).onchange = e => { RadarNative.setVoice(s.gender || 'm', e.target.value); RadarNative.test('2'); });
  $('#nmx', box).onclick = () => { RadarNative.setMaxVolume(!s.maxvol); drawNative(box); };
  $$('[data-nt]', box).forEach(b => b.onclick = () => b.dataset.nt === 'stop' ? RadarNative.stop() : RadarNative.test(b.dataset.nt));
  if (!s.token) setTimeout(() => ST.registerNative().then(() => drawNative(box)).catch(() => { }), 2000);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && ST.native && ST.native() && view === 'more') render(); });
function pushNudge() {
  if (sessionStorage.getItem('rk.nudge') || pushState() !== 'off' && pushState() !== 'ios-home') return '';
  return `<div class="card" style="margin-bottom:14px;border-color:var(--acc);display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b style="flex:1;min-width:200px">فعّل إشعارات الجوال ليصلك الإنذار ولو كانت المنصة مغلقة</b><button class="btn pri" id="nudgeGo">تفعيل</button><button class="btn" id="nudgeX">لاحقًا</button></div>`;
}
/* ================= شاشة العرض ================= */
let tvFloor = 0, tvRot = null;
/* شاشة العرض: ثلاث حالات — الرادار، المخططات، المختلطة. أثناء الإخلاء تظهر المسارات تلقائيًا وتختفي بعده */
let tvMode = localStorage.getItem('rk.tvm') || 'mix', tvRt = localStorage.getItem('rk.tvrt') === '1', tvHold = 0;
const TVM = [['radar', 'الرادار'], ['plans', 'المخططات'], ['mix', 'المختلطة']];
function tvShell() {
  document.body.classList.add('tv'); const T = $('#tv'); T.classList.remove('hide');
  T.innerHTML = `<div class="th">${MARK}<div class="tvt"><b>${esc(S.name)}</b><div class="mute" style="font-weight:700">رادار المخاطر · ${esc(S.city)}</div></div><span class="pill tvp" id="tvP"></span>
   <div class="tvm" id="tvM">${TVM.map(([k, t]) => `<button data-m="${k}" title="حالة ${t}">${ni(k, 22)}<span>${t}</span></button>`).join('')}</div>
   <div class="clock" id="tvC"></div>${me().pos !== 'display' ? `<button class="btn" id="tvX">خروج</button>` : ''}</div>
  <div id="tvB"></div>`;
  $('#tvX') && ($('#tvX').onclick = () => { history.replaceState(null, '', location.pathname); shell(); });
  $$('#tvM button').forEach(b => b.onclick = () => { tvMode = b.dataset.m; localStorage.setItem('rk.tvm', tvMode); A.play('tap'); tvRender(); });
  if (!A.armed) { const g = document.createElement('div'); g.id = 'tvArm'; g.textContent = '🔈 اضغط لتفعيل الصافرة والقراءة على هذه الشاشة'; g.onclick = () => { A.arm(); g.remove(); }; document.body.appendChild(g); }
  /* تدوير الأدوار كل 12 ثانية: دائمًا أثناء الإخلاء (لعرض مسارات كل دور)، وعند عدم وجود بلاغات في غيره */
  clearInterval(tvRot); tvRot = setInterval(() => { if (Date.now() < tvHold) return; if (activeEvac() || !live().length) { tvFloor = (tvFloor + 1) % S.floors.length; tvRender(); } }, 12e3);
  tvRender();
}
function tvRender() {
  const B = $('#tvB'); if (!B) return;
  const th = threat(), L = H.L[th.l], lv = live(), ev = activeEvac();
  const P = $('#tvP'); P.style.setProperty('--c', L.c); P.innerHTML = `<i></i>${L.n}${th.n ? ' · ' + th.n + ' بلاغ' : ''}`;
  /* أثناء الإخلاء: حالة الرادار تتحول للمختلطة حتى تظهر المسارات، وتعود بعد الانتهاء */
  const mode = ev && tvMode === 'radar' ? 'mix' : tvMode;
  $$('#tvM button').forEach(b => b.classList.toggle('on', b.dataset.m === tvMode));
  B.className = 'tvb tvb-' + mode + (ev ? ' tvb-ev' : '');
  if (lv.length && !ev && Date.now() > tvHold) { const top = lv.slice().sort((a, b) => b.l - a.l || b.at - a.at)[0], z = ZONES[top.z]; if (z) tvFloor = S.floors.findIndex(f => f.id === z.f.id); }
  const f = S.floors[tvFloor], rt = !!ev || tvRt, hz = evHz(ev);
  const rep = ev ? roll.filter(x => ZONES[x.z]).length : 0;
  const threatCard = () => `<div class="card tvth" style="--c:${L.c}">${radarSVG(1)}<div class="tvl"><div class="tvk">مستوى الخطر</div><div class="tvn" style="color:${L.c}">${L.n}</div><div class="tvs">${th.n ? th.n + ' بلاغ قائم' : L.s}</div></div></div>`;
  const counts = () => `<div class="card"><div class="cnt tvc" style="margin:0">${[5, 4, 3, 2].map(l => `<span><i style="background:${H.L[l].c}"></i>${H.L[l].n}<b>${lv.filter(a => a.l === l).length}</b></span>`).join('')}</div></div>`;
  const feed = n => `<h2 class="tvh">البلاغات القائمة</h2><div class="feed">${lv.length ? lv.slice(0, n).map(a => alertCard(a, 1)).join('') : '<div class="card empty" style="font-size:20px">لا توجد بلاغات قائمة<br>المدرسة في وضع آمن</div>'}</div>`;
  const em = () => `<div class="card tvem">الطوارئ: الدفاع المدني ${S.emergency.civil} · الإسعاف ${S.emergency.ambulance} · الشرطة ${S.emergency.police}</div>`;
  const clsG = () => `<div class="card"><div class="cls-g">${CLASSES.map(z => { const x = roll.find(r => r.z === z.c); return `<div class="cl ${x ? (x.m ? 'miss' : 'ok') : ''}"><b>${esc(z.n)}</b><small>${x ? `${x.n} من ${z.cap || '—'}${x.m ? ` · ${x.m} مفقود` : ''}` : 'بانتظار'}</small></div>`; }).join('')}</div></div>`;
  const planBox = () => `<div class="tv-pl"><div class="ftabs-w"><div class="ftabs">${S.floors.map((x, i) => { const l = Math.max(0, ...x.z.map(z => zoneLevel(z.c))); return `<button data-tf="${i}" class="${i === tvFloor ? 'on' : ''}" style="--c:${l ? H.L[l].c : 'transparent'}">${l ? '<i></i>' : ''}${esc(x.n)}</button>`; }).join('')}</div>
    ${ev ? `<span class="rt-tg on fixed">${ni('route', 20)}<span>المسارات · إخلاء</span></span>` : rtBtn(tvRt, 'tvRt')}</div>
    <div class="plan${rt ? ' rt-plan' : ''}">${planSVG(f, rt ? { routes: { hz, block: evBk(ev), count: ev ? `${rep} من ${ev.total || CLASSES.length} فصلًا وصل` : '' } } : {})}</div></div>`;
  if (mode === 'radar') {
    B.innerHTML = `<div class="tvR"><div class="tvR-rad" style="--c:${L.c}">${radarSVG(1)}</div>
      <div class="tvR-side"><div class="tvk">مستوى الخطر</div><div class="tvn" style="color:${L.c}">${L.n}</div><div class="tvs">${th.n ? th.n + ' بلاغ قائم' : L.s}</div>${counts()}${feed(3)}${em()}</div></div>`;
  } else if (mode === 'plans') {
    B.innerHTML = `${ev ? evBanner(ev, 1) : ''}<div class="tvP2">${planBox()}<div class="col">${ev ? `<h2 class="tvh">رصد الفصول</h2>${clsG()}` : counts() + feed(4)}</div></div>`;
  } else {
    B.innerHTML = `<div class="tb3"><div class="col">${threatCard()}${counts()}</div><div class="col">${ev ? evBanner(ev, 1) : ''}${planBox()}</div><div class="col">${ev ? `<h2 class="tvh">رصد الفصول</h2>${clsG()}` : ''}${feed(ev ? 3 : 7)}${em()}</div></div>`;
  }
  $$('[data-tf]', B).forEach(b => b.onclick = () => { tvFloor = +b.dataset.tf; tvHold = Date.now() + 60e3; tvRender(); });
  $('#tvRt', B) && ($('#tvRt', B).onclick = () => { tvRt = !tvRt; localStorage.setItem('rk.tvrt', tvRt ? '1' : '0'); tvRender(); });
}
setInterval(() => { const c = $('#tvC'); if (c) c.textContent = new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }, 1000);

/* ================= التقارير ================= */
function openReports() { if (me() && me().official && window.REPORTS) REPORTS.open({ toast }); }

/* ================= الربط ================= */
function routeHash() {
  if (!me()) return;
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === 'tv') { shell(); return; }
  if (isTV()) return;
  if ($('#tv') && !$('#tv').classList.contains('hide')) shell();
  if (h.startsWith('a-')) { const id = h.slice(2); history.replaceState(null, '', location.pathname); let n = 0; const t = setInterval(() => { if (alerts.find(x => x.id === id) || ++n > 20) { clearInterval(t); openAlert(id); } }, 400); return; }
  if (h.startsWith('ack-')) { const id = h.slice(4); history.replaceState(null, '', location.pathname); let n = 0; const t = setInterval(async () => { const a = alerts.find(x => x.id === id); if (a || ++n > 20) { clearInterval(t); if (!a) return; if (H.LIVE(a.st) && !myAck(a) && !role().ro) { try { await ST.ack(id); A.play('ack'); toast('سُجّل استلامك للبلاغ', 'var(--l1)'); } catch (e) { } } openAlert(id); } }, 400); return; }
  if (h === 'evac') { history.replaceState(null, '', location.pathname); return go('evac'); }
  if (h === 'reports') { history.replaceState(null, '', location.pathname); return openReports(); }
  if (ZONES[h]) { floor = ZONES[h].f.id; selZone = h; history.replaceState(null, '', location.pathname); if (!role().ro) openReport(h); }
}
window.addEventListener('hashchange', routeHash);


ST.init({
  auth: u => {
    if (!u || u.stale || (u.pos === 'staff' && !u.name)) { booted = false; seen.clear(); return renderLogin(); }
    shell(); routeHash();
  },
  alerts: a => { alerts = a; if (me()) { detect(); render(); } },
  acks: a => { acks = a; me() && render(); },
  evac: e => { evacs = e; if (me()) { evacLoop(); render(); } },
  roll: r => { roll = r; me() && render(); },
  roster: r => { roster = r || []; if (me() && me().pos === 'staff' && !me().name) renderNamePick(); },
  conn: c => { online = c; me() && render(); },
  removed: () => { booted = false; seen.clear(); renderLogin(); setTimeout(() => { const e = $('#lgErr'); e && (e.textContent = 'أُزيل هذا الجهاز من المنصة. راجع مدير النظام إن كان ذلك خطأ.'); }, 50); },
  denied: em => { renderLogin(); setTimeout(() => { const e = $('#lgErr'); e && (e.textContent = 'هذا البريد غير مسجّل ضمن المسؤولين.'); }, 50); },
  error: e => toast('تعذّر تحميل البيانات — تحقق من الصلاحيات', 'var(--l5)')
});
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => { });
})();
