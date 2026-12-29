// Garde les fichiers du site pour l'ouverture sans réseau (pas les vidéos ni l'API).
const CACHE = 'topo-bastille-v3';
const FILES = [
  './', 'index.html', 'css/app.css', 'js/app.js', 'js/parse.js',
  'topo-bastille-v3.svg', 'data/videos.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Réseau d'abord (pour recevoir les nouvelles versions du site), cache si hors ligne.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // « no-cache » : toujours revérifier auprès du site, pour ne jamais mélanger
  // une page récente avec un ancien programme gardé en mémoire.
  e.respondWith(
    fetch(new Request(e.request.url, { cache: 'no-cache' }))
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
