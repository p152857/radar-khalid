/* مسارات الإخلاء — شبكة الممرات لكل دور، وأقصر مسار من كل موقع إلى أقرب مخرج ثم نقطة التجمع.
   - كل الحركة باتجاه واحد: من الموقع ← المخرج ← نقطة التجمع (الخطوط والأسهم والنقاط المتحركة).
   - إن ارتبط الإخلاء ببلاغ في موقع معيّن، تتجنّب المسارات ذلك الموقع ويُعلَّم «موقع الخطر».
   لتعديل المسارات: عدّل الممرات (seg) والمخارج (exits) في الدور المطلوب فقط. */
window.ROUTES = (() => {
  const C = { 1: '#3DD6D0', 2: '#F2C14E', 3: '#7EE7A6', s: '#B79CFF' };
  const NET = {
    G: {
      seg: [
        [[221, 171], [459, 171]], [[221, 438], [459, 438]], [[221, 171], [221, 438]], [[459, 171], [459, 438]],
        [[221, 171], [214, 142], [208, 112]],
        [[221, 438], [221, 488]],
        [[459, 438], [472, 455], [530, 457]]
      ],
      exits: [
        { at: [530, 457], k: 1, n: 'المخرج الشرقي', lab: [596, 490], out: [[530, 457], [590, 457], [640, 425], [700, 372], [752, 330]] },
        { at: [208, 112], k: 2, n: 'المخرج الشمالي', lab: [170, 82], out: [[208, 112], [208, 72], [590, 72], [650, 92], [712, 150], [768, 196]] },
        { at: [221, 488], k: 3, n: 'المخرج الجنوبي', lab: [150, 518], out: [[221, 488], [221, 518], [560, 518], [622, 488], [690, 440], [750, 396]] }
      ],
      asm: 'G-30', skip: z => z.y >= 520 || z.ring || ['cor', 'stair', 'assembly', 'gate'].includes(z.t)
    },
    F2: {
      seg: [
        [[221, 171], [459, 171]], [[221, 438], [459, 438]], [[221, 171], [221, 438]], [[459, 171], [459, 438]],
        [[221, 171], [214, 150], [207, 136]], [[221, 171], [242, 124]],
        [[459, 438], [468, 481]]
      ],
      exits: [
        { at: [207, 136], k: 's', n: 'الدرج الشمالي', to: 2, lab: [176, 96] },
        { at: [242, 124], k: 's', n: 'الدرج الشمالي', to: 2, lab: [176, 100], hide: 1 },
        { at: [468, 481], k: 's', n: 'الدرج الجنوبي', to: 1, lab: [500, 516] }
      ],
      skip: z => ['cor', 'stair'].includes(z.t)
    },
    F3: {
      seg: [
        [[221, 171], [459, 171]], [[221, 438], [459, 438]], [[221, 171], [221, 438]], [[459, 171], [459, 438]],
        [[221, 171], [214, 150], [207, 136]],
        [[459, 438], [468, 481]]
      ],
      exits: [
        { at: [207, 136], k: 's', n: 'الدرج الشمالي', to: 2, lab: [176, 96] },
        { at: [468, 481], k: 's', n: 'الدرج الجنوبي', to: 1, lab: [500, 516] }
      ],
      skip: z => ['cor', 'stair'].includes(z.t)
    },
    S1: {
      seg: [[[70, 168], [420, 168]], [[420, 168], [446, 142], [492, 116], [531, 109]]],
      exits: [{ at: [531, 109], k: 1, n: 'مخرج الصالة', lab: [500, 222], out: [[531, 109], [562, 109]], far: 1 }],
      skip: z => ['cor', 'stair'].includes(z.t)
    },
    S2: {
      seg: [[[70, 168], [470, 168]], [[470, 168], [492, 120], [492, 86]]],
      exits: [{ at: [492, 86], k: 's', n: 'بيت الدرج', to: 'S1', lab: [492, 222] }],
      skip: z => ['cor', 'stair'].includes(z.t)
    }
  };

  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const inR = (p, z, pad = 0) => p[0] >= z.x - pad && p[0] <= z.x + z.w + pad && p[1] >= z.y - pad && p[1] <= z.y + z.h + pad;

  /* شبكة نقاط كل 6 وحدات على الممرات، تُدمج النقاط المتقاربة عند التقاطعات */
  const cache = {};
  function graph(fid) {
    if (cache[fid]) return cache[fid];
    const N = NET[fid], pts = [], adj = [];
    const node = p => { for (let i = 0; i < pts.length; i++) if (d2(pts[i], p) < 3.5) return i; pts.push(p); adj.push([]); return pts.length - 1; };
    N.seg.forEach(s => { let prev = null; for (let i = 0; i < s.length - 1; i++) {
      const a = s[i], b = s[i + 1], n = Math.max(1, Math.ceil(d2(a, b) / 6));
      for (let k = (i ? 1 : 0); k <= n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], j = node(p);
        if (prev != null && prev !== j) { adj[prev].push(j); adj[j].push(prev); } prev = j; } } });
    return cache[fid] = { pts, adj, ex: N.exits.map(e => node(e.at)) };
  }
  /* أقصر مسار مع تجنّب موقع الخطر (تكلفة عالية جدًا لا منع تام، حتى لا ينقطع المسار) */
  /* المخارج المغلقة: رقم المخرج الأرضي، ويُغلق معه الدرج المؤدي إليه في الأدوار العليا */
  const closed = (e, bk) => bk && bk.length && (bk.includes(e.k) || (e.k === 's' && bk.includes(e.to)));
  function route(fid, from, hz, bk) {
    const g = graph(fid), N = NET[fid];
    let s = 0, best = 1e9; g.pts.forEach((p, i) => { const d = d2(p, from); if (d < best) { best = d; s = i; } });
    const cost = i => hz && inR(g.pts[i], hz, 10) ? 60 : 1;
    const dist = new Array(g.pts.length).fill(1e12), prev = new Array(g.pts.length).fill(-1), done = new Uint8Array(g.pts.length);
    dist[s] = 0;
    for (;;) { let u = -1, m = 1e12; for (let i = 0; i < dist.length; i++) if (!done[i] && dist[i] < m) { m = dist[i]; u = i; } if (u < 0) break; done[u] = 1;
      g.adj[u].forEach(v => { const w = d2(g.pts[u], g.pts[v]) * cost(v); if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; } }); }
    const ok = N.exits.map(e => !closed(e, bk)), any = ok.some(Boolean);
    let bi = -1; g.ex.forEach((n, i) => { if ((!any || ok[i]) && (bi < 0 || dist[n] < dist[g.ex[bi]])) bi = i; });
    const path = []; for (let v = g.ex[bi]; v >= 0; v = prev[v]) path.push(g.pts[v]);
    /* المسار معكوس: يبدأ من المخرج — فتتطابق الأجزاء المشتركة وتتدفق الخطوط معًا */
    path.push(from);
    return { ex: N.exits[bi], path, hit: hz && path.some(p => inR(p, hz, 4)) };
  }
  const len = p => p.reduce((s, q, i) => i ? s + d2(p[i - 1], q) : 0, 0);
  const dStr = p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
  /* أسهم على امتداد المسار كل 30 وحدة من المخرج، باتجاه الحركة */
  function chevrons(p, step = 30, off = 18) {
    const out = []; let acc = 0, nextAt = off;
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = d2(a, b);
      while (acc + L >= nextAt) { const t = (nextAt - acc) / L, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        const ang = Math.atan2(a[1] - b[1], a[0] - b[0]) * 180 / Math.PI; out.push({ x, y, ang, d: nextAt }); nextAt += step; }
      acc += L; }
    return out;
  }

  /* الطبقة المرسومة فوق مخطط الدور */
  function overlay(f, ZONES, opts = {}) {
    const N = NET[f.id]; if (!N) return '';
    const hz = opts.hz && ZONES[opts.hz] && ZONES[opts.hz].f.id === f.id ? ZONES[opts.hz] : null;
    const zs = f.z.filter(z => !N.skip(z));
    const bk = opts.block || [];
    const R = zs.map(z => ({ z, ...route(f.id, [z.x + z.w / 2, z.y + z.h / 2], hz, bk) }));
    const sel = opts.sel && R.find(r => r.z.c === opts.sel);
    const lanes = [], flows = [], chev = new Map(), walkers = [];
    R.forEach(r => {
      const c = C[r.ex.k], d = dStr(r.path), L = len(r.path), on = sel && sel.z.c === r.z.c, dim = sel && !on;
      lanes.push(`<path d="${d}" class="rt-lane${dim ? ' dim' : ''}" stroke="${c}"/>`);
      flows.push(`<path d="${d}" class="rt-flow${on ? ' on' : ''}${dim ? ' dim' : ''}" stroke="${on ? '#fff' : c}"/>`);
      chevrons(r.path).forEach(h => { const k = `${Math.round(h.x / 3)}_${Math.round(h.y / 3)}`; if (!chev.has(k)) chev.set(k, { ...h, c, dim }); else if (!dim) chev.get(k).dim = false; });
      if ((r.z.g || on) && !dim) {
        const full = [...r.path].reverse().concat(r.ex.out ? r.ex.out.slice(1) : []), rev = dStr(full), dur = Math.max(3.2, len(full) / 40).toFixed(1);
        for (let i = 0; i < (on ? 3 : 2); i++) walkers.push(`<circle r="${on ? 4.2 : 3.2}" class="rt-walk" fill="${on ? '#fff' : c}"><animateMotion dur="${dur}s" begin="${(i * dur / (on ? 3 : 2) + (r.z.c.charCodeAt(r.z.c.length - 1) % 7) * .37).toFixed(2)}s" repeatCount="indefinite" path="${rev}"/></circle>`);
      }
    });
    const used = [...new Set(R.map(r => r.ex))];
    /* من المخرج إلى نقطة التجمع */
    const asm = N.asm && ZONES[N.asm], ac = asm && [asm.x + asm.w / 2, asm.y + asm.h / 2];
    const outs = used.filter(e => e.out).map(e => { const c = C[e.k], d = dStr(e.out), dim = sel && sel.ex !== e;
      chevrons([...e.out].reverse(), 30, 14).forEach(h => chev.set('o' + h.x + h.y, { ...h, c, dim }));
      return `<path d="${d}" class="rt-lane out${dim ? ' dim' : ''}" stroke="${c}"/><path d="${d}" class="rt-flow out${dim ? ' dim' : ''}" stroke="${c}"/>`; }).join('');
    const chv = [...chev.values()].map(h => `<path d="M-3.6 -4.4L2.4 0L-3.6 4.4" class="rt-chev${h.dim ? ' dim' : ''}" stroke="${h.c}" transform="translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) rotate(${h.ang.toFixed(0)})" style="animation-delay:${(-(h.d % 240) / 240 * 1.6).toFixed(2)}s"/>`).join('');
    const shut = N.exits.filter(e => !e.hide && closed(e, bk)).map(e => { const [x, y] = e.at, [lx, ly] = e.lab;
      return `<g class="rt-shut"><circle cx="${x}" cy="${y}" r="13" fill="#E5484D"/><path d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <g transform="translate(${lx} ${ly})"><rect x="-58" y="-13" width="116" height="38" rx="9" fill="#2A0B0EEE" stroke="#E5484D" stroke-width="1.4"/><text y="0" text-anchor="middle" dominant-baseline="central" font-size="11.5" font-weight="900" fill="#FF8B8F">${e.n}</text><text y="15" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="900" fill="#fff">مغلق — لا تستخدمه</text></g></g>`; }).join('');
    const exs = N.exits.filter(e => !e.hide && !closed(e, bk) && (used.includes(e) || !used.length)).map(e => {
      const c = C[e.k], [x, y] = e.at, [lx, ly] = e.lab, dim = sel && sel.ex.n !== e.n;
      const sub = e.k === 's' ? (typeof e.to === 'string' ? 'انزل إلى الأسفل' : `انزل ← المخرج ${e.to}`) : e.far ? 'ثم إلى نقطة التجمع' : '';
      return `<g class="rt-ex${dim ? ' dim' : ''}"><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${c}" class="rt-ping"/><circle cx="${x}" cy="${y}" r="10" fill="${c}"/>
        ${e.k === 's' ? `<path d="M${x - 5} ${y + 4}h3v-3h3v-3h3" fill="none" stroke="#0B1324" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="${x}" y="${y + .5}" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="900" fill="#0B1324">${e.k}</text>`}
        <g transform="translate(${lx} ${ly})"><rect x="-58" y="-13" width="116" height="${sub ? 38 : 26}" rx="9" fill="#08101FEE" stroke="${c}" stroke-width="1.2"/><text y="0" text-anchor="middle" dominant-baseline="central" font-size="11.5" font-weight="900" fill="${c}">${e.n}</text>${sub ? `<text y="15" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="700" fill="#C9D4EA">${sub}</text>` : ''}</g></g>`; }).join('');
    const am = ac ? `<g class="rt-asm"><circle cx="${ac[0]}" cy="${ac[1]}" r="40" class="rt-ring"/><circle cx="${ac[0]}" cy="${ac[1]}" r="40" class="rt-ring r2"/><circle cx="${ac[0]}" cy="${ac[1]}" r="40" class="rt-ring r3"/>
      <circle cx="${ac[0]}" cy="${ac[1] - 34}" r="17" fill="#30A46C"/><path d="M${ac[0] - 5} ${ac[1] - 24}v-20M${ac[0] - 5} ${ac[1] - 44}l14 5l-14 5" fill="#fff" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
      ${opts.count ? `<text x="${ac[0]}" y="${ac[1] + 40}" text-anchor="middle" font-size="15" font-weight="900" fill="#BFF5D6">${opts.count}</text>` : ''}</g>` : '';
    /* شارات الاتجاه: في كل ممر سهم كبير برقم المخرج باتجاه الحركة، ويظهر سهمان عند نقطة الافتراق */
    const cors = f.z.filter(z => z.t === 'cor'), grp = {};
    R.forEach(r => { for (let i = 1; i < r.path.length; i++) { const a = r.path[i - 1], b = r.path[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const c = cors.find(q => inR(m, q)); if (!c) continue; const k = c.c + '|' + r.ex.n, G = grp[k] ||= { c, ex: r.ex, n: 0, x: 0, y: 0, dx: 0, dy: 0, seen: new Set() };
      const key = Math.round(m[0]) + ',' + Math.round(m[1]); if (G.seen.has(key)) continue; G.seen.add(key);
      G.n++; G.x += m[0]; G.y += m[1]; G.dx += a[0] - b[0]; G.dy += a[1] - b[1]; } });
    const badges = Object.values(grp).filter(G => G.n >= 4 && !(sel && sel.ex !== G.ex)).map(G => {
      const x = G.x / G.n, y = G.y / G.n, ang = Math.atan2(G.dy, G.dx) * 180 / Math.PI, c = C[G.ex.k];
      return `<g class="rt-bdg" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="11" fill="${c}" stroke="#08101F" stroke-width="2"/>
        <g transform="rotate(${ang.toFixed(0)})"><path d="M-5 -4.5L4 0L-5 4.5Z" fill="#08101F"/></g>
        <g transform="translate(0 -17)"><rect x="-9" y="-7.5" width="18" height="15" rx="7.5" fill="#08101F" stroke="${c}"/><text text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="900" fill="${c}">${G.ex.k === 's' ? '⇣' : G.ex.k}</text></g></g>`; }).join('');
    const hzm = hz ? `<g class="rt-hz"><circle cx="${hz.x + hz.w / 2}" cy="${hz.y + hz.h / 2}" r="${Math.min(46, Math.max(hz.w, hz.h) * .6 + 12)}" class="rt-hzr"/><rect x="${hz.x - 4}" y="${hz.y - 4}" width="${hz.w + 8}" height="${hz.h + 8}" rx="8"/>
      <g transform="translate(${hz.x + hz.w / 2} ${hz.y + hz.h / 2})"><path d="M0 -13c4 5 9 8 9 15a9 9 0 0 1-18 0c0-4 2-6 4-8c0 3 1 5 3 5c0-5-1-8 2-12z" fill="#FF6B3D" stroke="#fff" stroke-width="1.5"/></g>
      <g transform="translate(${hz.x + hz.w / 2} ${hz.y - 13})"><rect x="-40" y="-11" width="80" height="22" rx="11" fill="#E5484D"/><text text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="900" fill="#fff">موقع الخطر</text></g></g>` : '';
    return `<g class="rt">${hzm}${lanes.join('')}${outs}${flows.join('')}${chv}${walkers.join('')}${badges}${am}${exs}${shut}</g>`;
  }

  /* شرح مكتوب لمسار موقع: الممرات التي يمر بها والمخرج */
  function describe(fid, zc, ZONES, hzc, bk) {
    const z = ZONES[zc]; if (!z || !NET[fid] || NET[fid].skip(z)) return null;
    const hz = hzc && ZONES[hzc] && ZONES[hzc].f.id === fid ? ZONES[hzc] : null;
    const r = route(fid, [z.x + z.w / 2, z.y + z.h / 2], hz, bk), f = z.f;
    const via = []; [...r.path].reverse().forEach(p => { const c = f.z.find(q => q.t === 'cor' && inR(p, q)); if (c && via[via.length - 1] !== c.n) via.push(c.n); });
    const steps = [z.n, ...via, r.ex.n];
    if (r.ex.k === 's') steps.push(typeof r.ex.to === 'string' ? 'الدور الأرضي للصالة' : `الدور الأول ← المخرج ${r.ex.to}`);
    steps.push('نقطة التجمع');
    return { steps, ex: r.ex, c: C[r.ex.k], hit: r.hit };
  }
  /* دليل الاتجاهات: كل موقع ومخرجه، مجمّعة حسب المخرج */
  function guide(f, ZONES, hzc, bk) {
    const N = NET[f.id]; if (!N) return [];
    const hz = hzc && ZONES[hzc] && ZONES[hzc].f.id === f.id ? ZONES[hzc] : null, m = new Map();
    f.z.filter(z => !N.skip(z)).forEach(z => { const r = route(f.id, [z.x + z.w / 2, z.y + z.h / 2], hz, bk); if (!m.has(r.ex.n)) m.set(r.ex.n, { ex: r.ex, c: C[r.ex.k], zs: [] }); m.get(r.ex.n).zs.push(z); });
    return [...m.values()];
  }
  const floors = Object.keys(NET);
  return { overlay, describe, guide, floors, has: fid => !!NET[fid], color: C, exits: fid => (NET[fid] || { exits: [] }).exits.filter(e => !e.hide) };
})();
