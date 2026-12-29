// Lire le chinois d'une photo, sur le téléphone : PP-OCRv4 (Apache 2.0) dans ONNX Runtime Web (MIT), voir ocr/LICENCES.txt. La photo ne part nulle part.
// shortcut: la lecture tourne sur le fil principal (l'écran se fige une seconde ou deux), passer par ort.env.wasm.proxy si un téléphone peine
import { PACK } from './horsligne.js';

const DOSSIER = new URL('../ocr/', import.meta.url).href, { min, max, round, hypot, ceil } = Math;
let pret = null;

// Un fichier du lecteur, gardé sur le téléphone avec les sons du voyage : il n'est téléchargé qu'une fois (js/horsligne.js, sw.js)
async function prends(nom, recu = () => {}) {
  const c = await globalThis.caches?.open(PACK).catch(() => null), garde = await c?.match(DOSSIER + nom); if (garde) return garde;
  const r = await fetch(DOSSIER + nom, { cache: 'no-cache' }); if (!r.ok) throw new Error(`${nom} ${r.status}`);
  const L = []; for (const f = r.body.getReader(); ;) { const { done, value } = await f.read(); if (done) break; L.push(value); recu(value.length); }
  const b = new Blob(L, { type: nom.endsWith('.mjs') ? 'text/javascript' : r.headers.get('Content-Type') || '' }); await c?.put(DOSSIER + nom, new Response(b)).catch(() => {}); return new Response(b);
}
const ouvre = async (nom, recu) => new Uint8Array(await new Response((await prends(nom, recu)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
export const POIDS = 11.1e6; // octets, la première fois
export function charge(avance = () => {}) {
  let n = 0; const recu = k => avance(min(1, (n += k) / POIDS));
  return pret ||= (async () => {
    const [mots, moteur, det, rec] = await Promise.all([prends('mots.txt', recu).then(r => r.text()), ouvre('moteur.bin', recu), ouvre('trouve.bin', recu), ouvre('lit.bin', recu), prends('ort.wasm.min.mjs', recu), prends('ort-wasm-simd-threaded.mjs', recu)]);
    const ort = await import(DOSSIER + 'ort.wasm.min.mjs'); Object.assign(ort.env.wasm, { wasmBinary: moteur, wasmPaths: DOSSIER, numThreads: 1 });
    const o = { executionProviders: ['wasm'] }; return { ort, det: await ort.InferenceSession.create(det, o), rec: await ort.InferenceSession.create(rec, o), mots: ['', ...mots.split('\n'), ' '] };
  })().catch(e => { pret = null; throw e; });
}
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const lance = async (s, ort, forme, data) => (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', data, forme) }))[s.outputNames[0]];
// Pixels → tenseur bleu, vert, rouge entre -1 et 1, à la place n du lot
function tenseur(g, w, h, L = w, F = new Float32Array(3 * h * L), n = 0) {
  const p = g.getImageData(0, 0, w, h).data, o = n * 3 * h * L; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; for (let c = 0; c < 3; c++) F[o + (c * h + y) * L + x] = p[i + 2 - c] / 127.5 - 1; } return F;
}

// Le plus petit rectangle penché autour des points : [centre x, y, largeur, hauteur, angle]
function rectangle(P) {
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const demi = Q => { const H = []; for (const p of Q) { while (H.length > 1) { const [a, b] = H.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) H.pop(); else break; } H.push(p); } H.pop(); return H; };
  const C = [...demi(P), ...demi([...P].reverse())]; let best = null;
  C.forEach((a, i) => { const b = C[(i + 1) % C.length], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of C) { const u = x * ux + y * uy, v = -x * uy + y * ux; x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, v); y1 = max(y1, v); } const s = (x1 - x0) * (y1 - y0); if (!best || s < best.s) { const u = (x0 + x1) / 2, v = (y0 + y1) / 2; best = { s, r: [u * ux - v * uy, u * uy + v * ux, x1 - x0, y1 - y0, Math.atan2(uy, ux)] }; } });
  let [x, y, w, h, a] = best.r; while (a > Math.PI / 4) { a -= Math.PI / 2; [w, h] = [h, w]; } while (a < -Math.PI / 4) { a += Math.PI / 2; [w, h] = [h, w]; } return [x, y, w, h, a]; // le haut de la photo reste en haut
}
// Où est le texte : les taches de la carte de probabilité, chacune dans son rectangle élargi
function boites(m, W, H) {
  const vu = new Uint8Array(W * H), B = [];
  for (let i = 0; i < m.length; i++) {
    if (vu[i] || m[i] < 0.3) continue; const pile = [i], bords = []; let somme = 0, n = 0; vu[i] = 1;
    while (pile.length) { const j = pile.pop(), x = j % W, y = (j - x) / W; somme += m[j]; n++; let bord = false; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { const q = b * W + a; if (a < 0 || b < 0 || a >= W || b >= H || m[q] < 0.3) { bord = true; continue; } if (!vu[q]) { vu[q] = 1; pile.push(q); } } if (bord) bords.push([x, y]); }
    if (n < 24 || somme / n < 0.5) continue; const [x, y, w, h, a] = rectangle(bords), d = 1.6 * (w + 1) * (h + 1) / (2 * (w + h + 2)); B.push([x + 0.5, y + 0.5, w + 1 + 2 * d, h + 1 + 2 * d].concat(a));
  }
  return B;
}
// Une ligne redressée, 48 points de haut. Écrite de haut en bas : ses caractères remis côte à côte
function ligne(img, [x, y, w, h, a], debout) {
  const n = debout ? max(1, round(h / w)) : 1, l = debout ? 48 * n : min(960, max(16, round(48 * w / h))), [c, g] = toile(l, 48);
  for (let i = 0; i < n; i++) { g.save(); if (n > 1) { g.beginPath(); g.rect(i * 48, 0, 48, 48); g.clip(); g.translate(i * 48, -i * 48); } if (debout) g.scale(48 / w, 48 * n / h); else g.scale(l / w, 48 / h); g.translate(w / 2, h / 2); g.rotate(-a); g.drawImage(img, -x, -y); g.restore(); } return { c, g, l };
}
// De haut en bas, et de gauche à droite sur une même ligne
export function range(B) {
  const R = []; for (const b of [...B].sort((p, q) => p.boite[1] - q.boite[1])) { const r = R.find(L => Math.abs(L[0].boite[1] - b.boite[1]) < 0.5 * min(L[0].boite[3], b.boite[3])); if (r) r.push(b); else R.push([b]); }
  return R.flatMap(L => L.sort((p, q) => p.boite[0] - q.boite[0]));
}
// img : un canvas. Rend les lignes de chinois : [{ texte, boite: [centre x, y, largeur, hauteur, angle] }] ; suit(faites, total) à chaque ligne lue
export async function lis(img, suit = () => {}) {
  const { ort, det, rec, mots } = await charge(), k = min(1, 960 / max(img.width, img.height)), W = max(32, round(img.width * k / 32) * 32), H = max(32, round(img.height * k / 32) * 32), [, g] = toile(W, H), kx = img.width / W, ky = img.height / H; g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H);
  const carte = await lance(det, ort, [1, 3, H, W], tenseur(g, W, H)), B = boites(carte.data, W, H).map(([x, y, w, h, a]) => [x * kx, y * ky, w * kx, h * ky, a]), R = [];
  for (const boite of B) {
    const { g: q, l } = ligne(img, boite, boite[3] > 1.5 * boite[2]), L = max(48, ceil(l / 8) * 8), { data, dims: [, T, N] } = await lance(rec, ort, [1, 3, 48, L], tenseur(q, l, 48, L));
    let texte = '', sur = 0, n = 0, avant = 0; for (let i = 0; i < T; i++) { let m = 0, v = 0; for (let j = 0; j < N; j++) if (data[i * N + j] > v) { v = data[i * N + j]; m = j; } if (m && m !== avant) { texte += mots[m]; sur += v; n++; } avant = m; }
    if (n && sur / n > 0.75 && /\p{Script=Han}/u.test(texte)) R.push({ texte, boite });
    suit(B.indexOf(boite) + 1, B.length); await new Promise(r => setTimeout(r)); // l'écran suit
  }
  return range(R);
}
