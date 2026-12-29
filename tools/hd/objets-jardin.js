// Les objets du jardin, peints un par un : porcelaine, bronze, laque, pierre, papier huilé, fleurs (js/jardin-dessins.js, js/jardin-plus.js).
// Unité de dessin : 2,5 par unité du jardin (K) ; le pied de l'objet est en (0, 0).
import { CADRES } from '../../js/hd.js';
import { TRONC, RAMEAUX } from '../../js/annee.js';
import { toile, alea, bruit, fbm, borne, lisse, rampe, mele, css, eclat, rvb, masqueDe, branche, feuille, feuillage, brin, pierre, pixels, calque2 } from './peintre.js';
import { TUILES, toit, bois } from './batis.js';
import { vol, rond, ell } from './decors.js';
import { tour, arc, sur, spirales, masque, petales, rinceaux, anneau, porcelaine, monture, bouche } from './vases.js';

const K = 2.5, E = 8, { cos, sin, PI, abs, hypot, atan2, round } = Math;
const LAQUE = ['#c93a28', '#6e150f'], PALISSANDRE = ['#8a4a2c', '#3c1a10'], BAMBOU = ['#dcc07a', '#8f6c30'], CHAUME = ['#ecd08a', '#a67a34'], BRONZE = ['#c99a5a', '#5f4322'], OR = ['#ffdf86', '#c98a1e'], ROC = ['#cfccc0', '#7b7a74'];
const NEIGE = ['#a9bdd6', '#dbe6f2', '#fbfdff'], SAPIN = ['#12382a', '#23593c', '#467f49', '#80ac5c', '#cbdc94'], CAMELIA = ['#0f3325', '#1d5638', '#357d47', '#72ad5c', '#c9e29a'], ENCRE = '#33231c';

const boit = (p, d, c = PALISSANDRE, R = 3, o = {}) => p.piece(d, { m: 'bois', c, R, cerne: 0.6, ...o });
const mat = (p, d, c, R = 5, o = {}) => p.piece(d, { m: 'peau', c, R, cerne: 0.5, ...o });
const met = (p, d, c = OR, R = 3, o = {}) => p.piece(d, { m: 'or', c, R, cerne: 0.6, ...o });
// La pierre : mouchetée, un peu de lichen, sans aucun brillant
const mouches = (q, [x, y, w, h], seed, tons, n = 420, t = 1) => { const r = alea(seed); for (let i = 0; i < n; i++) { q.fillStyle = tons[i % tons.length]; q.globalAlpha = 0.18 + r() * 0.3; q.beginPath(); q.ellipse(x + r() * w, y + r() * h, t * (0.3 + r() * 1.1), t * (0.3 + r() * 0.7), r() * 3, 0, 7); q.fill(); } q.globalAlpha = 1; };
const roc = (p, d, z, { c = ROC, R = 5, seed = 1, mousse = 1, alb, ...o } = {}) => p.piece(d, { m: 'papier', c, R, cerne: 0.45, amp: 0.8, rel: q => mouches(q, z, seed, ['#4a4a4a', '#b0b0b0'], 300), alb: q => { mouches(q, z, seed + 3, ['#4d4b48', '#f7f3e6', '#8c8a80']); if (mousse) mouches(q, [z[0], z[1] + z[3] * 0.55, z[2], z[3] * 0.45], seed + 9, ['#6f8a48', '#8fa85a'], 60 * mousse, 2.4); alb?.(q); }, ...o });
// Une feuille à nervures : le bord à l'encre, une moitié claire, une moitié sombre
const nervee = (g, x, y, a, l, w, c, veines = 3) => {
  const X = x + cos(a) * l / 2, Y = y + sin(a) * l / 2, m = mele(c, '#f6f8cf', 0.5), N = -sin(a) * (cos(a) >= 0 ? -1 : 1), M = cos(a) * (cos(a) >= 0 ? -1 : 1);
  feuille(g, X, Y, a, l * 1.06, w * 1.24, eclat(c, 0.42)); feuille(g, X, Y, a, l, w, c); feuille(g, X + N * -w * 0.17, Y + M * w * 0.17, a, l * 0.92, w * 0.56, mele(c, '#eef2a8', 0.24), 0.8);
  g.strokeStyle = css(m); g.lineCap = 'round'; const L = (x0, y0, x1, y1, e) => { g.lineWidth = e; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  L(x, y, x + cos(a) * l * 0.94, y + sin(a) * l * 0.94, 0.42);
  for (let i = 1; i <= veines; i++) for (const s of [-1, 1]) { const t = i / (veines + 1), px = x + cos(a) * l * t * 0.9, py = y + sin(a) * l * t * 0.9, e = w * 0.42 * sin(PI * (t * 0.8 + 0.12)); L(px, py, px + cos(a + s * 0.95) * e * 1.1, py + sin(a + s * 0.95) * e * 1.1, 0.22); }
};
// Une longue feuille souple (narcisse, orchidée)
const lame = (g, x, y, a, l, w, c, k) => { brin(g, x, y, a, l * 1.02, w * 1.3, eclat(c, 0.4), k); brin(g, x, y, a, l, w, c, k); brin(g, x - 0.18 * w, y, a, l * 0.94, w * 0.36, mele(c, '#f4f8c0', 0.5), k); };
// Une fleur en couches de pétales de soie : [nombre, distance, taille] de l'extérieur au cœur
const fleur = (p, x, y, r, c, couches = [[8, 0.62, 0.46], [7, 0.4, 0.38], [5, 0.2, 0.28]], { ky = 0.86, coeur = 0.16, seed = 1 } = {}) => {
  couches.forEach(([n, d, t], j) => { for (let i = 0; i < n; i++) { const a = (i + 0.5 * j) * 2 * PI / n + seed, X = x + cos(a) * r * d, Y = y + sin(a) * r * d * ky, l = r * t; p.dans(g => { g.translate(X, Y); g.rotate(a + PI / 2); }, () => p.piece(`M${-l * 0.55} ${l * 0.7}C${-l * 1.25} ${l * 0.1} ${-l} ${-l} ${-l * 0.32} ${-l * 0.86}Q0 ${-l * 0.62} ${l * 0.32} ${-l * 0.9}C${l} ${-l} ${l * 1.25} ${l * 0.1} ${l * 0.55} ${l * 0.7}Q0 ${l * 1.05} ${-l * 0.55} ${l * 0.7}z`, { m: 'peau', c: j ? [mele(c[0], '#ffffff', 0.1 * j), c[1]] : c, R: l * 0.8, cerne: 0.34, ombre: 0.3, alb: q => { q.strokeStyle = css(c[1], 0.35); q.lineWidth = 0.22; for (const k of [-0.5, -0.22, 0, 0.22, 0.5]) { q.beginPath(); q.moveTo(k * l * 0.4, l * 0.7); q.lineTo(k * l * 1.3, -l * 0.7); q.stroke(); } } })); } });
  if (coeur) { const q = alea(seed * 9 + 4); for (let i = 0; i < 14; i++) { const a = q() * 6.283, d = r * coeur * Math.sqrt(q()); p.piece(ell(x + cos(a) * d, y + sin(a) * d * ky, r * 0.052 + 0.3, r * 0.052 + 0.3), { m: 'papier', c: ['#fff0a8', '#e8a51e'], R: 0.6, ombre: 0.3, cerne: 0.4 }); } }
};
// Un cordage : brins torsadés le long d'un trait
const corde = (p, d, w, c = '#c9a468') => { p.trait(d, w * 1.3, '#5a3a1c', { eff: [0, 0] }); p.trait(d, w, c, { eff: [0, 0] }); };
const ligature = (p, x, y, l = 6) => { for (const k of [-0.8, 0, 0.8]) p.trait(`M${x - l / 2} ${y - 1.6 + k}L${x + l / 2} ${y + 1.6 + k}`, 0.75, '#5c2a18', { eff: [0.1, 0.1] }); };
const neigeSur = (g, pts, w) => { const n = bruit(round(w * 9)); for (const [c, dy, k] of [['#b4c6da', 0.18, 1], ['#e6eef6', 0, 0.94], ['#ffffff', -0.16, 0.7]]) { g.fillStyle = c; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0, a = 1] = pts[i], [x1, y1, b = 1] = pts[i + 1], L = hypot(x1 - x0, y1 - y0); for (let t = 0; t <= 1; t += 0.4 / L) { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, R = w / 2 * (a + (b - a) * t) * k * (0.86 + 0.24 * n(x / 5, y / 5)); g.beginPath(); g.ellipse(x, y + dy * w, R, R * 0.82, 0, 0, 7); g.fill(); } } } };
const plateau = (g, amas, cs, seed, neige) => { feuillage(g, amas, { cs, t: 4.4, forme: 0.22, d: 1.3, seed, etire: 0.5, trou: 0.02 }); if (neige) feuillage(g, amas.map(([x, y, R]) => [x - 0.5, y - R * 0.26, R * 0.8]), { cs: NEIGE, t: 3, d: 0.7, seed: seed + 2, etire: 0.24 }); };

