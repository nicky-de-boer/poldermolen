// Service worker: keeps a copy of every game file so the app also works offline.
// IMPORTANT: change VERSION whenever you publish a new version of the game,
// so phones download the new files.
const VERSION = 'molenaar-v5';

const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/core/config.js',
  'js/core/save.js',
  'js/core/audio.js',
  'js/core/input.js',
  'js/draw/base.js',
  'js/draw/kid.js',
  'js/draw/mills.js',
  'js/draw/nature.js',
  'js/draw/objects.js',
  'js/draw/farm.js',
  'js/draw/party.js',
  'js/draw/icons.js',
  'js/core/ui.js',
  'js/core/game.js',
  'js/screens/start.js',
  'js/screens/chapters.js',
  'js/screens/levelselect.js',
  'js/screens/name.js',
  'js/screens/level.js',
  'js/levels/polder/1-walk.js',
  'js/levels/polder/2-repair.js',
  'js/levels/polder/3-prepare.js',
  'js/levels/polder/4-pump.js',
  'js/levels/zaag/1-forest.js',
  'js/levels/zaag/2-tractor.js',
  'js/levels/zaag/3-logs.js',
  'js/levels/zaag/4-saw.js',
  'js/levels/koren/1-sow.js',
  'js/levels/koren/2-harvest.js',
  'js/levels/koren/3-grind.js',
  'js/levels/koren/4-bake.js',
  'js/levels/super/1-super.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-64.png'
];

// Download all files (bypassing the browser cache) when a new version installs.
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return cache.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

// Remove copies of older versions.
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Serve from the saved copy first; fall back to the network.
self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).catch(function () {
        // offline and not saved: show the game page for page loads
        if (req.mode === 'navigate') return caches.match('index.html');
        throw new Error('offline');
      });
    })
  );
});
