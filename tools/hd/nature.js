// Le sol du jardin (herbe, eau, pierres, chemin) et les plantes. Coordonnées du dessin (js/jardin-dessins.js).
import { alea, borne, lisse, bruit, fbm, cretes, mele, rampe, toile, pixels, calque2, masqueDe, brin, feuille, branche, feuillage, pierre } from './peintre.js';
import { FEUILLES } from './fonds.js';
import { CADRES } from '../../js/hd.js';

const W = 1600, prof = y => 0.6 + (Math.min(360, Math.max(110, y)) - 120) / 240;
const HERBE = {
  printemps: ['#3a7a38', '#5c9c40', '#88bd4c', '#b5d766', '#e4f0a0'], ete: ['#2a5f30', '#477f38', '#6fa342', '#a0c452', '#d8e088'],
  automne: ['#6e5a24', '#97802f', '#bfa445', '#dcc76a', '#f3e6a4'], hiver: ['#b4c6da', '#d3dfec', '#e9f0f7', '#f7fafd', '#ffffff'],
};
const FLEURS = { printemps: ['#ff8fb8', '#ffffff', '#ffd84a', '#c9a0ff'], ete: ['#ffd84a', '#ffffff', '#ff8a5a', '#a98cff'], automne: ['#ffb347', '#e8663a', '#fff1c2'] };

const tachesFeuille = (g, r, x, y, k) => { for (let i = 0; i < 4; i++) feuille(g, x + (r() - 0.5) * 9 * k, y + (r() - 0.5) * 3 * k, r() * 3, 3.2 * k, 1.5 * k, rampe(['#a8481d', '#e08a2a', '#f4c04a'], r())); };
// Petite fleur des champs, vue de trois quarts
function fleurette(g, r, x, y, k, c, tige) {
  const h = (3.4 + r() * 2.6) * k;
  brin(g, x, y, -1.57 + (r() - 0.5) * 0.4, h, 0.7 * k, tige, 0.1);
  const fx = x, fy = y - h, n = 5 + (r() * 2 | 0);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r(); feuille(g, fx + Math.cos(a) * 1.1 * k, fy + Math.sin(a) * 0.75 * k, Math.atan2(Math.sin(a) * 0.7, Math.cos(a)), 2 * k, 1.1 * k, mele(c, '#ffffff', r() * 0.35)); }
  g.fillStyle = '#e9a92c'; g.beginPath(); g.ellipse(fx, fy, 0.6 * k, 0.45 * k, 0, 0, 7); g.fill();
}
// Une dalle plate : le dessus grenu et éclairé, la tranche sombre
export function dalle(g, x, y, rx, ry, seed, neige) {
  const n = bruit(seed), m = 1.3;
  calque2(g, [x - rx * 1.5, y - ry * 2, rx * 3, ry * 5], c => { c.fillStyle = 'rgba(20,35,20,.45)'; c.beginPath(); c.ellipse(x + rx * 0.06, y + ry * 0.55, rx * 1.1, ry * 1.05, 0, 0, 7); c.fill(); }, rx * 0.06);
  for (const [dy, bas] of [[ry * 0.34, true], [0, false]]) {
    const c = toile([x - rx * m, y - ry * m * 1.4, rx * 2 * m, ry * 2 * m * 1.4], g.e);
    pixels(c, (px, py) => {
      const u = (px - x) / rx, v = (py - y) / ry, a = Math.atan2(v, u), q = Math.hypot(u, v) / (1 + 0.1 * n(Math.cos(a) * 1.7, Math.sin(a) * 1.7 + 4));
      if (q > 1.04) return null;
      const b = fbm(n, px / rx * 3, py / rx * 5, 4), l = bas ? 0.05 : 0.62 - 0.12 * v - 0.1 * u + 0.5 * b + 0.25 * lisse(0.8, 0.96, q) * (v < 0 ? 1 : -1);
      let k = rampe(['#6f6552', '#a3957a', '#cbbd9d', '#e8dcc0', '#fbf4e0'], l);
      if (neige && !bas) k = mele(k, '#f6f9fd', lisse(-0.25, 0.1, b + 0.12));
      else if (!bas) k = mele(k, '#8ea05a', lisse(0.16, 0.42, b) * 0.5);
      return [...k, 1 - lisse(0.97, 1.04, q)];
    });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, Math.round((x - rx * m - g.cadre[0]) * g.e), Math.round((y + dy - ry * m * 1.4 - g.cadre[1]) * g.e)); g.restore();
  }
}