const PEINT = {
  tambour(g, V) {
    const T = tour([[-62, 29], [-50, 34], [-38, 36], [-26, 34.4], [-13, 29.6]]);
    V(p => {
      for (const s of [-1, 1]) boit(p, `M${s * 14} -20L${s * 18} -4h${s * 5}L${s * 20} -20z`, ['#7a2418', '#38100a']);
      mat(p, T.bande(-62, -13), ['#cf3b2a', '#c02c1f', '#7c150f'], 22, { alb: q => { q.strokeStyle = 'rgba(70,8,4,.3)'; q.lineWidth = 0.4; for (let a = -0.95; a < 1; a += 0.19) { q.beginPath(); for (let y = -62; y <= -10; y += 4) { const [x, Y] = sur(T, a, y); q[y > -62 ? 'lineTo' : 'moveTo'](x, Y); } q.stroke(); } q.globalAlpha = 0.95; masque(q, -36, 0.95, '#f0bd4c', 1.5); q.globalAlpha = 1; for (const y of [-51.5, -22]) { arc(q, T, y, '#f0bd4c', 1.1); arc(q, T, y + 2, 'rgba(240,189,76,.6)', 0.5); } } });
      for (const y of [-57, -17]) for (let i = 0; i < 11; i++) { const [x, Y] = sur(T, -0.92 + i * 0.184, y); met(p, ell(x, Y, 1.75, 1.75), OR, 1.6, { ombre: 0.4 }); }
      mat(p, ell(0, -62, 30, 8.4), ['#a4532e', '#7a3018'], 2); mat(p, ell(0, -62.6, 27.6, 7.3), ['#f4e2bd', '#dcbb85'], 3, { ombre: 0, alb: q => { q.fillStyle = 'rgba(150,96,48,.22)'; q.beginPath(); q.ellipse(2, -62, 13, 3.4, 0, 0, 7); q.fill(); mouches(q, [-28, -70, 56, 16], 4, ['#b98a50', '#fff6dc'], 160); } });
      met(p, anneau(0, -27, 5.4, 1.5), OR, 1.2);
      boit(p, 'M-35 -13Q0 3 35 -13l1 5Q0 9 -36 -8z', ['#8e2a1c', '#48120c'], 3);
      for (const s of [-1, 1]) { boit(p, `M${s * 30} -50q${s * 7} -3 ${s * 9} 4q${s * 2} 14 ${s * -1} 24t${s * 5} 21q${s * 1} 3 ${s * -3} 3h${s * -5}q${s * -4} -13 ${s * -2} -25t${s * -4} -20z`, ['#a83a26', '#4e130c'], 3.4); met(p, rond(s * 38 - 5, -3.4, 10, 4, 1.4), OR, 1.8); }
      for (const [d, x, y] of [['M-22 -70L20 -62', 20, -62], ['M-14 -60L25 -68', 25, -68]]) { p.voile(d.replace('L', 'l0 2L').concat('z'), '#3a1408', 0.3, 0.8); p.trait(d, 2.6, '#6a3a1c', { eff: [0, 0] }); p.trait(d.replace(/-(\d+)L/, (m, v) => `${-v - 0.5}L`), 1.3, '#c98a50', { eff: [0, 0] }); mat(p, ell(x, y, 3, 2.7), ['#f7ead0', '#c9a878'], 2.6); }
    });
  },
  gong(g, V) {
    V(p => {
      for (const s of [-1, 1]) { boit(p, `M${s * 38 - 9} 0q0 -6 5 -7h8q5 1 5 7z`, ['#8e3020', '#3c100a'], 3); boit(p, `M${s * 38 - 2.6} -94h5.2l.8 90h-6.8z`, ['#a5402a', '#5a1a10'], 2.8); met(p, rond(s * 38 - 3.6, -12, 7.2, 3, 1), OR, 1.4); }
      boit(p, 'M-34 -22h68v3.6h-68z', ['#8e3020', '#4a140c'], 2);
      boit(p, 'M-47 -101q6 6 14 5h66q8 1 14 -5q-1 11 -12 11.6h-70q-11 -.6 -12 -11.6z', ['#b34a30', '#5a1a10'], 3.4, { alb: q => { q.strokeStyle = '#e8b54a'; q.lineWidth = 0.8; q.beginPath(); q.moveTo(-34, -93); q.lineTo(34, -93); q.stroke(); for (const x of [-20, 0, 20]) { q.beginPath(); q.arc(x, -93, 1.7, 0, 7); q.fillStyle = '#f0c862'; q.fill(); } } });
      for (const s of [-1, 1]) met(p, `M${s * 41} -96q${s * 4} -8 ${s * 9} -5q${s * -1} 5 ${s * -5} 4q${s * 1} 3 ${s * -4} 1z`, OR, 2);
      for (const s of [-1, 1]) corde(p, `M${s * 14} -90L${s * 17} -80`, 1.7, '#d23a28');
      p.piece(ell(0, -56, 30, 30), { m: 'or', c: ['#e2b264', '#8a5c26'], R: 5, cerne: 0.8, amp: 1.6, rel: q => { for (const [r, c, e] of [[25, '#404040', 1.4], [23, '#b0b0b0', 1.2], [12.5, '#404040', 1]]) { q.strokeStyle = c; q.lineWidth = e; q.beginPath(); q.arc(0, -56, r, 0, 7); q.stroke(); } mouches(q, [-24, -80, 48, 48], 7, ['#5c5c5c', '#a4a4a4'], 260, 1.7); }, alb: q => { const G = q.createRadialGradient(0, -56, 2, 0, -56, 30); G.addColorStop(0, 'rgba(255,226,150,.5)'); G.addColorStop(0.42, 'rgba(120,70,24,.3)'); G.addColorStop(0.8, 'rgba(90,58,24,.12)'); G.addColorStop(1, 'rgba(60,34,14,.55)'); q.fillStyle = G; q.fillRect(-32, -88, 64, 64); mouches(q, [-30, -86, 60, 60], 9, ['#5f7f62', '#6b4520'], 90, 1.8); } });
      met(p, ell(0, -56, 8.4, 8.4), ['#ffdc8c', '#b27a30'], 7);
      corde(p, 'M34 -84Q47 -66 45 -52', 0.9, '#d23a28'); boit(p, 'M43.4 -54h3l1 30h-4.6z', ['#a06a3c', '#5c3218'], 1.6); mat(p, ell(45.2, -20, 5, 6), ['#ee5a42', '#8e1c14'], 5); p.trait('M41 -23Q45 -21 50 -23', 0.8, '#ffdf86');
    });
  },
  ombrelle(g, V) {
    const cx = 3, bord = a => [cx + 43 * cos(a), -56 + 9 * sin(a) - 1.4 * cos(a)], N = 9; // le bord de la toile, vu d'un peu plus haut
    let d = `M${cx} -90`; const P = Array.from({ length: N + 1 }, (_, i) => bord(PI - i * PI / N));
    d += `Q${P[0][0] + 9} -80 ${P[0]}`; for (let i = 1; i <= N; i++) { const [x, y] = P[i], [u, v] = P[i - 1]; d += `Q${(x + u) / 2} ${(y + v) / 2 - 1.8} ${x} ${y}`; } d += `Q${P[N][0] - 9} -81 ${cx} -90z`;
    V(p => {
      boit(p, 'M-3.4 0h3.6L4.6 -60h-3z', BAMBOU, 1.6); for (const y of [-12, -26, -40]) p.trait(`M${-3 + -y * 0.07} ${y}h4`, 0.6, '#6a4a1c');
      p.piece(d, { m: 'papier', c: ['#e8583c', '#d23a28', '#96211a'], R: 17, cerne: 0.6, alb: q => {
        for (let i = 0; i < N; i += 1) { q.fillStyle = i % 2 ? 'rgba(255,190,130,.13)' : 'rgba(80,8,8,.1)'; q.beginPath(); q.moveTo(cx, -90); q.quadraticCurveTo((cx + P[i][0]) / 2 - 3 * (P[i][0] < cx ? 1 : -1) * 2, -78, ...P[i]); q.lineTo(...P[i + 1]); q.quadraticCurveTo((cx + P[i + 1][0]) / 2 - 6 * (P[i + 1][0] < cx ? 1 : -1), -78, cx, -90); q.fill(); }
        q.lineCap = 'round'; q.strokeStyle = 'rgba(70,14,10,.75)'; q.lineWidth = 0.55; for (const [x, y] of P) { q.beginPath(); q.moveTo(cx, -90); q.quadraticCurveTo((cx + x) / 2 - (x < cx ? 6 : -6), -78, x, y); q.stroke(); }
        // Une branche de prunier peinte sur le papier
        q.strokeStyle = '#3a1712'; for (const [e, m] of [[1.7, 'M-30 -62Q-14 -66 -6 -74'], [1.1, 'M-18 -66Q-14 -72 -16 -77'], [1, 'M22 -80Q30 -74 33 -64']]) { q.lineWidth = e; q.stroke(new Path2D(m)); }
        const r = alea(4); for (const [x, y, s] of [[-27, -64, 3], [-17, -76, 2.6], [-7, -73, 3.2], [-13, -65, 2.4], [24, -78, 2.6], [31, -69, 3], [33, -63, 2]]) { for (let i = 0; i < 5; i++) { const a = i * 1.257 + r(); q.fillStyle = i % 2 ? '#fff6f2' : '#ffdfe2'; q.beginPath(); q.arc(x + cos(a) * s * 0.62, y + sin(a) * s * 0.55, s * 0.5, 0, 7); q.fill(); } q.fillStyle = '#f2b43a'; q.beginPath(); q.arc(x, y, s * 0.24, 0, 7); q.fill(); }
        for (let i = 0; i < N; i++) { const [x, y] = P[i + 1], [u, v] = P[i]; q.strokeStyle = '#f7dca0'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(u, v - 2.4); q.quadraticCurveTo((x + u) / 2, (y + v) / 2 - 4.2, x, y - 2.4); q.stroke(); }
      } });
      for (const [x, y] of P) boit(p, ell(x, y + 0.4, 1, 1), BAMBOU, 1); boit(p, `M${cx - 2.6} -88q0 -3 1.4 -4.4h2.4q1.4 1.4 1.4 4.4z`, ['#6a3a20', '#2c140c'], 1.6); met(p, ell(cx, -93.4, 1.8, 1.8), OR, 1.6);
    });
  },
  jarre(g, V) {
    const T = tour([[-78, 17], [-74, 13.4], [-68, 15], [-52, 29], [-36, 32], [-14, 22.6], [-3, 20.6]]);
    V(p => { mat(p, ell(0, -78, 17, 2.8), ['#f4f8fc', '#c2d0de'], 1); mat(p, ell(0, -77.8, 14.6, 2), ['#2c3640', '#55626e'], 1, { ombre: 0 }); });
    // Un prunier fleuri dans la jarre
    branche(g, [[1, -72, 3], [-2, -88, 2.4], [-10, -102, 1.8], [-24, -114, 0.8]], ['#241611', '#4b3024', '#7d5a44', '#b48f72'], 3, 0.8); branche(g, [[-2, -86, 2.2], [8, -100, 1.6], [12, -118, 0.7]], ['#241611', '#4b3024', '#7d5a44', '#b48f72'], 5, 0.8); branche(g, [[8, -99, 1.3], [19, -106, 0.6]], ['#241611', '#4b3024', '#7d5a44'], 7, 0.5); branche(g, [[-10, -101, 1.2], [-6, -116, 0.5]], ['#241611', '#4b3024', '#7d5a44'], 8, 0.5);
    V(p => { [[-24, -113, 5], [-15, -106, 6], [-6, -116, 5.4], [-5, -96, 5.6], [12, -118, 4.8], [9, -107, 6.2], [20, -106, 5.4], [4, -92, 4.6]].forEach(([x, y, r], i) => fleur(p, x, y, r, i % 3 ? ['#ffeef0', '#f49ab0'] : ['#ff9fb4', '#d8486e'], [[5, 0.52, 0.56]], { seed: i, coeur: 0.24 })); });
    V(p => { porcelaine(p, T, 2, -78, -3, rinceaux(T, 2, { y: -37, r: 10.5, pied: [-6, 11], lignes: [-62, -59, -19] })); });
  },
  cloche(g, V, neige) {
    const T = tour([[-86, 11], [-80, 16], [-62, 19], [-48, 21.6], [-36, 26]]);
    for (const s of [-1, 1]) { bois(g, s * 34 - 2.6, -98, 5.2, 96, ['#4e0c0a', '#8b1d16', '#c43a28', '#e97a58', '#ffc7a6'], { rond: true, vert: true }); }
    V(p => { for (const s of [-1, 1]) roc(p, rond(s * 34 - 6, -5, 12, 6, 1.6), [s * 34 - 6, -5, 12, 6], { R: 2, mousse: 0.3 }); boit(p, rond(-40, -99, 80, 5, 1), ['#a83a26', '#5a160e'], 2.4, { alb: q => { q.strokeStyle = '#e8b54a'; q.lineWidth = 0.7; q.strokeRect(-37, -97.6, 74, 2.2); } }); for (const s of [-1, 1]) boit(p, `M${s * 31} -94h${s * -12}q${s * 9} 2 ${s * 12} 13z`, ['#2f8a7c', '#134a44'], 2); });
    toit(g, { y: -100, w: 46, r: 28, h: 15, cs: TUILES.ardoise, neige, l: 5, seed: 4, pas: 3 });
    V(p => {
      met(p, 'M-6 -86q-3 -9 6 -9t6 9l-3 0q0 -5 -3 -5t-3 5z', BRONZE, 2);
      p.piece('M-11 -86Q0 -89 11 -86Q17 -78 19 -62Q21 -46 27 -35Q0 -46 -27 -35Q-21 -46 -19 -62Q-17 -78 -11 -86z', { m: 'or', c: ['#b99a66', '#7d6a44', '#4c4a38'], R: 13, cerne: 0.7, amp: 1.1, rel: q => { spirales(q, T, -43, 5, '#3c3c3c', 0.9); arc(q, T, -48, '#404040', 1.2); arc(q, T, -64, '#404040', 1); }, alb: q => { mouches(q, [-28, -90, 56, 56], 3, ['#5f9a82', '#3f6f60', '#8a6a34'], 200, 2); q.strokeStyle = '#3a3a2c'; q.lineWidth = 0.8; for (const [x, w] of [[-14, 8], [6, 8]]) q.strokeRect(x, -82, w, 15); q.globalAlpha = 0.6; spirales(q, T, -43, 5, '#2f2c20', 0.8); q.globalAlpha = 1; } });
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) met(p, ell(s * (7.8 + i * 4.2), -79.4 + j * 4.8, 1.3, 1.5), ['#d8b878', '#6a5630'], 1.3);
      met(p, ell(0, -53.6, 3.4, 3.4), ['#d8b878', '#7a6034'], 1.4);
      corde(p, 'M24 -92Q25 -70 30 -58M44 -92Q44 -70 42 -58', 0.9); boit(p, rond(23, -59, 24, 5.6, 2.4), ['#b07a48', '#5e3820'], 2.6); boit(p, ell(23.6, -56.2, 1.6, 2.8), ['#e6bf86', '#a5743c'], 1.4);
    });
  },
  bocal(g, V) {
    V(p => { boit(p, 'M-17 0q-2 -5 3 -7l3 -5h22l3 5q5 2 3 7l-6 0q0 -4 -4 -4h-14q-4 0 -4 4z', ['#8a4028', '#36120a'], 3); boit(p, rond(-15, -15, 30, 4, 1.6), ['#a5553a', '#4a1a0e'], 1.8); });
    const c = toile(g.cadre, g.e), G = c.createRadialGradient(-6, -46, 4, 0, -40, 31); G.addColorStop(0, 'rgba(214,240,240,.35)'); G.addColorStop(0.75, 'rgba(150,206,214,.42)'); G.addColorStop(1, 'rgba(70,130,150,.78)');
    c.save(); c.clip(new Path2D('M-15 -66C-34 -58 -34 -26 -13 -15H13C34 -26 34 -58 15 -66Q0 -70 -15 -66z')); c.fillStyle = G; c.fillRect(-40, -75, 80, 65);
    const W = c.createLinearGradient(0, -54, 0, -14); W.addColorStop(0, 'rgba(120,196,190,.55)'); W.addColorStop(1, 'rgba(32,104,112,.85)'); c.fillStyle = W; c.fillRect(-40, -54, 80, 44); c.fillStyle = 'rgba(214,240,232,.75)'; c.beginPath(); c.ellipse(0, -54, 28, 3.6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(120,190,186,.6)'; c.beginPath(); c.ellipse(0, -53.4, 25.6, 2.6, 0, 0, 7); c.fill();
    const r = alea(6); for (let i = 0; i < 34; i++) { const x = (r() + r() - 1) * 19, y = -16.6 - r() * 3.6; c.fillStyle = ['#e8dcc4', '#a8a498', '#c98a68', '#6f7a78', '#f4efe2'][i % 5]; c.beginPath(); c.ellipse(x, y, 1.6 + r(), 1.1 + r() * 0.6, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,50,50,.4)'; c.lineWidth = 0.25; c.stroke(); }
    for (const [x, h, k] of [[15, 27, 0.2], [18, 20, -0.25], [12, 18, 0.4], [-18, 22, -0.2], [-15, 15, 0.3]]) { brin(c, x, -18, -PI / 2 - x * 0.006, h, 1.5, '#2f7a4c', k); for (let i = 1; i < 6; i++) for (const s of [-1, 1]) brin(c, x + k * h * (i / 6) ** 2 * (x > 0 ? 1 : 1) * 0.6, -18 - h * i / 6, -PI / 2 + s * 0.9, 4.6 - i * 0.4, 1, i % 2 ? '#4e9a58' : '#7fc06c'); }
    c.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, 0, 0); g.restore();
    V(p => { p.trait('M-15 -66C-34 -58 -34 -26 -13 -15', 0.9, '#3f7f94', { eff: [0.1, 0.1] }); p.trait('M15 -66C34 -58 34 -26 13 -15', 1.2, '#2f6a80', { eff: [0.1, 0.1] }); p.trait('M-15 -66Q0 -62.6 15 -66', 1.3, '#dff4f6', { eff: [0, 0] }); p.trait('M-15 -66.4Q0 -70.6 15 -66.4', 0.8, '#6fa9b8', { eff: [0, 0] }); });
  },
  'bocal-reflet'(g) { calque2(g, g.cadre, c => { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineCap = 'round'; c.lineWidth = 2.6; c.stroke(new Path2D('M-24.6 -47Q-26 -38 -22 -31')); c.lineWidth = 1.2; c.stroke(new Path2D('M-19 -57Q-22 -53.4 -23.4 -51M25.6 -36Q24 -29 19.6 -24')); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(new Path2D('M-14 -62C-26 -56 -28 -32 -16 -22C-20 -36 -19 -52 -8 -62z')); }, 0.35); },
  narcisses(g, V) {
    const r = alea(8), T = tour([[-15, 34], [-9, 31], [-3, 22], [0, 21]]), F = [[-23, -50, 7.4], [-8, -64, 8], [10, -56, 7.6], [25, -47, 7], [0, -44, 6.6], [-15, -37, 6]];
    for (let i = 0; i < 26; i++) { const x = (i / 25 - 0.5) * 46 + (r() - 0.5) * 3, a = -PI / 2 + x * 0.018 + (r() - 0.5) * 0.3; lame(g, x, -13, a, 26 + r() * 24, 2.7, rampe(['#2c6a45', '#4a9156', '#7ab765', '#a8d47c'], r()), (r() - 0.5) * 0.4 + x * 0.006); }
    for (const [x, y] of F) lame(g, x * 0.62, -13, atan2(y + 13, x * 0.38), hypot(y + 13, x * 0.38), 1.7, '#6faf5a', 0);
    V(p => { mat(p, ell(0, -15, 34, 5.4), ['#dcebdc', '#9dbca8'], 1); mat(p, ell(0, -14.6, 31.6, 4.4), ['#5a5648', '#7a7464'], 1, { ombre: 0 }); for (let i = 0; i < 7; i++) mat(p, `M${-24 + i * 8 - 4} -12q0 -9 3.4 -13q1 3 1.6 0q3.6 5 3 13z`, ['#f3e6cc', '#a5764a'], 3.4); for (let i = 0; i < 40; i++) mat(p, ell((i % 20 - 9.5) * 2.9 + (i > 19 ? 1.4 : 0), -14.4 + (i > 19 ? 1.7 : 0) + 2 * Math.sqrt(1 - ((i % 20 - 9.5) / 10.4) ** 2), 1.9, 1.4), [['#f7f2e6', '#b8b2a2'], ['#d8cdb8', '#8c8068'], ['#e9d9c2', '#a5907a']][i % 3], 1.4, { ombre: 0.3 }); porcelaine(p, T, 1, -15, 0, q => { arc(q, T, -12, '#3f8062', 0.8); petales(q, T, -2, 8, 1); }, 9); });
    V(p => F.forEach(([x, y, R], i) => { fleur(p, x, y, R, ['#ffffff', '#cfdccb'], [[6, 0.56, 0.5]], { seed: i * 1.3, coeur: 0, ky: 0.9 }); mat(p, ell(x, y, R * 0.36, R * 0.33), ['#ffd84e', '#e08a12'], R * 0.2, { ombre: 0.4 }); mat(p, ell(x, y + 0.1, R * 0.2, R * 0.17), ['#c96a0c', '#f0a52a'], 1, { ombre: 0 }); }));
  },
  epouvantail(g, V) {
    const paille = (x, y, a, n, l, s) => { const r = alea(s); for (let i = 0; i < n; i++) brin(g, x + (r() - 0.5) * 6, y + (r() - 0.5) * 3, a + (r() - 0.5) * 0.9, l * (0.6 + r() * 0.6), 0.95, rampe(['#7d5520', '#b98a3a', '#e2bd66', '#f8e6a6'], r()), (r() - 0.5) * 0.5); };
    V(p => { boit(p, 'M-2.4 0L-1.8 -86h4L2.6 0z', BAMBOU, 2); for (const y of [-14, -30]) p.trait(`M-2.6 ${y}h5.4`, 0.8, '#6a4a1c'); boit(p, 'M-43 -66.6L43 -70v3.6L-43 -63z', BAMBOU, 1.6); });
    paille(-37, -63, 2.0, 30, 17, 3); paille(37, -66, 1.1, 30, 17, 4); paille(0, -34, PI / 2, 60, 18, 5); paille(-8, -34, 1.8, 24, 16, 6); paille(8, -34, 1.3, 24, 16, 7);
    V(p => {
      p.piece('M-7 -77Q-24 -74 -38 -71l-1.6 11Q-26 -58 -15 -57l-2 23Q0 -30 17 -34l-2 -24Q26 -60 39 -62l-1.4 -11Q22 -76 7 -77Q0 -73 -7 -77z', { m: 'lin', c: ['#4f76a8', '#33527f', '#22385c'], R: 8, cerne: 0.6, alb: q => { q.strokeStyle = 'rgba(16,28,54,.55)'; q.lineWidth = 0.5; for (const d of ['M-3 -74Q-2 -54 -6 -33', 'M-15 -57Q-14 -66 -19 -72', 'M15 -58Q14 -66 18 -73', 'M6 -60Q8 -48 7 -34', 'M-10 -50Q-10 -42 -12 -35']) q.stroke(new Path2D(d)); } });
      p.piece('M-7 -77L2 -58L-3 -33L-6.4 -33.6L-1.4 -58L-10 -76.4z', { m: 'lin', c: ['#e8ddc4', '#b3a27e'], R: 1.4, ombre: 0.25 }); p.piece('M7 -77L1 -62L3 -58L10 -76z', { m: 'lin', c: ['#e8ddc4', '#b3a27e'], R: 1.4, ombre: 0.25 });
      for (const [x, y, w, h, c] of [[7, -52, 8, 8, ['#c98a4a', '#8a5426']], [-28, -69, 7, 7, ['#b8584a', '#7a2c22']]]) { p.piece(rond(x, y, w, h, 0.6), { m: 'lin', c, R: 1, ombre: 0.2 }); q: for (let i = 0; i <= 3; i++) { p.trait(`M${x + i * w / 3} ${y - 0.9}v1.8M${x + i * w / 3} ${y + h - 0.9}v1.8`, 0.45, '#f4e8cf', { eff: [0, 0] }); } }
      corde(p, 'M-16.4 -42Q0 -38 16.4 -42', 1.4); corde(p, 'M4 -40l3 10M4 -40l-2 9', 0.9);
      p.piece('M-10 -88C-11 -79 -7 -73 0 -73S11 -79 10 -88C10 -98 -10 -98 -10 -88z', { m: 'lin', c: ['#f3dfb8', '#c79f68'], R: 8, cerne: 0.6 }); for (const s of [-1, 1]) { mat(p, ell(s * 3.8 , -86, 1.4, 1.7), ['#3a2a22', '#120a08'], 1); p.trait(`M${s * 2} -90.4q${s * 2} -1.4 ${s * 4} -.4`, 0.6, '#6a4326'); mat(p, ell(s * 6.2, -81.6, 2, 1.3), ['#f0a58c', '#e08a70'], 1.2, { cerne: 0, ombre: 0 }); } p.trait('M-4.4 -80.4Q0 -76.4 4.4 -80.4', 0.8, '#7a3a2a', { eff: [0.1, 0.1] }); for (const x of [-2.6, 0, 2.6]) p.trait(`M${x} ${-79.8 + (x ? 0 : 0.9)}v2.2`, 0.45, '#7a3a2a', { eff: [0, 0] });
      p.piece('M-8 -75Q0 -70 8 -75l3 4Q0 -64 -11 -71z', { m: 'soie', c: ['#e8503a', '#9a1c14'], R: 2.4 }); p.piece('M6 -71l7 13l-5 1l-6 -12z', { m: 'soie', c: ['#e8503a', '#9a1c14'], R: 2 });
      p.piece('M-24 -91Q-6 -112 0 -115Q6 -112 24 -91Q0 -83 -24 -91z', { m: 'lin', c: CHAUME, R: 7, cerne: 0.7, alb: q => { q.strokeStyle = 'rgba(110,74,24,.55)'; q.lineWidth = 0.45; for (let i = -9; i <= 9; i++) { q.beginPath(); q.moveTo(0, -115); q.quadraticCurveTo(i * 1.3, -100, i * 2.7, -87 - abs(i) * 0.36); q.stroke(); } for (const k of [0.4, 0.62, 0.84]) { q.beginPath(); q.moveTo(-24 * k, -115 + 24 * k); q.quadraticCurveTo(0, -115 + 33 * k, 24 * k, -115 + 24 * k); q.stroke(); } } });
    });
  },
  puits(g, V, neige) {
    const T = tour([[-31, 34], [-24, 35], [-4, 36], [0, 37]]);
    for (const s of [-1, 1]) bois(g, s * 30 - 2.4, -88, 4.8, 66, ['#2c1a10', '#573722', '#87603c', '#b98f60', '#e3c494'], { vert: true, seed: 3 + s });
    V(p => { boit(p, rond(-35, -88, 70, 4, 1), ['#9a6a40', '#4a2c18'], 2); boit(p, rond(-33, -66, 68, 5, 2.4), ['#a87a4c', '#553620'], 2.6); boit(p, 'M34 -66h3.6v11h7v3h-10.6z', ['#8a5c36', '#442816'], 1.4); for (let i = 0; i < 6; i++) corde(p, `M${-7 + i * 2.6} -67v7`, 1.9); corde(p, 'M1 -62V-46', 1.2);
      roc(p, ell(0, -31, 34, 8.4), [-34, -40, 68, 18], { R: 3, mousse: 0.4 }); mat(p, ell(0, -30.4, 27, 6), ['#16303a', '#27505a'], 2, { ombre: 0, alb: q => { q.fillStyle = 'rgba(190,226,226,.5)'; q.beginPath(); q.ellipse(-8, -28.6, 9, 1.2, 0, 0, 7); q.fill(); } });
      p.piece('M-6 -46h14l-2 12q-5 2 -10 0z', { m: 'bois', c: ['#a5764a', '#5a3820'], R: 5, cerne: 0.6, alb: q => { q.strokeStyle = '#4a4a48'; q.lineWidth = 1; for (const y of [-43, -37]) { q.beginPath(); q.moveTo(-8, y); q.quadraticCurveTo(1, y + 1.6, 10, y); q.stroke(); } } }); mat(p, ell(1, -46, 7, 1.7), ['#2c1a10', '#4a2c18'], 1, { ombre: 0 }); p.trait('M-6 -46Q1 -57 8 -46', 0.8, '#5a5a56', { eff: [0, 0] });
      // La margelle : dalles taillées, joints moussus
      p.piece('M-34 -31Q0 -14 34 -31L37 0Q0 9 -37 0z', { m: 'papier', c: ['#d2cdbd', '#a8a496', '#74736c'], R: 9, cerne: 0.5, amp: 1.2, rel: q => { mouches(q, [-37, -34, 74, 44], 3, ['#4a4a4a', '#b4b4b4'], 420, 1.2); q.strokeStyle = '#202020'; q.lineWidth = 0.9; for (const [y, dec] of [[-22, 0], [-11, 0.5]]) { arc(q, T, y, '#202020', 0.9); } for (const [a, b, o] of [[-31, -22, 0], [-22, -11, 0.5], [-11, 0, 0]]) for (let i = -3; i <= 3; i++) { const [x, y] = sur(T, (i + o) / 3.4, a), [u, v] = sur(T, (i + o) / 3.4, b); q.beginPath(); q.moveTo(x, y); q.lineTo(u, v); q.stroke(); } }, alb: q => { mouches(q, [-37, -34, 74, 44], 5, ['#5a5852', '#fbf7ea', '#8c8a80'], 480); mouches(q, [-37, -14, 74, 24], 8, ['#6f8a48', '#8fa85a', '#567038'], 90, 3); q.strokeStyle = 'rgba(52,58,44,.6)'; for (const y of [-22, -11]) arc(q, T, y, 'rgba(52,58,44,.6)', 0.6); for (const [a, b, o] of [[-31, -22, 0], [-22, -11, 0.5], [-11, 0, 0]]) for (let i = -3; i <= 3; i++) { const [x, y] = sur(T, (i + o) / 3.4, a), [u, v] = sur(T, (i + o) / 3.4, b); q.lineWidth = 0.6; q.beginPath(); q.moveTo(x, y); q.lineTo(u, v); q.stroke(); } } });
    });
    toit(g, { y: -88, w: 44, r: 27, h: 19, cs: TUILES.ardoise, neige, l: 5, seed: 6, pas: 3.1 });
    for (const [x, a, l] of [[-34, -1.9, 8], [-30, -1.4, 10], [33, -1.3, 9], [29, -1.7, 7], [-38, -2.3, 6], [38, -0.9, 7]]) lame(g, x, 2, a, l, 1.2, neige ? '#a9b48c' : '#5c9a48', 0.3);
  },
  guqin(g, V) {
    V(p => {
      for (const s of [-1, 1]) { boit(p, `M${s * 41} -28l${s * 4} 0l${s * 1} 28h${s * -6}l${s * -1} -16q${s * -2} -8 ${s * -8} -9z`, ['#8a4a2c', '#3c1a10'], 2.4); }
      boit(p, rond(-36, -11, 72, 2.6, 1), ['#7a4028', '#381810'], 1.4); boit(p, 'M-48 -30q-2 -4 2 -4.6h92q4 .6 2 4.6q-2 3 -5 2.6h-86q-3 .4 -5 -2.6z', ['#a5623c', '#5a2a18'], 2.2, { alb: q => { mouches(q, [-48, -36, 96, 10], 4, ['#3a160c', '#d89a68'], 120); } });
      // La cithare : laque noire brun-rouge, sept cordes, treize repères de nacre
      p.piece('M-40 -38Q-41 -46 -34 -47Q-24 -47.6 -18 -46.6Q-14 -44.8 -10 -46.4Q10 -47 24 -46Q27 -44.6 30 -46Q40 -46 41 -38Q0 -35.6 -40 -38z', { m: 'laque', c: ['#5a2a1e', '#2a120e', '#140a08'], R: 4, cerne: 0.6, alb: q => { for (let i = 0; i < 7; i++) { q.strokeStyle = `rgba(250,238,206,${0.9 - i * 0.05})`; q.lineWidth = 0.26; q.beginPath(); q.moveTo(-36, -44.4 + i * 0.86); q.lineTo(37, -44.6 + i * 0.92); q.stroke(); } for (let i = 0; i < 13; i++) { q.fillStyle = '#fff3d0'; q.beginPath(); q.arc(-30 + i * 4.6, -45.4, 0.62, 0, 7); q.fill(); } q.fillStyle = '#c79a5a'; q.fillRect(33.6, -46, 1.3, 9); } });
      for (const s of [0, 1, 2]) p.trait(`M${39 + s * 1.2} -39q${2 + s} 6 ${0.6 + s} 13`, 0.9, s % 2 ? '#e2604a' : '#c22f22', { eff: [0, 0.2] });
    });
  },
  camelia(g, V) {
    const r = alea(12), L = []; branche(g, [[0, 1, 4], [-2, -14, 3], [-10, -30, 1.6]], ['#2a1a14', '#553a2c', '#8a6a52'], 2, 0.8); branche(g, [[0, -10, 3], [9, -26, 2], [14, -40, 1]], ['#2a1a14', '#553a2c', '#8a6a52'], 3, 0.8);
    for (let i = 0; i < 190; i++) { const a = r() * 6.283, q = Math.sqrt(r()), x = cos(a) * q * 28, y = -32 + sin(a) * q * 26; L.push([y + r() * 8 - (1 - q) * 10, x, y, atan2(y + 26, x) + (r() - 0.5) * 1.3]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, x, y, a] of L) { const v = borne(0.5 - x / 90 - (y + 32) / 74 + (r() - 0.5) * 0.35); nervee(g, x, y, a, 10 + r() * 4, 5.4, rampe(CAMELIA, v), 2); }
    V(p => { [[-15, -40, 10.5, ['#f2554a', '#a81420']], [9, -30, 11, ['#ee4438', '#9c0f1c']], [2, -54, 9.6, ['#ff7a72', '#c22430']], [-10, -17, 8.4, ['#e63a34', '#8e0e1a']], [22, -46, 7.4, ['#ff8a80', '#cc3440']]].forEach(([x, y, R, c], i) => fleur(p, x, y, R, c, [[6, 0.56, 0.5], [6, 0.38, 0.42], [4, 0.2, 0.32]], { seed: i * 0.7, coeur: 0.24 })); });
    for (const [x, y] of [[-22, 1], [18, 2], [26, 0]]) { feuille(g, x, y, 0.2, 5, 3, '#c0262c'); feuille(g, x + 1, y - 0.5, 0.5, 3, 1.4, '#f0655c'); }
  },
  table(g, V) {
    const T = tour([[-20, 9], [-15, 12], [-9, 12.6], [-3, 11.4], [0, 9.6]]);
    V(p => {
      for (const x of [-48, 48]) p.dans(q => q.translate(x, 0), () => { roc(p, T.bande(-20, 0), [-14, -22, 28, 24], { R: 9, seed: 3 + x, alb: q => { arc(q, T, -17, 'rgba(60,58,52,.6)', 0.7); arc(q, T, -3.6, 'rgba(60,58,52,.6)', 0.7); q.strokeStyle = 'rgba(60,58,52,.55)'; q.lineWidth = 0.8; q.beginPath(); q.arc(0, -8, 3.6, 0, 7); q.moveTo(-6, -8); q.lineTo(-3.6, -8); q.moveTo(3.6, -8); q.lineTo(6, -8); q.stroke(); } }); roc(p, ell(0, -20, 9.2, 2.8), [-10, -24, 20, 8], { R: 1.6, mousse: 0, c: ['#e2dfd2', '#a5a398'] }); });
      const P = tour([[-26, 8], [-20, 9.4], [-10, 7.6], [-4, 11], [0, 14]]); roc(p, P.bande(-26, 0), [-15, -26, 30, 30], { R: 8, seed: 5 });
      roc(p, 'M-35 -31v3.6C-35 -18 35 -18 35 -27.4V-31z', [-36, -32, 72, 16], { R: 3, seed: 6 }); roc(p, ell(0, -31, 35, 8.4), [-36, -40, 72, 18], { R: 1.8, seed: 7, mousse: 0, c: ['#e6e2d4', '#b3b0a4'], alb: q => { q.strokeStyle = 'rgba(70,68,60,.5)'; q.lineWidth = 0.5; q.beginPath(); q.ellipse(0, -31, 30, 6.8, 0, 0, 7); q.stroke(); q.stroke(new Path2D('M-14 -34l10 1.6l4 -1.4M8 -27l8 -1.4')); } });
    });
  },
  the(g, V) {
    const T = tour([[-17, 5], [-14, 9.4], [-8, 11.6], [-3, 9], [0, 7]]), G = tour([[-7.4, 5], [-4, 4.4], [-1, 2.8], [0, 2.8]]);
    V(p => {
      boit(p, 'M-30 -1.6q0 -2 3 -2h54q3 0 3 2l-1 2.4h-58z', ['#9a5432', '#4a2012'], 1.4);
      p.dans(q => q.translate(-5, -2.6), () => { mat(p, 'M9 -11q6 0 8 -6l3 1q-2 9 -10 10z', ['#fdfdfb', '#b9c8d8'], 2); p.piece('M-9 -13.4q-9 -1 -9 5t9 4.4l0 -2.2q-6 .8 -6 -2.6t6 -2.4z', { m: 'laque', c: ['#ffffff', '#b9c8d8'], R: 1.2, cerne: 0.5 }); porcelaine(p, T, 2, -17, 0, rinceaux(T, 2, { y: -8.6, r: 4.4, pied: [-1.4, 3.4], lignes: [-14.4] }), 7); porcelaine(p, tour([[-21, 2], [-19, 5], [-16.6, 6.6]]), 2, -21, -16.6, q => { q.strokeStyle = '#1c4aa6'; q.lineWidth = 0.6; q.stroke(new Path2D('M-6 -17.4Q0 -16 6 -17.4')); }, 3); p.piece(ell(0, -22.2, 1.8, 1.7), { m: 'laque', c: ['#4a78cc', '#1c3f8e'], R: 1.6 }); });
      for (const x of [-24, 17, 25]) p.dans(q => q.translate(x, -2.4 + (x === 25 ? 0.8 : 0)), () => { porcelaine(p, G, 2, -7.4, 0, q => { arc(q, G, -5.6, '#1c4aa6', 0.6); q.fillStyle = '#2f66c4'; q.beginPath(); q.arc(0, -3, 1, 0, 7); q.fill(); }, 3); mat(p, ell(0, -7.4, 4.8, 1.3), ['#ffffff', '#dfe6ee'], 0.6, { ombre: 0 }); mat(p, ell(0, -7.2, 3.8, 0.9), ['#a8b04a', '#c9c862'], 0.5, { ombre: 0, cerne: 0.2 }); });
    });
  },
  lanterne(g, V, neige) {
    V(p => {
      const z = [-27, -78, 54, 80];
      roc(p, 'M-19 0q-1 -5 3 -6h32q4 1 3 6z', z, { R: 3, seed: 2, mousse: 2 }); roc(p, 'M-12 -5.4q1 -5 5 -5.6h14q4 .6 5 5.6z', z, { R: 3, seed: 3 });
      roc(p, 'M-5.4 -10.6Q-4 -24 -5 -37h10Q4 -24 5.4 -10.6z', z, { R: 4.4, seed: 4 }); roc(p, rond(-6.6, -26, 13.2, 3, 1.2), z, { R: 1.4, seed: 5, mousse: 0 });
      roc(p, 'M-7 -36.6h14l8 -5.6h-30z', z, { R: 2.6, seed: 6 }); roc(p, rond(-16, -44.6, 32, 3.4, 1), z, { R: 1.6, seed: 7, mousse: 0.4 });
      roc(p, 'M-12 -44.6V-60h24v15.4z', z, { R: 4, seed: 8, mousse: 0.3 });
      // Le chapeau : quatre pans aux coins relevés, puis le bouton de lotus
      roc(p, 'M-25 -60.6q-3 -2 -2 -4.6q5 1 9 -2q7 -6 12 -9h12q5 3 12 9q4 3 9 2q1 2.6 -2 4.6q-25 4 -50 0z', z, { R: 5, seed: 9, mousse: 2, alb: q => { q.strokeStyle = 'rgba(60,58,50,.45)'; q.lineWidth = 0.7; q.stroke(new Path2D('M-6 -76Q-9 -66 -17 -59M6 -76Q9 -66 17 -59')); } });
      if (!neige) { roc(p, rond(-4.4, -79, 8.8, 3, 1.2), z, { R: 1.4, seed: 10, mousse: 0 }); roc(p, 'M0 -90q-6 6 -4.6 10h9.2q1.4 -4 -4.6 -10z', z, { R: 3.6, seed: 11, mousse: 0 }); } else roc(p, 'M0 -90q-6 6 -4.6 13h9.2q1.4 -7 -4.6 -13z', z, { R: 3.6, seed: 11, mousse: 0 });
    });
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(new Path2D(rond(-7, -57, 14, 11, 1.4))); g.restore();
    V(p => { for (const d of ['M0 -57V-46', 'M-7 -51.6H7']) p.trait(d, 1.5, '#7f7e76', { eff: [0, 0] }); p.trait(rond(-7, -57, 14, 11, 1.4).replace('z', ''), 0.8, '#4c4a44', { eff: [0, 0] }); });
    if (neige) { neigeSur(g, [[-24, -66, 0.4], [-12, -71], [0, -78, 1.4], [12, -71], [24, -66, 0.4]], 5); neigeSur(g, [[-3, -90.4, 0.6], [3, -89.4, 0.6]], 3.4); neigeSur(g, [[-15, -45.4, 0.5], [0, -45.6], [15, -45.4, 0.5]], 1.8); }
  },
  palissade(g, V, neige) {
    const r = alea(5), P = [];
    for (let i = 0; i < 17; i++) P.push([-78 + i * 9.75 + (r() - 0.5) * 1.4, -50 - r() * 6, 6.4 + r() * 1.2, r()]);
    V(p => {
      for (const y of [-19, -40]) boit(p, rond(-83, y - 2.8, 166, 5, 2.4), ['#b08a48', '#5f4218'], 2.4);
      P.forEach(([x, h, w, t], i) => {
        const c = [mele(mele('#e4cc84', '#a9b86a', t * 0.7), '#ffffff', 0.05), mele('#8f6c30', '#5d7434', t * 0.6)];
        p.piece(`M${x - w / 2} 0L${x - w / 2 + 0.3} ${h}q${w / 2 - 0.3} -2 ${w - 0.6} 0L${x + w / 2} 0z`, { m: 'bois', c, R: 3.2, cerne: 0.7, graine: i, alb: q => { for (const k of [0.24, 0.55, 0.84]) { const y = h * (k + (t - 0.5) * 0.12); q.fillStyle = 'rgba(80,56,20,.75)'; q.fillRect(x - w, y, 2 * w, 0.8); q.fillStyle = 'rgba(255,246,206,.6)'; q.fillRect(x - w, y + 0.9, 2 * w, 0.7); } } });
        mat(p, ell(x, h, w / 2 - 0.3, 1.3), ['#f0dfae', '#c8a860'], 1, { ombre: 0 }); mat(p, ell(x, h + 0.1, w / 4, 0.6), ['#6a4a20', '#8a642c'], 0.6, { ombre: 0, cerne: 0 });
      });
      for (const y of [-19, -40]) { boit(p, rond(-84, y - 2, 168, 4.2, 2), ['#d8b468', '#7f5c26'], 2); for (const [i, [x]] of P.entries()) if (i % 2 === (y === -19 ? 0 : 1)) { ligature(p, x, y, 6); } }
    });
    if (neige) for (const [x, h, w] of P) neigeSur(g, [[x - w * 0.4, h - 0.4, 0.6], [x, h - 1.6], [x + w * 0.4, h - 0.4, 0.6]], 3); else for (let i = 0; i < 22; i++) lame(g, -80 + i * 7.6 + r() * 4, 2, -PI / 2 + (r() - 0.5), 6 + r() * 6, 1, rampe(['#3c7a3c', '#6aa650', '#a5cf68'], r()), 0.3);
  },
  chrysanthemes(g, V, s) {
    const T = tour([[-24, 16], [-21, 14.6], [-10, 13], [0, 10]]), r = alea(6), aut = s === 'automne';
    const pompon = (x, y, R, cs, seed) => { const q = alea(seed); feuille(g, x, y + R * 0.2, 0, R * 1.9, R * 1.5, eclat(cs[0], 0.7), 0.5); for (const [n, d, l] of [[24, 0.72, 0.62], [22, 0.56, 0.56], [18, 0.4, 0.48], [14, 0.24, 0.4], [9, 0.1, 0.3]]) for (let i = 0; i < n; i++) { const a = (i + q() * 0.5) * 2 * PI / n, X = x + cos(a) * R * d, Y = y + sin(a) * R * d * 0.86, L = R * l * (0.85 + q() * 0.3), v = borne(0.92 - d * 0.62 - 0.22 * sin(a) - 0.1 * cos(a) + (q() - 0.5) * 0.16), t = a + (q() - 0.5) * 0.5; feuille(g, X, Y, t, L * 1.08, R * 0.2, eclat(rampe(cs, v), 0.55)); feuille(g, X, Y, t, L, R * 0.145, rampe(cs, v)); } };
    const JAUNE = ['#b3650c', '#e59a16', '#ffcb34', '#ffe682', '#fffbd2'], ROUX = ['#8e2a10', '#cf5420', '#f58a3c', '#ffbd78', '#ffe9c4'], ROSE = ['#9c3a68', '#cf6c98', '#efa0c0', '#ffd0e0', '#fff4f8'];
    for (const [x, F] of [[-22, [[-9, -46, 8.4], [8, -50, 9], [0, -37, 7.6]]], [22, [[-8, -50, 9], [9, -45, 8.4], [1, -37, 7.4]]]]) {
      for (const [u, v] of F) lame(g, x + u * 0.2, -22, atan2(v + 22, u * 0.8), hypot(v + 22, u * 0.8), 1.5, '#4e8a3e', 0);
      for (let i = 0; i < 26; i++) { const a = r() * PI + PI, q = 4 + r() * 11; nervee(g, x + cos(a) * q, -25 + sin(a) * q * 0.9, a + (r() - 0.5) * 0.9, 7 + r() * 3, 4.4, rampe(['#1c4a30', '#34703c', '#5c9a48', '#9cc866'], r()), 1); }
      F.forEach(([u, v, R], i) => pompon(x + u, v, R, x < 0 ? JAUNE : aut ? ROUX : ROSE, i + x));
      V(p => p.dans(q => q.translate(x, 0), () => { porcelaine(p, T, 2, -24, 0, rinceaux(T, 2, { y: -11, r: 4.6, lignes: [-20.4, -2.6] }), 8); }));
    }
  },
  pivoines(g, V, s) {
    const r = alea(9);
    if (s === 'hiver') { for (const [x, a, h] of [[-26, -0.3, 26], [-12, -0.12, 34], [2, 0.05, 30], [14, 0.2, 34], [28, 0.34, 25]]) { branche(g, [[x * 0.4, 1, 2.6], [x * 0.7, -h * 0.5, 2], [x, -h, 0.9]], ['#2a1a14', '#5e4232', '#94735a', '#c4a488'], x, 0.8); branche(g, [[x * 0.72, -h * 0.55, 1.4], [x * 0.72 + a * 26, -h * 0.86, 0.6]], ['#2a1a14', '#5e4232', '#94735a'], x + 2, 0.5); neigeSur(g, [[x * 0.68 - 1, -h * 0.52 - 1.4, 0.7], [x * 0.68 + 1.4, -h * 0.55 - 1.4, 0.5]], 2.6); feuille(g, x, -h - 1.6, -PI / 2, 4.4, 2.4, '#b05a5a'); } neigeSur(g, [[-34, 1, 0.5], [-10, 0.4], [16, 0.6], [34, 1.2, 0.4]], 4); return; }
    const cs = s === 'automne' ? ['#5e2417', '#97401f', '#cc7030', '#eaa752', '#f9e0a0'] : ['#12402b', '#27673c', '#4a9247', '#84ba58', '#d3e898'], L = [];
    for (let i = 0; i < 34; i++) L.push([4 + r() * 3, (r() * 2 - 1) * 34, 1 - r() * 3, -PI / 2 + (r() - 0.5) * 2.2]);
    for (let i = 0; i < 150; i++) { const a = r() * PI, q = Math.sqrt(r()), x = cos(a) * q * 43, y = -4 - sin(a) * q * 38; L.push([y + r() * 7, x, y, -PI / 2 + x * 0.03 + (r() - 0.5) * 1.6]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, x, y, a] of L) { const c = rampe(cs, borne(0.46 - x / 130 - (y + 20) / 60 + (r() - 0.5) * 0.36)); for (const d of [-0.62, 0.62, 0]) nervee(g, x, y, a + d, d ? 10 : 12.6, 4.4, c, 2); }
    if (s === 'automne') return;
    V(p => { [[-24, -34, 12, ['#ff93b4', '#c42a5e']], [20, -40, 13, ['#ffe4ee', '#ee8fb2']], [-2, -20, 12, ['#ee5f8a', '#9a1746']], [-3, -48, 8.6, ['#ffb3ca', '#d84a7c']], [36, -20, 8.4, ['#ff93b4', '#c42a5e']]].forEach(([x, y, R, c], i) => fleur(p, x, y, R, c, [[9, 0.66, 0.42], [8, 0.48, 0.38], [7, 0.31, 0.32], [5, 0.15, 0.24]], { seed: i * 0.9, coeur: 0.2 })); });
  },
  barque(g, V) {
    V(p => {
      mat(p, 'M-50 -13Q-24 -5 0 -5T50 -13L42 -6H-42z', ['#3a2014', '#1c0e08'], 3, { ombre: 0 });
      for (const x of [-26, 18]) boit(p, `M${x} -12.4h16l-1 5h-14z`, ['#a5764a', '#5a3820'], 2);
      // Le vieux pêcheur, sa cape de paille et son chapeau de bambou
      p.piece('M-20 -8Q-19 -32 -6 -42Q0 -44 6 -41Q17 -32 17 -9Q-2 -4 -20 -8z', { m: 'lin', c: ['#c9a25c', '#8a6430', '#5a3c1a'], R: 9, cerne: 0.6, alb: q => { const r = alea(3); q.lineCap = 'round'; for (let i = 0; i < 230; i++) { const u = r() * 2 - 1, v = r(), x = -1 + u * (6 + 14 * v), y = -42 + v * 30; q.strokeStyle = ['#e8cc8a', '#6a4a20', '#b08a48'][i % 3]; q.globalAlpha = 0.65; q.lineWidth = 0.5; q.beginPath(); q.moveTo(x, y); q.lineTo(x + u * 2.4, y + 6); q.stroke(); } q.globalAlpha = 1; } });
      p.trait('M-15 -25Q-1 -20 13 -26', 0.9, '#5a3c1a'); mat(p, 'M8 -31Q18 -30 24 -30.4l1 3.4Q16 -24 6 -25z', ['#4f76a8', '#2c466e'], 2.4); mat(p, ell(26, -28.8, 2.5, 2.2), ['#f0c49c', '#b8835c'], 2);
      mat(p, 'M-7 -47q0 9 6 10.4q7 -1 7 -10.4z', ['#f4cda6', '#c08a62'], 4); p.piece('M-3 -41.6q2 9 4.6 11.6q3 -3 3.4 -11.4q-4 2.4 -8 -.2z', { m: 'poil', c: ['#f6f4ee', '#c9c5bc'], R: 2, dens: 14, long: 3, sens: () => [0.1, 1] }); mat(p, ell(2.6, -44.4, 0.6, 0.8), ['#2a1a14', '#2a1a14'], 0.6, { ombre: 0 });
      p.piece('M-24 -46.6Q-5 -60 -1 -64Q3 -60 22 -46.6Q-1 -40 -24 -46.6z', { m: 'lin', c: CHAUME, R: 7, cerne: 0.7, alb: q => { q.strokeStyle = 'rgba(110,74,24,.55)'; q.lineWidth = 0.42; for (let i = -9; i <= 9; i++) { q.beginPath(); q.moveTo(-1, -64); q.quadraticCurveTo(-1 + i * 1.2, -54, -1 + i * 2.5, -43 - abs(i) * 0.3); q.stroke(); } for (const k of [0.4, 0.62, 0.84]) { q.beginPath(); q.moveTo(-1 - 23 * k, -64 + 17.4 * k); q.quadraticCurveTo(-1, -64 + 25 * k, -1 + 23 * k, -64 + 17.4 * k); q.stroke(); } } });
      p.trait('M14 -20L64 -76', 1.7, '#5a3c1a', { eff: [0, 0.4] }); p.trait('M14 -20.4L64 -76.4', 0.8, '#cfa45c', { eff: [0, 0.4] });
      p.piece('M-57 -17Q-30 -6 0 -6T57 -18Q53 -6 44 0Q22 6 0 6T-44 1Q-53 -6 -57 -17z', { m: 'bois', c: ['#a8744a', '#6f4526', '#3c2212'], R: 7, cerne: 0.7, alb: q => { q.lineWidth = 0.6; for (const k of [3.4, 7, 10.4]) { q.strokeStyle = 'rgba(40,20,8,.6)'; q.stroke(new Path2D(`M-56 ${-17 + k}Q-30 ${-6 + k} 0 ${-6 + k}T56 ${-18 + k}`)); q.strokeStyle = 'rgba(240,206,156,.35)'; q.stroke(new Path2D(`M-56 ${-16.3 + k}Q-30 ${-5.3 + k} 0 ${-5.3 + k}T56 ${-17.3 + k}`)); } } });
      p.trait('M-57 -17Q-30 -6 0 -6T57 -18', 1.7, '#d8a870', { eff: [0.05, 0.05] }); for (const s of [-1, 1]) boit(p, `M${s * 57} -18.4q${s * 5} -3 ${s * 6} -7q${s * -5} 0 ${s * -10} 5z`, ['#a8744a', '#4a2a16'], 2);
      // Un panier de poissons à l'avant
      p.piece('M-44 -20q8 3 17 1l-1 9q-7 2 -14 0z', { m: 'lin', c: ['#d8b468', '#8a6228'], R: 4, cerne: 0.6 }); mat(p, ell(-35.6, -19.6, 8.4, 2), ['#5a3c1a', '#7a5626'], 1, { ombre: 0 }); for (const [x, a] of [[-38, -0.3], [-33, 0.2]]) p.dans(q => { q.translate(x, -20.4); q.rotate(a); }, () => mat(p, 'M-6 0Q-1 -3 4 0l3 -2v4l-3 -2Q-1 3 -6 0z', ['#dfe8ea', '#7f97a2'], 1.6));
    });
  },
  lampions(g, V) {
    V(p => {
      for (const s of [-1, 1]) { roc(p, rond(s * 60 - 6, -5, 12, 6, 2), [s * 60 - 6, -5, 12, 7], { R: 2.4, mousse: 1 }); boit(p, `M${s * 60 - 2.6} -100h5.2l.6 96h-6.4z`, ['#b8402c', '#62160e'], 2.8); met(p, rond(s * 60 - 3.6, -14, 7.2, 3, 1), OR, 1.4); met(p, rond(s * 60 - 3.6, -100, 7.2, 3.4, 1), OR, 1.4); met(p, `M${s * 60 - 3} -101q-2 -6 3 -9q5 3 3 9z`, OR, 2.6); }
      corde(p, 'M-58 -95Q0 -69 58 -95', 1.1, '#c23a28');
    });
  },
  lampion(g, V, allume) {
    const T = tour([[-14, 7], [-9, 12], [0, 13.6], [9, 12], [14, 7]]), c = allume ? ['#ffc45a', '#ff9a34', '#ee5a22'] : ['#ee4a34', '#cf2a1e', '#8c120e'];
    V(p => {
      corde(p, 'M0 -26V-16', 0.8, '#d23a28'); p.piece(T.bande(-14, 13), { m: 'soie', c, R: 11, cerne: allume ? 0.25 : 0.5, contraste: allume ? 0.4 : 1, alb: q => { q.lineWidth = 0.55; for (const a of [-0.86, -0.66, -0.42, -0.14, 0.14, 0.42, 0.66, 0.86]) { q.strokeStyle = allume ? 'rgba(190,50,16,.6)' : 'rgba(96,10,8,.6)'; q.beginPath(); for (let y = -14; y <= 14; y += 2) q[y > -14 ? 'lineTo' : 'moveTo'](T.w(y) * sin(a * 1.5), y); q.stroke(); } if (allume) { const G = q.createRadialGradient(0, 2, 1, 0, 1, 12); G.addColorStop(0, 'rgba(255,248,206,.95)'); G.addColorStop(1, 'rgba(255,200,90,0)'); q.fillStyle = G; q.fillRect(-16, -16, 32, 32); } } });
      for (const y of [-16.4, 13]) met(p, rond(-7.6, y, 15.2, 3.4, 1.2), OR, 1.5);
      p.trait('M0 16V21', 0.8, '#c22f22', { eff: [0, 0] }); met(p, ell(0, 21.6, 1.7, 1.7), OR, 1.4); for (let i = -3; i <= 3; i++) p.trait(`M${i * 0.4} 23Q${i * 0.9} 30 ${i * 0.95} 36`, 0.7, i % 2 ? '#e8503a' : '#b3221a', { eff: [0, 0.15] });
    });
  },
  glycine(g, V, neige) {
    const B = ['#2f1d12', '#5e3e28', '#8c6644', '#bd9568', '#e6c99c'];
    for (const s of [-1, 1]) bois(g, s * 55 - 3.2, -108, 6.4, 108, B, { vert: true, seed: 4 + s });
    V(p => { for (const s of [-1, 1]) { roc(p, rond(s * 55 - 7, -6, 14, 7, 2), [s * 55 - 7, -6, 14, 7], { R: 2.6 }); boit(p, `M${s * 52} -104h${s * -20}q${s * 14} 4 ${s * 20} 20z`, ['#a8784c', '#553620'], 2.4); } for (const x of [-60, -36, -12, 12, 36, 60]) boit(p, `M${x - 2.6} -121q2.6 -2 5.2 0v13h-5.2z`, ['#b98a5a', '#5e3e24'], 2); boit(p, 'M-71 -114q0 -2 3 -2h136q3 0 3 2l-2 6h-138z', ['#b98a5a', '#66442a'], 2.6); });
    for (const s of [-1, 1]) { branche(g, [[s * 64, 1, 5], [s * 53, -18, 4.2], [s * 59, -38, 4], [s * 51, -60, 3.6], [s * 59, -82, 3], [s * 50, -100, 2.6], [s * 30, -112, 1.6]], ['#33241a', '#62493a', '#957861', '#c9ac90'], 6 + s, 1.2); }
    if (neige) { neigeSur(g, [[-69, -117, 0.6], [-30, -118], [10, -117.4], [69, -117, 0.6]], 4); for (const x of [-60, -36, -12, 12, 36, 60]) neigeSur(g, [[x - 2, -122, 0.7], [x + 2, -122, 0.7]], 4); }
  },
  'glycine-fleurs'(g, V, s) {
    const r = alea(14), cs = { printemps: ['#3f7a35', '#6ba643', '#a3cf58', '#dcf09a'], ete: ['#1f5530', '#377d3c', '#69a849', '#b2d670'], automne: ['#96601a', '#cf952a', '#f0c545', '#fdeb9c'] }[s];
    if (s !== 'automne') [-62, -52, -41, -30, -18, -7, 5, 16, 28, 39, 50, 61].forEach((x, i) => {
      const L = s === 'ete' ? 13 + r() * 8 : 27 + r() * 16, y0 = -110 + r() * 4, n = round(L * 5);
      for (let k = 0; k < n; k++) { const t = k / n, w = 5.6 * (1 - t) ** 0.8 + 0.7, X = x + (r() + r() - 1) * w + sin(t * 3 + i) * 1.4, Y = y0 + t * L, v = borne(0.28 + r() * 0.5 - (X - x) / w * 0.16), c = rampe(['#4b2a86', '#7748bb', '#a582e2', '#d2bdf7', '#f6eeff'], v); feuille(g, X, Y, r() * 3, 3.5, 2.6, eclat(c, 0.66)); feuille(g, X - 0.2, Y - 0.3, r() * 3, 2.8, 2.1, c); if (k % 5 === 0) feuille(g, X, Y, 1, 1.1, 0.8, '#ffe9a0'); }
    });
    for (let i = 0; i < 190; i++) { const x = (r() * 2 - 1) * 72, y = -116 + (r() + r() - 1) * 7, a = PI / 2 + (r() - 0.5) * 2.6; nervee(g, x, y, a, 7.6 + r() * 3, 3, rampe(cs, borne(0.5 - (y + 116) / 22 + (r() - 0.5) * 0.5)), 1); }
    if (s === 'automne') for (let i = 0; i < 26; i++) nervee(g, (r() * 2 - 1) * 66, -108 + r() * 8, PI / 2 + (r() - 0.5), 8, 3, rampe(cs, r()), 1);
  },
  cage(g, V) {
    V(p => {
      boit(p, 'M-37 0q1 -6 8 -6.4h8q7 .4 8 6.4z', ['#8e4a2c', '#40180e'], 3); boit(p, 'M-27.4 -5L-26.6 -128q0 -13 14 -13.4h8q5 .4 5 5t-4.4 4.4q-1 -4 -5 -4h-3q-8 .4 -8.4 8L-22.6 -5z', ['#a85c38', '#5a2816'], 2.4); met(p, rond(-29, -14, 8, 3, 1), OR, 1.4);
      p.trait('M0 -133V-124', 1, '#8a6420', { eff: [0, 0] }); met(p, anneau(0, -122.6, 3.4, 1.1), OR, 1);
      // Le fond, les barreaux de bambou, les cercles et le dôme
      const x0 = a => 18.4 * sin(a * 1.5); for (const k of [0, 1]) for (const a of k ? [-1, -0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78, 1] : [-0.9, -0.62, -0.36, -0.1, 0.14, 0.4, 0.66, 0.9]) p.trait(`M${x0(a)} -60V-99Q${x0(a) * 0.94} -114 0 -119`, k ? 0.95 : 0.6, k ? '#8a6228' : '#a58850', { eff: [0, 0] });
      for (const a of [-1, -0.52, 0, 0.52]) p.trait(`M${x0(a) - 0.25} -60V-99`, 0.35, '#f3dc9c', { eff: [0, 0] });
      for (const y of [-99, -80]) { p.trait(`M-18.6 ${y}Q0 ${y + 5} 18.6 ${y}`, 1.5, '#7a5420', { eff: [0, 0] }); p.trait(`M-18.6 ${y - 0.4}Q0 ${y + 4.6} 18.6 ${y - 0.4}`, 0.5, '#e8cc88', { eff: [0, 0] }); }
      met(p, 'M-5 -117q5 -6 10 0q-5 2.4 -10 0z', OR, 2); p.trait('M-13 -65.4H14', 1.6, '#7a4a24', { eff: [0, 0] });
      porcelaine(p, tour([[-65, 4], [-62, 4], [-59, 2.6]]), 2, -65, -59, null, 3);
      boit(p, 'M-20 -60Q0 -54 20 -60l-.6 5Q0 -48.6 -19.4 -55z', ['#a85c38', '#54240f'], 2.4, { alb: q => { q.strokeStyle = '#e8b54a'; q.lineWidth = 0.7; q.stroke(new Path2D('M-19 -57.2Q0 -51.2 19 -57.2')); } }); p.piece('M-1.4 -51.6h2.8l1 12q-2.4 2 -4.8 0z', { m: 'soie', c: ['#ee4a34', '#a01a12'], R: 1.6 });
    });
  },
  bonsai(g, V, neige) {
    V(p => { boit(p, rond(-31, -22, 62, 4.6, 1.6), ['#9a4a30', '#481a10'], 2.2); for (const s of [-1, 1]) boit(p, `M${s * 28} -18q${s * 3} 8 ${s * 1} 18h${s * -5}q${s * 1} -10 ${s * -5} -14q${s * 6} 0 ${s * 9} -4z`, ['#8e3e28', '#3c130b'], 2.2); });
    const E1 = ['#2a1912', '#573a2a', '#8c6650', '#c39f82'];
    V(p => { p.piece('M-24 -40h48q2 0 1.6 2.4l-4 13.4q-.8 2 -3 2h-37.2q-2.2 0 -3 -2l-4 -13.4q-.4 -2.4 1.6 -2.4z', { m: 'laque', c: ['#4a86b8', '#23517f', '#12304f'], R: 5, cerne: 0.6, alb: q => { q.strokeStyle = 'rgba(214,232,240,.7)'; q.lineWidth = 0.6; q.strokeRect(-17, -35, 34, 9); q.lineWidth = 0.7; for (const x of [-9, 0, 9]) { q.beginPath(); q.arc(x, -30.4, 2.2, 0.4, 5.6); q.stroke(); } } }); mat(p, ell(0, -40, 23, 3), ['#6a7a3a', '#47552a'], 1.6, { ombre: 0 }); });
    pierre(g, 13, -44, 6, { h: 0.9, seed: 5, ombre: 0, neige, mousse: 0.4 });
    branche(g, [[-6, -39, 7], [-9, -50, 5.4], [0, -60, 4.6], [8, -70, 3.6], [2, -82, 2.4], [4, -90, 1.2]], E1, 3, 1.4); branche(g, [[-5, -54, 3.4], [-16, -61, 2.6], [-24, -66, 1.2]], E1, 5, 1); branche(g, [[6, -67, 3], [16, -68, 2], [25, -73, 1]], E1, 7, 1);
    plateau(g, [[-22, -68, 12.5], [-13, -64, 8]], SAPIN, 4, neige); plateau(g, [[23, -75, 11.5], [14, -71, 7]], SAPIN, 6, neige); plateau(g, [[2, -92, 11.5], [-6, -84, 8.4], [9, -86, 7.4]], SAPIN, 8, neige);
  },
  orchidee(g, V) {
    const T = tour([[-26, 18], [-22, 16.4], [-10, 14], [0, 11]]), r = alea(5), V2 = ['#1c5234', '#2f7a45', '#5aa552', '#a5d070'];
    for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, a = -PI / 2 + s * (0.16 + r() * 0.8); lame(g, (r() - 0.5) * 12, -23, a, 27 + r() * 20, 2.6, rampe(V2, r()), s * (0.35 + r() * 0.6)); }
    const F = [[15, -66], [8, -58], [21, -57], [-14, -60], [-7, -51], [-20, -50], [13, -47]];
    branche(g, [[1, -23, 1.5], [4, -44, 1.3], [12, -60, 1], [19, -69, 0.6]], ['#35602c', '#6b9a48', '#a5cc74'], 2, 0.2); branche(g, [[-1, -23, 1.5], [-4, -40, 1.3], [-12, -56, 1], [-19, -61, 0.6]], ['#35602c', '#6b9a48', '#a5cc74'], 3, 0.2);
    V(p => { F.forEach(([x, y], i) => { for (const [a, l, w] of [[-1.57, 8, 4], [0.5, 7.6, 3.6], [2.64, 7.6, 3.6], [-0.5, 7.4, 5], [-2.64, 7.4, 5]]) p.dans(q => { q.translate(x, y); q.rotate(a + 0.1 * (i % 3 - 1)); }, () => mat(p, `M0 0Q${l * 0.4} ${-w * 0.8} ${l} 0Q${l * 0.4} ${w * 0.8} 0 0z`, ['#fdf4ff', '#dca4ea'], 2.4, { cerne: 0.4, ombre: 0.25, alb: q => { q.strokeStyle = 'rgba(168,70,190,.55)'; q.lineWidth = 0.28; for (const k of [-0.7, 0, 0.7]) q.stroke(new Path2D(`M0 0Q${l * 0.5} ${k * w * 0.5} ${l * 0.9} 0`)); } })); mat(p, `M${x - 2} ${y + 0.4}q-1.6 5 2 6q3.6 -1 2 -6q-2 -1.6 -4 0z`, ['#ee7ac8', '#a02a8c'], 2); mat(p, ell(x, y + 0.6, 1, 1), ['#fff2a8', '#e8b02c'], 0.8); }); porcelaine(p, T, 2, -26, 0, rinceaux(T, 2, { y: -11.6, r: 5.4, lignes: [-21.6, -3] }), 9); });
  },
  balancoire(g, V, neige) {
    V(p => {
      for (const s of [-1, 1]) { p.dans(q => q.translate(s * 2, 0), () => { boit(p, `M${s * 29} -100h${s * 4}L${s * 26} 0h${s * -5}z`, ['#8e2a1c', '#48100a'], 2.4); }); boit(p, `M${s * 30} -104h${s * 5.4}L${s * 43} 0h${s * -6}z`, ['#c94630', '#6e1a10'], 2.8); boit(p, `M${s * 26} -34L${s * 39.6} -36v3.4L${s * 26} -30.6z`, ['#a83424', '#54120b'], 1.6); met(p, rond(s * 40 - 5, -4, 10, 4.4, 1.2), OR, 1.6); }
      boit(p, 'M-44 -110q4 5 10 4h68q6 1 10 -4q0 9 -8 11h-72q-8 -2 -8 -11z', ['#d8543a', '#7a1e12'], 3, { alb: q => { q.strokeStyle = '#f0c04c'; q.lineWidth = 0.9; q.stroke(new Path2D('M-34 -101.6H34')); for (const x of [-24, 0, 24]) { q.fillStyle = '#f0c04c'; q.beginPath(); q.ellipse(x, -103, 3, 1, 0, 0, 7); q.fill(); } } });
      for (const s of [-1, 1]) { met(p, `M${s * 41} -108q${s * 6} -4 ${s * 7} -9q${s * -7} -1 ${s * -10} 7z`, OR, 2); p.piece(`M${s * 38} -98q${s * 5} 12 ${s * 1} 24q${s * 5} -4 ${s * 6} -10q${s * 1} -9 ${s * -4} -15z`, { m: 'soie', c: ['#ffd46a', '#d8922a'], R: 1.8 }); }
    });
    if (neige) neigeSur(g, [[-40, -108.6, 0.5], [-20, -107.4], [20, -107.4], [40, -108.6, 0.5]], 4);
  },
  'balancoire-siege'(g, V) { V(p => { for (const s of [-1, 1]) corde(p, `M${s * 12.5} 0V74`, 1.5); boit(p, 'M-18 73q0 -1.6 2 -1.6h32q2 0 2 1.6l-1 5h-34z', ['#c48a54', '#6e4424'], 2); for (const s of [-1, 1]) p.trait(`M${s * 12.5 - 2} 73l4 3.4M${s * 12.5 + 2} 73l-4 3.4`, 0.9, '#8a642c', { eff: [0, 0] }); }); },
  encens(g, V) {
    const T = tour([[-33, 25], [-29, 23.4], [-20, 24.6], [-11, 17]]);
    V(p => {
      for (const [x, h] of [[-3, -56], [1, -60], [5, -55]]) { p.trait(`M${x * 0.6} -32L${x} ${h}`, 1.1, '#8e3a22', { eff: [0, 0] }); mat(p, ell(x, h, 0.9, 1.3), ['#ffd27a', '#ff6a2a'], 0.8, { ombre: 0, cerne: 0 }); }
      met(p, 'M-2.6 -14q-3 9 -4 14h13q-1 -5 -4 -14z', ['#a8824a', '#4a3418'], 3);
      for (const s of [-1, 1]) met(p, `M${s * 18 - 5} -34v-8q0 -4 4 -4h2q4 0 4 4v8h-3v-7q0 -1.6 -1.6 -1.6h-.8q-1.6 0 -1.6 1.6v7z`, BRONZE, 1.8);
      p.piece(T.bande(-33, -9), { m: 'or', c: ['#d8ac64', '#9a7238', '#54401f'], R: 10, cerne: 0.7, amp: 1.1, rel: q => { spirales(q, T, -28, 4, '#404040', 0.7); masque(q, -17.6, 0.78, '#3a3a3a', 1); }, alb: q => { q.globalAlpha = 0.7; spirales(q, T, -28, 4, '#33443a', 0.6); masque(q, -17.6, 0.78, '#33352a', 0.9); q.globalAlpha = 1; mouches(q, [-26, -34, 52, 30], 5, ['#5f9a82', '#4a7a68'], 110, 1.6); } });
      met(p, ell(0, -33, 26, 5), BRONZE, 1.8); mat(p, ell(0, -32.8, 22.6, 3.8), ['#b8b0a4', '#7f776c'], 1.4, { ombre: 0, alb: q => mouches(q, [-23, -38, 46, 10], 2, ['#efeae0', '#5f584e'], 140) });
      for (const s of [-1, 1]) met(p, `M${s * 13} -14q${s * 6} -1 ${s * 7} 3q${s * -1} 6 ${s * 1} 11h${s * -7}q${s * 0} -8 ${s * -5} -10z`, ['#d8ac64', '#54401f'], 3);
    });
  },
  // Lion gardien de pierre ; le mâle a la patte sur la boule brodée, la femelle (« petit ») sur son petit. L'autre côté se fait en miroir.
  lion(g, V, petit) {
    const z = [-25, -70, 50, 72], P = (p, d, o) => roc(p, d, z, { mousse: 0, c: ['#ddd8c8', '#908c80'], ...o }), T = tour([[-20, 24], [-16, 21], [-6, 21], [0, 25]]);
    V(p => {
      P(p, T.bande(-20, 0), { R: 5, seed: 2, mousse: 2, alb: q => { q.strokeStyle = 'rgba(60,58,50,.55)'; q.lineWidth = 0.7; q.stroke(new Path2D('M-24 -16.4H24M-22 -4.6H22M-14 -13.6h28v6.4h-28z')); q.stroke(new Path2D('M-9 -10.4q2 -3 4 0t4 0t4 0t4 0')); } }); P(p, ell(0, -20, 23, 3.4), { R: 1.6, seed: 3, c: ['#ebe6d8', '#aaa598'] });
      P(p, 'M20 -26q9 -5 5 -14q-3 -5 -7 -1q4 3 1 7t-6 4z', { R: 2.6, seed: 4 });
      P(p, 'M-8 -22C-10 -38 -6 -46 4 -46C16 -45 21 -34 20 -21z', { R: 10, seed: 5 }); P(p, 'M6 -21q-2 -13 7 -13t8 13z', { R: 5, seed: 6 }); P(p, 'M3 -20.6q0 -4 5 -4h7q3 0 3 4z', { R: 2, seed: 7 });
      P(p, 'M-9 -44Q-13 -32 -11 -21h7Q-3 -32 0 -42z', { R: 3.6, seed: 8 }); P(p, 'M-13.6 -20.6q0 -4 4 -4h4q3 0 3 4z', { R: 2, seed: 9 });
      if (petit) { P(p, ell(1, -25, 5.4, 4.6), { R: 4, seed: 10 }); P(p, ell(-3.4, -28, 3.8, 3.6), { R: 3, seed: 11 }); for (const x of [-4.8, -2.4]) mat(p, ell(x, -28.4, 0.5, 0.6), '#2c2824', 0.5, { ombre: 0 }); } else P(p, ell(-0.4, -26, 6, 6), { R: 5, seed: 10, alb: q => { q.strokeStyle = 'rgba(60,56,48,.7)'; q.lineWidth = 0.7; for (const k of [-3, 0, 3]) { q.stroke(new Path2D(`M${-6.4 + k} -20L${5.6 + k} -32M${-6.4 + k} -32L${5.6 + k} -20`)); } } });
      P(p, 'M1 -44Q-1 -36 -1 -31h6.4Q7 -36 8 -43z', { R: 3.2, seed: 12 });
      // La crinière en boucles, puis la face
      const boucles = (n, cx, cy, rx, ry, r, d) => { for (let i = 0; i < n; i++) { const a = d + i * 2 * PI / n, x = cx + cos(a) * rx, y = cy + sin(a) * ry; P(p, ell(x, y, r, r), { R: r * 0.8, seed: i + 13, ombre: 0.35, alb: q => { q.strokeStyle = 'rgba(58,54,46,.75)'; q.lineWidth = 0.55; q.beginPath(); for (let t = 0; t < 8; t += 0.4) q[t ? 'lineTo' : 'moveTo'](x + cos(t + a) * t * r * 0.1, y + sin(t + a) * t * r * 0.1); q.stroke(); } }); } };
      boucles(15, -1, -52, 13, 12.4, 3.6, 0.1); P(p, ell(-1.4, -52, 12, 11.6), { R: 6, seed: 14 }); boucles(11, -1.4, -53.4, 9.6, 9, 2.9, 0.4);
      for (const s of [-1, 1]) P(p, `M${-2 + s * 9} -60q${s * 5} -2 ${s * 5} 4q${s * -4} 2 ${s * -6} 0z`, { R: 2, seed: 15 });
      P(p, 'M-10 -55Q-10 -61 -2 -61T6 -55Q7 -46 3 -43.4Q-2 -41.6 -7 -43.4Q-11 -46 -10 -55z', { R: 5, seed: 16, c: ['#e6e1d2', '#9c978a'] });
      mat(p, 'M-7 -48.4Q-2 -50 3 -48.4Q2.4 -43.8 -2 -43.8T-7 -48.4z', ['#3a2c28', '#6a4a42'], 2, { ombre: 0 }); for (const x of [-5.4, 0.4]) P(p, `M${x} -48.6h1.6l-.8 2.2z`, { R: 0.6, ombre: 0, c: '#f0ead8' });
      P(p, 'M-6 -51.4q0 -3 4 -3t4 3q-1 2.6 -4 2.2q-3 .4 -4 -2.2z', { R: 2, seed: 17 }); for (const x of [-3.5, -0.5]) mat(p, ell(x, -51, 0.6, 0.45), '#3a342c', 0.4, { ombre: 0, cerne: 0 });
      for (const s of [-1, 1]) { P(p, ell(-2 + s * 4.6, -55.6, 2.3, 2.2), { R: 1.8, seed: 18, c: ['#f4efe0', '#b5b0a2'] }); mat(p, ell(-2.4 + s * 4.4, -55.2, 0.85, 0.95), '#2c2824', 0.7, { ombre: 0, cerne: 0 }); P(p, `M${-2 + s * 1.8} -58q${s * 3.4} -3 ${s * 6} .6q${s * -3} -.8 ${s * -6} 1z`, { R: 1, seed: 19, ombre: 0.3 }); }
      p.piece('M-10 -40Q-4 -35.6 4 -39.6l.4 2Q-4 -33 -11 -38z', { m: 'soie', c: ['#d8452f', '#8e1c14'], R: 1.4 }); met(p, ell(-4.4, -35.4, 2.2, 2.2), OR, 1.8);
    });
  },
  fumee(g) { for (const [x, w, a] of [[0, 2.6, 0.5], [0.8, 1.1, 0.75]]) calque2(g, g.cadre, c => { c.lineCap = 'round'; for (let i = 0; i < 60; i++) { const t = i / 60, y = -30 * t; c.strokeStyle = `rgba(255,255,255,${(1 - t) * 0.8})`; c.lineWidth = w * (0.5 + 1.5 * t); c.beginPath(); c.moveTo(x + 3.2 * sin(t * 7) * (0.4 + t), y); c.lineTo(x + 3.2 * sin((t + 0.03) * 7) * (0.4 + t), y - 0.9); c.stroke(); } }, w * 0.36, a); },
  // Lanterne céleste : papier de riz sur un cercle de bambou, la flamme dessous
  celeste(g, V, allume) {
    V(p => {
      p.piece('M-14 -25C-8 -31 8 -31 14 -25Q19 -6 17.6 11Q0 17 -17.6 11Q-19 -6 -14 -25z', { m: 'papier', c: allume ? ['#ffb05a', '#ffc870', '#ffe49a'] : ['#f0624a', '#e8503a', '#f7d9a8'], R: 13, cerne: allume ? 0.35 : 0.55, contraste: allume ? 0.4 : 0.9, alb: q => {
        if (!allume) { const G = q.createLinearGradient(0, -28, 0, 14); G.addColorStop(0, 'rgba(206,50,32,1)'); G.addColorStop(0.34, 'rgba(232,96,60,.8)'); G.addColorStop(0.6, 'rgba(255,238,206,.95)'); G.addColorStop(1, 'rgba(255,240,212,1)'); q.fillStyle = G; q.fillRect(-22, -32, 44, 50); } else { const G = q.createRadialGradient(0, 8, 1, 0, 4, 30); G.addColorStop(0, 'rgba(255,253,226,1)'); G.addColorStop(0.5, 'rgba(255,226,140,.8)'); G.addColorStop(1, 'rgba(238,110,40,.75)'); q.fillStyle = G; q.fillRect(-22, -32, 44, 50); }
        q.strokeStyle = 'rgba(120,60,20,.35)'; q.lineWidth = 0.5; for (const k of [-0.62, 0.62]) q.stroke(new Path2D(`M${k * 12} -28Q${k * 18} -8 ${k * 17.4} 13`)); q.fillStyle = '#c0281c'; q.font = '15px WenKai'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('福', 0, -7);
      } });
      p.trait('M-17.6 11Q0 17 17.6 11', 1.3, '#a8783a', { eff: [0, 0] }); if (allume) { p.piece('M-2.6 13.4Q-3.4 8 0 3.4Q3.4 8 2.6 13.4Q0 15 -2.6 13.4z', { m: 'papier', c: ['#fffbe0', '#ffb63a'], R: 2, ombre: 0, cerne: 0 }); } else mat(p, ell(0, 14.4, 3, 1.1), ['#c98a4a', '#6a4320'], 1);
    });
  },
  // Cerf-volant : une hirondelle de Pékin (沙燕), soie peinte et queue de rubans
  'cerf-volant'(g, V) {
    V(p => {
      for (const s of [-1, 1]) p.piece(`M${s * 1.5} 4Q${s * 4} 24 ${s * 17} 38q${s * -9} 0 ${s * -13} -8q${s * -3} -9 ${s * -4} -26z`, { m: 'soie', c: ['#34406e', '#161a34'], R: 2, ombre: 0.2, alb: q => { q.strokeStyle = '#e9c878'; q.lineWidth = 0.6; q.stroke(new Path2D(`M${s * 3} 12Q${s * 5} 26 ${s * 13} 35`)); q.fillStyle = '#e8503a'; q.fill(new Path2D(ell(s * 8.6, 30, 1.6, 2.6))); } });
      for (const s of [-1, 1]) p.piece(`M${s * 2} -15Q${s * 18} -32 ${s * 39} -24Q${s * 41} -17 ${s * 35} -13Q${s * 30} -15 ${s * 27} -9Q${s * 21} -12 ${s * 17} -5Q${s * 10} -7 ${s * 2} 1z`, { m: 'soie', c: ['#f0684c', '#d23a28', '#9c1f18'], R: 3, cerne: 0.5, alb: q => { for (const [x, y, r, c] of [[31, -21, 5.4, '#1e2346'], [31, -21, 3.8, '#ffd46a'], [31, -21, 1.9, '#d8402c'], [20, -20, 4.2, '#fbe9c4'], [20, -20, 2.6, '#2f7a9a'], [11, -13, 3, '#ffd46a'], [11, -13, 1.6, '#1e2346']]) { q.fillStyle = c; q.fill(new Path2D(ell(s * x, y, r, r * 0.8))); } q.strokeStyle = 'rgba(255,240,200,.85)'; q.lineWidth = 0.6; q.stroke(new Path2D(`M${s * 4} -15Q${s * 19} -29 ${s * 38} -22.6`)); q.strokeStyle = 'rgba(70,10,8,.5)'; for (const [x, y] of [[35, -13], [27, -9], [17, -5]]) q.stroke(new Path2D(`M${s * x} ${y}Q${s * (x - 4)} ${y - 8} ${s * 6} -14`)); } });
      p.piece('M0 -33Q6.6 -30 5.6 -21Q7 -6 2.4 10Q0 12.6 -2.4 10Q-7 -6 -5.6 -21Q-6.6 -30 0 -33z', { m: 'soie', c: ['#34406e', '#1a1e3c'], R: 3.6, cerne: 0.5, alb: q => { q.fillStyle = '#f7ead0'; q.fill(new Path2D(ell(0, -8, 3.4, 9))); q.fillStyle = '#d8402c'; for (const y of [-13, -8, -3]) q.fill(new Path2D(ell(0, y, 1.6, 1.3))); for (const s of [-1, 1]) { q.fillStyle = '#fff6e0'; q.fill(new Path2D(ell(s * 2.7, -26, 1.8, 2.2))); q.fillStyle = '#141228'; q.fill(new Path2D(ell(s * 2.7, -25.8, 0.9, 1.1))); } q.fillStyle = '#ffb63a'; q.fill(new Path2D('M-1.3 -30L0 -34L1.3 -30z')); } });
    });
  },
  nenuphar(g, V, s) {
    const i = +s.slice(-1), aut = s.includes('automne'), n = bruit(3 + i), a0 = i ? 2.5 : 0.45, cs = aut ? ['#5a4a1c', '#8a7428', '#b99c3c', '#dcc566', '#f4e8a4'] : ['#17483a', '#2a7049', '#4f9a52', '#8cc164', '#d8ee9e'];
    pixels(g, (x, y) => {
      const X = x / 25, Y = y / 10.4, a = atan2(Y, X), q = hypot(X, Y) * (1 + 0.035 * n(cos(a) * 2.4, sin(a) * 2.4)), da = abs(((a - a0 + 9.4248) % 6.2832) - PI); if (q > 1 || (da < 0.16 && q > 0.06)) return null;
      const v = ((a - a0 + 6.2832) / 6.2832 * 15) % 1, tr = Math.min(v, 1 - v) / 15 * 6.2832 * q * 25; let k = 0.46 + 0.22 * fbm(n, X * 3, Y * 3, 3) - 0.16 * X - 0.12 * Y + 0.2 * lisse(0.88, 0.99, q) - 0.12 * lisse(0.1, 0, q);
      k += 0.26 * lisse(0.55, 0.1, tr) * lisse(0.04, 0.2, q) - 0.07 * lisse(0.4, 1.1, tr) * lisse(2.2, 1, tr); let c = rampe(cs, borne(k, 0.02, 0.98)); if (!aut) c = mele(c, '#a8503c', 0.42 * lisse(0.93, 1, q) * (0.5 + 0.5 * n(a * 2, 4))); else if (n(X * 4, Y * 4) > 0.42) c = mele(c, '#7a4a20', 0.5); return [...c, borne((1 - q) * 45) * (q < 0.06 ? 1 : borne((da - 0.16) * q * 45))];
    });
    if (!aut) V(p => { for (const [x, y, r] of [[-7, -2, 1.5], [9, 3, 1.1]]) p.piece(ell(x, y, r * 1.2, r * 0.8), { m: 'laque', c: ['#e6fbf2', '#8cc6b4'], R: r, cerne: 0.2, ombre: 0.35 }); });
  },
  petale(g, V) { V(p => p.piece('M0 0C-10 -10 -8.5 -25 0 -32.5C8.5 -25 10 -10 0 0Z', { m: 'peau', c: ['#f0708e', '#ffb3c6', '#ffe9ee', '#fff8e6'], R: 9, cerne: 0.5, alb: q => { q.strokeStyle = 'rgba(206,60,104,.4)'; q.lineWidth = 0.3; for (const k of [-0.8, -0.5, -0.25, 0, 0.25, 0.5, 0.8]) q.stroke(new Path2D(`M0 0C${k * 9} -10 ${k * 8} -23 0 -32`)); } })); },
};
// Les variantes de chaque objet : saison, neige, allumé
const NEIGEUX = ['', '-neige'], VARIANTES = { cloche: NEIGEUX, puits: NEIGEUX, lanterne: NEIGEUX, palissade: NEIGEUX, glycine: NEIGEUX, bonsai: NEIGEUX, balancoire: NEIGEUX, lampion: ['', '-allume'], lion: ['', '-petit'], celeste: ['', '-allume'], chrysanthemes: ['', '-automne'], pivoines: ['', '-automne', '-hiver'], 'glycine-fleurs': ['-printemps', '-ete', '-automne'], nenuphar: ['-0', '-1', '-automne-0', '-automne-1'] };
export const OBJETS = Object.fromEntries(Object.entries(PEINT).flatMap(([id, f]) => (VARIANTES[id] || ['']).map(v => [`obj-${id}${v}`, [() => { const g = toile(CADRES[`obj-${id}`].map(x => x * K), E / K); f(g, corps => vol(g, g.cadre, corps), v.slice(1)); return g.canvas; }, 0.84]])));

