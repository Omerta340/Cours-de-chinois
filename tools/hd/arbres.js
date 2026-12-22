// Les arbres du jardin et du village. Chacun est peint autour de son pied (0, 0), dans les unités de son dessin d'origine.
// Deux couches : le tronc et la masse (pendant : rameaux qui tombent, à part, pour qu'ils se balancent).
import { alea, borne, entre, mele, css, rampe, eclat, toile, calque2, brin, feuille, branche, feuillage } from './peintre.js';
import { FEUILLES } from './fonds.js';
import { CADRES } from '../../js/hd.js';

const ECORCE = ['#3d2a1e', '#6d4c33', '#9a7350', '#cda77a'], GRIS = ['#443f3c', '#6f6660', '#9c9188', '#d3c8ba'];
const NEIGE = ['#a9bdd4', '#d3e0ee', '#f1f6fb', '#ffffff'];
export const TEINTES = {
  pecher: { printemps: ['#b23c6a', '#e0628f', '#f994b6', '#ffc3d6', '#fff0f5'], ete: FEUILLES.ete, automne: FEUILLES.automne },
  cerisier: { printemps: ['#b8557f', '#e588ab', '#f9b4cd', '#ffd9e6', '#ffffff'], ete: FEUILLES.ete, automne: ['#7a2418', '#b83a22', '#e0663a', '#f59a5c', '#ffd2a0'] },
  ginkgo: { printemps: ['#4d7f2c', '#77a83a', '#a5cc4e', '#d0e673', '#f2f7b4'], ete: ['#2c5f2b', '#4c8a36', '#79b045', '#abd05e', '#dcec9a'], automne: ['#a8660c', '#d9920f', '#f7b91c', '#ffd94a', '#fff3a6'] },
  erable: { printemps: ['#567a28', '#84a636', '#b0c850', '#d9e282', '#f5f4bc'], ete: FEUILLES.ete, automne: ['#64120f', '#a01f17', '#d63a22', '#f26b38', '#ffb673'] },
  osmanthe: { printemps: ['#16402a', '#26633a', '#45884a', '#78ae5c', '#bcd990'], ete: ['#143a28', '#235a37', '#3f7f46', '#6fa457', '#b2d287'], automne: ['#16402a', '#26633a', '#45884a', '#78ae5c', '#bcd990'], hiver: ['#1c4431', '#2f6340', '#4f8a4c', '#86b264', '#c3d99a'] },
  voeux: { printemps: FEUILLES.printemps, ete: FEUILLES.ete, automne: FEUILLES.automne },
  rue: { printemps: FEUILLES.printemps, ete: FEUILLES.ete, automne: FEUILLES.automne },
};
// Un arbre : tr = tronc et branches (listes de points [x, y, largeur]), am = amas de feuilles [x, y, rayon]
const ARBRES = {
  pecher: { t: 2, tr: [[[0, 1, 4.6], [-0.6, -8, 3.4], [0.4, -17, 2.8], [0, -30, 1.6]], [[0, -14, 2.6], [-6, -22, 1.8], [-13, -30, 1]], [[0.4, -15, 2.4], [7, -21, 1.6], [13, -29, 1]]], am: [[-12, -29, 8.4], [0, -38, 10.5], [12, -29, 8.4], [-5, -24, 7], [7, -23, 7], [-7, -36, 7], [8, -36, 7]] },
  cerisier: { t: 2, tr: [[[0, 1, 6], [-2, -12, 4.4], [-6, -24, 3], [-11, -40, 1.4]], [[-1, -10, 4], [4, -22, 2.8], [10, -34, 1.4]], [[-1, -18, 2.8], [3, -32, 1.8], [3, -48, 1]]], am: [[-14, -40, 11], [2, -52, 11.5], [15, -38, 11], [-2, -36, 10], [-21, -31, 7], [22, -30, 6.5], [-8, -50, 9], [12, -48, 9]] },
  ginkgo: { t: 2, fo: 0.95, tr: [[[0, 1, 4.8], [0.4, -14, 3.4], [-0.3, -34, 2.2], [0, -56, 1]], [[0, -20, 2.2], [-7, -30, 1.4], [-11, -36, 0.8]], [[0, -22, 2.2], [7, -31, 1.4], [11, -37, 0.8]]], am: [[0, -53, 7.6], [-6.5, -44, 8], [6.5, -44, 8], [-10, -32, 8.6], [10, -32, 8.6], [0, -35, 10], [0, -25, 7], [0, -60, 4]] },
  erable: { t: 2, fo: 0.8, etire: 0.78, tr: [[[1, 1, 5], [-1, -9, 3.8], [1, -20, 2.8], [6, -34, 1.4]], [[-1, -10, 3.2], [-8, -21, 2], [-17, -29, 1]], [[0.6, -16, 2.6], [10, -23, 1.7], [19, -27, 0.9]]], am: [[-17, -30, 9.6], [-5, -39, 11], [9, -37, 10.6], [19, -28, 9], [1, -27, 10], [-10, -23, 7.4], [12, -24, 7]] },
  osmanthe: { t: 2, tr: [[[0, 1, 4.8], [0, -10, 3.4], [-1, -22, 2]], [[0, -9, 2.8], [6, -18, 1.8]]], am: [[0, -30, 11.5], [-10, -24, 9.4], [10, -24, 9.4], [-5, -37, 8], [6, -37, 8], [0, -20, 8]] },
  voeux: { t: 2, tr: [[[0, 1.4, 7.4], [-0.4, -9, 5], [0, -18, 4], [0, -38, 1.8]], [[-0.4, -13, 4], [-7, -21, 2.6], [-14, -30, 1.3]], [[0.4, -14, 4], [7, -21, 2.6], [14, -30, 1.3]]], am: [[-14, -30, 10], [0, -41, 13], [14, -30, 10], [-7, -23, 8.4], [8, -23, 8.4], [-9, -39, 9], [10, -39, 9]] },
  rue: { t: 1.8, tr: [[[0, 1, 4], [0, -10, 3], [0, -26, 1.8]], [[0, -12, 2], [-6, -22, 1.2]], [[0, -13, 2], [6, -23, 1.2]]], am: [[0, -31, 10], [-7, -25, 7.6], [7, -25, 7.6], [-3, -36, 7], [4, -35, 7]] },
};
// La neige tient sur les branches couchées, pas sur le tronc debout
const givre = (g, tr) => tr.forEach((b, i) => { for (let k = 0; k < b.length - 1; k++) { const [x, y, w] = b[k], [u, v, z] = b[k + 1]; if (Math.abs(v - y) < 1.9 * Math.abs(u - x)) branche(g, [[x, y - w * 0.4, w * 0.5], [(x + u) / 2, (y + v) / 2 - (w + z) * 0.24, (w + z) * 0.32], [u, v - z * 0.4, z * 0.6]], NEIGE.slice(1), i + 3, 0); } });
// Rameaux nus (hiver) : chaque branche se divise jusqu'au bout des doigts
function ramure(g, tr, cs, seed, n = 5, l = 9) {
  const r = alea(seed), va = (x, y, a, L, w, p) => { const tx = x + Math.cos(a) * L, ty = y + Math.sin(a) * L; branche(g, [[x, y, w], [(x + tx) / 2 + (r() - 0.5) * L * 0.22, (y + ty) / 2 + (r() - 0.5) * L * 0.22, w * 0.8], [tx, ty, w * 0.55]], cs, seed + p, 0); if (p) for (let i = 0; i < 2 + (r() < 0.4); i++) va(tx, ty, a + (i ? 1 : -1) * (0.25 + r() * 0.5), L * 0.72, w * 0.6, p - 1); };
  for (const b of tr) for (let i = 0; i < n; i++) { const t = 0.4 + 0.6 * (i + r() * 0.6) / n, k = Math.min(b.length - 2, Math.floor(t * (b.length - 1))), u = t * (b.length - 1) - k; va(entre(b[k][0], b[k + 1][0], u), entre(b[k][1], b[k + 1][1], u), -1.57 + (r() - 0.5) * 2.1, l * (0.6 + r() * 0.5), Math.max(0.5, b[k + 1][2] * 0.6), 2); }
}
export function arbre(id, s) {
  const A = ARBRES[id], g = toile(CADRES[id], 8), r = alea(id.length * 7), cs = id === 'cerisier' || id === 'erable' ? GRIS : ECORCE, nu = s === 'hiver' && id !== 'osmanthe';
  // Racines, puis tronc
  for (const d of [-1, 1]) branche(g, [[0, -2, A.tr[0][0][2] * 0.8], [d * A.tr[0][0][2] * 0.55, 0.4, 1.4], [d * A.tr[0][0][2] * 1.05, 1.4, 0.4]], cs, 5 + d, 1);
  A.tr.slice().reverse().forEach((b, i) => branche(g, b, cs, i + 11, 1.4));
  if (nu) { ramure(g, A.tr, cs, id.length + 2); givre(g, A.tr); return g.canvas; }
  feuillage(g, A.am, { cs: TEINTES[id][s], t: A.t, fo: 0.55, forme: A.fo || 0.55, seed: id.length * 3 + 1, etire: A.etire || 1, trou: s === 'printemps' && (id === 'pecher' || id === 'cerisier') ? 0.02 : 0.1 });
  const semis = (n, f) => { for (let i = 0; i < n; i++) { const [x, y, R] = A.am[(r() * A.am.length) | 0], a = r() * 6.283, q = Math.sqrt(r()) * R * 0.92; f(x + Math.cos(a) * q, y + Math.sin(a) * q * (A.etire || 1), i); } };
  if (id === 'pecher' && s === 'ete') semis(15, (x, y) => { for (let k = 0; k < 6; k++) { g.fillStyle = css(rampe(['#c9462e', '#ef7a4c', '#ffb079', '#ffe2b8'], k / 5)); g.beginPath(); g.arc(x - k * 0.13, y - k * 0.16, 1.9 - k * 0.32, 0, 7); g.fill(); } feuille(g, x + 1, y - 2, -0.5, 3, 1.2, '#4b9143'); });
  if (id === 'osmanthe' && s === 'automne') semis(230, (x, y) => { for (let k = 0; k < 4; k++) { g.fillStyle = css(rampe(['#e07b10', '#ffab2e', '#ffd877'], r())); g.beginPath(); g.arc(x + (r() - 0.5) * 1.2, y + (r() - 0.5) * 1.2, 0.36, 0, 7); g.fill(); } });
  if ((id === 'pecher' || id === 'cerisier') && s === 'printemps') semis(130, (x, y, i) => { const c = rampe(TEINTES[id].printemps, 0.55 + r() * 0.4); for (let k = 0; k < 5; k++) { const b = k * 1.257 + i; feuille(g, x + Math.cos(b) * 0.75, y + Math.sin(b) * 0.7, b, 1.5, 1.05, c); } g.fillStyle = '#c2305f'; g.fillRect(x - 0.2, y - 0.2, 0.4, 0.4); });
  if (id === 'osmanthe' && s === 'hiver') feuillage(g, A.am.map(([x, y, R]) => [x - 0.6, y - R * 0.5, R * 0.62]), { cs: NEIGE, t: 1.9, d: 0.7, seed: 4, etire: 0.5 });
  // Feuilles et pétales tombés au pied
  if (s === 'automne' || (s === 'printemps' && id !== 'osmanthe')) for (let i = 0; i < 34; i++) if (s === 'automne' && id !== 'osmanthe' || id === 'pecher' || id === 'cerisier') feuille(g, (r() + r() - 1) * 20, 1.6 + (r() - 0.5) * 2.6, r() * 3, 1.7, 0.8, rampe(TEINTES[id][s], 0.4 + r() * 0.6));
  return g.canvas;
}

