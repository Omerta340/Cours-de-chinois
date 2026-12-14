// Cache hors-ligne : l'app fonctionne sans connexion une fois ouverte.
const CACHE = 'zhongwen-93206cc2c4';

// Les fichiers de l'app, avec leur empreinte : versions.json (fait par node tools/versions.js).
// shortcut: tout est retéléchargé à chaque nouvelle version, la copie des fichiers inchangés vient à la tâche 1.2.
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // Toujours la version du serveur (jamais une copie intermédiaire du navigateur)
    const fresh = async u => { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw new Error(u); return r; };
    const list = await fresh('./versions.json'), next = await list.clone().json();
    await Promise.all(Object.keys(next).map(async f => c.put(f, await fresh(f))));
    await c.put('./versions.json', list); // en dernier : une installation interrompue ne laisse pas un cache qui a l'air complet
  })());
});
