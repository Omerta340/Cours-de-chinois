// Cache hors-ligne : l'app fonctionne sans connexion une fois ouverte.
const CACHE = 'zhongwen-1b1392f52d';

// Les fichiers de l'app, avec leur empreinte : versions.json (fait par node tools/versions.js).
// Un fichier dont l'empreinte n'a pas changé est recopié depuis la version d'avant au lieu d'être retéléchargé.
async function previous() {
  for (const k of await caches.keys()) {
    if (k === CACHE) continue;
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
  })());
});
