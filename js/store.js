/* طبقة البيانات: Firebase عند ضبط config.js، ووضع تجريبي محلي (يتزامن بين تبويبات المتصفح) عند عدم ضبطه */
window.STORE = (() => {
  const CFG = window.RADAR_FIREBASE || {};
  const demo = !CFG.apiKey || /^ضع|^PUT/.test(CFG.apiKey);
  const OFF = Object.keys(SCHOOL.roles).filter(k => SCHOOL.roles[k].crit);
  let cb = {}, user = null;
  const emit = (k, v) => cb[k] && cb[k](v);

  /* ================= الوضع التجريبي ================= */
  const D = {
    key: 'rk.demo.' + SCHOOL.id, bc: null,
    load() { try { return JSON.parse(localStorage.getItem(this.key)) || {} } catch (e) { return {} } },
    data() { const d = this.load(); d.alerts ||= {}; d.acks ||= {}; d.evac ||= {}; d.roll ||= {}; d.roster ||= DEMO_ROSTER; d.members ||= {}; d.elev ||= {}; d.gate ||= '1234'; d.claims ||= {}; d.audit ||= {}; d.reach ||= {}; return d; },
    put(d) { localStorage.setItem(this.key, JSON.stringify(d)); this.push(d); try { this.bc && this.bc.postMessage(1) } catch (e) { } },
    push(d = this.data()) {
      emit('alerts', Object.entries(d.alerts).map(([id, a]) => ({ id, ...a })).sort((a, b) => b.at - a.at));
      emit('acks', d.acks);
      const ev = Object.entries(d.evac).map(([id, e]) => ({ id, ...e })).sort((a, b) => b.at - a.at);
      emit('evac', ev);
      const act = ev.find(e => e.st === 'active');
      emit('roll', act ? Object.values(d.roll).filter(r => r.e === act.id) : []);
      emit('roster', d.roster);
    }
  };
  const DEMO_ROSTER = [{ n: 'منسوب تجريبي 1', r: 'معلم' }, { n: 'منسوب تجريبي 2', r: 'معلم' }, { n: 'منسوب تجريبي 3', r: 'مساعد إداري' }];
  const uidDemo = () => { let u = sessionStorage.getItem('rk.uid'); if (!u) { u = 'd' + Math.random().toString(36).slice(2, 9); sessionStorage.setItem('rk.uid', u) } return u };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  /* إبلاغ خادم الإشعارات؛ أي خطأ لا يوقف البلاغ نفسه */
  const notify = (kind, i) => { try { window.RADAR_PUSH && RADAR_PUSH.worker && fetch(RADAR_PUSH.worker, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, id: i }), keepalive: true }).catch(() => { }); } catch (e) { } };

  /* ================= Firebase ================= */
  let fb = null, unsub = [], joining = false, retried = 0;
  async function loadFB() {
    const V = '10.12.2', B = `https://www.gstatic.com/firebasejs/${V}/`;
    const [app, auth, fs] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
    const a = app.initializeApp(CFG);
    fb = { auth: auth.getAuth(a), db: fs.getFirestore(a), A: auth, F: fs };
    return fb;
  }
  const col = n => fb.F.collection(fb.db, n);
  const doc = (n, i) => fb.F.doc(fb.db, n, i);

  function listen() {
    unsub.forEach(u => u()); unsub = [];
    const { F } = fb;
    unsub.push(F.onSnapshot(F.query(col('alerts'), F.orderBy('at', 'desc'), F.limit(80)),
      s => { retried = 0; emit('alerts', s.docs.map(d => ({ id: d.id, ...d.data() }))); },
      e => {
        /* رُفض الوصول لجهاز منسوب: تغيّر رمز المدرسة أو أُزيل الجهاز — نعيد التحقق بدل رسالة خطأ */
        const cu = fb.auth.currentUser;
        if (/permission/i.test(e.code || '') && cu && cu.isAnonymous && retried++ < 1) return identify(cu);
        if (retried++ < 3 && user) setTimeout(listen, 1500 * retried); else emit('error', e);
      }));
    unsub.push(F.onSnapshot(col('acks'), s => { const m = {}; s.docs.forEach(d => m[d.id] = d.data()); emit('acks', m) }));
    let rollU = null;
    unsub.push(F.onSnapshot(F.query(col('evac'), F.orderBy('at', 'desc'), F.limit(30)), s => {
      const ev = s.docs.map(d => ({ id: d.id, ...d.data() })); emit('evac', ev);
      const act = ev.find(e => e.st === 'active');
      rollU && rollU(); rollU = null;
      if (act) rollU = F.onSnapshot(F.query(col('roll'), F.where('e', '==', act.id)), r => emit('roll', r.docs.map(d => d.data())));
      else emit('roll', []);
    }));
    unsub.push(() => rollU && rollU());
    unsub.push(F.onSnapshot(doc('meta', 'roster'), s => emit('roster', (s.exists() && s.data().list) || [])));
    unsub.push(F.onSnapshot(doc('meta', 'roster'), { includeMetadataChanges: true }, s => emit('conn', !s.metadata.fromCache)));
  }

  async function identify(u) {
    const { F } = fb;
    if (!u) { user = null; unsub.forEach(x => x()); unsub = []; emit('auth', null); return; }
    if (u.isAnonymous) {
      const m = await F.getDocFromServer(doc('members', u.uid)).catch(() => F.getDoc(doc('members', u.uid)).catch(() => null));
      if (!m || !m.exists()) {
        /* أزال مدير النظام هذا الجهاز: نعيده لشاشة الدخول */
        if (!joining) { await fb.A.signOut(fb.auth).catch(() => { }); emit('removed'); return; }
        user = { uid: u.uid, pos: 'staff', name: '', pending: true }; emit('auth', user); return;
      }
      const md = m.data();
      user = { uid: u.uid, pos: md.d ? 'display' : 'staff', name: md.name || '' };
      /* تغيّر رمز المدرسة: يبقى الحساب نفسه ويُطلب الرمز الجديد */
      const ok = await F.getDocFromServer(doc('meta', 'roster')).then(() => true).catch(e => !/permission/i.test(e.code || e.message || ''));
      if (!ok) { user.stale = true; emit('auth', user); return; }
      if (!md.d && md.name) {
        /* الأسماء المختارة قبل ميزة الحجز: يُحجز الاسم لهذا الجهاز إن لم يكن محجوزًا */
        F.getDoc(doc('claims', md.name)).then(c => { if (!c.exists()) return F.setDoc(doc('claims', md.name), { uid: u.uid, name: md.name, at: Date.now() }); }).catch(() => { });
      }
      if (!md.d) {
        const e = await F.getDoc(doc('elev', u.uid)).catch(() => null);
        if (e && e.exists() && SCHOOL.roles[e.data().pos]) {
          Object.assign(user, { pos: e.data().pos, official: true, elevated: true });
          ['web', 'android'].forEach(k => F.updateDoc(doc('push', u.uid + '_' + k), { pos: user.pos, at: Date.now() }).catch(() => { }));
        }
      }
    } else {
      const em = (u.email || '').toLowerCase();
      const o = await F.getDoc(doc('officials', em)).catch(() => null);
      if (!o || !o.exists() || !SCHOOL.roles[o.data().pos]) { emit('denied', em); await fb.A.signOut(fb.auth); return; }
      const pos = o.data().pos;
      user = { uid: u.uid, pos, name: SCHOOL.roles[pos].n, email: em, official: true };
    }
    listen(); emit('auth', user);
    if (localStorage.getItem('rk.push') && window.Notification && Notification.permission === 'granted') setTimeout(() => window.STORE.reach('web'), 2000);
    if (window.RadarNative) STORE.registerNative && setTimeout(() => window.STORE.registerNative().catch(() => { }), 1000);
    setTimeout(() => window.STORE.seen(), 3500);
  }

  return {
    demo, OFF,
    get user() { return user },
    async init(callbacks) {
      cb = callbacks;
      if (demo) {
        try { D.bc = new BroadcastChannel(D.key); D.bc.onmessage = () => D.push(); } catch (e) { }
        window.addEventListener('storage', e => e.key === D.key && D.push());
        const s = JSON.parse(sessionStorage.getItem('rk.user') || 'null');
        user = s; emit('auth', user); emit('conn', true); D.push(); return;
      }
      await loadFB();
      fb.A.onAuthStateChanged(fb.auth, u => { if (!joining) identify(u); });
    },
    /* ---- الدخول ---- */
    async demoLogin(pos, name, display) {
      user = { uid: uidDemo(), pos: display ? 'display' : pos, name: name || SCHOOL.roles[pos].n || 'منسوب', official: !!SCHOOL.roles[pos].crit };
      if (pos === 'staff' && !display) {
        const d = D.data(); d.members[user.uid] = { k: d.gate, name: user.name, d: false, at: Date.now() };
        const e = d.elev[user.uid]; if (e && SCHOOL.roles[e.pos]) Object.assign(user, { pos: e.pos, official: true, elevated: true });
        D.put(d);
      }
      sessionStorage.setItem('rk.user', JSON.stringify(user)); emit('auth', user); D.push(); setTimeout(() => window.STORE.seen(), 400);
    },
    async staffJoin(code, display) {
      const { A, F } = fb;
      joining = true;
      try {
        const c = await A.signInAnonymously(fb.auth);
        await F.setDoc(doc('members', c.user.uid), { k: String(code).trim(), name: '', d: !!display, at: Date.now() });
        await identify(c.user);
      } catch (e) { await A.signOut(fb.auth).catch(() => { }); throw e; }
      finally { joining = false; }
    },
    /* حجز الاسم: أول جهاز يختار الاسم يحجزه، ولا يختاره جهاز آخر إلا إذا سمح مدير النظام بعدة أجهزة أو ألغى الحجز */
    async claims() {
      if (demo) return D.data().claims;
      const r = await fb.F.getDocs(col('claims')).catch(() => null); const m = {}; r && r.docs.forEach(x => m[x.id] = x.data()); return m;
    },
    async setName(name) {
      if (demo) {
        const d = D.data(), c = d.claims[name];
        if (c && c.uid !== user.uid && !c.multi) { const e = new Error('claimed'); e.code = 'claimed'; throw e; }
        if (!c) d.claims[name] = { uid: user.uid, name, at: Date.now() };
        d.members[user.uid] = { ...(d.members[user.uid] || {}), name, at: Date.now() }; D.put(d);
        user.name = name; sessionStorage.setItem('rk.user', JSON.stringify(user)); emit('auth', user); return;
      }
      const { F } = fb, cr = doc('claims', name);
      const c = await F.getDoc(cr);
      if (c.exists() && c.data().uid !== user.uid && !c.data().multi) { const e = new Error('claimed'); e.code = 'claimed'; throw e; }
      if (!c.exists()) await F.setDoc(cr, { uid: user.uid, name, at: Date.now() });
      const m = await F.getDoc(doc('members', user.uid));
      await F.setDoc(doc('members', user.uid), { ...m.data(), name });
      user.name = name; user.pending = false; emit('auth', user);
    },
    async officialIn(email, pw) { await fb.A.signInWithEmailAndPassword(fb.auth, email.trim(), pw); },
    async resetPw(email) { await fb.A.sendPasswordResetEmail(fb.auth, email.trim()); },
    async signOut() {
      if (demo) { sessionStorage.removeItem('rk.user'); user = null; emit('auth', null); return; }
      await fb.A.signOut(fb.auth);
    },
    /* ---- البلاغات ---- */
    async createAlert(a) {
      const rec = { ...a, by: user.uid, byPos: user.pos, byName: (user.name || '').slice(0, 40), at: Date.now(), st: 'new', hist: [{ s: 'new', t: Date.now(), n: (user.name || '').slice(0, 40) }] };
      if (demo) { const d = D.data(); const k = id(); d.alerts[k] = rec; D.put(d); return k; }
      const r = await fb.F.addDoc(col('alerts'), rec); notify('alert', r.id); return r.id;
    },
    async updateAlert(aid, patch, a) {
      const hist = [...(a.hist || []), { s: patch.st || a.st, t: Date.now(), n: (user.name || '').slice(0, 40), x: patch.resp || patch.why || '' }].slice(-30);
      const p = { ...patch, hist, upd: Date.now() };
      if (demo) { const d = D.data(); Object.assign(d.alerts[aid], p); D.put(d); return; }
      await fb.F.updateDoc(doc('alerts', aid), p);
      /* أول تحديث لحالة البلاغ من مسؤول: يوقف التذكير على الجوالات والمنصة مغلقة */
      if (a.st === 'new' && p.st && p.st !== 'new') notify('handled', aid);
    },
    async ack(aid) {
      if (demo) { const d = D.data(); d.acks[user.uid] ||= { m: {}, pos: user.pos }; d.acks[user.uid].m[aid] = Date.now(); D.put(d); return; }
      const { F } = fb;
      await F.setDoc(doc('acks', user.uid), { m: { [aid]: Date.now() }, pos: user.pos }, { merge: true });
      /* أول استلام: يوقف صافرة المنسوبين، ويبقى التذكير عند المسؤولين حتى المعالجة (الخادم يرسله مرة واحدة) */
      notify('acked', aid);
    },
    /* ---- الإخلاء والحصر ---- */
    async startEvac({ alertId = '', drill = false, total, sc = '', hz = '', bk = [] }) {
      const rec = { alertId, drill, total, st: 'active', at: Date.now(), by: user.uid, byName: user.name || '' };
      if (sc) Object.assign(rec, { sc: String(sc).slice(0, 80), hz: String(hz || '').slice(0, 12), bk: (bk || []).map(Number).filter(n => n >= 1 && n <= 9).slice(0, 5) });
      if (demo) { const d = D.data(); const k = id(); d.evac[k] = rec; D.put(d); return k; }
      const r = await fb.F.addDoc(col('evac'), rec); notify('evac', r.id); return r.id;
    },
    async finishEvac(eid, sum) {
      const p = { st: 'done', end: Date.now(), ...sum, closedBy: user.name || '' };
      if (demo) { const d = D.data(); Object.assign(d.evac[eid], p); D.put(d); return; }
      await fb.F.updateDoc(doc('evac', eid), p); notify('evacDone', eid);
    },
    /* ---- إشعارات الجهاز خارج المنصة ---- */
    native: () => !!window.RadarNative,
    async registerNative() {
      if (demo || !window.RadarNative || !user) return false;
      for (let i = 0; i < 10; i++) { const t = RadarNative.token(); if (t) { await fb.F.setDoc(doc('push', user.uid + '_android'), { t, pos: user.pos, kind: 'android', at: Date.now() }); window.STORE.reach('android'); return true; } await new Promise(r => setTimeout(r, 1500)); }
      return false;
    },
    pushReady: () => !demo && !!(window.RADAR_PUSH && RADAR_PUSH.vapid && RADAR_PUSH.worker) && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
    async enablePush() {
      if (Notification.permission !== 'granted' && await Notification.requestPermission() !== 'granted') throw new Error('denied');
      const reg = await navigator.serviceWorker.register('sw.js');
      await navigator.serviceWorker.ready;
      const M = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js');
      const app = (await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js')).getApps()[0];
      const t = await M.getToken(M.getMessaging(app), { vapidKey: RADAR_PUSH.vapid, serviceWorkerRegistration: reg });
      if (!t) throw new Error('no token');
      await fb.F.setDoc(doc('push', user.uid + '_web'), { t, pos: user.pos, kind: 'web', at: Date.now() });
      localStorage.setItem('rk.push', '1'); window.STORE.reach('web'); return true;
    },
    async report(eid, z, n, m, note, ab) {
      const rec = { e: eid, z, n: +n || 0, m: +m || 0, a: +ab || 0, note: (note || '').slice(0, 80), by: user.uid, byName: (user.name || '').slice(0, 40), at: Date.now() };
      if (demo) { const d = D.data(); d.roll[eid + '_' + z] = rec; D.put(d); return; }
      await fb.F.setDoc(doc('roll', eid + '_' + z), rec);
    },
    /* ---- قائمة المنسوبين (مدير النظام) ---- */
    async saveRoster(list) {
      if (demo) { const d = D.data(); d.roster = list; D.put(d); return; }
      await fb.F.setDoc(doc('meta', 'roster'), { list, at: Date.now() });
    },
    /* ---- إدارة المنسوبين والرمز (مدير النظام) ---- */
    async rejoin(code) {
      const { F } = fb;
      await F.setDoc(doc('members', user.uid), { k: String(code).trim(), at: Date.now() }, { merge: true });
      await identify(fb.auth.currentUser);
    },
    async adminData() {
      if (demo) { const d = D.data(); return { gate: d.gate, members: Object.entries(d.members).map(([id, m]) => ({ id, ...m })), elev: d.elev }; }
      const { F } = fb;
      const [g, ms, ev] = await Promise.all([F.getDoc(doc('config', 'gate')).catch(() => null), F.getDocs(col('members')).catch(() => null), F.getDocs(col('elev')).catch(() => null)]);
      const elev = {}; ev && ev.docs.forEach(x => elev[x.id] = x.data());
      return { gate: g && g.exists() ? g.data().k : '', members: ms ? ms.docs.map(x => ({ id: x.id, ...x.data() })) : [], elev };
    },
    async setGate(k) {
      k = String(k).trim();
      if (demo) { const d = D.data(); d.gate = k; D.put(d); return; }
      await fb.F.setDoc(doc('config', 'gate'), { k, at: Date.now() });
    },
    async elevate(uid, pos, name) {
      if (demo) { const d = D.data(); d.elev[uid] = { pos, name, at: Date.now() }; D.put(d); return; }
      await fb.F.setDoc(doc('elev', uid), { pos, name: (name || '').slice(0, 60), at: Date.now() });
    },
    async demote(uid) {
      if (demo) { const d = D.data(); delete d.elev[uid]; D.put(d); return; }
      await fb.F.deleteDoc(doc('elev', uid));
    },
    /* حذف جهاز منسوب: عضويته وترقيته وأجهزة إشعاره */
    async removeDevice(uid) {
      if (demo) { const d = D.data(); delete d.members[uid]; delete d.elev[uid]; Object.keys(d.claims).forEach(k => d.claims[k].uid === uid && delete d.claims[k]); D.put(d); return; }
      const { F } = fb;
      const cl = await F.getDocs(F.query(col('claims'), F.where('uid', '==', uid))).catch(() => null);
      cl && await Promise.all(cl.docs.map(x => F.deleteDoc(x.ref).catch(() => { })));
      await Promise.all([doc('elev', uid), doc('push', uid + '_web'), doc('push', uid + '_android'), doc('reach', uid)].map(r => F.deleteDoc(r).catch(() => { })));
      await F.deleteDoc(doc('members', uid));
    },
    resetDemo() { if (demo) { localStorage.removeItem(D.key); D.push(); } },
    /* ---- التقارير ---- */
    async reportData(from, to) {
      const inR = x => x.at >= from && x.at < to;
      if (demo) {
        const d = D.data();
        const al = Object.entries(d.alerts).map(([id, a]) => ({ id, ...a })).filter(inR).sort((a, b) => a.at - b.at);
        const ev = Object.entries(d.evac).map(([id, e]) => ({ id, ...e })).filter(inR).sort((a, b) => a.at - b.at);
        const ids = new Set(ev.map(e => e.id));
        return { alerts: al, evac: ev, roll: Object.values(d.roll).filter(r => ids.has(r.e)), acks: d.acks, members: d.members || null, reach: d.reach || null, roster: d.roster };
      }
      const { F } = fb, rng = n => F.query(col(n), F.where('at', '>=', from), F.where('at', '<', to), F.orderBy('at'));
      const [al, ev, ak] = await Promise.all([F.getDocs(rng('alerts')), F.getDocs(rng('evac')), F.getDocs(col('acks'))]);
      const evac = ev.docs.map(x => ({ id: x.id, ...x.data() }));
      const rl = evac.length ? await F.getDocs(F.query(col('roll'), F.where('at', '>=', from))).catch(() => null) : null;
      const ids = new Set(evac.map(e => e.id));
      const acks = {}; ak.docs.forEach(x => acks[x.id] = x.data());
      const opt = async n => { try { return (await F.getDocs(col(n))).docs.map(x => ({ id: x.id, ...x.data() })); } catch (e) { return null; } };
      const [members, reach, rs] = await Promise.all([opt('members'), opt('reach'), F.getDoc(doc('meta', 'roster')).catch(() => null)]);
      return { alerts: al.docs.map(x => ({ id: x.id, ...x.data() })), evac, roll: rl ? rl.docs.map(x => x.data()).filter(r => ids.has(r.e)) : [], acks, members, reach, roster: (rs && rs.exists() && rs.data().list) || [] };
    },
    /* حذف البيانات التجريبية: مدير النظام فقط */
    async purge(alertIds = [], evacIds = []) {
      if (demo) { const d = D.data(); alertIds.forEach(i => delete d.alerts[i]); evacIds.forEach(i => { delete d.evac[i]; Object.keys(d.roll).forEach(k => d.roll[k].e === i && delete d.roll[k]); }); D.put(d); return; }
      const { F } = fb, refs = [...alertIds.map(i => doc('alerts', i)), ...evacIds.map(i => doc('evac', i))];
      for (const e of evacIds) { const r = await F.getDocs(F.query(col('roll'), F.where('e', '==', e))); r.docs.forEach(x => refs.push(x.ref)); }
      for (let i = 0; i < refs.length; i += 400) { const b = F.writeBatch(fb.db); refs.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit(); }
    },
    /* جاهزية الأجهزة: يُسجَّل نوع الجهاز وحالة الإشعارات وتوفير البطارية وآخر ظهور — دون أي رموز */
    async reach(kind) { return this.seen({ [kind]: true }); },
    async seen(extra = {}) {
      if (!user || user.pos === 'display') return;
      const ua = navigator.userAgent, ios = /iPad|iPhone|iPod/.test(ua), nat = !!window.RadarNative;
      const r = { pos: user.pos, name: (user.name || '').slice(0, 40), seen: Date.now(), dev: nat ? 'app' : ios ? 'ios' : /Android/i.test(ua) ? 'aweb' : 'pc', ...extra };
      if (nat) { try { const s = JSON.parse(RadarNative.status()); Object.assign(r, { an: !!s.notif, ab: !!s.battery, af: !!s.fsi, android: !!s.token }); } catch (e) { } }
      else if (window.Notification) {
        const st = (matchMedia('(display-mode: standalone)').matches || navigator.standalone) ? 1 : 0;
        r.wp = Notification.permission === 'granted' ? (localStorage.getItem('rk.push') ? 'on' : 'off') : Notification.permission === 'denied' ? 'denied' : (ios && !st ? 'home' : 'off');
        if (r.wp !== 'on') r.web = false;
      } else r.wp = ios ? 'home' : 'none';
      if (demo) { const d = D.data(); d.reach[user.uid] = { ...(d.reach[user.uid] || {}), ...r, at: Date.now() }; D.put(d); return; }
      try { await fb.F.setDoc(doc('reach', user.uid), { ...r, at: Date.now() }, { merge: true }); } catch (e) { }
    },
    async readiness() {
      if (demo) { const d = D.data(); return { reach: Object.entries(d.reach).map(([id, r]) => ({ id, ...r })), members: Object.entries(d.members).map(([id, m]) => ({ id, ...m })), claims: d.claims }; }
      const { F } = fb, opt = async n => { try { return (await F.getDocs(col(n))).docs.map(x => ({ id: x.id, ...x.data() })); } catch (e) { return []; } };
      const [reach, members, cl] = await Promise.all([opt('reach'), opt('members'), opt('claims')]);
      return { reach, members, claims: Object.fromEntries(cl.map(c => [c.id, c])) };
    },
    /* ---- حجوزات الأسماء (مدير النظام) ---- */
    async claimSet(name, patch) {
      if (demo) { const d = D.data(); if (patch === null) delete d.claims[name]; else d.claims[name] = { ...(d.claims[name] || { name, at: Date.now() }), ...patch }; D.put(d); return; }
      if (patch === null) return fb.F.deleteDoc(doc('claims', name));
      await fb.F.setDoc(doc('claims', name), patch, { merge: true });
    },
    /* ---- سجل العمليات ---- */
    async log(act, t = '') {
      const rec = { act, t: String(t).slice(0, 120), by: user.uid, byName: (user.name || '').slice(0, 40), at: Date.now() };
      if (demo) { const d = D.data(); d.audit[id()] = rec; D.put(d); return; }
      try { await fb.F.addDoc(col('audit'), rec); } catch (e) { }
    },
    async auditList(from, to) {
      if (demo) return Object.entries(D.data().audit).map(([i, a]) => ({ id: i, ...a })).filter(a => a.at >= from && a.at < to).sort((a, b) => b.at - a.at);
      const { F } = fb, r = await F.getDocs(F.query(col('audit'), F.where('at', '>=', from), F.where('at', '<', to), F.orderBy('at', 'desc')));
      return r.docs.map(x => ({ id: x.id, ...x.data() }));
    },
    async auditDelete(ids) {
      if (demo) { const d = D.data(); ids.forEach(i => delete d.audit[i]); D.put(d); return; }
      const { F } = fb; for (let i = 0; i < ids.length; i += 400) { const b = F.writeBatch(fb.db); ids.slice(i, i + 400).forEach(x => b.delete(doc('audit', x))); await b.commit(); }
    }
  };
})();
