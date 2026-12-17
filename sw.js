/* Service worker: permite instalar la página y usarla sin conexión una vez cargada. */
const CACHE = 'ordenador-planillas-v3.1';
const CORE = ['./', './index.html', './manifest.webmanifest'];
const EXTRA = ['./icon/icon-192.png', './icon/icon-512.png', './icon/icon-maskable-512.png', './icon/icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(CORE);                                   // lo esencial
    await Promise.allSettled(EXTRA.map(u => c.add(u)));     // los iconos no bloquean la instalación
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req)
      .then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  }).catch(() => hit)));
});
