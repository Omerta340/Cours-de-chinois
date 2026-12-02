// Cache hors-ligne : l'app fonctionne sans connexion une fois ouverte.
const CACHE = 'zhongwen-v38';
const FILES = [
  './', './index.html', './css/style.css', './fonts/fonts.css',
  './js/app.js', './js/core.js', './js/store.js', './js/data.js', './js/pinyin.js', './js/trad.js', './js/audio-index.js', './js/writer.js', './js/speech.js', './js/tons-voix.js', './art/index.json', './js/views/duels.js', './js/views/semaine.js', './js/game.js',
  './js/views/accueil.js', './js/views/tons.js', './js/views/mots.js', './js/views/logique.js', './js/views/quiz.js', './js/views/reglages.js', './js/views/record.js', './js/views/fiches.js', './js/views/profil.js', './js/views/brevets.js', './js/views/lecture.js', './js/views/report.js', './js/views/onboarding.js', './js/views/jeux.js', './js/views/extras.js', './js/views/carte.js', './js/views/partage.js', './js/fx.js', './js/fetes.js', './js/charts.js',
  './js/scenes.js', './js/views/role.js', './js/views/zodiaque.js', './js/views/pinceau.js', './js/views/jardin.js', './js/views/explorer.js', './js/views/evenements.js', './js/views/amis.js', './js/views/voyage.js', './js/voyage.js', './js/art.js', './js/views/compte.js', './js/energie.js', './js/serie.js', './js/views/serie.js', './js/views/boutique.js', './js/config.js', './js/amis-sync.js', './js/jardin-sprites.js', './js/recits.js', './js/views/recits.js', './js/villes.js', './js/musique.js', './js/tresors.js', './js/views/tresors.js',
  './vendor/hanzi-writer.min.js', './manifest.webmanifest', './icons/logo.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  // Les fichiers de l'app, puis les illustrations (liste dans art/index.json)
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES).then(() => fetch('./art/index.json').then(r => r.json()).then(list => c.addAll(list.map(n => `./art/${n}`)))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Toujours demander la dernière version au serveur (sans cache intermédiaire), sinon utiliser la copie hors ligne
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const sameOrigin = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    (sameOrigin ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request))
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