export function sol(s, x0, larg, { POND, BASSIN, RUISSEAU, SOL, PAS, ROCHERS, CHEMINS }) {
  const g = toile([x0, 118, larg, 242], 3), hiver = s === 'hiver', H = HERBE[s];
  const n = bruit(91), n2 = bruit(17), eauD = POND + BASSIN + RUISSEAU;
  const terre = masqueDe(g.cadre, g.e, c => { c.fill(new Path2D(SOL)); c.fillRect(x0 - 2, 170, larg + 4, 200); });
  const eau = masqueDe(g.cadre, g.e, c => c.fill(new Path2D(eauD)));
  const large = d => masqueDe(g.cadre, g.e, c => { c.filter = `blur(${d * g.e}px)`; c.fill(new Path2D(eauD)); });
  const rive = large(3), fondEau = large(11);
  const eauFloue = large(2.6), berge = (x, y) => lisse(0.15, 0.8, 1 - eauFloue(x, y));
  // Le relief : des vallons qui se recouvrent. Le haut de chacun prend le soleil, le creux derrière lui reste dans l'ombre
  const VALLONS = [[136, 5], [152, 7], [174, 9], [203, 10], [240, 12], [286, 15], [334, 17]], loinEau = large(16);
  const crete = (i, x) => VALLONS[i][0] + VALLONS[i][1] * 1.7 * n(x / (90 + 16 * i), i * 5.3 + 0.5), force = (i, x) => lisse(-0.3, 0.12, n2(x / (120 + 20 * i), i * 3.7 + 0.5));
  const relief = (x, y) => {
    let l = 0;
    for (let i = 0; i < VALLONS.length; i++) {
      const d = y - crete(i, x), k = prof(y), f = force(i, x);
      if (d >= 0) l += 0.34 * f * Math.exp(-d / (6 * k)) - 0.1 * f * lisse(0, 14 * k, d) * lisse(40 * k, 14 * k, d); else if (d > -34 * k) l -= 0.42 * f * Math.exp(d / (6.5 * k));
    }
    return l * (1 - lisse(0.02, 0.4, loinEau(x, y)));
  };
  // La prairie : grandes ondulations claires et sombres, plus contrastées en venant vers nous
  const pre = (x, y) => 0.5 + 0.42 * fbm(n, x / 58, y / (17 * prof(y)), 4) + 0.13 * n2(x / 7, y / 2.4) + relief(x, y);
  // L'allée et les sentiers : du gravier clair, le bord mangé par l'herbe
  const allee = masqueDe(g.cadre, g.e, c => { c.filter = `blur(${1.6 * g.e}px)`; const d = new Path2D(); for (const [i, C] of CHEMINS.entries()) for (const [x, y] of C) { const k = prof(y) ** 2 * (i ? 0.72 : 1); d.moveTo(x + 13 * k, y); d.ellipse(x, y, 13 * k, 5.6 * k, 0, 0, 7); } c.fill(d); });
  const gravier = (x, y) => lisse(0.36, 0.62, allee(x, y) + 0.34 * fbm(n2, x / 6, y / 3, 3));
  pixels(g, (x, y) => {
    const a = terre(x, y); if (!a) return null;
    let l = pre(x, y) - 0.16 * lisse(150, 360, y) + 0.12 * lisse(150, 122, y);
    let c = rampe(H, l * 0.9);
    c = mele(c, hiver ? '#e8f0f8' : s === 'automne' ? '#ecdca0' : '#cfe8b4', 0.34 * lisse(150, 120, y)); // l'air du lointain
    const q = gravier(x, y);
    if (q > 0.01) {
      const grain = n2(x * 1.9, y * 3.1) * 0.5 + n(x * 0.9, y * 1.7) * 0.4, t = 0.6 + 0.35 * fbm(n, x / 22, y / 9, 3) + 0.3 * grain + 0.6 * relief(x, y) - 0.5 * lisse(0.95, 0.4, q);
      c = mele(c, mele(rampe(hiver ? ['#8fa2b8', '#b9c8d8', '#d9e3ed', '#eef4f9'] : ['#7d6a48', '#ae9467', '#d2ba8c', '#ecdcb6', '#fbf2d8'], t), hiver ? '#e8f0f8' : '#dfe6c6', 0.42 * lisse(156, 122, y)), q * 0.94);
    }
    const b = rive(x, y); if (b > 0.02) c = mele(c, hiver ? '#b7c7d8' : '#8d7a4e', lisse(0.12, 0.5, b) * 0.8); // la terre humide du bord
    return [...c, a];
  });
  // L'eau. Au bord, elle est claire : on voit le sable, les galets et la lumière qui danse. Au large, elle rend la berge, les monts, puis le ciel
  const hasard = (p, q) => Math.abs(Math.sin(p * 127.1 + q * 311.7) * 43758.5453) % 1;
  const cellule = (u, v) => { // le galet (ou la lentille) le plus proche : [distance, écart avec le suivant, teinte, vers où]
    const i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, t = 0, z = 0;
    for (let p = i - 1; p < i + 2; p++) for (let q = j - 1; q < j + 2; q++) { const X = p + 0.1 + 0.8 * hasard(p, q) - u, Y = q + 0.1 + 0.8 * hasard(q + 57, p - 13) - v, d = Math.hypot(X, Y); if (d < a) { b = a; a = d; t = hasard(p + 5, q + 9); z = X + Y; } else if (d < b) b = d; }
    return [a, b - a, t, z];
  };
  const GALETS = ['#8d8a7e', '#c2b697', '#e2d9c2', '#7c8b88', '#b08f6c'], RENDU = { printemps: ['#2f6b45', '#5f9f73', '#93b9c4', '#b9c4e6', '#d3ebf8'], ete: ['#1f5a3a', '#4d8f66', '#86b2be', '#adbde2', '#c6e6f7'], automne: ['#6b5a2a', '#a9813c', '#a9a59a', '#b9bcd8', '#d6e6f2'], hiver: ['#5a7488', '#8aa5b8', '#aebfd4', '#c6d3e6', '#dcebf6'] }[s];
  pixels(g, (x, y, src) => {
    const a = eau(x, y); if (!a) return null;
    const cx = x < 1000 ? 604 : 1453, k = prof(y), t = lisse(142, 234, y), large2 = lisse(0.5, 0.93, loinEau(x, y)), o = fbm(n, x / 26, y / 3.4, 4), v = fbm(n2, x / 9 + o * 2, y / 1.7, 3), fin = fbm(n2, x / 4.4 + o * 3, y / 0.8, 2);
    // Le fond, un peu tordu par les rides
    const X = (x - cx + 1.5 * v) / k, Y = y + 0.5 * v, [d, e, tg, z] = cellule(X / 4.6, Y / 2.1), sable = 0.5 + 0.35 * fbm(n, x / 7, y / 3, 3);
    let lit = mele(mele('#9c8a60', '#e6d7ac', sable), GALETS[(tg * 5) | 0], lisse(0.04, 0.16, e) * (tg > 0.3 ? 0.95 : 0.2)); lit = mele(lit, '#2e3d38', lisse(0.12, 0, e) * 0.5 + lisse(0.2, 0.7, z) * 0.22); lit = mele(lit, '#fff8dc', lisse(-0.1, -0.5, z) * 0.3);
    lit = mele(lit, '#fdfbe6', lisse(0.8, 0.97, cretes(n2, x / 7, y / 3, 2)) * 0.5); // la lumière en filet
    let c = rampe(['#8fd2bd', '#55b3a8', '#308f97', '#1f7288', '#175b78'], borne(large2 * 0.72 + 0.16 * t + 0.14 * o));
    // Ce que l'eau rend : la berge et ses arbres, les collines, les monts, le ciel ; plus fort au loin
    const r0 = (y - (x < 1000 ? 147 : 193)) / (x < 1000 ? 84 : 42) + 0.16 * n(x / 23, 3.5) + 0.05 * n(x / 6, 1.5) + 0.05 * v + 0.07 * o; c = mele(c, rampe(RENDU, borne(r0 * 1.05)), (0.84 - 0.6 * t) * (0.8 + 0.4 * v));
    c = mele(c, RENDU[0], berge(x, y - 7 - 5 * n(x / 9, 8)) * (0.6 + 0.4 * v)); // le pied de la berge
    c = mele(c, lit, (1 - large2) ** 1.25 * (0.5 + 0.5 * t)); // la transparence
    c = mele(c, '#f4fcff', lisse(0.26, 0.5, v) * 0.34 + lisse(0.3, 0.55, fin) * 0.2 * large2); c = mele(c, '#0c3f58', lisse(-0.22, -0.5, v) * 0.34 * large2);
    if (hiver) {
      // La glace tient aux rives ; au milieu, l'eau reste libre
      const libre = 1 - Math.hypot((x - (cx === 604 ? 606 : 1453)) / (cx === 604 ? 104 : 52), (y - (cx === 604 ? 204 : 214)) / (cx === 604 ? 22 : 12)) + 0.42 * fbm(n, x / 19, y / 8, 4);
      let gl = rampe(['#86b2cd', '#aed0e2', '#d3e8f3', '#f6fcff'], 0.52 + 0.6 * fbm(n, x / 30, y / 12, 5) - 0.12 * large2 + 0.12 * v); gl = mele(gl, '#ffffff', lisse(0.93, 0.99, cretes(n2, x / 24, y / 10, 2)) * 0.85); gl = mele(gl, '#4d86a5', lisse(0.95, 0.995, cretes(n, x / 40, y / 15, 2)) * 0.5);
      gl = mele(gl, '#fbfdff', Math.max(lisse(0.05, 0.4, fbm(n2, x / 34, y / 10, 4)) * 0.8, lisse(0.55, 0.1, large2) * 0.85)); gl = mele(gl, '#ffffff', lisse(0.1, 0.02, Math.abs(libre - 0.02)) * 0.8);
      c = mele(mele(c, '#1d4a62', 0.45 * lisse(0.16, 0.02, libre)), gl, lisse(0.045, 0.02, libre));
    } else {
      // Lentilles d'eau (ou feuilles d'automne) amassées contre les rives
      const amas = fbm(n, x / 21 + 4, y / 8, 3) + 0.5 * (1 - large2) - (s === 'automne' ? 0.3 : 0.16), m = s === 'automne' ? 2.3 : 1.25, [dl, , tl] = cellule((x - cx) / k / m, y / m * 2.1);
      if (amas > 0.16 + tl * 0.42 && dl < 0.42) c = mele(mele(c, '#0e3b3c', 0.4), rampe(s === 'automne' ? ['#8e3a1a', '#d0702a', '#f0b040', '#fbe08a'] : ['#2f6f36', '#5a9a3e', '#93c653', '#d2ec8a'], borne(tl + 0.3 * (0.4 - dl))), lisse(0.42, 0.34, dl));
    }
    c = mele(c, '#12404f', lisse(0.99, 0.2, eau(x, y - 2.6)) * 0.55); // l'ombre de la berge du haut
    c = mele(c, '#f2fbf6', lisse(0.09, 0.02, Math.abs(eauFloue(x, y) - 0.62 - 0.06 * v)) * (hiver ? 0 : 0.4)); // le liseré du bord
    return [...mele(src, c, a), 1];
  });
  // L'herbe, du fond vers l'avant
  const r = alea(9), B = [];
  for (let k = 0; k < 62000; k++) { const y = 121 + (r() ** 0.8) * 246; B.push([y, r() * W, r(), r(), r(), r()]); }
  B.sort((a, b) => a[0] - b[0]);
  for (const [y, x, a, b, c, d] of B) {
    if (x < x0 - 14 || x > x0 + larg + 14) continue;
    const k = prof(y), l = pre(x, y), touffe = fbm(n2, x / (11 * k), y / (4 * k), 3);
    if (touffe < -0.12 && a > (hiver ? 0.04 : 0.25) || eau(x, Math.min(359, y)) > 0.3 || terre(x, Math.min(359.5, y)) < 0.5 || gravier(x, Math.min(359, y)) > 0.3 + 0.5 * c * c) continue;
    const bord = rive(x, Math.min(359, y)) > 0.25 ? 1.25 : 1, h = (1.5 + 3.4 * b + 2.6 * Math.max(0, touffe)) * k * k * 1.05 * bord * (hiver ? 0.5 : 1);
    brin(g, x, y + 0.4, -1.57 + (c - 0.5) * 0.95, h, (0.5 + 0.4 * d) * k, rampe(H, borne(l * 0.75 + (d - 0.42) * 0.55 + touffe * 0.25)), (a - 0.5) * 0.5, 0.92);
  }
  // Les pas japonais
  for (const [x, y] of PAS) { const k = prof(y) / prof(220); if (x > x0 - 30 && x < x0 + larg + 30) dalle(g, x, y, 9 * k, 3.5 * k, x + y, hiver); }
  // Les pierres du bord de l'eau, moussues
  const P = [[452, 176, 7], [461, 167, 5], [466, 160, 6], [481, 154, 5], [496, 151, 7], [512, 149, 4.4], [550, 147, 5], [560, 144, 4], [636, 145, 5], [646, 147, 4], [690, 149, 7], [704, 149, 5], [716, 152, 4.6], [730, 157, 6], [744, 164, 5], [754, 175, 7], [760, 188, 5], [756, 200, 6], [750, 211, 5], [738, 220, 7], [722, 227, 5], [700, 230, 6], [684, 232, 4], [494, 228, 5], [472, 220, 7], [460, 212, 5], [452, 204, 6], [448, 193, 5],
    [1380, 204, 6], [1376, 215, 5], [1384, 226, 6], [1398, 232, 5], [1410, 196, 4], [1528, 206, 6], [1534, 217, 4.4], [1520, 228, 7], [1503, 234, 5], [1456, 129, 4], [1455, 141, 3.4], [1478, 132, 5], [1482, 145, 3.6], [1492, 158, 4], [1480, 178, 4], [1452, 172, 4], [1440, 183, 3.6], [1426, 194, 4], [1482, 194, 5], [1496, 194, 4], ...ROCHERS];
  for (const [x, y, R] of P.sort((a, b) => a[1] - b[1])) if (x > x0 - 30 && x < x0 + larg + 30) {
    pierre(g, x, y - R * 0.12, R * 1.18, { seed: x * 7 + y, h: 0.6, mousse: hiver ? 0 : 0.42, neige: hiver, cs: (x + y) % 3 ? undefined : ['#4f565c', '#7f888c', '#b3b9b6', '#e6e6da'] });
    const k = prof(y); // quelques brins au pied de la pierre
    if (eau(x, Math.min(359, y + R * 0.7)) < 0.2) for (let i = 0; i < 9; i++) { const c = r(); brin(g, x + (r() - 0.5) * R * 2.3, y + R * 0.62, -1.57 + (r() - 0.5), (2 + r() * 3.4) * k, 0.8 * k, rampe(H, 0.2 + c * 0.6), r() - 0.5); }
  }
  // Fleurs des champs, feuilles tombées, traces de vent sur la neige
  const rf = alea(53), F = FLEURS[s];
  for (let i = 0; i < 420; i++) {
    const cx = rf() * W, y = 128 + rf() * 226, a = rf(), b = rf(), c = rf(), x = cx + 26 * n(cx / 40, y / 20);
    if (!F || n2(x / 60, y / 24 + 5) < 0.02 || x < x0 - 10 || x > x0 + larg + 10 || rive(x, y) > 0.06 || gravier(x, y) > 0.05) continue;
    if (s === 'automne' && b < 0.6) tachesFeuille(g, alea(i + 1), x, y, prof(y)); else fleurette(g, alea(i + 1), x, y, prof(y) * 0.95, F[(c * F.length) | 0], H[1]);
  }
  return g.canvas;
}

