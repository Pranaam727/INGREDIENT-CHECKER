// Basic app-shell + data cache. Bump CACHE_NAME whenever files change
// so returning users get the update instead of a stale cached copy.
const CACHE_NAME = 'ingredient-checker-v1.1.0';
const APP_SHELL = [
  './',
  './index.html',
  './css/styles.css',
  './js/engine.js',
  './js/ui.js',
  './js/app.js',
  './data/ingredients.json',
  './data/snacks.json',
  './data/meta.json',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    )).then(()=>self.clients.claim())
  );
});

// Cache-first for app shell/data, network-first fallback for anything else
// (e.g. the Tesseract.js CDN script, which needs to stay fresh).
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;

  if(isSameOrigin){
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request))
    );
  }else{
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
  }
});
