const CACHE_NAME = 'antigravity-studio-v1';
const APP_SHELL = [
  './', './index.html', './manifest.webmanifest', './assets/icon.svg',
  './src/vendor/gsap.min.js', './src/css/tokens.css', './src/css/base.css',
  './src/css/studio.css', './src/css/stage.css', './src/js/main.js',
  './src/js/config/defaults.js', './src/js/core/atmosphere.js',
  './src/js/core/stageScaler.js', './src/js/core/studioState.js',
  './src/js/animations/primitives.js', './src/js/animations/transitions.js',
  './src/js/sequences/registry.js', './src/js/sequences/documentaryIntro.js',
  './src/js/ui/controls.js', './src/js/ui/inspector.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
