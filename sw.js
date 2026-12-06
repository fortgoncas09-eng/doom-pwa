const CACHE = 'snes-pwa-v6';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './data/compression/extract7z.js',
  './data/compression/extractzip.js',
  './data/compression/libunrar.js',
  './data/compression/libunrar.wasm',
  './data/cores/reports/snes9x.json',
  './data/cores/snes9x-legacy-wasm.data',
  './data/cores/snes9x-wasm.data',
  './data/emulator.css',
  './data/loader.js',
  './data/src/GameManager.js',
  './data/src/compression.js',
  './data/src/emulator.js',
  './data/src/gamepad.js',
  './data/src/nipplejs.js',
  './data/src/shaders.js',
  './data/src/socket.io.min.js',
  './data/src/storage.js',
  './data/version.json',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './data/localization/pt-BR.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {   // page: network first, so updates arrive
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); return res;
    }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
