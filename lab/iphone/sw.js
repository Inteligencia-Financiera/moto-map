// Service worker for the lab: keeps the app usable offline.
// App files are precached; map libraries, styles and fonts are cached the
// first time they are used, so an offline test works after one online visit.
const APP_CACHE = 'lab-app-v2';
const RUNTIME_CACHE = 'lab-runtime-v1';
const APP_FILES = ['./', './index.html', './app.js', './config.js', './manifest.webmanifest',
  './icon-180.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(APP_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // Drop app caches from older versions so new files (e.g. config.js) are used.
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('lab-app-') && k !== APP_CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Downloaded offline maps live in their own cache and are read by app.js.
  if (url.pathname.endsWith('.pmtiles')) return;
  const runtime = /unpkg\.com|tiles\.openfreemap\.org\/(styles|fonts|sprites)/.test(url.href);
  if (url.origin === location.origin || runtime) {
    e.respondWith((async () => {
      const cached = await caches.match(e.request);
      const network = fetch(e.request).then(async (resp) => {
        if (resp.ok) (await caches.open(url.origin === location.origin ? APP_CACHE : RUNTIME_CACHE))
          .put(e.request, resp.clone());
        return resp;
      }).catch(() => cached);
      return cached || network;
    })());
  }
});
