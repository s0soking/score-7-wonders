// Mode hors ligne : tous les fichiers de l'app sont copiés sur l'iPad à la première ouverture.
// VERSION est calculée par « npm run version » : à relancer après chaque modification, sinon l'iPad garde l'ancienne app.
const VERSION = '883b68e344';
const CACHE = 'score7w-' + VERSION;
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/app.js', 'js/art.js', 'js/dom.js', 'js/effects.js', 'js/guide.js', 'js/motion.js', 'js/photos.js', 'js/podium.js', 'js/prep.js', 'js/reveal.js', 'js/rules.js', 'js/score.js', 'js/seats.js', 'js/sources.js', 'js/store.js', 'js/update.js',
  'fonts/commissioner-latin-wght-normal.woff2', 'fonts/commissioner-latin-ext-wght-normal.woff2',
  'fonts/marcellus-latin-400-normal.woff2', 'fonts/marcellus-latin-ext-400-normal.woff2',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    // La toute première version n'a pas d'icône de mise à jour : elle est remplacée sans attendre.
    .then(() => caches.has('score7w-06dced0b5f'))
    .then((first) => first && self.skipWaiting()));
});

// L'utilisateur a touché « Mettre à jour ».
self.addEventListener('message', (e) => { if (e.data === 'activer') self.skipWaiting(); });

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('score7w-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then((c) => c.match(e.request, { ignoreSearch: true }))
    .then((hit) => hit || fetch(e.request)));
});
