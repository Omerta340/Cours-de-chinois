// « Préparer l'app pour le voyage » : télécharge d'un coup tous les sons (locuteurs natifs et voix naturelle)
// et les tracés des caractères dans un cache permanent, qui n'est pas effacé quand l'app se met à jour.
// Le service worker les sert ensuite en priorité, même sans connexion (voir sw.js).
import { HAS_AUDIO, HAS_VOIX } from './audio-index.js';

export const PACK = 'zhongwen-voyage';
const enc = encodeURIComponent;

let listCache = null;
export async function packFiles() {
  if (listCache) return listCache;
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
  const keys = new Set((await c.keys()).map(r => new URL(r.url).pathname.split('/').slice(-2).join('/')));
  const have = files.filter(f => keys.has(f)).length;
  return { have, total: files.length };
}

let running = false;
export const packRunning = () => running;

// Télécharge ce qui manque (ou tout, pour une mise à jour), 6 fichiers à la fois
export async function downloadPack(onProgress, refresh = false) {
  if (running || !('caches' in window)) return null;
  running = true;
  try {
    navigator.storage?.persist?.().catch(() => {});
    const files = await packFiles();
    const c = await caches.open(PACK);
    const have = new Set((await c.keys()).map(r => new URL(r.url).pathname.split('/').slice(-2).join('/')));
    const todo = refresh ? files : files.filter(f => !have.has(f));
    let done = files.length - todo.length, failed = 0, i = 0;
    onProgress?.(done, files.length);
    const worker = async () => {
      while (i < todo.length) {
        const f = todo[i++];
        try {
          const res = await fetch(f, { cache: 'no-cache' });
          if (res.ok) await c.put(f, res); else failed++;
        } catch { failed++; }
        done++;
        onProgress?.(done, files.length);
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    return { total: files.length, failed };
  } finally {
    running = false;
  }
}
