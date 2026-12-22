// « Préparer l'app pour le voyage » : télécharge d'un coup tous les sons (locuteurs natifs et voix naturelle)
// et les tracés des caractères dans un cache permanent, qui n'est pas effacé quand l'app se met à jour.
// Le service worker les sert ensuite en priorité, même sans connexion (voir sw.js).
import { HAS_AUDIO, HAS_VOIX } from './audio-index.js';

export const PACK = 'zhongwen-voyage';
const enc = encodeURIComponent;
const nom = r => new URL(r.url).pathname.split('/').slice(-2).join('/');

let listCache = null;
export async function packFiles() {
  if (listCache) return listCache;
  await import('./exemples.js'); // ajoute les voix des phrases d'exemple
  let strokes = [];
  try { strokes = await (await fetch('strokes/index.json')).json(); } catch { /* liste indisponible hors ligne */ }
  listCache = [
    ...[...HAS_AUDIO].map(t => `audio/${enc(t)}.mp3`),
    ...[...HAS_VOIX].map(t => `voix/${enc(t)}.mp3`),
    ...strokes.map(c => `strokes/${enc(c)}.json`),
  ];
  return listCache;
}

// Combien de fichiers sont déjà dans le cache du voyage
export async function packStatus() {
  if (!('caches' in window)) return { have: 0, total: 0, unsupported: true };
  const files = await packFiles();
  const c = await caches.open(PACK);
  const keys = new Set((await c.keys()).map(nom));
  const have = files.filter(f => keys.has(f)).length;
  return { have, total: files.length };
}

let running = false;
export const packRunning = () => running;

// Télécharge une liste de fichiers dans le cache du voyage, 6 à la fois ; renvoie le nombre d'échecs
async function fetchInto(c, todo, onDone) {
  let failed = 0, i = 0;
  const worker = async () => {
    while (i < todo.length) {
      const f = todo[i++];
      try {
        const res = await fetch(f, { cache: 'no-cache' });
        if (res.ok) await c.put(f, res); else failed++;
      } catch { failed++; }
      onDone?.();
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return failed;
}

// Empreintes des sons et tracés (pack.json, fait par tools/versions.js) : gardées avec le pack pour savoir ce qui a changé
async function packJson() {
  try { const r = await fetch('pack.json'); return r.ok ? await r.text() : null; } catch { return null; }
}

// Télécharge ce qui manque (ou tout, pour une mise à jour), 6 fichiers à la fois
export async function downloadPack(onProgress, refresh = false) {
  if (running || !('caches' in window)) return null;
  running = true;
  try {
    navigator.storage?.persist?.().catch(() => {});
    const files = await packFiles();
    const c = await caches.open(PACK);
    const have = new Set((await c.keys()).map(nom));
    const todo = refresh ? files : files.filter(f => !have.has(f));
    let done = files.length - todo.length;
    onProgress?.(done, files.length);
    const failed = await fetchInto(c, todo, () => onProgress?.(++done, files.length));
    // Tout est neuf : on note les empreintes (sinon la mise à jour automatique comparera fichier par fichier)
    const txt = !failed && (refresh || !files.some(f => have.has(f))) && await packJson();
    if (txt) await c.put('pack.json', new Response(txt));
    return { total: files.length, failed };
  } finally {
    running = false;
  }
}

// Mise à jour automatique, au lancement : les sons et tracés déjà téléchargés qui ont changé depuis
// (empreinte différente) sont retéléchargés, et seulement eux ; ceux retirés de l'app sont effacés.
const empreinte = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 10);
export async function syncPack() {
  if (running || !('caches' in window) || !crypto.subtle || navigator.onLine === false) return;
  const c = await caches.open(PACK);
  const keys = await c.keys();
  if (!keys.length) return;
  const txt = await packJson(), vu = await c.match('pack.json');
  const oldTxt = vu ? await vu.text() : null;
  if (!txt || oldTxt === txt) return;
  running = true;
  try {
    const cur = JSON.parse(txt), old = oldTxt ? JSON.parse(oldTxt) : null;
    const have = new Map(keys.map(r => [nom(r), r]));
    const garde = new Set(), todo = [];
    for (const [k, h] of Object.entries(cur)) {
      const f = k.replace(/[^/]+$/, enc);
      garde.add(f);
      if (!have.has(f)) continue; // pas encore téléchargé : le bouton du voyage s'en charge
      // Sans empreintes notées (pack d'avant cette mise à jour), on calcule celle du fichier gardé
      if (old ? old[k] !== h : await empreinte(await (await c.match(have.get(f))).arrayBuffer()) !== h) todo.push(f);
    }
    for (const [f, r] of have) if (/^(audio|voix|strokes)\//.test(f) && !garde.has(f)) await c.delete(r);
    const failed = await fetchInto(c, todo);
    if (!failed) await c.put('pack.json', new Response(txt));
    return { updated: todo.length, failed };
  } finally {
    running = false;
  }
}