/* ---------- Pin tortueux : plateaux d'aiguilles sur un tronc rougeâtre ---------- */
function plateau(g, x, y, w, s, seed) {
  const r = alea(seed), cs = ['#14442f', '#2a6d43', '#4d9556', '#86bd68', '#cfe49b'], P = [];
  for (let i = 0; i < w * 2.4; i++) { const u = r() + r() - 1, v = r(); P.push([v, x + u * w, y + w * 0.16 - v * w * 0.44 * Math.sqrt(1 - Math.abs(u) ** 2.2) + 0.06 * w * Math.sin(u * 9 + seed)]); }
  P.sort((a, b) => b[2] - a[2] ? a[0] - b[0] : 0);
  calque2(g, [x - w * 1.2, y - w * 0.5, w * 2.4, w], c => { c.fillStyle = css(cs[0]); c.beginPath(); c.ellipse(x, y + w * 0.08, w * 0.93, w * 0.15, 0, 0, 7); c.fill(); }, 0.6);
  for (const [v, px, py] of P) { const n = 11, L = 4.4 + r() * 1.4; for (let i = 0; i < n; i++) { const a = -3.05 + i / (n - 1) * 2.96 + (r() - 0.5) * 0.15; brin(g, px, py, a, L * (0.75 + r() * 0.35), 0.62, rampe(cs, borne(0.1 + v * 0.62 + (r() - 0.5) * 0.3 - 0.1 * (px - x) / w)), 0); } }
  if (s === 'hiver') for (const [v, px, py] of P) if (v > 0.52) { g.fillStyle = css(rampe(NEIGE, 0.35 + v * 0.5 + r() * 0.2)); g.beginPath(); g.ellipse(px, py - 2, 2.9, 1.15, (r() - 0.5) * 0.3, 0, 7); g.fill(); }
}
export function pin(s) {
  const g = toile(CADRES.pin, 5), cs = ['#3b2019', '#74402b', '#a9674a', '#dfa57e'];
  const T = [[-2, 1, 13], [2, -28, 9.6], [-1, -58, 8.4], [7, -90, 7], [12, -122, 4], [11, -134, 2.4]];
  plateau(g, -30, -112, 23, s, 3); // derrière le tronc
  branche(g, [[8, -96, 4.4], [-8, -106, 3.2], [-26, -110, 1.6]], cs, 4); branche(g, [[3, -40, 5], [18, -32, 3.6], [34, -25, 1.8]], cs, 5);
  for (const d of [-1, 1]) branche(g, [[-1, -6, 9], [d * 9, 0, 3.4], [d * 16, 1.6, 0.8]], cs, d + 3);
  branche(g, T, cs, 2, 3);
  const r = alea(6); // plaques d'écorce
  for (let i = 0; i < 90; i++) { const t = r() * 4.4, k = t | 0, u = t - k, x = entre(T[k][0], T[k + 1][0], u), y = entre(T[k][1], T[k + 1][1], u), w = entre(T[k][2], T[k + 1][2], u), o = (r() - 0.5) * w * 0.8; g.strokeStyle = css(r() < 0.5 ? '#2c1611' : '#e8b48e', 0.32); g.lineWidth = 0.5; g.beginPath(); g.ellipse(x + o, y, w * 0.16, 1.8 + r() * 1.6, 0, 0.6 + r(), 3.6 + r() * 2); g.stroke(); }
  branche(g, [[0, -52, 5], [-18, -56, 3.6], [-40, -46, 1.8]], cs, 6); branche(g, [[6, -86, 5], [24, -96, 3.4], [44, -88, 1.8]], cs, 7);
  plateau(g, 30, -30, 20, s, 9); plateau(g, -42, -54, 25, s, 5); plateau(g, 42, -95, 28, s, 7); plateau(g, 6, -136, 27, s, 11); plateau(g, -8, -122, 15, s, 13);
  return g.canvas;
}

