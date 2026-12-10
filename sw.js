/* عامل الخدمة: تخزين ملفات الواجهة + استقبال إشعارات البلاغات والمنصة مغلقة */
const C = 'rk-v10', F = ['./', 'index.html', 'css/app.css', 'config.js', 'js/school.js', 'js/hazards.js', 'js/routes.js', 'js/qr.js', 'js/audio.js', 'js/store.js', 'js/reports.js', 'js/app.js', 'fonts/Cairo.ttf', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F)).catch(() => { })); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});

const VIB = { 5: [600, 200, 600, 200, 600, 200, 600], 4: [400, 150, 400, 150, 400], 3: [250, 120, 250], 2: [150], 1: [100, 80, 100] };
self.addEventListener('push', e => {
  let p = {}; try { p = e.data.json(); } catch (x) { try { p = { data: { title: 'رادار المخاطر', body: e.data.text() } }; } catch (y) { } }
  const d = p.data || p.notification || p;
  const l = +d.l || 3, title = d.title || 'رادار المخاطر', link = ['alert', 'pend', 'stop'].includes(d.kind) ? './#a-' + d.id : (d.kind === 'evac' ? './#evac' : './');
  /* استلم أحد المنسوبين البلاغ: نستبدل إشعاره بإشعار صامت بدل الرنين */
  if (d.kind === 'stop') { e.waitUntil(self.registration.showNotification('استُلم البلاغ', { body: 'استلمه أحد المنسوبين، وهو الآن لدى المسؤولين', tag: 'alert-' + d.id, renotify: false, silent: true, dir: 'rtl', lang: 'ar', icon: 'icon-192.png', badge: 'icon-192.png', data: { link } })); return; }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cl => {
    /* إن كانت المنصة ظاهرة أمام المستخدم فهي تشغّل الصافرة والقراءة بنفسها */
    if (cl.some(c => c.visibilityState === 'visible' && c.focused)) return;
    return self.registration.showNotification(title, {
      body: d.body || '', tag: (d.kind === 'pend' ? 'alert' : d.kind) + '-' + d.id, renotify: true, dir: 'rtl', lang: 'ar',
      icon: 'icon-192.png', badge: 'icon-192.png', vibrate: VIB[l] || VIB[3],
      requireInteraction: l >= 4, silent: false, data: { link }
    });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.link || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cl => {
    const c = cl.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.focus(); return c.navigate(url).catch(() => { }); }
    return self.clients.openWindow(url);
  }));
});
