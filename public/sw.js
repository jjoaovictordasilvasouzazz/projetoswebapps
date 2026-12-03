const CACHE_NAME = 'rei-da-pesca-v5';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/images/brand-header.jpg',
  '/images/home-hero.jpg',
  '/images/fish-tambaqui.jpg',
  '/images/fish-tambacu.jpg',
  '/images/fish-tilapia.jpg',
  '/images/fish-pintado.jpg',
  '/images/fish-matrinxa.jpg',
  '/images/fish-pacu.jpg',
  '/images/featured-pond.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('rei-da-pesca-') && key !== CACHE_NAME).map(key => caches.delete(key))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (requestUrl.origin === self.location.origin && requestUrl.pathname.startsWith('/api/')) return;
  const isRemoteImage = request.destination === 'image' && requestUrl.origin !== self.location.origin;

  if (request.method !== 'GET' || (requestUrl.origin !== self.location.origin && !isRemoteImage)) return;

  const isDocument = request.mode === 'navigate'
    || request.destination === 'document'
    || requestUrl.pathname === '/'
    || requestUrl.pathname.endsWith('.html');

  if (isDocument) {
    event.respondWith(fetch(request).then(response => {
      if (response && response.status === 200) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request).then(cached => cached || caches.match('/index.html'))));
    return;
  }

  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && (response.status === 200 || (isRemoteImage && response.type === 'opaque'))) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match('/index.html'))));
});
