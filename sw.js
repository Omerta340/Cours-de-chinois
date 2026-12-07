// Cache hors-ligne : l'app fonctionne sans connexion une fois ouverte.
const CACHE = 'zhongwen-v55';
// Sons et tracés téléchargés pour le voyage (Voyage › Préparation) : ce cache-là n'est jamais effacé
const PACK = 'zhongwen-voyage';
const PACKED = /\/(audio|voix|strokes)\/[^/]+$/;
const FILES = [
  './', './index.html', './css/style.css', './fonts/fonts.css',
  './js/app.js', './js/core.js', './js/store.js', './js/data.js', './js/pinyin.js', './js/trad.js', './js/audio-index.js', './js/writer.js', './js/speech.js', './js/tons-voix.js', './art/index.json', './js/views/duels.js', './js/views/semaine.js', './js/game.js',
  './js/views/accueil.js', './js/views/tons.js', './js/views/mots.js', './js/views/logique.js', './js/views/quiz.js', './js/views/reglages.js', './js/views/record.js', './js/views/fiches.js', './js/views/profil.js', './js/views/brevets.js', './js/views/lecture.js', './js/views/report.js', './js/views/onboarding.js', './js/views/jeux.js', './js/views/extras.js', './js/views/carte.js', './js/views/partage.js', './js/fx.js', './js/fetes.js', './js/charts.js',
  './js/scenes.js', './js/views/role.js', './js/views/zodiaque.js', './js/views/pinceau.js', './js/views/jardin.js', './js/views/explorer.js', './js/views/evenements.js', './js/views/amis.js', './js/views/voyage.js', './js/voyage.js', './js/art.js', './js/views/compte.js', './js/energie.js', './js/serie.js', './js/views/serie.js', './js/views/boutique.js', './js/config.js', './js/amis-sync.js', './js/jardin-dessins.js', './js/views/village.js', './js/village-dessins.js', './js/recits.js', './js/views/recits.js', './js/villes.js', './js/musique.js', './js/tresors.js', './js/views/tresors.js', './js/horsligne.js', './js/sante.js', './js/cordes.js', './js/victoire.js', './js/traits.js', './js/superstitions.js', './js/i18n.js', './js/i18n/en.js', './js/i18n/es.js', './js/i18n/de.js', './js/i18n/en-contenu.js', './js/i18n/es-contenu.js', './js/i18n/de-contenu.js', './js/i18n/en-culture.js', './js/i18n/es-culture.js', './js/i18n/de-culture.js',
  './vendor/hanzi-writer.min.js', './manifest.webmanifest', './icons/logo.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

// Toujours la version du serveur (jamais une copie intermédiaire du navigateur) quand on prépare une nouvelle version
const fresh = urls => urls.map(u => new Request(u, { cache: 'reload' }));

self.addEventListener('install', e => {
  // Les fichiers de l'app, puis les illustrations (liste dans art/index.json)
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(fresh(FILES)).then(() => fetch('./art/index.json', { cache: 'reload' }).then(r => r.json()).then(list => c.addAll(fresh(list.map(n => `./art/${n}`))))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== PACK).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Safari lit les sons par morceaux : on découpe la copie hors ligne à la demande
async function ranged(req, res) {
  const range = req.headers.get('range');
  if (!res || !range) return res;
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let start = m[1] ? Number(m[1]) : 0, end = m[2] ? Number(m[2]) : buf.byteLength - 1;
  if (!m[1] && m[2]) { start = Math.max(0, buf.byteLength - Number(m[2])); end = buf.byteLength - 1; }
  end = Math.min(end, buf.byteLength - 1);
  return new Response(buf.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Accept-Ranges': 'bytes',
    'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1) } });
}

// Les fichiers de l'app sont servis tout de suite depuis la copie du téléphone : l'app s'ouvre aussi vite
// avec un mauvais réseau que sans réseau. Chaque nouvelle version est préparée en entier à l'installation
// (cache numéroté), puis l'app propose de relancer. Les sons et les tracés téléchargés pour le voyage sont servis directement.
// Ce qui n'a pas encore de copie, et ce qui vient d'ailleurs (serveur des amis…), est demandé au réseau,
// avec la copie hors ligne en secours : tout de suite sans connexion, ou au bout de 5 secondes si le réseau traîne.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const sameOrigin = url.origin === location.origin;
  e.respondWith((async () => {
    if (sameOrigin && PACKED.test(url.pathname)) {
      const packed = await (await caches.open(PACK)).match(url.href, { ignoreSearch: true });
      if (packed) return ranged(e.request, packed);
    }
    if (sameOrigin) {
      const copy = await caches.match(e.request, { ignoreSearch: true });
      if (copy) return ranged(e.request, copy);
    }
    const net = (sameOrigin ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request))
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; }); // jamais une erreur 404/503 en cache
    const cached = caches.match(e.request, { ignoreSearch: true });
    const slow = new Promise(r => setTimeout(r, 5000)).then(() => cached).then(c => (c ? ranged(e.request, c) : net));
    try {
      return await Promise.race([net, slow]);
    } catch {
      const c = await cached;
      return c ? ranged(e.request, c) : Response.error();
    }
  })());
});
