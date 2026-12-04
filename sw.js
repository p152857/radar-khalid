/* تخزين ملفات الواجهة للعمل السريع؛ البيانات الحية تأتي دائمًا من الخادم */
const C = 'rk-v1', F = ['./', 'index.html', 'css/app.css', 'config.js', 'js/school.js', 'js/hazards.js', 'js/audio.js', 'js/store.js', 'js/app.js', 'fonts/Cairo.ttf', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F)).catch(() => { })); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