/* ---------- La branche du premier plan, tout près de l'œil, en haut du jardin en plein écran ---------- */
const TIGES = [[[204, -12, 13], [170, 6, 10.5], [136, 10, 8.6], [104, 26, 6.6], [72, 32, 4.8], [40, 50, 3], [14, 58, 1.2]], [[150, 9, 5], [134, 34, 3.6], [126, 54, 2], [110, 72, 0.9]], [[104, 26, 4], [92, 8, 2.6], [70, -2, 1.4]], [[72, 32, 3.4], [62, 56, 2], [44, 76, 0.9]], [[176, 4, 4.6], [186, 30, 3], [179, 50, 1.6], [184, 68, 0.8]], [[40, 50, 2], [28, 38, 1.2], [10, 32, 0.6]], [[126, 54, 1.4], [138, 70, 0.7]]];
const sur1 = (P, t) => { const q = t * (P.length - 1), i = Math.min(P.length - 2, q | 0), u = q - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * u, P[i][1] + (P[i + 1][1] - P[i][1]) * u, atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])]; };
const tampon = (g, c, x, y, a = 0, k = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.drawImage(c.canvas, ...c.cadre); g.restore(); };
const vignette = (g, R, f) => { const c = toile([-R, -R, 2 * R, 2 * R], g.e); f(c, corps => vol(c, c.cadre, corps)); return c; };
// Quatre fleurs de prunier et un bouton
const pruniers = g => {
  const F = [['#ffeef3', '#f08cab'], ['#ffd7e2', '#e0668c'], ['#fff6f8', '#f3a6bd'], ['#ffb9cc', '#cf4a76']].map((c, i) => vignette(g, 9, (c2, V) => V(p => { fleur(p, 0, 0, 7.4, c, [[5, 0.52, 0.54]], { seed: i * 0.7, coeur: 0, ky: 0.92 }); for (let k = 0; k < 13; k++) { const a = k * 0.483 + i, d = 2 + (k % 3) * 0.8; p.trait(`M0 0L${cos(a) * d} ${sin(a) * d}`, 0.24, '#b03a5c', { eff: [0, 0] }); p.piece(ell(cos(a) * d, sin(a) * d, 0.5, 0.5), { m: 'papier', c: ['#ffe68a', '#e09a1e'], R: 0.4, ombre: 0.3, cerne: 0.2 }); } })));
  const B = vignette(g, 4, (c, V) => V(p => { mat(p, ell(0, -0.6, 2.2, 2.5), ['#ff9cb8', '#c23a68'], 2); mat(p, 'M-1.7 1Q0 3.4 1.7 1Q0 0 -1.7 1z', ['#8e3a3a', '#5a2222'], 1); }));
  return [F, B];
};
const FRONDE = {
  // Prunier en fleur
  printemps(g, r) {
const [F, B] = pruniers(g), L = [];
    TIGES.forEach((P, j) => { for (let i = 0; i < (j ? 9 : 22); i++) { const [x, y, a] = sur1(P, j ? 0.24 + r() * 0.76 : 0.16 + r() * 0.84), s = r() < 0.5 ? -1 : 1, d = 1 + r() * 5; L.push([r(), x - sin(a) * d * s, y + cos(a) * d * s, r() < 0.24]); } });
    for (const [z, x, y, b] of L) tampon(g, b ? B : F[(z * 4) | 0], x, y, z * 6.28, b ? 0.9 + z * 0.4 : 0.66 + z * 0.42);
  },
  // Pin : des bouquets d'aiguilles
  ete(g, r, neige) {
    const L = []; TIGES.forEach((P, j) => { for (const t of j ? [0.4, 0.62, 0.82, 1] : [0.3, 0.42, 0.55, 0.68, 0.8, 0.91, 1]) { const [x, y, a] = sur1(P, t); L.push([x + (r() - 0.5) * 5, y + (r() - 0.5) * 5, a, 11 + r() * 5]); } }); L.sort((a, b) => a[1] - b[1]);
    const cs = ['#0e2f26', '#1c5237', '#3a7a44', '#72a653', '#c3db86'];
    for (const [x, y, a, R] of L) { for (let k = 0; k < 120; k++) { const u = k / 120, b = a + (r() + r() - 1) * 2.1, l = R * (0.62 + r() * 0.5), v = borne(0.06 + u * 0.66 + (r() - 0.5) * 0.24 - 0.12 * sin(b) - 0.06 * cos(b)); brin(g, x, y, b, l, 0.86, rampe(cs, v), (r() - 0.5) * 0.24); if (neige && u > 0.72 && sin(b) < 0.25) brin(g, x, y - 0.5, b, l * 0.86, 1.5, rampe(NEIGE, 0.4 + r() * 0.6), 0); } feuille(g, x + cos(a) * 1.6, y + sin(a) * 1.6, a, 4.4, 1.9, neige ? '#e6eef6' : '#a8703f'); }
  },
  hiver(g, r) { FRONDE.ete(g, r, true); },
  // Érable rouge
  automne(g, r) {
    const F = [['#7a1a12', '#c8301f'], ['#b8381a', '#f0703a'], ['#a8200f', '#e8482a'], ['#c8641a', '#f9b04c']].map(([o, c]) => vignette(g, 11, q => {
      const LOBES = [[0, 9.6], [0.62, 8.4], [-0.62, 8.4], [1.2, 6.6], [-1.2, 6.6], [1.9, 3.8], [-1.9, 3.8]], d = new Path2D(); q.rotate(PI / 2);
      for (const [a, l] of LOBES) { const X = cos(a), Y = sin(a), w = l * 0.2; d.moveTo(0, 0); d.quadraticCurveTo(X * l * 0.4 - Y * w * 1.5, Y * l * 0.4 + X * w * 1.5, X * l * 0.62 - Y * w, Y * l * 0.62 + X * w); d.lineTo(X * l * 0.7 - Y * w * 1.25, Y * l * 0.7 + X * w * 1.25); d.lineTo(X * l, Y * l); d.lineTo(X * l * 0.7 + Y * w * 1.25, Y * l * 0.7 - X * w * 1.25); d.lineTo(X * l * 0.62 + Y * w, Y * l * 0.62 - X * w); d.quadraticCurveTo(X * l * 0.4 + Y * w * 1.5, Y * l * 0.4 - X * w * 1.5, 0, 0); }
      q.lineJoin = 'round'; q.strokeStyle = css(eclat(o, 0.6)); q.lineWidth = 0.7; q.stroke(d); const G = q.createRadialGradient(0, 0, 0.5, 0, 0, 9.6); G.addColorStop(0, css(mele(c, '#ffe08a', 0.45))); G.addColorStop(0.45, c); G.addColorStop(1, o); q.fillStyle = G; q.fill(d);
      q.strokeStyle = css(mele(c, '#ffe6a8', 0.6), 0.8); for (const [a, l] of LOBES) { q.lineWidth = 0.34; q.beginPath(); q.moveTo(0, 0); q.lineTo(cos(a) * l * 0.9, sin(a) * l * 0.9); for (const t of [0.35, 0.55]) for (const s of [-0.7, 0.7]) { q.moveTo(cos(a) * l * t, sin(a) * l * t); q.lineTo(cos(a) * l * t + cos(a + s) * l * 0.16, sin(a) * l * t + sin(a + s) * l * 0.16); } q.stroke(); }
      q.strokeStyle = css(eclat(o, 0.7)); q.lineWidth = 0.6; q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(-3, 0.6, -6.4, 0); q.stroke();
    })), L = [];
    TIGES.forEach((P, j) => { for (let i = 0; i < (j ? 13 : 26); i++) { const [x, y] = sur1(P, j ? 0.2 + r() * 0.8 : 0.14 + r() * 0.86); L.push([x + (r() - 0.5) * 11, y + 3 + r() * 8, r(), r()]); } }); L.sort((a, b) => a[2] - b[2]);
    for (const [x, y, z, q] of L) { tampon(g, F[(q * 4) | 0], x + 0.6, y + 0.8, (z - 0.5) * 1.5, 0.74 + q * 0.4); if (z < 0.4) { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.1; g.fillStyle = '#3a0c0c'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.restore(); } }
  },
};
export const avant = s => { const g = toile(CADRES.avant, 7), r = alea(21), cs = s === 'printemps' ? ['#1c120f', '#40291f', '#6b4a3a', '#a07c64'] : s === 'automne' ? ['#241a16', '#4f3d33', '#7d6757', '#b39c86'] : ['#2a1710', '#5a3626', '#8f5e42', '#c99a74']; [...TIGES].reverse().forEach((P, i) => branche(g, P, cs, 5 + i, 1.4)); if (s === 'hiver') TIGES.forEach((P, j) => j === 4 || neigeSur(g, P.slice(0, -1).map(([x, y, w]) => [x, y - w * 0.4, w / (j ? 15 : 9)]), 6.4)); FRONDE[s](g, r); return g.canvas; };

