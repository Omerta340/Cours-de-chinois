// Les fonds peints : nuages, montagnes, collines, sol du jardin (étang compris). Coordonnées du dessin (js/jardin-dessins.js).
import { alea, borne, lisse, bruit, fbm, cretes, mele, css, rampe, eclat, toile, pixels, calque2, masqueDe, brin, branche, feuillage, pierre } from './peintre.js';
import { CADRES } from '../../js/hd.js';

export const SAISONS = ['printemps', 'ete', 'automne', 'hiver'];
export const FEUILLES = {
  printemps: ['#1f5233', '#3a7d3c', '#6fae45', '#a9d45e', '#e2f29a'], ete: ['#143f2b', '#27663a', '#4b9143', '#86ba4f', '#cfe281'],
  automne: ['#6b2a17', '#a8481d', '#d97a26', '#f0ac3d', '#fbe08a'], hiver: ['#5d7186', '#8fa4ba', '#c3d1e0', '#e9f0f7', '#ffffff'],
};

/* ---------- Nuages : volume de vapeur, éclairé en haut à gauche, ventre bleuté ---------- */
export function nuage(boules, seed, e = 7) {
  const g = toile(CADRES.nuage, e), n = bruit(seed);
  const dens = (x, y) => {
    let s = -1;
    for (const [bx, by, br] of boules) { const d = Math.hypot(x - bx, (y - by) * 1.1) / br; s = Math.max(s, 1 - d) + 0.25 * Math.max(0, 1 - d) * (s > 0); }
    const plat = lisse(9, 3, y);
    return (s * 1.5 + 0.5 * fbm(n, x / 9, y / 8, 6, 0.55) - 0.12) * plat * lisse(-0.35, 0.05, s - 0.3 + 0.3);
  };
  pixels(g, (x, y) => {
    const d = dens(x, y); if (d <= 0.02) return null;
    let o = 0; for (let k = 1; k <= 6; k++) o += Math.max(0, dens(x - k * 1.5, y - k * 2.1)) * 0.16; // ce que la lumière traverse avant d'arriver
    const l = borne(1.06 - o * 0.95 - lisse(-6, 9, y) * 0.22 + 0.1 * n(x / 5, y / 5));
    return [...rampe(['#8fa9c9', '#bcd0e6', '#e6eef7', '#ffffff', '#fffdf6'], l), lisse(0.02, 0.42, d) * 0.97];
  });
  return g.canvas;
}

