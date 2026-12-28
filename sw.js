const CACHE_NAME = 'ycd-esbalir-v20261228';
const ASSETS = [
  './',
  './index.html',
  './index_menu.html',
  './index_atletas.html',
  './index_nomina.html',
  './index_ficha.html',
  './index_cump.html',
  './img/banner.png'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network First con bypass de caché HTTP para HTML/JS y fallback offline
  event.respondWith(
    fetch(new Request(req, { cache: 'no-store' }))
      .then(response => {
        if (response && response.ok && req.destination !== 'document') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(req))
  );
});
