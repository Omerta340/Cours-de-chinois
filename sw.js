// Cache hors-ligne : l'app fonctionne sans connexion une fois ouverte.
const CACHE = 'zhongwen-982c7eba80';
// Sons et tracés téléchargés pour le voyage (Voyage › Préparation), et lecteur de photos (js/lecteur-photo.js) : ce cache-là n'est jamais effacé
const PACK = 'zhongwen-voyage';
const PACKED = /\/(audio|voix|strokes|ocr)\/[^/]+$/;
// Langue de l'app (sw.js?lang=en) : seuls ses dictionnaires sont copiés, pas ceux des autres langues (environ 1 Mo chacune)
const LANG = new URL(location).searchParams.get('lang');
const otherLang = f => LANG && /\/i18n\/(en|es|de)(-contenu|-culture|-cours|-exemples)?\.js$/.test(f) && !f.includes(`/i18n/${LANG}`);

// Les fichiers de l'app et les illustrations, avec leur empreinte : versions.json (fait par node tools/versions.js).
// Un fichier dont l'empreinte n'a pas changé est recopié depuis la version d'avant au lieu d'être retéléchargé :
// une mise à jour ne télécharge que ce qui a changé, au lieu de toute l'app (plus de 10 Mo).
async function previous() {
  for (const k of await caches.keys()) {
    if (k === PACK) continue; // le cache en cours compte aussi : changer de langue ne retélécharge que la nouvelle
    const old = await caches.open(k), v = await old.match('./versions.json');
    if (v) return { old, prev: await v.json() };
  }
  return { prev: {} };
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // Toujours la version du serveur (jamais une copie intermédiaire du navigateur)
    const fresh = async (u, encore = 1) => { try { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw new Error(u); return r; } catch (e) { if (!encore) throw e; return fresh(u, 0); } };
    const list = await fresh('./versions.json'), next = await list.clone().json();
    const { old, prev } = await previous();
    const files = Object.entries(next).filter(([f]) => !otherLang(f));
    // Seize à la fois (plus de 2 000 fichiers), avec un second essai
    await Promise.all(Array.from({ length: 16 }, async () => { for (let e; (e = files.pop());) { const [f, h] = e; await c.put(f, (prev[f] === h && await old.match(f)) || await fresh(f)); } }));
    await Promise.all(Object.keys(next).filter(otherLang).map(f => c.delete(f)));
    await c.put('./versions.json', list); // en dernier : une installation interrompue ne sert jamais de « version d'avant »
    await self.skipWaiting();
  })());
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
  // Recherche exacte, sans « ?… » : ignoreSearch obligerait à parcourir tout le cache (plus de 10 000 fichiers du voyage)
  const key = url.origin + url.pathname;
  // Mise à jour du pack du voyage (js/horsligne.js) : la version du serveur, pas la copie déjà gardée
  if (sameOrigin && PACKED.test(url.pathname) && e.request.cache === 'no-cache') return;
  e.respondWith((async () => {
    if (sameOrigin && PACKED.test(url.pathname)) {
      const packed = await (await caches.open(PACK)).match(key);
      if (packed) return ranged(e.request, packed);
    }
    if (sameOrigin) {
      const copy = await caches.match(key);
      if (copy) return ranged(e.request, copy);
    }
    const net = (sameOrigin ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request))
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; }); // jamais une erreur 404/503 en cache
    const cached = sameOrigin ? caches.match(key) : caches.match(e.request, { ignoreSearch: true });
    const slow = new Promise(r => setTimeout(r, 5000)).then(() => cached).then(c => (c ? ranged(e.request, c) : net));
    try {
      return await Promise.race([net, slow]);
    } catch {
      const c = await cached;
      return c ? ranged(e.request, c) : Response.error();
    }
  })());
});

// Rappel quotidien (envoyé par le serveur, voir js/rappel.js)
self.addEventListener('push', e => {
  const d = (() => { try { return e.data.json(); } catch { return {}; } })();
  e.waitUntil(self.registration.showNotification(d.title || 'Zhōngwén', { body: d.body || '', icon: './icons/icon-192.png', badge: './icons/icon-192.png', tag: 'rappel' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});
