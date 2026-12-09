/* محرك الأصوات والقراءة الصوتية
   - نغمات مركّبة لكل درجة خطورة بسلسلة صوتية (ضاغط + صدى خفيف) لصوت أنقى وأعلى دون تشوّه
   - قراءة صوتية عربية مع اختيار صوت ذكر أو أنثى من أصوات الجهاز */
window.AUDIO = (() => {
  const P = JSON.parse(localStorage.getItem('rk.audio') || '{}');
  const pref = { vol: P.vol ?? 0.9, voice: P.voice ?? 'm', voiceName: P.voiceName || '', rate: P.rate ?? 0.95, speak: P.speak ?? true };
  const save = () => localStorage.setItem('rk.audio', JSON.stringify(pref));
  let ac = null, out = null, wet = null, armed = false;

  function ctx() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .18;
        out = ac.createGain(); out.gain.value = pref.vol * 1.4;
        out.connect(comp).connect(ac.destination);
        /* صدى قصير مولَّد (بلا ملفات) يعطي النغمات حجمًا */
        const len = ac.sampleRate * 1.1, ir = ac.createBuffer(2, len, ac.sampleRate);
        for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
        const conv = ac.createConvolver(); conv.buffer = ir;
        wet = ac.createGain(); wet.gain.value = .18; wet.connect(conv).connect(out);
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null }
    return ac;
  }
  /* فتح الصوت: المتصفحات (خصوصًا آيفون) لا تسمح بالصوت إلا بعد لمسة من المستخدم،
     فنشغّل صوتًا صامتًا وقراءة فارغة عند أول لمسة، ونوقظ محرك الصوت عند كل لمسة بعدها */
  let unlocked = false;
  function arm() {
    armed = true; const c = ctx(); voices();
    if (c && !unlocked) {
      try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) { }
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { }
      unlocked = true;
    }
  }
  ['click', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, () => { arm(); if (ac && ac.state !== 'running') ac.resume(); }, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && ac.state !== 'running') ac.resume(); });
  function setVol(v) { pref.vol = v; save(); if (out) out.gain.value = v * 1.4; }

  /* مولّد نغمة: موجة مع غلاف، وتردد يمكن أن ينزلق، ومرشّح لتنعيم الحواف */
  function note({ f, f2, d = .3, type = 'sine', v = .5, at = 0, a = .008, cut = 6000, rev = 1 }) {
    const c = ctx(); if (!c || !armed) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = .7;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.setValueAtTime(v, t + Math.max(a, d - .05)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(lp).connect(g); g.connect(out); if (rev && wet) g.connect(wet);
    o.start(t); o.stop(t + d + .05);
  }
  /* جرس: نغمة أساسية مع توافقيات غير صحيحة وتلاشٍ طبيعي */
  function bell(f, at = 0, v = .45, d = 1.2) {
    [[1, 1], [2.76, .38], [5.4, .16], [8.93, .06]].forEach(([m, k]) => note({ f: f * m, d: d / (m > 1 ? 1.6 : 1), v: v * k, at, a: .004, type: 'sine', cut: 12000 }));
  }
  /* صفارة إنذار: طبقتان (منشارية + مربعة) بمرشح، صاعدة */
  function whoop(at, v = .55) {
    note({ f: 520, f2: 1350, d: .62, type: 'sawtooth', v, at, cut: 3600 });
    note({ f: 260, f2: 675, d: .62, type: 'square', v: v * .45, at, cut: 1800 });
  }
  function hilo(at, v = .5) {
    [[960, 0], [720, .32]].forEach(([f, o]) => { note({ f, d: .3, type: 'square', v: v * .5, at: at + o, cut: 3200 }); note({ f: f * 2, d: .3, type: 'triangle', v: v * .35, at: at + o }); });
  }
  const vib = p => { try { navigator.vibrate && navigator.vibrate(p) } catch (e) { } };

  const SND = {
    5: () => { for (let i = 0; i < 4; i++) whoop(i * .7); vib([400, 150, 400, 150, 400, 150, 400]); return 2900; },
    4: () => { for (let i = 0; i < 3; i++) hilo(i * .66); vib([250, 120, 250, 120, 250]); return 2100; },
    3: () => { bell(1318, 0); bell(1046, .34); bell(784, .68); vib([180, 120, 180]); return 1700; },
    2: () => { bell(1568, 0, .32, .9); bell(1318, .26, .32, .9); vib(120); return 1100; },
    1: () => { [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * .14, .3, 1.4)); return 1400; },
    evac: () => { /* النمط الزمني الثلاثي ISO 8201 */
      for (let k = 0; k < 3; k++) { note({ f: 1000, d: .5, type: 'square', v: .32, at: k, cut: 2600 }); note({ f: 2000, d: .5, type: 'triangle', v: .22, at: k }); }
      vib([500, 500, 500, 500, 500, 1500]); return 3200;
    },
    esc: () => { bell(1760, 0, .4); bell(1760, .22, .4); bell(1318, .44, .4); vib([200, 100, 200]); return 1300; },
    ack: () => { note({ f: 1200, d: .09, type: 'triangle', v: .35 }); note({ f: 1600, d: .12, type: 'triangle', v: .35, at: .1 }); return 300; },
    tap: () => { note({ f: 1800, d: .04, type: 'sine', v: .18, rev: 0 }); return 60; },
    done: () => { [523, 659, 784, 1046].forEach((f, i) => bell(f, i * .12, .34, 1.6)); return 1500; }
  };
  function play(k) { if (!armed) return 0; const f = SND[k]; return f ? f() : 0; }

  /* ---------- القراءة الصوتية ---------- */
  const MALE = /(maged|majed|tarik|tariq|hamed|naayf|shakir|fahed|omar|hamdan|bassel|moaz|rami|male|ذكر)/i;
  const FEMALE = /(laila|layla|hoda|zariyah|salma|mariam|amira|zeina|hala|amany|fatima|sana|noura|reem|female|أنثى)/i;
  let list = [];
  function voices() {
    try { list = (speechSynthesis.getVoices() || []).filter(v => /^ar/i.test(v.lang)); } catch (e) { list = [] }
    return list;
  }
  try { speechSynthesis.onvoiceschanged = voices; } catch (e) { }
  const genderOf = v => MALE.test(v.name) ? 'm' : FEMALE.test(v.name) ? 'f' : '?';
  function pick() {
    voices();
    if (pref.voiceName) { const v = list.find(x => x.name === pref.voiceName); if (v) return { v, fake: false }; }
    const sa = x => /SA/i.test(x.lang) ? 1 : 0, nat = x => /natural|online|enhanced|premium/i.test(x.name) ? 2 : 0;
    const same = list.filter(v => genderOf(v) === pref.voice).sort((a, b) => (nat(b) + sa(b)) - (nat(a) + sa(a)));
    if (same.length) return { v: same[0], fake: false };
    const any = [...list].sort((a, b) => (nat(b) + sa(b)) - (nat(a) + sa(a)))[0];
    return { v: any, fake: !!any }; /* لا يوجد صوت بالجنس المطلوب: نقرّبه بدرجة الصوت */
  }
  function say(txt, delay = 0) {
    if (!armed || !pref.speak || !txt) return;
    setTimeout(() => {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt), { v, fake } = pick();
        u.lang = (v && v.lang) || 'ar-SA'; if (v) u.voice = v;
        u.rate = pref.rate; u.volume = 1;
        u.pitch = fake ? (pref.voice === 'm' ? .78 : 1.22) : 1;
        speechSynthesis.speak(u);
      } catch (e) { }
    }, delay);
  }
  /* تنبيه كامل: نغمة ثم قراءة بعد انتهائها */
  function alert(level, txt) { const d = play(level); say(txt, d + 250); }
  function hush() { try { speechSynthesis.cancel(); } catch (e) { } }
  function setPref(k, v) { pref[k] = v; save(); }
  function info() { voices(); return { list: list.map(v => ({ name: v.name, lang: v.lang, g: genderOf(v) })), pref: { ...pref }, current: (pick().v || {}).name || '', fake: pick().fake }; }
  return { arm, play, say, alert, hush, setVol, setPref, info, get armed() { return armed }, get running() { return !!ac && ac.state === 'running' } };
})();