/* ---------- Montagnes au lavis ---------- */
// d : la silhouette (chemin SVG) ; cs : de l'ombre à la lumière ; brume : couleur du pied ; h : hauteur sur laquelle elle se dissout
export function montagne(g, d, { cs, brume, h = 60, seed = 1, neige = 0, plis = 13, relief = 1, fin = 0.12, arbres = null, pics = 8 }) {
  const n = bruit(seed), w = bruit(seed + 40), m = masqueDe(g.cadre, g.e, c => { c.fillStyle = '#000'; c.fill(new Path2D(d)); });
  const [x0, y0, W, H] = g.cadre, N = g.canvas.width, brut = new Float32Array(N).fill(1e4), top = new Float32Array(N).fill(1e4), pente = new Float32Array(N);
  for (let i = 0; i < N; i++) { const x = x0 + (i + 0.5) / g.e; for (let y = y0; y < y0 + H; y += 1 / g.e) if (m(x, y) > 0.5) { brut[i] = y; break; } }
  // La crête : la silhouette d'origine, plus des sommets et des dents
  for (let i = 0; i < N; i++) { if (brut[i] > 9e3) continue; const x = x0 + i / g.e; top[i] = brut[i] - pics * (cretes(n, x / (plis * 3.4), 4, 3, 0.5) - 0.62) * 1.5 + 0.7 * n(x / 2.4, 9) + 0.35 * n(x / 0.9, 2); }
  const R = Math.round(plis * 0.5 * g.e);
  for (let i = 0; i < N; i++) { const a = top[borne(i - R, 0, N - 1)], b = top[borne(i + R, 0, N - 1)]; pente[i] = a > 9e3 || b > 9e3 ? (a > 9e3 ? -1.6 : 1.6) * (a > 9e3 && b > 9e3 ? 0 : 1) : borne((b - a) / (2 * R / g.e), -1.8, 1.8); }
  const col = x => borne(((x - x0) * g.e) | 0, 0, N - 1);
  // Les ravins descendent en s'écartant des sommets : le relief est lu le long de ces lignes
  const alt = (x, y, i) => {
    const q = Math.max(0, y - top[i]), xi = x - pente[i] * q * 0.75 + 5 * fbm(w, x / 26, y / 22, 3), k = 1 / plis;
    return 0.62 * cretes(n, xi * k * 0.55, y * k * 0.22, 2, 0.5) + 0.38 * cretes(n, xi * k * 1.7 + 5, y * k * 0.7, 4, 0.55);
  };
  pixels(g, (x, y, s) => {
    const i = col(x), t = top[i], q = y - t;
    if (q < -0.3 || t > 9e3) return null;
    const e = 0.9, dl = (alt(x + e, y + e * 0.5, i) - alt(x - e, y - e * 0.5, i)) * 4 * relief, b = alt(x, y, i);
    const l = 0.5 - dl - pente[i] * 0.13 * relief + 0.42 * (b - 0.6) * relief + 0.13 * relief * fbm(w, x / 7, y / 5, 3);
    let c = rampe(cs, l);
    if (neige) { const p = lisse(0.4, 0.62, l + 0.2 - q / (h * 1.1) + 0.35 * fbm(n, x / 6, y / 6, 3) + (neige - 1)); c = mele(c, rampe(['#93a8c6', '#d3dfee', '#ffffff'], l), p * 0.92); }
    c = mele(c, cs[0], fin * 2.2 * lisse(1.2, 0, q)); // le trait d'encre de la crête
    c = mele(c, brume, 0.94 * lisse(0.05, 1, q / h + 0.2 * fbm(w, x / 34, y / 12, 3)));
    const a = lisse(-0.3, 0.4, q);
    return s[3] ? [...mele(s, c, a), Math.max(s[3], a)] : [...c, a];
  });
  // Pins minuscules sur les crêtes et les pentes hautes
  if (arbres) {
    const r = alea(seed + 9);
    for (let k = 0; k < arbres.n; k++) {
      const i = Math.floor(r() * N), x = x0 + i / g.e; if (top[i] > 9e3) continue;
      const q = r() ** 2.2 * h * 0.62, y = top[i] + q + 0.3, k2 = arbres.t * (0.6 + r() * 0.8), v = lisse(0.1, 1, q / h), c = mele(arbres.c, brume, v * 0.8);
      if (n(x / 26, y / 20) < -0.1) continue;
      for (let j = 0; j < 4; j++) { g.fillStyle = css(eclat(c, 0.85 + j * 0.12), 0.95); g.beginPath(); g.ellipse(x + (r() - 0.5) * k2 * 0.5, y - k2 * (0.25 + j * 0.27), k2 * (0.55 - j * 0.12), k2 * 0.2, 0, 0, 7); g.fill(); }
      if (neige) { g.fillStyle = '#ffffffcc'; g.beginPath(); g.ellipse(x - k2 * 0.1, y - k2 * 1.02, k2 * 0.24, k2 * 0.12, 0, 0, 7); g.fill(); }
    }
  }
}

const MOYEN = 'M0 118V92C30 84 50 76 75 80C100 84 115 92 140 88C165 84 180 72 205 74C230 76 245 88 270 90C295 92 315 80 340 78C365 76 385 86 400 88C430 84 450 76 475 80C500 84 515 92 540 88C565 84 580 72 605 74C630 76 645 88 670 90C695 92 715 80 740 78C765 76 785 86 800 88C830 84 860 82 890 86C920 90 950 92 980 88C1020 82 1060 84 1100 88C1140 92 1170 90 1200 86C1240 82 1280 88 1320 90C1360 92 1400 84 1440 86C1500 90 1550 88 1600 84V118Z';
const HAUT = 'M820 116V70C850 60 880 50 905 46C930 42 950 56 975 54C1000 52 1020 36 1050 36C1080 36 1100 52 1125 60C1150 68 1175 62 1200 64C1225 66 1250 84 1270 116Z';
const VERT = 'M900 138C930 100 950 70 985 52C1010 40 1030 30 1052 30C1074 30 1090 46 1112 60C1140 78 1170 96 1200 104C1220 110 1235 122 1245 138Z';
const PICS = ['M1372 138C1376 104 1382 74 1396 56C1404 46 1414 48 1418 62C1422 80 1424 104 1430 138Z', 'M1506 138C1512 108 1520 86 1534 74C1544 66 1556 70 1560 84C1566 100 1570 118 1574 138Z', 'M1430 138C1436 96 1444 58 1458 38C1468 24 1484 22 1490 36C1498 54 1500 90 1512 138Z'];