/* ---------- Plantes du décor : haie, azalée, roseaux, touffes (chacune sur sa toile, pied en (0, 0)) ---------- */
const poudre = (g, amas, s) => { if (s !== 'hiver') return; feuillage(g, amas.map(([x, y, R]) => [x - R * 0.06, y - R * 0.42, R * 0.72]), { cs: ['#b9cade', '#dbe6f1', '#f3f7fc', '#ffffff'], t: 1.6, d: 0.75, seed: 4, etire: 0.62 }); };
const TOUJOURS = ['#1c4431', '#2f6340', '#4f8a4c', '#86b264', '#c3d99a']; // persistant, sous la neige
export function haie(w, s, seed) {
  const g = toile(CADRES[`haie${w}`], 5), r = alea(seed), A = [];
  for (let x = -w / 2 + 5; x <= w / 2 - 5; x += 7) A.push([x, -6 - r() * 2.5, 6.4 + r() * 1.8]);
  feuillage(g, A, { cs: s === 'hiver' ? TOUJOURS : FEUILLES[s], t: 1.9, seed, etire: 0.86 }); poudre(g, A, s);
  return g.canvas;
}
export function azalee(s) {
  const g = toile(CADRES.azalee, 8), r = alea(3), A = [[-8, -4.5, 6.6], [0, -7.5, 8.4], [8, -4.6, 6.6], [-3, -3, 6], [4, -3, 6]];
  feuillage(g, A, { cs: s === 'hiver' ? TOUJOURS : s === 'automne' ? FEUILLES.automne : FEUILLES.ete, t: 1.7, seed: 6, etire: 0.86 }); poudre(g, A, s);
  if (s === 'printemps' || s === 'ete') for (let i = 0; i < (s === 'printemps' ? 90 : 44); i++) {
    const a = r() * 6.283, q = Math.sqrt(r()), x = Math.cos(a) * q * 14, y = -7.5 + Math.sin(a) * q * 8; if (y > -0.5) continue;
    const c = rampe(['#c2246c', '#ec4f93', '#ff8cba', '#ffd0e2'], 0.55 - 0.3 * Math.sin(a) * q - 0.2 * Math.cos(a) * q + (r() - 0.5) * 0.4);
    for (let k = 0; k < 5; k++) { const b = k * 1.257 + i; feuille(g, x + Math.cos(b) * 0.8, y + Math.sin(b) * 0.6, b, 1.5, 1, mele(c, '#ffffff', 0.15 * (k % 2))); }
    g.fillStyle = '#ffe9a0'; g.fillRect(x - 0.18, y - 0.18, 0.36, 0.36);
  }
  return g.canvas;
}
export function roseaux(s) {
  const g = toile(CADRES.roseaux, 6), r = alea(12), C = s === 'hiver' ? ['#7d6c45', '#a8966a', '#cdbd8e', '#ede2bd'] : s === 'automne' ? ['#7a5a20', '#a9842f', '#d2ae4e', '#f0d88a'] : ['#1f5c33', '#3d8840', '#6fb351', '#b6df7e'];
  for (let i = 0; i < 44; i++) { const x = (r() - 0.5) * 15, h = 20 + r() * 26; brin(g, x, 1 + r() * 2, -1.57 + x * 0.018 + (r() - 0.5) * 0.24, h, 1.1 + r() * 1.1, rampe(C, r() * 0.62 + i / 44 * 0.36), (x / 14 + (r() - 0.5) * 0.7) * 0.55); }
  for (const [x, h, a] of [[-4, 42, -0.05], [2, 47, 0.03], [6.5, 37, 0.13], [-8, 33, -0.16]]) {
    const tx = x + Math.sin(a) * h, ty = 1 - Math.cos(a) * h; branche(g, [[x, 1, 0.9], [(x + tx) / 2, (1 + ty) / 2, 0.8], [tx, ty, 0.6]], [C[0], C[2]], x + 20, 0);
    const bx = tx - Math.sin(a) * 6, by = ty + Math.cos(a) * 6;
    branche(g, [[bx - Math.sin(a) * 5, by + Math.cos(a) * 5, 2.2], [bx, by, 3], [bx + Math.sin(a) * 4, by - Math.cos(a) * 4, 2]], ['#4a2a16', '#7a4a26', '#b57b45'], x + 9, 2.4);
    if (s === 'hiver') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(bx + Math.sin(a) * 4, by - Math.cos(a) * 4.6, 1.4, 0.9, 0, 0, 7); g.fill(); }
  }
  return g.canvas;
}
// Une touffe d'herbes hautes (le bord du premier plan ; en petit, elle ondule dans la prairie)
export function touffe(s, seed = 5, n = 70, l = 32) {
  const g = toile(CADRES.touffe, 4), r = alea(seed), H = HERBE[s];
  for (let i = 0; i < n; i++) { const x = (r() + r() - 1) * 34, k = 1 - Math.abs(x) / 60; brin(g, x, 4, -1.57 + x * 0.014 + (r() - 0.5) * 0.35, (l * 0.5 + r() * l * 0.75) * k, 1.6 + r() * 1.6, rampe(H, 0.08 + i / n * 0.55 + r() * 0.3), (x / 30 + (r() - 0.5)) * 0.5); }
  if (FLEURS[s]) for (let i = 0; i < 5; i++) fleurette(g, r, (r() - 0.5) * 50, -8 - r() * 14, 1.7, FLEURS[s][i % FLEURS[s].length], H[1]);
  return g.canvas;
}
