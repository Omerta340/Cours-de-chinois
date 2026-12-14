// Cache hors-ligne : l'app fonctionne sans connexion une fois ouverte.
const CACHE = 'zhongwen-4b9b01db33';
// Sons et tracés téléchargés pour le voyage : ce cache-là n'est jamais effacé
const PACK = 'zhongwen-voyage';

// Les fichiers de l'app, avec leur empreinte : versions.json (fait par node tools/versions.js).
// Un fichier dont l'empreinte n'a pas changé est recopié depuis la version d'avant au lieu d'être retéléchargé.
async function previous() {
  for (const k of await caches.keys()) {
    if (k === CACHE || k === PACK) continue;
    const old = await caches.open(k), v = await old.match('./versions.json');
    if (v) return { old, prev: await v.json() };
  }
  return { prev: {} };
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // Toujours la version du serveur (jamais une copie intermédiaire du navigateur)
    const fresh = async u => { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw new Error(u); return r; };
    const list = await fresh('./versions.json'), next = await list.clone().json();
    const { old, prev } = await previous();
    await Promise.all(Object.entries(next).map(async ([f, h]) => c.put(f, (prev[f] === h && await old.match(f)) || await fresh(f))));
    await c.put('./versions.json', list); // en dernier : une installation interrompue ne laisse pas un cache qui a l'air complet
    await self.skipWaiting();
  })());
});

// Une nouvelle version prête : on efface les anciennes copies, sauf celle du voyage
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== PACK).map(k => caches.delete(k)))));
});

// Les fichiers de l'app sont servis tout de suite depuis la copie du téléphone : l'app s'ouvre aussi vite
// avec un mauvais réseau que sans réseau. Ce qui n'a pas de copie (et ce qui vient d'ailleurs) est demandé au réseau,
// avec la copie en secours : tout de suite sans connexion, ou au bout de 5 secondes si le réseau traîne.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const sameOrigin = url.origin === location.origin;
  // Recherche exacte, sans « ?… » : ignoreSearch obligerait à parcourir tout le cache
  const key = url.origin + url.pathname;
  e.respondWith((async () => {
    if (sameOrigin) {
      const copy = await caches.match(key);
      if (copy) return copy;
    }
    const net = (sameOrigin ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request))
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; }); // jamais une erreur 404/503 en cache
    const cached = sameOrigin ? caches.match(key) : caches.match(e.request, { ignoreSearch: true });
    const slow = new Promise(r => setTimeout(r, 5000)).then(() => cached).then(c => c || net);
    try {
      return await Promise.race([net, slow]);
    } catch {
      return (await cached) || Response.error();
    }
  })());
});