// Le lointain (loin : la chaîne du fond, seule, que les décors de villes remplacent) et les reliefs plus proches
export function monts(LOIN, x0, larg, neige, partie) {
  const g = toile([x0, 8, larg, 132], 3), N = neige ? 1 : 0;
  if (partie === 'loin') {
    montagne(g, LOIN.replace('112V', '140V').replace('V112Z', 'V140Z'), { cs: ['#6f7fbd', '#8f9ed3', '#b3bee6', '#dbe2f6'], brume: '#dfe6f6', h: 66, seed: 12, neige: N && 0.95, plis: 21, relief: 0.62, pics: 13 });
    return g.canvas;
  }
  montagne(g, HAUT, { cs: ['#5a70ae', '#7a90ca', '#a4b6e0', '#d5e0f4'], brume: '#dde7f5', h: 58, seed: 23, neige: N, plis: 18, relief: 0.75, pics: 9 });
  montagne(g, MOYEN, { cs: ['#3f7f9d', '#61a0ba', '#92c4d2', '#c9e6e6'], brume: '#dcEFF2'.toLowerCase(), h: 34, seed: 5, neige: N && 0.92, plis: 13, relief: 0.6, pics: 7, arbres: { n: 900 * larg / 1600, t: 1.7, c: neige ? '#6b8da0' : '#3d7a86' } });
  montagne(g, VERT, { cs: neige ? ['#61809a', '#8ea9bf', '#c1d1df', '#f1f6fb'] : ['#24584a', '#3f8063', '#6fae7c', '#b9dc9a'], brume: neige ? '#e6eef6' : '#cfe8d6', h: 104, seed: 31, neige: N && 1.15, plis: 17, relief: 0.95, pics: 7, arbres: { n: 700, t: 3.1, c: neige ? '#5c7f86' : '#1f5b45' } });
  PICS.forEach((d, i) => montagne(g, d, { cs: neige ? ['#5d7487', '#8ba1b3', '#c0cedb', '#f3f7fb'] : ['#2c5a50', '#4c836c', '#86b592', '#d3e6b6'], brume: neige ? '#e6eef6' : '#cde6d3', h: 96, seed: 51 + i, neige: N && 1.1, plis: 9, relief: 1, pics: 4, arbres: { n: 1700, t: 3, c: neige ? '#5c7f86' : '#22584a' } }));
  return g.canvas;
}

