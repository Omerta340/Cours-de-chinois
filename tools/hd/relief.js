// Le relief : un dessin en à-plats devient une petite peinture. Chaque forme prend du volume (distance à ses bords), la lumière
// vient d'en haut à gauche, les creux s'assombrissent, le pinceau suit la forme, le bord garde un trait d'encre.
import { alea, borne, lisse, bruit, fbm } from './peintre.js';

// Distance (en pixels) au plus proche pixel marqué
function distance(m, w, h) {
  const INF = 1e9, d = new Float32Array(w * h), n = Math.max(w, h), f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
  for (let i = 0; i < w * h; i++) d[i] = m[i] ? 0 : INF;
  const passe = (o, pas, L) => {
    for (let q = 0; q < L; q++) f[q] = d[o + q * pas];
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < L; q++) { let s; do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    k = 0; for (let q = 0; q < L; q++) { while (z[k + 1] < q) k++; d[o + q * pas] = (q - v[k]) ** 2 + f[v[k]]; }
  };
  for (let x = 0; x < w; x++) passe(x, w, h);
  for (let y = 0; y < h; y++) passe(y * w, 1, w);
  for (let i = 0; i < w * h; i++) d[i] = Math.sqrt(Math.min(d[i], 1e8));
  return d;
}
function flou(a, w, h, R) {
  R = Math.max(1, Math.round(R)); let s = a, t = new Float32Array(w * h);
  for (let p = 0; p < 2; p++) for (const [L, N, pas, ligne] of [[w, h, 1, w], [h, w, w, 1]]) {
    for (let j = 0; j < N; j++) { const o = j * ligne; let c = 0; for (let i = -R; i <= R; i++) c += s[o + Math.min(L - 1, Math.max(0, i)) * pas]; for (let i = 0; i < L; i++) { t[o + i * pas] = c / (2 * R + 1); c += s[o + Math.min(L - 1, i + R + 1) * pas] - s[o + Math.max(0, i - R) * pas]; } }
    s = t; t = new Float32Array(w * h);
  }
  return s;
}
// g : toile du dessin (peintre.js) ; force : relief ; poil : trace du pinceau ; rond : jusqu'où chaque forme se bombe (unités)
export function relief(g, { force = 1, poil = 1, rond = 2.2, gros = 5, seed = 1, grain = 0 } = {}) {
  const { width: w, height: h } = g.canvas, e = g.e, im = g.getImageData(0, 0, w, h), d = im.data, N = w * h;
  const bords = new Uint8Array(N), dehors = new Uint8Array(N);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const k = i * 4, a = d[k + 3]; if (a < 128) dehors[i] = 1;
    for (const j of [x < w - 1 ? i + 1 : -1, y < h - 1 ? i + w : -1]) if (j > 0) { const q = j * 4, s = Math.max(Math.abs(d[k] - d[q]), Math.abs(d[k + 1] - d[q + 1]), Math.abs(d[k + 2] - d[q + 2])) * Math.min(a, d[q + 3]) / 255; if (s > 20 || Math.abs(a - d[q + 3]) > 90) bords[i] = 1; }
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) dehors[i] = 1;
  }
  const de = distance(bords, w, h), ds = distance(dehors, w, h), dome = (v, R) => { const t = 1 - Math.min(v, R) / R; return R * Math.sqrt(1 - t * t); };
  let R1 = rond * e, R2 = 0; for (let i = 0; i < N; i++) if (ds[i] > R2) R2 = ds[i]; R2 = Math.min(R2 * 0.9, gros * e);
  let fin = new Float32Array(N), gr = new Float32Array(N);
  for (let i = 0; i < N; i++) { fin[i] = dome(de[i], R1); gr[i] = dome(ds[i], R2 + 0.01); }
  fin = flou(fin, w, h, e * 0.22); gr = flou(gr, w, h, e * 0.5);
  const haut = new Float32Array(N); for (let i = 0; i < N; i++) haut[i] = 0.62 * fin[i] + 0.75 * gr[i];
  const creux = flou(haut, w, h, e * 0.9);
  // Le pinceau : un bruit tiré le long de la pente
  const r = alea(seed), blanc = new Float32Array(N), tr = new Float32Array(N), L = Math.round(e * 1.1); for (let i = 0; i < N; i++) blanc[i] = r() - 0.5;
  const pente = (a, x, y, o) => { const X = Math.min(w - 1 - o, Math.max(o, x)), Y = Math.min(h - 1 - o, Math.max(o, y)), i = Y * w + X; return [(a[i + o] - a[i - o]) / (2 * o), (a[i + o * w] - a[i - o * w]) / (2 * o)]; };
  if (poil) for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    if (dehors[i]) continue;
    let [vx, vy] = pente(creux, x, y, 2); vx = -vx; vy = -vy + 0.16; const l = Math.hypot(vx, vy) || 1; vx /= l; vy /= l;
    let s = 0; for (let k = -L; k <= L; k++) { const X = Math.round(x + vx * k), Y = Math.round(y + vy * k); s += X >= 0 && Y >= 0 && X < w && Y < h ? blanc[Y * w + X] : 0; } tr[i] = s / Math.sqrt(2 * L + 1) * 3.4;
  }
  const n = bruit(seed + 3), H = [-0.5, -0.62, 0.6];
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const k = i * 4, a = d[k + 3]; if (!a) continue;
    const [gx, gy] = pente(haut, x, y, 1), z = 1 / (1.05 * force), m = Math.hypot(gx, gy, z), lum = (-gx * H[0] - gy * H[1] + z * H[2]) / m, plat = H[2];
    let v = (lum - plat) * 0.95 * force; // au-dessus de 0 : éclairé ; en dessous : à l'ombre
    v += borne((haut[i] - creux[i]) / e * 0.16, -0.28, 0.12) * force;
    v += 0.05 * fbm(n, x / e / 3.2, y / e / 3.2, 3) + tr[i] * 0.05 * poil;
    if (grain) v += 0.3 * fbm(n, x / e * 1.3, y / e * 1.3, 4) - 0.35 * lisse(0.28, 0.5, n(x / e * 2.1 + 40, y / e * 2.1)); // pierre piquée
    v -= 0.1 * lisse(0, h, y) - 0.05; // le bas un peu plus sombre
    const lu = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255, enc = lisse(e * 0.34, 0, ds[i]) * (0.16 + 0.2 * borne(0.5 - v)); // trait d'encre du bord
    const C = [d[k], d[k + 1], d[k + 2]];
    if (v < 0) { const q = Math.min(0.75, -v * 1.05); C[0] *= 1 - q; C[1] *= 1 - q * 0.96; C[2] *= 1 - q * 0.78; C[2] += q * 7; }
    else { const q = Math.min(0.62, v * 0.95 * (0.35 + 0.65 * Math.sqrt(lu))); C[0] += (255 - C[0]) * q; C[1] += (249 - C[1]) * q; C[2] += (228 - C[2]) * q * 0.86; }
    for (let j = 0; j < 3; j++) d[k + j] = borne(C[j] * (1 - enc), 0, 255);
  }
  g.putImageData(im, 0, 0);
  return g;
}
