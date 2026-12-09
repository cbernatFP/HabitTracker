// Canvia la versió cada cop que publiquis canvis perquè els mòbils agafin la nova.
const VERSIO = 'habits-v8';
const FITXERS = ['./', 'index.html', 'style.css', 'app.js', 'manifest.json',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIO).then(c => c.addAll(FITXERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSIO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primer la memòria cau (funciona sense connexió); el que no hi és es baixa i s'hi desa.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(resp => {
    if (resp.ok && new URL(e.request.url).origin === location.origin) {
      const copia = resp.clone();
      caches.open(VERSIO).then(c => c.put(e.request, copia));
    }
    return resp;
  })));
});