/* ---------- Le prunier de l'année (js/views/annee.js) : l'arbre nu, puis ses fleurs posées une à une ---------- */
export const prunierNu = () => { const g = toile([0, 0, 1080, 1100], 1), cs = ['#1c120f', '#40291f', '#6b4a3a', '#a07c64']; RAMEAUX.forEach((P, i) => branche(g, P, cs, 9 + i, 1.2)); branche(g, TRONC, cs, 4, 1.6); return g.canvas; };
export const fleursPrunier = () => { const g = toile([0, 0, 90, 18], 8), [F, B] = pruniers(g); [...F, B].forEach((c, i) => tampon(g, c, 9 + 18 * i, 9)); return g.canvas; };

/* ---------- Le sceau de pierre (js/views/nom.js) : pierre « sang de coq », un lion couché au sommet, le pied dans l'encre ---------- */
export const pierreSceau = () => {
  const g = toile([0, 0, 150, 250], 2), n = bruit(11), n2 = bruit(29), cs = ['#5a2f18', '#a06c3c', '#dcb06c', '#f6dfa8', '#fff4d6'];
  const face = p => { p.beginPath(); p.moveTo(18, 104); p.lineTo(104, 104); p.lineTo(106, 232); p.quadraticCurveTo(62, 238, 16, 232); p.fill(); };
  const cote = p => { p.beginPath(); p.moveTo(103, 104); p.lineTo(132, 92); p.lineTo(134, 212); p.lineTo(105, 233); p.fill(); };
  const haut = p => { p.beginPath(); p.moveTo(18, 105); p.lineTo(46, 91); p.lineTo(132, 91); p.lineTo(104, 105); p.fill(); };
  // Le lion : corps, tête, crinière en boucles, pattes, queue
  const lion = [[74, 78, 34, 17], [48, 60, 17, 16], [100, 74, 17, 20], [38, 88, 12, 8], [62, 91, 11, 7], [104, 91, 14, 7], [117, 56, 8, 12]];
  const boucles = [[38, 48, 6], [49, 44, 7], [60, 48, 6.5], [65, 58, 6.5], [64, 69, 6], [34, 58, 5], [118, 46, 5.5], [111, 52, 5]];
  const M = [face, cote, haut].map(f => masqueDe([0, 0, 150, 250], 2, f));
  pixels(g, (x, y) => {
    let c = null, k = 0, a = 0;
    // Le relief du lion : la bosse la plus proche de l'œil l'emporte
    let z = -1, nx = 0, ny = 0;
    for (const [cx, cy, rx, ry] of [...lion, ...boucles.map(([u, v, r]) => [u, v, r, r])]) { const u = (x - cx) / rx, v = (y - cy) / ry, d = 1 - u * u - v * v; if (d > 0) { const h = Math.sqrt(d) * Math.min(rx, ry) + (rx < 7 ? 13 : 0); if (h > z) { z = h; nx = u; ny = v; } } }
    const veine = fbm(n, x / 26, y / 34, 4), sang = lisse(0.08, 0.34, fbm(n2, x / 30 + 4, y / 46, 4)), grain = fbm(n, x / 3, y / 3, 2) * 0.05;
    if (z >= 0) { k = 0.6 - 0.32 * nx - 0.4 * ny + (nx * nx + ny * ny > 0.86 ? -0.3 : 0); a = 1; }
    else if ((a = M[2](x, y)) > 0) k = 0.78 - 0.25 * lisse(100, 91, y);
    else if ((a = M[0](x, y)) > 0) k = 0.66 + 0.16 * lisse(60, 20, x) - 0.2 * lisse(150, 232, y) + 0.25 * lisse(107, 104, y) + 0.2 * lisse(21, 18, x);
    else if ((a = M[1](x, y)) > 0) k = 0.3 - 0.12 * lisse(150, 232, y) + 0.12 * lisse(106, 103.5, x);
    if (!a) return null;
    c = rampe(cs, borne(k + 0.2 * veine + grain));
    c = mele(c, rampe(['#4a0d08', '#a32116', '#e2543a'], borne(k + grain)), z < 0 ? sang * 0.6 : 0);
    if (z < 0 && y > 222) c = mele(c, x > 105 ? '#7d170e' : '#c02b1d', lisse(222, 228, y)); // le pied encré
    return [...rvb(c), a];
  });
  // Yeux, museau, creux des boucles, reflets polis
  const t = (d, w, c, a) => { g.strokeStyle = css(c, a); g.lineWidth = w; g.stroke(new Path2D(d)); };
  for (const [u, v, r] of boucles) t(`M${u + r * 0.5} ${v}a${r * 0.5} ${r * 0.5} 0 1 1 ${-r * 0.5} ${-r * 0.5}`, 0.9, '#4a2412', 0.75);
  t('M40 60q3 -3 6 0M50 60q3 -3 6 0', 1.4, '#2a120a', 0.9); t('M43 68q5 4 10 0M48 63v3', 1.2, '#3a1a0c', 0.85); t('M32 90h12M57 93h12M96 93h14', 0.8, '#4a2412', 0.6);
  t('M24 112V214', 2.4, '#fffaf0', 0.5); t('M22 106H100', 1.3, '#fffaf0', 0.55);
  return g.canvas;
};