/* ---------- Prunier d'hiver : vieux tronc anguleux, fleurs sur le bois nu ---------- */
export function prunier(s) {
  const g = toile(CADRES.prunier, 7), cs = ['#2c211d', '#54413a', '#84695c', '#c2a692'], r = alea(17), fl = s === 'printemps' || s === 'hiver';
  const B = [[[0, 1, 9], [-2, -10, 7], [3, -22, 6], [0, -36, 4.6], [-9, -48, 3], [-15, -62, 1.5]], [[1, -30, 4.4], [11, -40, 3.2], [21, -51, 2.2], [31, -68, 1]], [[-1, -20, 4], [-14, -25, 2.6], [-31, -31, 1]], [[-1, -38, 3.4], [4, -54, 2.2], [9, -74, 1]], [[14, -43, 2], [24, -46, 1.4], [33, -48, 0.6]], [[-10, -50, 1.8], [-19, -52, 1.2], [-28, -56, 0.6]]];
  for (const d of [-1, 1]) branche(g, [[0, -3, 6], [d * 7, 0.6, 2.4], [d * 12, 1.8, 0.5]], cs, d + 2);
  B.slice().reverse().forEach((b, i) => branche(g, b, cs, i + 3, 2));
  ramure(g, B.slice(1), cs, 12, 3, 7);
  const nd = []; for (const b of B) for (let i = 0; i < 26; i++) { const t = (0.35 + r() * 0.65) * (b.length - 1), k = Math.min(b.length - 2, t | 0), u = t - k; nd.push([entre(b[k][0], b[k + 1][0], u) + (r() - 0.5) * 9, entre(b[k][1], b[k + 1][1], u) - 1 + (r() - 0.6) * 9]); }
  if (s === 'hiver') givre(g, B);
  if (!fl) { feuillage(g, [[-14, -58, 10], [31, -64, 9], [-28, -33, 8.5], [8, -70, 9.5], [22, -50, 9], [-6, -44, 9], [28, -52, 7], [0, -58, 8], [-22, -48, 8]], { cs: FEUILLES[s], t: 2.6, seed: 5, d: 0.8, trou: 0.02 }); return g.canvas; }
  const C = s === 'hiver' ? ['#8f1030', '#cf2348', '#f25a78', '#ffa4b4'] : ['#d0487e', '#f27fac', '#ffb3ce', '#fff0f5'];
  for (const [x, y] of nd) {
    if (r() < 0.24) { g.fillStyle = css(C[1]); g.beginPath(); g.arc(x, y, 0.95, 0, 7); g.fill(); continue; }
    const k = 0.85 + r() * 0.5, a0 = r() * 6;
    for (const [o, c] of [[0.12, C[0]], [0, null]]) for (let i = 0; i < 5; i++) { const a = a0 + i * 1.2566; g.fillStyle = css(c || rampe(C, 0.45 + 0.4 * r() - 0.25 * Math.sin(a) )); g.beginPath(); g.ellipse(x + Math.cos(a) * 1.35 * k + o, y + Math.sin(a) * 1.35 * k + o * 1.6, 1.15 * k, 1.05 * k, a, 0, 7); g.fill(); }
    g.strokeStyle = css('#ffe9a8'); g.lineWidth = 0.16; for (let i = 0; i < 8; i++) { const a = i * 0.785 + a0; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 1.2 * k, y + Math.sin(a) * 1.2 * k); g.stroke(); } g.fillStyle = css('#e0a020'); g.beginPath(); g.arc(x, y, 0.35 * k, 0, 7); g.fill();
  }
  return g.canvas;
}

