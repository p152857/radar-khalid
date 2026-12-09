/* رادار المخاطر — التقارير والإحصاءات (للمسؤولين) */
window.REPORTS = (() => {
  const S = SCHOOL, H = HZ;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 86400000;
  const ZONES = {}; S.floors.forEach(f => f.z.forEach(z => { z.f = f; ZONES[z.c] = z; }));
  const zName = c => { const z = ZONES[c]; return z ? `${z.n} · ${z.f.n}` : 'موقع غير محدد'; };
  const CLASSES = Object.values(ZONES).filter(z => z.g);
  const ST_N = { new: 'جديد', verify: 'قيد التحقق', active: 'نشط', handle: 'قيد المعالجة', watch: 'تحت المراقبة', closed: 'مغلق', cancel: 'ملغى' };
  const OPEN = ['new', 'verify', 'active', 'handle', 'watch'];
  const nf = n => Number(n || 0).toLocaleString('ar-SA');
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const hijri = t => new Date(t).toLocaleDateString('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
  const greg = t => new Date(t).toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: 'short', year: 'numeric' });
  const dt = t => `${new Date(t).toLocaleDateString('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'short' })} · ${new Date(t).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}`;
  const dur = ms => { if (ms == null || isNaN(ms)) return '—'; const s = Math.round(ms / 1000); if (s < 60) return `${nf(s)} ث`; const m = Math.floor(s / 60), r = s % 60; if (m < 60) return r ? `${nf(m)} د ${nf(r)} ث` : `${nf(m)} د`; const h = Math.floor(m / 60); return `${nf(h)} س ${nf(m % 60)} د`; };
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const med = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const isoDay = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const startOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };

  /* ---------- رسوم بيانية SVG ---------- */
  function hbars(items, o = {}) {
    if (!items.length) return '<p class="rp-empty">لا توجد بيانات في هذه الفترة</p>';
    const max = Math.max(...items.map(i => i.v), 1), rowH = 34, W = 640, lw = o.lw || 230, bw = W - lw - 60;
    return `<svg class="rp-chart" direction="ltr" viewBox="0 0 ${W} ${items.length * rowH + 6}" role="img" aria-label="${esc(o.label || '')}">${items.map((it, i) => {
      const y = i * rowH + 4, w = Math.max(2, it.v / max * bw);
      return `<text x="${W}" y="${y + 18}" text-anchor="end" font-size="14" font-weight="700" fill="#24324a">${esc(it.k.length > 30 ? it.k.slice(0, 29) + '…' : it.k)}</text>
      <rect x="${W - lw - w}" y="${y + 5}" width="${w}" height="20" rx="5" fill="${it.c || '#1F8A84'}"/>
      <text x="${W - lw - w - 8}" y="${y + 20}" text-anchor="end" font-size="14" font-weight="800" fill="#24324a">${nf(it.v)}</text>`;
    }).join('')}</svg>`;
  }
  function cols(items, o = {}) {
    if (!items.length || !items.some(i => i.v)) return '<p class="rp-empty">لا توجد بيانات في هذه الفترة</p>';
    const W = 640, Hh = 200, pad = 30, max = Math.max(...items.map(i => i.v), 1), n = items.length, gw = (W - pad * 2) / n, bw = Math.min(42, gw * .66);
    const ticks = [0, .5, 1].map(f => Math.round(max * f));
    return `<svg class="rp-chart" direction="ltr" viewBox="0 0 ${W} ${Hh + 46}" role="img" aria-label="${esc(o.label || '')}">
    ${ticks.map(t => { const y = Hh - t / max * (Hh - 20); return `<line x1="${pad}" x2="${W - pad}" y1="${y}" y2="${y}" stroke="#e3e8ef"/><text x="${W - pad + 6}" y="${y + 4}" font-size="11" fill="#7a879a">${nf(t)}</text>`; }).join('')}
    ${items.map((it, i) => { const h = it.v / max * (Hh - 20), x = W - pad - (i + .5) * gw - bw / 2, y = Hh - h;
      const lab = n <= 16 || i % Math.ceil(n / 12) === 0 ? `<text x="${x + bw / 2}" y="${Hh + 18}" text-anchor="middle" font-size="11" fill="#55657a">${esc(it.k)}</text>` : '';
      return `${it.stack ? it.stack.reduce((acc, s) => { const hh = s.v / max * (Hh - 20); acc.y -= hh; acc.s += hh ? `<rect x="${x}" y="${acc.y}" width="${bw}" height="${hh}" fill="${s.c}"/>` : ''; return acc; }, { y: Hh, s: '' }).s : `<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(h, it.v ? 2 : 0)}" rx="4" fill="${it.c || '#1F8A84'}"/>`}
      ${it.v ? `<text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="800" fill="#24324a">${it.lbl || nf(it.v)}</text>` : ''}${lab}`; }).join('')}
    <line x1="${pad}" x2="${W - pad}" y1="${Hh}" y2="${Hh}" stroke="#b9c3d1"/></svg>`;
  }
  function donut(items, center, sub) {
    const tot = items.reduce((a, b) => a + b.v, 0);
    if (!tot) return '<p class="rp-empty">لا توجد بيانات في هذه الفترة</p>';
    const R = 70, r = 46, cx = 90, cy = 90; let a0 = -Math.PI / 2;
    const arcs = items.filter(i => i.v).map(it => { const a1 = a0 + it.v / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
      const p = (a, rr) => `${cx + rr * Math.cos(a)} ${cy + rr * Math.sin(a)}`;
      const d = it.v === tot ? `M${cx} ${cy - R}A${R} ${R} 0 1 1 ${cx - .01} ${cy - R}L${cx - .01} ${cy - r}A${r} ${r} 0 1 0 ${cx} ${cy - r}Z` : `M${p(a0, R)}A${R} ${R} 0 ${big} 1 ${p(a1, R)}L${p(a1, r)}A${r} ${r} 0 ${big} 0 ${p(a0, r)}Z`;
      a0 = a1; return `<path d="${d}" fill="${it.c}"/>`; }).join('');
    return `<div class="rp-donut"><svg viewBox="0 0 180 180" width="170" height="170" role="img" aria-label="${esc(center)}">${arcs}<text x="90" y="88" text-anchor="middle" font-size="26" font-weight="900" fill="#14223a">${esc(center)}</text><text x="90" y="110" text-anchor="middle" font-size="12" font-weight="700" fill="#6a7890">${esc(sub || '')}</text></svg>
    <ul>${items.map(i => `<li><i style="background:${i.c}"></i><span>${esc(i.k)}</span><b>${nf(i.v)}</b><small>${pct(i.v, tot)}٪</small></li>`).join('')}</ul></div>`;
  }
  function heat(f, cnt) {
    const max = Math.max(1, ...f.z.map(z => cnt[z.c] || 0));
    const zs = f.z.filter(z => z.t !== 'cor').map(z => { const v = cnt[z.c] || 0, k = v / max;
      const fill = v ? `rgba(229,72,77,${.18 + .72 * k})` : '#eef2f6';
      const cx = z.x + z.w / 2, cy = z.y + z.h / 2, fs = Math.min(13, Math.max(8, (z.r ? z.h : z.w) / (z.n.length * .62)));
      return `<g><rect x="${z.x + 1}" y="${z.y + 1}" width="${z.w - 2}" height="${z.h - 2}" rx="${z.ring ? 50 : 6}" fill="${z.ring ? 'none' : fill}" stroke="#c6cfdb"/>${z.ring ? '' : `<text x="${cx}" y="${cy - (v ? 6 : 0)}" font-size="${fs}" text-anchor="middle" dominant-baseline="central" font-weight="700" fill="${k > .55 ? '#fff' : '#33435c'}"${z.r ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}>${esc(z.n)}</text>${v ? `<text x="${cx}" y="${cy + 10}" font-size="12" text-anchor="middle" font-weight="900" fill="${k > .55 ? '#fff' : '#b3262b'}">${nf(v)}</text>` : ''}`}</g>`; }).join('');
    return `<svg class="rp-plan" viewBox="${f.vb}" font-family="Cairo" role="img" aria-label="خريطة البلاغات — ${esc(f.n)}">${zs}</svg>`;
  }
  const kpi = (v, t, sub, c) => `<div class="rp-kpi" style="--c:${c || '#1F8A84'}"><b>${v}</b><span>${t}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const sec = (n, t, d, body) => `<section class="rp-sec" id="rs${n}"><header><span>${String(n).padStart(2, '0')}</span><div><h2>${t}</h2>${d ? `<p>${d}</p>` : ''}</div></header>${body}</section>`;

  /* ---------- التحليل ---------- */
  function analyse(D, from, to, OFF) {
    const al = D.alerts, ev = D.evac;
    const firstAck = a => { let m = null; Object.values(D.acks || {}).forEach(k => { const t = k && k.m && k.m[a.id]; if (t && OFF.includes(k.pos) && (m == null || t < m)) m = t; }); return m; };
    const histT = (a, s) => { const h = (a.hist || []).find(x => s.includes(x.s)); return h ? h.t : null; };
    al.forEach(a => {
      const fa = firstAck(a), mv = (a.hist || []).find(x => x.s !== 'new');
      const resp = [fa, mv && mv.t].filter(Boolean);
      a._ack = resp.length ? Math.min(...resp) - a.at : null;
      const ver = histT(a, ['verify', 'active', 'handle', 'watch']); a._verify = ver ? ver - a.at : null;
      const cl = a.closedAt || histT(a, ['closed']); a._close = a.st === 'closed' && cl ? cl - a.at : null;
      a._esc = a.l >= 3 && a.st !== 'cancel' && (a._ack == null ? (Date.now() - a.at > 120000) : a._ack > 120000);
      a._open = OPEN.includes(a.st);
      const ackers = Object.values(D.acks || {}).filter(k => k && k.m && k.m[a.id]).length; a._acks = ackers;
    });
    const real = al.filter(a => a.st !== 'cancel');
    const byL = [5, 4, 3, 2].map(l => ({ k: H.L[l].n, v: real.filter(a => a.l === l).length, c: H.L[l].c }));
    const byS = [['مفتوح', a => a._open, '#F5B400'], ['مغلق', a => a.st === 'closed', '#30A46C'], ['ملغى', a => a.st === 'cancel', '#9AA5B5']].map(([k, f, c]) => ({ k, v: al.filter(f).length, c }));
    const cnt = (arr, key) => { const m = {}; arr.forEach(a => { const k = key(a); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
    const hz = cnt(real, a => a.hn || (H.map && H.map[a.code] && H.map[a.code].t) || a.code).slice(0, 10).map(([k, v]) => { const l = (real.find(a => (a.hn || a.code) === k) || {}).l; return { k, v, c: l ? H.L[l].c : '#1F8A84' }; });
    const zc = {}; real.forEach(a => zc[a.z] = (zc[a.z] || 0) + 1);
    const zTop = Object.entries(zc).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => ({ k: zName(k), v, c: '#D9534F' }));
    const why = cnt(al.filter(a => a.st === 'cancel'), a => a.why || 'دون سبب').map(([k, v]) => ({ k, v, c: '#9AA5B5' }));
    const resp = cnt(al, a => a.resp).map(([k, v]) => ({ k, v, c: '#3E8EF7' }));
    const roles = cnt(al, a => (S.roles[a.byPos] || S.roles.staff).t).map(([k, v]) => ({ k, v, c: '#6A5ACD' }));
    // الاتجاه الزمني
    const span = to - from, step = span <= 35 * DAY ? DAY : 7 * DAY, buckets = [];
    for (let t = from; t < to && buckets.length < 60; t += step) buckets.push({ t, e: Math.min(t + step, to) });
    const trend = buckets.map(b => { const ins = real.filter(a => a.at >= b.t && a.at < b.e); return { k: new Date(b.t).toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: step === DAY ? 'numeric' : 'short' }), v: ins.length, stack: [5, 4, 3, 2].map(l => ({ v: ins.filter(a => a.l === l).length, c: H.L[l].c })) }; });
    // الاستجابة
    const acksT = real.map(a => a._ack).filter(x => x != null), verT = real.map(a => a._verify).filter(x => x != null), clT = real.map(a => a._close).filter(x => x != null);
    const bk = [['أقل من دقيقة', 0, 60e3], ['1–2 دقيقة', 60e3, 120e3], ['2–5 دقائق', 120e3, 300e3], ['5–15 دقيقة', 300e3, 900e3], ['أكثر من 15 دقيقة', 900e3, Infinity]];
    const ackDist = bk.map(([k, a, b], i) => ({ k, v: acksT.filter(x => x >= a && x < b).length, c: ['#30A46C', '#7BC67E', '#F5B400', '#F76B15', '#E5484D'][i] }));
    const crit = real.filter(a => a.l >= 4);
    // التمارين
    const done = ev.filter(e => e.st === 'done');
    done.forEach(e => { e._dur = e.dur || (e.end ? e.end - e.at : null); const rr = D.roll.filter(r => r.e === e.id); e._rolls = rr; e._present = e.present ?? rr.reduce((a, r) => a + r.n, 0); e._absent = e.absent ?? rr.reduce((a, r) => a + (r.a || 0), 0); e._missing = e.missing ?? rr.reduce((a, r) => a + (r.m || 0), 0); e._rep = e.reported ?? rr.length; });
    const drills = done.filter(e => e.drill), reals = done.filter(e => !e.drill);
    const classT = {}; done.forEach(e => e._rolls.forEach(r => { (classT[r.z] ||= []).push(r.at - e.at); }));
    const classRank = Object.entries(classT).map(([z, a]) => ({ k: (ZONES[z] || {}).n || z, v: Math.round(avg(a) / 1000), lbl: dur(avg(a)), c: '#3E8EF7' })).sort((a, b) => b.v - a.v);
    // الجاهزية
    const offNames = new Set(Object.values(S.roles).map(r => r.n).filter(Boolean));
    const isOffR = r => offNames.has(r.n) || /مدير|وكيل|موجه|رائد|منسق/.test(r.r || '');
    const staffRoster = (D.roster || []).filter(r => !isOffR(r)), roster = staffRoster.length;
    const mem = D.members ? D.members.filter(m => !m.d && m.name && !offNames.has(m.name)) : null;
    const reach = D.reach || null;
    return { staffRoster, al, real, byL, byS, hz, zc, zTop, why, resp, roles, trend, step, acksT, verT, clT, ackDist, crit, done, drills, reals, classRank, roster, mem, reach, open: al.filter(a => a._open) };
  }

  /* ---------- الواجهة ---------- */
  let root = null, ctx = null, R = { from: 0, to: 0, preset: '30' }, data = null, sel = { a: new Set(), e: new Set() };
  function presetRange(p) {
    const now = new Date(), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (p === 'today') return [t0, end];
    if (p === 'week') return [t0 - now.getDay() * DAY, end];
    if (p === 'month') return [new Date(now.getFullYear(), now.getMonth(), 1).getTime(), end];
    if (p === '30') return [t0 - 29 * DAY, end];
    if (p === '90') return [t0 - 89 * DAY, end];
    if (p === 'all') return [new Date(2026, 0, 1).getTime(), end];
    return [R.from, R.to];
  }
  async function load() {
    $('#rpBody', root).innerHTML = '<div class="rp-load">جارٍ تحميل البيانات…</div>';
    try { data = await STORE.reportData(R.from, R.to); sel = { a: new Set(), e: new Set() }; draw(); }
    catch (e) { console.error(e); $('#rpBody', root).innerHTML = `<div class="rp-load">تعذّر تحميل البيانات (${esc(e.code || e.message || '')})</div>`; }
  }
  function draw() {
    const u = STORE.user, admin = u && u.pos === 'admin', X = analyse(data, R.from, R.to, STORE.OFF);
    const period = `من ${hijri(R.from)} إلى ${hijri(R.to - 1)}`, periodG = `${greg(R.from)} – ${greg(R.to - 1)}`;
    const total = X.real.length, crit = X.crit.length;
    const reachN = X.reach ? X.reach.filter(r => r.web || r.android).length : null;
    const B = [];
    B.push(`<div class="rp-cover"><div><h1>تقرير رادار المخاطر</h1><p>${esc(S.name)} · ${esc(S.city || '')}</p></div><div class="rp-per"><b>${period}</b><small>${periodG} · صدر ${dt(Date.now())}</small></div></div>`);
    B.push(`<div class="rp-kpis">
      ${kpi(nf(total), 'بلاغ في الفترة', `${nf(X.open.length)} مفتوح`)}
      ${kpi(nf(crit), 'حرج ومرتفع', total ? `${pct(crit, total)}٪ من البلاغات` : '', '#E5484D')}
      ${kpi(dur(med(X.acksT)), 'وسيط زمن الاستلام', `${nf(X.acksT.length)} بلاغ مُستلم`, '#3E8EF7')}
      ${kpi(dur(med(X.clT)), 'وسيط زمن الإغلاق', `${nf(X.clT.length)} بلاغ مغلق`, '#30A46C')}
      ${kpi(nf(X.done.length), 'تمرين وإخلاء', X.done.length ? `متوسط ${dur(avg(X.done.map(e => e._dur).filter(Boolean)))}` : '', '#F76B15')}
      ${kpi(reachN == null ? '—' : nf(reachN), 'جهاز مفعّل الإشعارات', X.mem ? `${nf(X.mem.length)} من ${nf(X.roster)} منسوب دخلوا` : '', '#6A5ACD')}</div>`);
    // 1 البلاغات
    B.push(sec(1, 'البلاغات', 'التوزيع حسب الدرجة والحالة، والاتجاه خلال الفترة. لا تُحسب البلاغات الملغاة في التوزيع.', `
      <div class="rp-2"><div class="rp-card"><h3>حسب درجة الخطر</h3>${cols(X.byL, { label: 'البلاغات حسب الدرجة' })}</div>
      <div class="rp-card"><h3>حسب الحالة</h3>${donut(X.byS, nf(X.al.length), 'بلاغ')}</div></div>
      <div class="rp-card"><h3>الاتجاه ${X.step === DAY ? 'اليومي' : 'الأسبوعي'}</h3>${cols(X.trend, { label: 'اتجاه البلاغات' })}<div class="rp-leg">${[5, 4, 3, 2].map(l => `<span><i style="background:${H.L[l].c}"></i>${H.L[l].n}</span>`).join('')}</div></div>
      <div class="rp-2"><div class="rp-card"><h3>أكثر المخاطر تكرارًا</h3>${hbars(X.hz, { label: 'أكثر المخاطر' })}</div>
      <div class="rp-card"><h3>المُبلِّغون حسب المنصب</h3>${hbars(X.roles, { lw: 170, label: 'المبلغون' })}${X.why.length ? `<h3 style="margin-top:14px">أسباب الإلغاء</h3>${hbars(X.why, { lw: 200 })}` : ''}</div></div>`));
    // 2 الاستجابة
    const escN = X.real.filter(a => a._esc).length;
    B.push(sec(2, 'سرعة الاستجابة', 'زمن الاستلام: من إنشاء البلاغ حتى أول استلام أو إجراء من مسؤول. التصعيد: بلاغ متوسط فأعلى لم يُستلم خلال دقيقتين.', `
      <div class="rp-kpis sm">${kpi(dur(avg(X.acksT)), 'متوسط زمن الاستلام', `الوسيط ${dur(med(X.acksT))}`, '#3E8EF7')}${kpi(dur(avg(X.verT)), 'متوسط زمن بدء التحقق', '', '#F5B400')}${kpi(dur(avg(X.clT)), 'متوسط زمن الإغلاق', '', '#30A46C')}${kpi(nf(escN), 'بلاغ احتاج تصعيدًا', total ? `${pct(escN, total)}٪` : '', '#E5484D')}</div>
      <div class="rp-2"><div class="rp-card"><h3>توزيع زمن الاستلام</h3>${cols(X.ackDist, { label: 'توزيع زمن الاستلام' })}</div>
      <div class="rp-card"><h3>الاستجابات المختارة</h3>${hbars(X.resp, { lw: 170 })}</div></div>`));
    // 3 المواقع
    B.push(sec(3, 'المواقع الأكثر بلاغات', 'كلما اشتد اللون الأحمر زاد عدد البلاغات في الموقع.', `
      <div class="rp-card"><h3>أعلى 10 مواقع</h3>${hbars(X.zTop, { lw: 260 })}</div>
      <div class="rp-plans">${S.floors.filter(f => f.z.some(z => X.zc[z.c])).map(f => `<div class="rp-card"><h3>${esc(f.n)}</h3>${heat(f, X.zc)}</div>`).join('') || '<p class="rp-empty">لا توجد بلاغات مرتبطة بمواقع في هذه الفترة</p>'}</div>`));
    // 4 التمارين
    B.push(sec(4, 'التمارين والإخلاء', 'كل تمرين أو إخلاء حقيقي أُكّد اكتماله، مع زمنه ونتيجة الحصر.', `
      <div class="rp-kpis sm">${kpi(nf(X.drills.length), 'تمرين', '', '#F76B15')}${kpi(nf(X.reals.length), 'إخلاء حقيقي', '', '#E5484D')}${kpi(dur(X.done.length ? Math.min(...X.done.map(e => e._dur || Infinity)) : null), 'أسرع إخلاء', '', '#30A46C')}${kpi(nf(X.done.reduce((a, e) => a + (e._missing || 0), 0)), 'مفقود (إجمالي)', '', '#E5484D')}</div>
      ${X.done.length ? `<div class="rp-card"><h3>زمن الإخلاء لكل تمرين</h3>${cols(X.done.map(e => ({ k: new Date(e.at).toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: 'numeric' }), v: Math.round((e._dur || 0) / 1000), lbl: dur(e._dur), c: e.drill ? '#F76B15' : '#E5484D' })), { label: 'زمن الإخلاء' })}</div>
      <div class="rp-card"><table class="rp-t"><thead><tr>${admin ? '<th class="ck"></th>' : ''}<th>التاريخ</th><th>النوع</th><th>المدة</th><th>الفصول</th><th>الحاضرون</th><th>الغائبون</th><th>المفقودون</th><th>أكّده</th></tr></thead><tbody>
      ${X.done.slice().reverse().map(e => `<tr>${admin ? `<td class="ck"><input type="checkbox" data-se="${e.id}" aria-label="تحديد التمرين"></td>` : ''}<td>${dt(e.at)}</td><td>${e.drill ? 'تمرين' : '<b class="red">حقيقي</b>'}</td><td><b>${dur(e._dur)}</b></td><td>${nf(e._rep)} / ${nf(e.total || CLASSES.length)}</td><td>${nf(e._present)}</td><td>${nf(e._absent)}</td><td class="${e._missing ? 'red' : ''}">${nf(e._missing)}</td><td>${esc(e.closedBy || '—')}</td></tr>`).join('')}</tbody></table></div>
      ${X.classRank.length ? `<div class="rp-card"><h3>متوسط زمن رصد كل فصل (من بدء الإخلاء)</h3>${hbars(X.classRank, { lw: 170 })}</div>` : ''}` : '<p class="rp-empty">لا توجد تمارين مكتملة في هذه الفترة</p>'}`));
    // 5 الجاهزية
    const rc = X.reach || [], and = rc.filter(r => r.android).length, web = rc.filter(r => r.web && !r.android).length, offR = rc.filter(r => (r.web || r.android) && r.pos !== 'staff').length;
    B.push(sec(5, 'جاهزية المنسوبين والأجهزة', 'من سيصله الإنذار فعلًا والمنصة مغلقة. تُحتسب الأجهزة عند تفعيل الإشعارات أو فتح التطبيق بعد هذا التحديث.', X.mem == null && X.reach == null ? '<p class="rp-empty">هذا القسم متاح للمدير والوكيل ومنسق الأمن والسلامة ومدير النظام</p>' : `
      <div class="rp-2"><div class="rp-card"><h3>دخول المنسوبين إلى المنصة</h3>${donut([{ k: 'دخلوا', v: Math.min(X.mem ? X.mem.length : 0, X.roster || 999), c: '#30A46C' }, { k: 'لم يدخلوا بعد', v: Math.max(0, X.roster - (X.mem ? X.mem.length : 0)), c: '#E3E8EF' }], `${pct(X.mem ? X.mem.length : 0, X.roster)}٪`, `من ${nf(X.roster)}`)}</div>
      <div class="rp-card"><h3>الأجهزة المفعّل عليها الإشعارات</h3>${donut([{ k: 'تطبيق أندرويد (صافرة وقراءة)', v: and, c: '#1F8A84' }, { k: 'متصفح أو آيفون', v: web, c: '#3E8EF7' }], nf(and + web), 'جهاز')}<p class="rp-note">منها ${nf(offR)} لمسؤولين من أصل ${nf(STORE.OFF.length)}.</p></div></div>
      ${X.mem && X.roster ? `<div class="rp-card"><h3>لم يدخلوا المنصة بعد</h3><div class="rp-chips">${X.staffRoster.filter(r => !X.mem.some(m => m.name === r.n)).map(r => `<span>${esc(r.n)}</span>`).join('') || '<em>الجميع دخلوا ✓</em>'}</div></div>` : ''}`));
    // 6 السجل التفصيلي
    B.push(sec(6, 'السجل التفصيلي للبلاغات', `اضغط «تفاصيل» لعرض الخط الزمني لأي بلاغ وطباعته.${admin ? ' حدّد البلاغات التجريبية لحذفها.' : ''}`, X.al.length ? `
      <div class="rp-card"><table class="rp-t"><thead><tr>${admin ? '<th class="ck"><input type="checkbox" id="ckAll" aria-label="تحديد الكل"></th>' : ''}<th>التاريخ</th><th>الخطر</th><th>الدرجة</th><th>الموقع</th><th>الحالة</th><th>الاستلام</th><th>الإغلاق</th><th class="np"></th></tr></thead><tbody>
      ${X.al.slice().reverse().map(a => `<tr>${admin ? `<td class="ck"><input type="checkbox" data-sa="${a.id}" aria-label="تحديد البلاغ"></td>` : ''}<td>${dt(a.at)}</td><td><b>${esc(a.hn || a.code)}</b>${a.note ? `<small>${esc(a.note)}</small>` : ''}</td><td><span class="rp-pill" style="--c:${H.L[a.l].c}">${H.L[a.l].n}</span></td><td>${esc(a.zn || zName(a.z))}</td><td>${ST_N[a.st] || a.st}${a.resp ? `<small>${esc(a.resp)}</small>` : ''}${a.why ? `<small>${esc(a.why)}</small>` : ''}</td><td>${dur(a._ack)}</td><td>${dur(a._close)}</td><td class="np"><button class="rp-b sm" data-inc="${a.id}">تفاصيل</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="rp-empty">لا توجد بلاغات في هذه الفترة</p>'));
    // 7 إدارة البيانات
    if (admin) B.push(`<section class="rp-sec np rp-admin"><header><span>!</span><div><h2>حذف البيانات التجريبية</h2><p>للتجهيز قبل التشغيل الرسمي. الحذف نهائي ولا يمكن التراجع عنه.</p></div></header>
      <div class="rp-card"><div class="rp-row"><b id="selInfo">لم يُحدَّد شيء</b><button class="rp-b red" id="delSel" disabled>حذف المحدد</button></div>
      <div class="rp-row"><span>أو احذف <b>كل</b> البلاغات (${nf(X.al.length)}) والتمارين (${nf(data.evac.length)}) في الفترة المعروضة:</span><button class="rp-b red" id="delAll" ${X.al.length + data.evac.length ? '' : 'disabled'}>حذف كل بيانات الفترة</button></div></div></section>`);
    const sg = (t, n) => `<div class="rp-sig"><span>${t}</span><b>${esc(n || '')}</b><div class="rp-sig-l"><em>التوقيع</em></div><div class="rp-sig-l"><em>التاريخ</em></div></div>`;
    B.push(`<div class="rp-end"><section class="rp-sigs"><p>اعتماد التقرير</p><div>${sg('منسق الأمن والسلامة', S.roles.coord && S.roles.coord.n)}${sg('مدير المدرسة', S.roles.principal && S.roles.principal.n)}</div></section>
    <footer class="rp-foot"><span>رادار المخاطر · ${esc(S.name)}</span><span>إعداد وتطوير: Kaspersky - الحسن مدخلي</span></footer></div>`);
    $('#rpBody', root).innerHTML = B.join('');
    bindBody(X);
  }
  function bindBody(X) {
    $$('[data-inc]', root).forEach(b => b.onclick = () => incident(X.al.find(a => a.id === b.dataset.inc)));
    const upd = () => { const n = sel.a.size + sel.e.size, i = $('#selInfo', root); if (!i) return; i.textContent = n ? `محدد: ${sel.a.size} بلاغ، ${sel.e.size} تمرين` : 'لم يُحدَّد شيء'; $('#delSel', root).disabled = !n; };
    $$('[data-sa]', root).forEach(c => c.onchange = () => { c.checked ? sel.a.add(c.dataset.sa) : sel.a.delete(c.dataset.sa); upd(); });
    $$('[data-se]', root).forEach(c => c.onchange = () => { c.checked ? sel.e.add(c.dataset.se) : sel.e.delete(c.dataset.se); upd(); });
    const all = $('#ckAll', root); all && (all.onchange = () => { $$('[data-sa]', root).forEach(c => { c.checked = all.checked; c.onchange(); }); });
    const del = async (aIds, eIds) => {
      const n = aIds.length + eIds.length; if (!n) return;
      const w = prompt(`سيُحذف ${aIds.length} بلاغ و${eIds.length} تمرين نهائيًا.\nللتأكيد اكتب: حذف`);
      if ((w || '').trim() !== 'حذف') return;
      try { await STORE.purge(aIds, eIds); STORE.log('حذف بيانات من التقارير', `${aIds.length} بلاغ و${eIds.length} إخلاء`); ctx.toast(`حُذف ${n} عنصر`, 'var(--l1)'); load(); }
      catch (e) { ctx.toast('تعذّر الحذف — تأكد من تحديث قواعد Firebase', 'var(--l5)'); }
    };
    const ds = $('#delSel', root); ds && (ds.onclick = () => del([...sel.a], [...sel.e]));
    const da = $('#delAll', root); da && (da.onclick = () => del(data.alerts.map(a => a.id), data.evac.map(e => e.id)));
  }
  function incident(a) {
    if (!a) return;
    const d = document.createElement('div'); d.className = 'rp-inc';
    const steps = [{ s: 'new', t: a.at, n: a.byName || (S.roles[a.byPos] || {}).t }, ...(a.hist || []).filter(h => h.s !== 'new' || h.t !== a.at).filter((h, i) => !(i === 0 && h.s === 'new'))];
    const acked = Object.values(data.acks || {}).filter(k => k && k.m && k.m[a.id]).map(k => k.m[a.id]).sort((x, y) => x - y);
    d.innerHTML = `<div class="rp-inc-in"><div class="rp-inc-h"><div><small>تقرير حادثة</small><h2>${esc(a.hn || a.code)}</h2><p>${esc(a.zn || zName(a.z))} · <span class="rp-pill" style="--c:${H.L[a.l].c}">${H.L[a.l].n}</span> · ${ST_N[a.st] || a.st}</p></div><div class="np"><button class="rp-b" data-p>طباعة</button><button class="rp-b" data-c>إغلاق</button></div></div>
    <div class="rp-kpis sm">${kpi(dt(a.at), 'وقت البلاغ')}${kpi(dur(a._ack), 'زمن الاستلام', '', '#3E8EF7')}${kpi(dur(a._close), 'زمن الإغلاق', '', '#30A46C')}${kpi(nf(acked.length), 'استلموا التنبيه', '', '#6A5ACD')}</div>
    ${a.note ? `<p class="rp-note"><b>ملاحظة المُبلِّغ:</b> ${esc(a.note)}</p>` : ''}
    <ol class="rp-tl">${steps.map(h => `<li><b>${ST_N[h.s] || h.s}</b><span>${dt(h.t)}${h.t > a.at ? ` · بعد ${dur(h.t - a.at)}` : ''}</span>${h.n ? `<small>${esc(h.n)}</small>` : ''}${h.x ? `<em>${esc(h.x)}</em>` : ''}</li>`).join('')}</ol>
    <p class="rp-note">المُبلِّغ: ${esc(a.byName || '—')} (${esc((S.roles[a.byPos] || S.roles.staff).t)})${a.resp ? ` · الاستجابة: ${esc(a.resp)}` : ''}${a.why ? ` · سبب الإلغاء: ${esc(a.why)}` : ''}</p>
    <section class="rp-sigs"><p>اعتماد التقرير</p><div>${['coord', 'principal'].map(k => `<div class="rp-sig"><span>${esc(S.roles[k].t)}</span><b>${esc(S.roles[k].n)}</b><div class="rp-sig-l"><em>التوقيع</em></div><div class="rp-sig-l"><em>التاريخ</em></div></div>`).join('')}</div></section></div>`;
    document.body.appendChild(d); document.body.classList.add('rp-inc-open');
    const close = () => { d.remove(); document.body.classList.remove('rp-inc-open'); };
    $('[data-c]', d).onclick = close; d.onclick = e => e.target === d && close();
    $('[data-p]', d).onclick = () => window.print();
  }
  function open(c) {
    ctx = c; close();
    [R.from, R.to] = presetRange(R.preset);
    root = document.createElement('div'); root.id = 'rep';
    const P = [['today', 'اليوم'], ['week', 'هذا الأسبوع'], ['month', 'هذا الشهر'], ['30', 'آخر 30 يومًا'], ['90', 'آخر 90 يومًا'], ['all', 'منذ التشغيل']];
    root.innerHTML = `<div class="rp-bar np"><button class="rp-b" id="rpX" aria-label="رجوع">→ رجوع</button><b>التقارير والإحصاءات</b><button class="rp-b pri" id="rpPr">طباعة / PDF</button></div>
    <div class="rp-ctl np"><div class="rp-pre">${P.map(([k, t]) => `<button data-pr="${k}" class="${R.preset === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="rp-dates"><label>من <input type="date" id="rpF" value="${isoDay(R.from)}"></label><label>إلى <input type="date" id="rpT" value="${isoDay(R.to - 1)}"></label><button class="rp-b pri" id="rpGo">عرض</button></div>
    <nav class="rp-nav">${['البلاغات', 'الاستجابة', 'المواقع', 'التمارين', 'الجاهزية', 'السجل'].map((t, i) => `<a href="#rs${i + 1}" data-j="${i + 1}">${t}</a>`).join('')}</nav></div>
    <div id="rpBody"></div>`;
    document.body.appendChild(root); document.body.classList.add('rp-open');
    $('#rpX', root).onclick = close; $('#rpPr', root).onclick = () => window.print();
    $$('[data-pr]', root).forEach(b => b.onclick = () => { R.preset = b.dataset.pr; [R.from, R.to] = presetRange(R.preset); $$('[data-pr]', root).forEach(x => x.classList.toggle('on', x === b)); $('#rpF', root).value = isoDay(R.from); $('#rpT', root).value = isoDay(R.to - 1); load(); });
    $('#rpGo', root).onclick = () => { const f = $('#rpF', root).value, t = $('#rpT', root).value; if (!f || !t) return; R.preset = 'custom'; R.from = startOf(f); R.to = startOf(t) + DAY; if (R.to <= R.from) return ctx.toast('تاريخ النهاية قبل البداية', 'var(--l5)'); $$('[data-pr]', root).forEach(x => x.classList.remove('on')); load(); };
    $$('[data-j]', root).forEach(a => a.onclick = e => { e.preventDefault(); const s = $('#rs' + a.dataset.j, root); s && s.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    load();
  }
  function close() { $('#rep') && $('#rep').remove(); document.body.classList.remove('rp-open'); }
  return { open, close };
})();