/* ---------- Collines : prairie au loin, bosquets de vrais arbres ---------- */
const PRE = { printemps: ['#4f9440', '#76b850', '#a4d766', '#d3ee95'], ete: ['#357a38', '#549b41', '#80bb4e', '#b7da72'], automne: ['#8a6a2b', '#b48f38', '#d6b655', '#f0dc92'], hiver: ['#a9bdd3', '#cddae8', '#eaf1f8', '#ffffff'] };
// Un petit toit au loin : pagode à étages ou pavillon, déjà mangé par l'air
function toitLoin(g, x, y, h, etages, brume) {
  const c = (k, t = 0.42) => { const [r, v, b] = mele(k, brume, t); return `rgb(${r | 0},${v | 0},${b | 0})`; }, e = h / (etages + 0.7);
  for (let i = 0; i < etages; i++) {
    const w = e * (1.15 - i * 0.13) * (etages > 1 ? 0.8 : 1.5), b = y - i * e, t = b - e * 0.62;
    g.fillStyle = c('#f2e6cf'); g.fillRect(x - w * 0.72, t, w * 1.44, e * 0.64);
    g.fillStyle = c('#a8392b'); for (const u of [-0.66, -0.24, 0.24, 0.66]) g.fillRect(x + u * w - 0.14, t, 0.28, e * 0.64);
    g.fillStyle = c('#2b4f58', 0.3); g.beginPath(); g.moveTo(x - w * 1.42, t - e * 0.06); g.quadraticCurveTo(x - w * 0.8, t - e * 0.04, x - w * 0.42, t - e * 0.42); g.lineTo(x + w * 0.42, t - e * 0.42); g.quadraticCurveTo(x + w * 0.8, t - e * 0.04, x + w * 1.42, t - e * 0.06); g.quadraticCurveTo(x, t + e * 0.2, x - w * 1.42, t - e * 0.06); g.fill();
    g.strokeStyle = c('#7fa3a3', 0.35); g.lineWidth = 0.22; g.beginPath(); g.moveTo(x - w * 0.42, t - e * 0.42); g.lineTo(x + w * 0.42, t - e * 0.42); g.stroke();
  }
  g.fillStyle = c('#c9a24a', 0.25); g.fillRect(x - 0.18, y - h - e * 0.2, 0.36, e * 0.5);
}
export function collines(CRETE, x0, larg, s) {
  const hiver = s === 'hiver', air = hiver ? '#dfe9f4' : s === 'automne' ? '#efe3c4' : '#d3e9e0', g = toile([x0, 84, larg, 58], 3), n = bruit(71), m = masqueDe(g.cadre, 3, c => { c.fill(new Path2D(CRETE + 'V145H0Z')); });
  // Trois plans qui se recouvrent, de plus en plus nets : la crête prend la lumière, le creux derrière se remplit de brume
  const plan2 = x => 119 + 9 * n(x / 105, 4.5), plan3 = x => 131 + 8 * n(x / 80, 11.5), pli = (d, k) => 0.24 * Math.exp(-d / k);
  pixels(g, (x, y) => {
    const a = m(x, y); if (!a) return null;
    const c2 = plan2(x), c3 = plan3(x), p = y > c3 ? 2 : y > c2 ? 1 : 0, haut = p === 2 ? y - c3 : p ? y - c2 : 6, bas = p === 2 ? 99 : (p ? c3 : Math.min(c2, c3)) - y;
    const l = 0.6 + 0.4 * fbm(n, x / 34 + p * 9, y / 9, 4) + 0.1 * n(x / 3, y * 1.2) + pli(haut, 3.4) - 0.1;
    return [...mele(rampe(PRE[s], l), air, [0.46, 0.27, 0.12][p] + 0.3 * lisse(9, 0, bas)), a];
  });
  // Touches d'herbe
  const r = alea(5);
  for (let k = 0; k < larg * 9; k++) { const x = x0 + r() * larg, y = 100 + r() * 42; if (m(x, y) < 0.9) continue; const p = y > plan3(x) ? 0.1 : y > plan2(x) ? 0.25 : 0.44; brin(g, x, y, -1.57 + (r() - 0.5) * 0.9, 0.9 + r() * 1.1, 0.35, mele(rampe(PRE[s], r()), air, p), 0, 0.5); }
  // Les bois et les toits, du plus loin au plus près
  const B = [], rb = alea(23), entier = masqueDe([-60, 84, 1720, 58], 2, c => c.fill(new Path2D(CRETE + 'V145H0Z')));
  const sommet = x => { let y = 100; while (y < 130 && entier(Math.max(2, Math.min(1598, x)), y) < 0.5) y += 0.5; return y; };
  for (const [cx, nb, e] of [[42, 5, 0], [165, 8, 0], [330, 5, 0], [560, 9, 0], [705, 5, 0], [775, 7, 0], [1010, 9, 0], [1120, 5, 0], [1268, 8, 0], [1392, 5, 0], [1560, 6, 0], [96, 5, 1], [268, 6, 1], [420, 5, 1], [640, 6, 1], [850, 7, 1], [955, 5, 1], [1190, 7, 1], [1340, 6, 1], [1510, 5, 1]])
    for (let i = 0; i < nb; i++) { const x = cx + (rb() - 0.5) * nb * 9, R = (e ? 6.2 : 4.4) * (0.7 + rb() * 0.6); B.push([x, (e ? plan2(x) + 4 : Math.max(plan2(x) - 6, sommet(x) + 1.5)) + rb() * 3, R, e]); }
  for (const [x, h, k] of [[238, 21, 5], [486, 12, 1], [664, 11, 2], [905, 12, 1], [1082, 19, 4], [1236, 12, 2], [1436, 11, 1]]) B.push([x, Math.max(plan2(x) - 3, sommet(x) + 1.5), h, -k]);
  for (const [x, y, R, e] of B.sort((a, b) => a[1] - b[1])) {
    if (x < x0 - 24 || x > x0 + larg + 24) continue;
    if (e < 0) { toitLoin(g, x, y, R, -e, air); continue; }
    calque2(g, [x - R * 2, y - R, R * 4, R * 2], c => { c.fillStyle = 'rgba(30,60,50,.35)'; c.beginPath(); c.ellipse(x + 1, y + 0.6, R * 1.05, R * 0.24, 0, 0, 7); c.fill(); }, 0.8);
    branche(g, [[x, y + 0.6, R * 0.2], [x - R * 0.05, y - R * 0.7, R * 0.13]], ['#4a3526', '#8a6a4a'], x | 0, 0);
    feuillage(g, [[x, y - R * 1.15, R * 0.8], [x - R * 0.5, y - R * 0.8, R * 0.55], [x + R * 0.52, y - R * 0.78, R * 0.55], [x + R * 0.1, y - R * 1.6, R * 0.5]], { cs: FEUILLES[s].map(c => mele(c, air, e ? 0.24 : 0.44)), t: 1.15, d: 0.8, seed: x | 0, trou: 0.05 });
  }
  return g.canvas;
}