/* ---------- Bambous : tiges aux nœuds clairs, feuilles en bouquets ---------- */
export function bambou(s, partie) {
  const g = toile(CADRES.bambou, 4), r = alea(4), T = [[-36, 170], [-26, 204], [-17, 222], [-8, 190], [1, 214], [10, 198], [19, 226], [28, 182], [36, 160], [-31, 146], [-12, 208], [6, 172], [23, 200]];
  const V = s === 'automne' ? ['#4c6a24', '#7b9a37', '#b0bf55', '#e6e49a'] : ['#1e5a30', '#3f8a3d', '#7bb950', '#d0ea98'], F = s === 'automne' ? ['#4f6a22', '#7f9a33', '#b3bf4f', '#ecdf8c'] : s === 'hiver' ? ['#24523a', '#3f7c4a', '#74a864', '#c7dda8'] : ['#17502e', '#2f7f3b', '#66ad48', '#bfe37e'];
  const tiges = partie === 'fond' ? T.slice(9) : T.slice(0, 9);
  tiges.forEach(([x, h], i) => {
    const w = (partie === 'fond' ? 4 : 5.6) + r() * 0.8, pl = (r() - 0.5) * 7, X = t => x + pl * t * t;
    let y = 0, n = 0;
    while (y < h - 6) {
      const L = 15 + n * 0.9 + r() * 3, y1 = Math.min(h, y + L), W0 = w * (1 - 0.35 * y / h);
      const a = X(y / h), b = X(y1 / h), gr = g.createLinearGradient(a - W0 / 2, 0, a + W0 / 2, 0), k = partie === 'fond' ? 0.72 : 1;
      [[0, V[1]], [0.24, V[3]], [0.42, V[2]], [0.78, V[1]], [1, V[0]]].forEach(([o, c]) => gr.addColorStop(o, css(eclat(c, k)))); g.fillStyle = gr;
      g.beginPath(); g.moveTo(a - W0 / 2, -y); g.quadraticCurveTo((a + b) / 2 - W0 * 0.45, -(y + y1) / 2, b - W0 * 0.49, -y1); g.lineTo(b + W0 * 0.49, -y1); g.quadraticCurveTo((a + b) / 2 + W0 * 0.45, -(y + y1) / 2, a + W0 / 2, -y); g.fill();
      for (let q = 0; q < 5; q++) { g.fillStyle = css(V[0], 0.12 + r() * 0.12); g.fillRect(a - W0 / 2 + r() * W0, -y1 + r() * 3, 0.35, L * (0.3 + r() * 0.5)); }
      g.fillStyle = css(mele(V[3], '#ffffff', 0.45), 0.85 * k); g.beginPath(); g.ellipse(b, -y1 + 1, W0 * 0.52, 0.7, 0, 0, 7); g.fill(); g.fillStyle = css(V[0]); g.beginPath(); g.ellipse(b, -y1, W0 * 0.56, 0.75, 0, 0, 7); g.fill();
      y = y1; n++;
    }
  });
  const nb = partie === 'fond' ? 90 : 200, L = [];
  for (let i = 0; i < nb; i++) { const [x, h] = tiges[i % tiges.length], t = 0.36 + 0.64 * Math.sqrt(r()), d = r() < 0.5 ? -1 : 1; L.push([r(), x + d * (2 + r() * 9), -h * t - r() * 4, d]); }
  L.sort((a, b) => a[0] - b[0]);
  for (const [p, x, y, d] of L) {
    const [, h] = [0, 0], n = 4 + (r() * 3 | 0); void h;
    g.strokeStyle = css(V[1]); g.lineWidth = 0.4; g.beginPath(); g.moveTo(x - d * 7, y - 2); g.quadraticCurveTo(x - d * 3, y - 3, x, y); g.stroke();
    for (let i = 0; i < n; i++) { const a = (d > 0 ? 0.55 : 2.59) + (i - (n - 1) / 2) * 0.42 + (r() - 0.5) * 0.2; feuille(g, x + Math.cos(a) * 5.4, y + Math.sin(a) * 5.4, a, 10 + r() * 4, 2, rampe(F, borne(p * 0.6 + r() * 0.35 + (partie === 'fond' ? -0.15 : 0.05)))); }
    if (s === 'hiver' && p > 0.45) { g.fillStyle = css('#ffffff', 0.92); g.beginPath(); g.ellipse(x + d * 2, y - 0.6, 4.4, 1.2, d * 0.35, 0, 7); g.fill(); }
  }
  return g.canvas;
}

