const CACHE_NAME = 'rei-da-pesca-v3';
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
  const requestUrl = new URL(event.request.url);
  const isRemoteImage = event.request.destination === 'image' && requestUrl.origin !== self.location.origin;
  if (event.request.method !== 'GET' || (requestUrl.origin !== self.location.origin && !isRemoteImage)) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response && (response.status === 200 || (isRemoteImage && response.type === 'opaque'))) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match('/index.html'))));
});