// La pleine lune : mers grises, cratères et bord plus sombre
export function lune() {
  const g = toile(CADRES.lune, 12), n = bruit(19), r = alea(5), C = Array.from({ length: 26 }, () => { const a = r() * 6.3, q = Math.sqrt(r()) * 10; return [Math.cos(a) * q, Math.sin(a) * q, 0.4 + r() ** 3 * 1.9]; });
  pixels(g, (x, y) => {
    const q = Math.hypot(x, y) / 11; if (q > 1.02) return null;
    let k = 0.86 - 0.24 * q ** 4 - 0.34 * lisse(0.02, 0.4, fbm(n, x / 9, y / 9, 4)) + 0.08 * fbm(n, x, y, 3);
    for (const [a, b, R] of C) { const d = Math.hypot(x - a, y - b) / R; if (d < 1.2) k += (d < 0.85 ? -0.09 : 0.1) * lisse(1.2, 1, d) + 0.07 * ((x - a) + (y - b)) / R * lisse(1, 0.4, d); }
    return [...rampe(['#a9a58f', '#d4cfb6', '#f3edd3', '#fffdf0'], k), lisse(1.02, 0.97, q)];
  });
  return g.canvas;
}

// La cascade : l'eau tombe en voiles entre les rochers, écume en bas (gelée l'hiver)
export function cascade(gel) {
  const g = toile(CADRES.cascade, 8), n = bruit(8), n2 = bruit(29);
  pixels(g, (x, y) => {
    const t = (y - 42) / 86, c = 1466 + 1.2 * n(y / 20, 2), L = 5 + 3.4 * t + 1.2 * n(y / 7, x > c ? 9 : 4), u = (x - c) / L; if (t < 0 || t > 1.03 || Math.abs(u) > 1.06) return null;
    const v = fbm(n, x / 1.5 + 0.8 * n(x / 5, y / 16), y / (gel ? 24 : 34), 4), k = 0.6 + 0.75 * v + 0.12 * (1 - Math.abs(u)) + 0.25 * lisse(0.75, 1, t);
    return [...rampe(gel ? ['#8fb4d2', '#c3deee', '#eef8ff', '#ffffff'] : ['#3f8fb4', '#8cc9dd', '#d3eef5', '#ffffff'], k), lisse(1.06, 0.72, Math.abs(u) + 0.2 * v) * lisse(0, 0.03, t)];
  });
  const cs = ['#2c4a42', '#4f7565', '#8bab90', '#d6e2bd'], neige = !!gel;
  for (const [x, y, R] of [[1457, 45, 4.4], [1475, 46, 4.8], [1454, 60, 2.6], [1477, 74, 3], [1456, 92, 3], [1478, 108, 3.4], [1454, 124, 5], [1479, 126, 5.4]]) pierre(g, x, y, R, { cs, seed: x + y, mousse: neige ? 0 : 0.5, neige, ombre: 0 });
  pixels(g, (x, y, s) => { const q = Math.hypot((x - 1466) / 15, (y - 129) / 6), d = 1 - q + 0.55 * fbm(n2, x / 3.4, y / 3, 4); if (d < 0.05) return null; const a = lisse(0.05, 0.6, d) * 0.95; const c = rampe(['#a9cfe0', '#e4f3f9', '#ffffff'], 0.5 + 0.8 * fbm(n, x / 2.4, y / 2, 3) - (y - 128) / 16); return [...(s[3] ? mele(s, c, a) : c), Math.max(s[3], a)]; });
  return g.canvas;
}