/* ---------- Saule pleureur : tronc et têtes (fixe), puis deux rideaux de rameaux qui se balancent ---------- */
export function saule(s, partie) {
  const g = toile(CADRES.saule, 6), nu = s === 'hiver', cs = GRIS;
  const V = s === 'automne' ? ['#80611a', '#b38b27', '#dcb947', '#f8e58c'] : s === 'printemps' ? ['#4c7f2f', '#7cae3f', '#b0d458', '#e6f3a2'] : nu ? ['#5b4a3a', '#7d6852', '#a08a70', '#c9b699'] : ['#2b6430', '#4b8c3a', '#83b64b', '#c9e08a'];
  const TR = [[[40, 160, 15], [39, 132, 11], [42, 104, 9.6], [48, 78, 7], [54, 62, 4]], [[43, 104, 5], [58, 96, 3.6], [74, 90, 1.6]], [[42, 92, 5], [29, 80, 3.6], [15, 80, 1.6]], [[49, 76, 4.4], [62, 64, 3], [78, 58, 1.6]], [[47, 80, 4.4], [36, 66, 3], [24, 60, 1.6]], [[52, 66, 3], [50, 54, 2], [46, 48, 1]]];
  if (partie === 'tronc') {
    for (const d of [-1, 1]) branche(g, [[40, 154, 10], [40 + d * 9, 159.6, 3.4], [40 + d * 16, 161, 0.6]], cs, d + 4);
    TR.slice().reverse().forEach((b, i) => branche(g, b, cs, i + 2, 2.4)); if (nu) givre(g, TR); else feuillage(g, [[22, 58, 12], [40, 47, 14], [60, 46, 14], [80, 57, 11], [50, 58, 13], [32, 66, 9], [72, 67, 9]], { cs: V, t: 2.4, seed: 8, etire: 0.7, pendant: 1, forme: 0.4 });
    return g.canvas;
  }
  const r = alea(partie === 'fond' ? 21 : 33), n = nu ? 60 : partie === 'fond' ? 120 : 95;
  for (let i = 0; i < n; i++) {
    const x = 2 + r() * 94, q = Math.abs(x - 49) / 46, y = 44 + q * q * 26 + r() * 10, L = (partie === 'fond' ? 58 : 46) + r() * 38 - q * 16, b = (x - 49) * 0.12 + (r() - 0.5) * 6, P = t => [x + b * Math.sin(t * 1.5), y + L * t], ton = r();
    g.strokeStyle = css(V[nu ? (i % 3) : 1], 0.9); g.lineWidth = nu ? 0.5 : 0.35; g.beginPath(); for (let k = 0; k <= 10; k++) g[k ? 'lineTo' : 'moveTo'](...P(k / 10)); g.stroke();
    if (nu) { if (i % 3 === 0) { g.strokeStyle = '#ffffffcc'; g.lineWidth = 0.4; g.beginPath(); for (let k = 0; k <= 5; k++) g[k ? 'lineTo' : 'moveTo'](P(k / 10)[0] - 0.25, P(k / 10)[1]); g.stroke(); } continue; }
    for (let k = 2; k < L; k += 1.7) { const [px, py] = P(k / L), d = r() < 0.5 ? -1 : 1, a = 1.57 - d * (0.34 + r() * 0.3), l = 3.6 + r() * 1.6; feuille(g, px + Math.cos(a) * l / 2, py + Math.sin(a) * l / 2, a, l, 0.95, rampe(V, borne((partie === 'fond' ? 0.02 : 0.28) + ton * 0.34 + r() * 0.3 + 0.16 * (1 - k / L)))); }
  }
  return g.canvas;
}
