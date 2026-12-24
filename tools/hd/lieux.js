// Les trois lieux de la navigation : la cour d'école (S'exercer), la place du marché (Découvrir), la maison de Bao (Profil).
// Chaque dessin est une grille de cases égales : js/views/explorer.js pose un bouton par case, dans le même ordre, et son nom sur les 34 derniers points de la case.
import { alea, borne, lisse, bruit, fbm, mele, rampe, toile, pixels, brin } from './peintre.js';
import { TUILES, gamme, bois, mur, blocs, toit } from './batis.js';
import { pose, ombre, image, ecriture, vol, voile, lueur, hanzi, rond, ell, enseigne, sol, lanterne, plateau, bol, theiere, verre, baguettes, panier, etagere, poutres, colonne, ciel, rouleau, plante, valise, pile, bache, LAQUE, NOYER, CHENE, DORE } from './decors.js';

const L = 390, E = 3, BRIQUE = ['#4a4f54', '#6c7378', '#8d9599', '#b1b8ba', '#d6dbdb'], DALLE = ['#5b5140', '#8a7d6a', '#b9aa90', '#ddd0b6', '#f7eedb'];
const dessin = (g, f) => { g.save(); g.beginPath(); f(g); g.clip(); return () => g.restore(); };
const soir = (g, h) => { const G = g.createLinearGradient(0, 0, 0, h); g.save(); g.globalCompositeOperation = 'soft-light'; G.addColorStop(0, 'rgba(255,240,205,.5)'); G.addColorStop(1, 'rgba(120,70,40,.22)'); g.fillStyle = G; g.fillRect(0, 0, L, h); g.restore(); };
const pieceOr = (p, x, y, r) => { p.piece(ell(x, y, r, r * 0.42), { m: 'or', c: '#e8b03a', R: 2 }); p.piece(rond(x - r * 0.2, y - r * 0.12, r * 0.4, r * 0.22, 0.4), { m: 'laque', c: '#5a3410', R: 0.6, ombre: 0, cerne: 0 }); };
const livreOuvert = (p, x, y) => { for (const s of [-1, 1]) p.piece(`M${x} ${y}q${s * 9} -6 ${s * 21} -2l${s * 3} 9q${s * -13} -3 ${s * -24} 2z`, { m: 'lin', c: '#fbf4e0', R: 3, alb: q => { q.strokeStyle = 'rgba(50,30,20,.55)'; q.lineWidth = 0.7; for (let i = 0; i < 3; i++) { q.beginPath(); q.moveTo(x + s * 4, y + 1.4 + i * 2); q.lineTo(x + s * 18, y - 1.4 + i * 2.2); q.stroke(); } } }); };

/* ---------- La cour d'école : 3 × 2 cases de 130 × 185 ---------- */
async function cour() {
  const fond = toile([0, 0, L, 370], E); let g = fond; ciel(g, 140); await image(g, 'hd/monts-0', -90, 10, 620, { flou: 0.9, a: 0.85 });
  // Les murs de la cour, un arbre de chaque côté
  await image(g, 'hd/ginkgo-automne', -30, -10, 134); await image(g, 'hd/cerisier-printemps', 288, -12, 126, { miroir: true }); sol(g, 150, { cs: DALLE, quoi: 'dalles', pas: 44, yh: 10, reflet: 0.1, bas: 370 });
  g = toile([0, 30, L, 180], E); // la première rangée, peinte à part puis posée
  for (const [x, w] of [[-10, 146], [254, 146]]) { blocs(g, x, 104, w, 82, { cs: BRIQUE, bl: 17, as: 8, seed: 4 }); toit(g, { x: x + w / 2, y: 108, w: w / 2 + 6, r: w / 2, h: 16, cs: TUILES.ardoise, l: 1, seed: 3, pas: 4, bout: false }); }
  // 1. Là où Bao attend (il est posé par l'app) : son ombre et une plante
  ombre(g, 65, 180, 34, 6, 0.4, 4); plante(g, 16, 190, 0.62, 4);
  // 2. La scène de théâtre
  ombre(g, 195, 186, 76, 7, 0.5, 5); g.fillStyle = '#3a120e'; g.fillRect(136, 72, 118, 92);
  { const q = toile([136, 72, 118, 92], E), n = bruit(5); pixels(q, (x, y) => { const k = 0.5 + 0.34 * Math.sin(x / 3.1 + 1.6 * n(x / 40, y / 60)) - 0.2 * lisse(90, 72, y); return rampe(['#4a0f0c', '#8e1f16', '#c8372a', '#ec6a4a'], borne(k)); }); pose(g, q.canvas, 136, 72); }
  for (const s of [-1, 1]) vol(g, [130, 66, 130, 104], p => p.piece(`M${195 + s * 58} 74h${-s * 40}q${-s * 2} 40 ${s * 26} 60q${s * 8} 12 ${s * 4} 30h${s * 10}z`, { m: 'soie', c: ['#f0c860', '#c98a24'], R: 10 }));
  await image(g, 'opera', 164, 84, 62); bois(g, 126, 164, 138, 18, CHENE, { seed: 4 }); voile(g, 126, 164, 138, 18, [[0, 'rgba(60,24,12,0)'], [1, 'rgba(40,16,10,.5)']]);
  for (const x of [134, 256]) colonne(g, x, 66, 168, 9); bois(g, 126, 62, 138, 11, gamme([26, 86, 92]), { seed: 3 });
  toit(g, { x: 195, y: 66, w: 88, r: 62, h: 34, cs: TUILES.jade, l: 7, seed: 5, pas: 4 }); enseigne(g, 195, 72, 52, 17, '戏台', 12);
  for (const x of [146, 244]) lanterne(g, x, 96, 8);
  // 3. Le grand gong
  ombre(g, 325, 184, 48, 6, 0.5, 4); for (const x of [282, 368]) { bois(g, x - 4, 82, 8, 100, LAQUE, { vert: true, rond: true, seed: x }); bois(g, x - 12, 176, 24, 8, LAQUE, { seed: 2 }); } bois(g, 270, 78, 110, 9, LAQUE, { rond: true, vert: false, seed: 6 });
  vol(g, [276, 72, 98, 112], p => { for (const x of [272, 378]) p.piece(ell(x, 82, 5, 6), { m: 'or', c: '#e8b03a', R: 4 }); for (const x of [306, 344]) p.trait(`M${x} 86L${x + (x < 325 ? 4 : -4)} 104`, 1.4, '#7a1a10', { eff: [0.02, 0.02] }); p.piece(ell(325, 132, 34, 34), { m: 'or', c: ['#f4cf6a', '#a86a1c'], R: 8 }); p.piece(ell(325, 132, 24, 24), { m: 'or', c: ['#e0a840', '#8a5214'], R: 12, ombre: 0.2 }); p.piece(ell(325, 132, 8, 8), { m: 'or', c: '#ffe29a', R: 7 }); p.trait('M352 178L372 128', 3, '#8a4a24', { eff: [0.02, 0.02] }); p.piece(ell(373, 124, 7, 8), { m: 'soie', c: '#d8432a', R: 6 }); });
  hanzi(g, '锣', 325, 156, 9, '#5a2a0c', { dore: false, a: 0.7 });
  pose(fond, g.canvas, 0, 0); g = toile([0, 262, L, 156], E);
  // 4. La table du conteur
  ombre(g, 65, 402, 58, 7, 0.45, 5); plateau(g, 10, 340, 110, 18, NOYER, { bas: 40, seed: 7, pied: 8, tablier: 9 });
  vol(g, [4, 270, 124, 90], p => { pile(p, 20, 350, 34, 7, 3); pile(p, 24, 312, 26, 3, 8); p.piece('M100 344q-6-14 2-24h10q8 10 2 24z', { m: 'laque', c: ['#ffffff', '#cfdce6'], R: 7, alb: q => { q.strokeStyle = '#2f68a8'; q.lineWidth = 1.4; for (const y of [326, 338]) { q.beginPath(); q.moveTo(90, y); q.quadraticCurveTo(107, y + 4, 124, y); q.stroke(); } } }); for (const [a, b] of [[-5, -26], [1, -32], [6, -24]]) { p.trait(`M107 322L${107 + a * 1.4} ${322 + b}`, 1.8, '#a8703a', { eff: [0.05, 0.05] }); p.piece(ell(107 + a * 1.4, 320 + b, 1.8, 4), { m: 'peau', c: '#241a18', R: 1.6, ombre: 0 }); } livreOuvert(p, 78, 346); });
  // 5. La table à thé, deux tabourets : on y parle à deux
  ombre(g, 195, 402, 62, 8, 0.45, 5); for (const x of [146, 244]) { vol(g, [x - 20, 348, 40, 60], p => { p.piece(`M${x - 13} 360q-6 20 0 40h26q6-20 0-40z`, { m: 'laque', c: ['#4f9a94', '#1f4f56'], R: 12, alb: q => { q.strokeStyle = 'rgba(240,220,160,.75)'; q.lineWidth = 1.4; for (const y of [368, 392]) { q.beginPath(); q.moveTo(x - 22, y); q.quadraticCurveTo(x, y + 6, x + 22, y); q.stroke(); } } }); p.piece(ell(x, 359, 14, 5), { m: 'laque', c: '#c8372a', R: 4 }); }); }
  plateau(g, 158, 334, 74, 20, CHENE, { bas: 44, seed: 11, pied: 7, tablier: 8 }); vol(g, [150, 290, 92, 66], p => { theiere(p, 195, 334, 13); verre(p, 170, 341, 5.5); verre(p, 222, 341, 5.5); });
  { const q = toile([176, 268, 40, 48], E), n = bruit(3); pixels(q, (x, y) => { const v = (316 - y) / 48, d = Math.abs(x - 195 - 6 * n(y / 14, 2) * v) / (3 + 7 * v); return d > 1 ? null : [1, 1, 1].map(() => 255).concat(0.34 * (1 - d) * lisse(0, 0.2, v) * lisse(1, 0.4, v)); }); pose(g, q.canvas, 176, 268); }
  // 6. Le panneau d'affichage
  ombre(g, 325, 402, 54, 6, 0.45, 4); for (const x of [280, 370]) bois(g, x - 4, 290, 8, 112, NOYER, { vert: true, rond: true, seed: x }); bois(g, 276, 296, 98, 72, CHENE, { seed: 12 }); g.fillStyle = 'rgba(40,20,10,.25)'; g.fillRect(282, 301, 86, 62);
  toit(g, { x: 325, y: 296, w: 62, r: 46, h: 20, cs: TUILES.ardoise, l: 4, seed: 8, pas: 4 });
  for (const [x, y, w, h, c, t, k] of [[286, 304, 26, 34, '#fbf3dc', '通知', '#2a1c16'], [316, 302, 30, 26, '#d8432a', '欢迎', '#ffe08a'], [316, 332, 22, 28, '#fbf3dc', '菜单', '#2a1c16'], [343, 332, 22, 26, '#cfe2ea', '车站', '#1f3f5a'], [349, 304, 16, 22, '#f7dfa0', '早', '#8a2a1c'], [288, 342, 24, 17, '#dbe8c8', '书店', '#2a4a24']]) { ombre(g, x + w / 2 + 1, y + h / 2 + 2, w / 2 - 4, h / 2 - 4, 0.4, 1.4); mur(g, x, y, w, h, c, { seed: x, ombre: 0, sale: 0 }); hanzi(g, t, x + w / 2, y + Math.min(h / 2, 11), Math.min(10, w / 2.3), k, { dore: false }); g.fillStyle = 'rgba(60,40,30,.4)'; for (let i = y + 20; i < y + h - 3; i += 4) g.fillRect(x + 4, i, w - 8, 0.9); vol(g, [x + w / 2 - 4, y - 3, 8, 8], p => p.piece(ell(x + w / 2, y + 1, 2, 2), { m: 'or', c: '#e8b03a', R: 1.6 })); }
  pose(fond, g.canvas, 0, 196); soir(fond, 370); return fond.canvas;
}

/* ---------- La place du marché : la carte sur une rangée, puis 3 × 2 étals ; cases de 195 × 156 ---------- */
async function place() {
  const g = toile([0, 0, L, 624], E); ciel(g, 180); await image(g, 'hd/monts-0', -60, 30, 560, { flou: 1, a: 0.8 }); await image(g, 'hd/maison-jiulou', -44, 40, 136, { flou: 0.4 }); await image(g, 'hd/maison-chaguan', 300, 40, 136, { flou: 0.4 });
  sol(g, 146, { cs: DALLE, quoi: 'dalles', pas: 40, yh: 30, reflet: 0.08, bas: 624 });
  // La grande carte de Chine, tendue entre deux mâts
  ombre(g, 195, 150, 150, 6, 0.45, 4); for (const x of [52, 338]) { bois(g, x - 4, 8, 8, 142, LAQUE, { vert: true, rond: true, seed: x }); vol(g, [x - 8, 0, 16, 16], p => p.piece(ell(x, 8, 5.4, 6), { m: 'or', c: '#e8b03a', R: 4 })); }
  ombre(g, 197, 74, 134, 50, 0.4, 5); { const fin = dessin(g, q => q.rect(62, 22, 266, 98)); await image(g, 'carte/fond', 62, -30, 266); fin(); } for (const y of [16, 116]) bois(g, 48, y, 294, 8, NOYER, { rond: true, vert: false, seed: y });
  const etal = async (i, c, f) => { // un étal : auvent rayé, fond sombre, comptoir ; f peint la marchandise, posée à y
    const x = i % 2 ? 204 : 12, y = 156 + (i >> 1) * 156, w = 174; ombre(g, x + w / 2, y + 148, w / 2, 7, 0.5, 5);
    for (const X of [x + 5, x + w - 5]) bois(g, X - 3, y + 16, 6, 130, CHENE, { rond: true, vert: true, seed: X }); bois(g, x + 6, y + 30, w - 12, 70, gamme([88, 52, 34]), { seed: i + 3, vert: true }); voile(g, x + 6, y + 30, w - 12, 70, [[0, 'rgba(30,12,8,.72)'], [0.6, 'rgba(40,18,10,.25)'], [1, 'rgba(40,18,10,.05)']], 'multiply'); lueur(g, x + w / 2, y + 62, 84, [255, 206, 130], 0.4);
    await f(x, y + 100, w); bois(g, x, y + 100, w, 8, CHENE, { seed: i + 9 }); bois(g, x + 4, y + 108, w - 8, 38, gamme(c), { seed: i + 5 }); voile(g, x + 4, y + 108, w - 8, 38, [[0, 'rgba(30,12,8,.6)'], [0.4, 'rgba(40,18,10,.08)'], [1, 'rgba(40,18,10,.35)']]); bache(g, x - 3, y + 6, w + 6, 26, `rgb(${c})`.replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, a, b, d) => '#' + [a, b, d].map(v => (+v).toString(16).padStart(2, '0')).join('')));
  };
  await etal(0, [47, 106, 138], (x, y) => { valise(g, x + 14, y - 44, 58, 44, '#a86a34'); valise(g, x + 78, y - 34, 44, 34, '#2f6a6a'); vol(g, [x + 70, y - 62, 100, 64], p => { p.piece(`M${x + 80} ${y - 49}q20 -26 40 0z`, { m: 'lin', c: ['#f2dca4', '#c99a50'], R: 9 }); p.piece(ell(x + 148, y - 24, 17, 17), { m: 'laque', c: ['#7fc0dc', '#2a6a92'], R: 14, alb: q => { q.fillStyle = '#7fae5a'; for (const [a, b, r] of [[-6, -6, 7], [5, 4, 6], [9, -8, 4]]) { q.beginPath(); q.ellipse(x + 148 + a, y - 24 + b, r, r * 0.7, 0.4, 0, 7); q.fill(); } } }); p.trait(`M${x + 148} ${y - 44}a20 20 0 0 1 0 40`, 1.8, '#c98a1e', { eff: [0.02, 0.02] }); p.piece(`M${x + 138} ${y}l6-6h8l6 6z`, { m: 'or', c: '#c98a1e', R: 2 }); }); });
  await etal(1, [184, 58, 42], (x, y) => { vol(g, [x, y - 66, 176, 70], p => { panier(p, x + 38, y - 12, 26, 3); bol(p, x + 92, y - 15, 17, '#3f79b0', '#fff4dc'); baguettes(p, x + 84, y - 17, 34); theiere(p, x + 146, y - 13, 13); for (const [a, c] of [[82, '#c8372a'], [104, '#4f8a3a'], [60, '#d98a2a']]) { p.trait(`M${x + a + 20} ${y - 66}v14`, 1, '#5a2a1a', { eff: [0.02, 0.02] }); p.piece(ell(x + a + 20, y - 47, 5, 8), { m: 'peau', c, R: 4 }); } }); });
  await etal(2, [168, 40, 60], async (x, y) => { await image(g, 'tetedragon', x + 56, y - 56, 60); for (const [a, b, r] of [[24, 34, 13], [150, 34, 13]]) lanterne(g, x + a, y - b, r, a < 50 ? '春' : '节'); });
  await etal(3, [96, 82, 60], (x, y) => { vol(g, [x, y - 66, 176, 70], p => { const D = x + 40; for (const s of [-1, 0, 1]) p.piece(`M${D + s * 16 - 3} ${y - 18}h6l-1 18h-4z`, { m: 'or', c: ['#7f9a7a', '#3a5a4a'], R: 3 }); p.piece(rond(D - 25, y - 46, 50, 30, 9), { m: 'or', c: ['#9ab48a', '#3f6250'], R: 11, alb: q => { q.strokeStyle = 'rgba(30,50,40,.7)'; q.lineWidth = 1.6; for (let i = -20; i < 20; i += 9) q.strokeRect(D + i, y - 36, 5, 9); } }); for (const s of [-1, 1]) p.trait(`M${D + s * 18} ${y - 46}v-9h${s * 7}v9`, 3, '#4f7260', { eff: [0.02, 0.02] });
    p.piece(`M${x + 86} ${y - 56}h14q3 4-1 8q-2 5 6 10q15 12 7 28l-6 10h-26l-6-10q-8-16 7-28q8-5 6-10q-4-4-1-8z`, { m: 'laque', c: ['#ffffff', '#cfdce8'], R: 14, alb: q => { q.strokeStyle = q.fillStyle = '#2a5a9a'; q.lineWidth = 1.5; for (const v of [40, 8]) { q.beginPath(); q.moveTo(x + 66, y - v); q.quadraticCurveTo(x + 93, y - v + 5, x + 120, y - v); q.stroke(); } for (const [a, b, r] of [[93, 24, 6], [81, 27, 4], [105, 27, 4]]) { q.beginPath(); q.arc(x + a, y - b, r, 0, 7); q.fill(); } } });
    for (let i = 0; i < 9; i++) p.piece(rond(x + 124 + i * 4.6, y - 34, 4.2, 34, 1), { m: 'bois', c: ['#e2c07a', '#a87a3a'], R: 1.8, cerne: 0.5 }); }); for (const [i, t] of [...'史记'].entries()) hanzi(g, t, x + 145, y - 25 + i * 13, 11, '#3a1a10', { dore: false }); });
  await etal(4, [86, 62, 132], async (x, y) => { // le théâtre d'ombres : la lune, le dragon et la fée derrière la toile éclairée
    bois(g, x + 16, y - 64, 142, 64, LAQUE, { seed: 3 }); { const q = toile([x + 22, y - 60, 130, 56], E), n = bruit(8); pixels(q, (X, Y) => mele([255, 246, 206], [238, 164, 72], borne(Math.hypot((X - x - 87) / 74, (Y - y + 32) / 40) + 0.12 * n(X / 9, Y / 9)))); pose(g, q.canvas, x + 22, y - 60); }
    vol(g, [x + 20, y - 62, 134, 60], p => p.piece(ell(x + 118, y - 40, 15, 15), { m: 'soie', c: ['#fffbe8', '#ffe6a4'], R: 12, ombre: 0.1 })); { const fin = dessin(g, q => q.rect(x + 22, y - 60, 130, 56)); await image(g, 'dragon', x + 26, y - 60, 56); await image(g, 'lapin', x + 104, y - 38, 32); await image(g, 'hd/nuage-1', x + 70, y - 24, 60, { a: 0.8 }).catch(() => {}); fin(); } });
  await etal(5, [178, 34, 26], (x, y) => { // le 福 à l'envers, les sapèques, le chat porte-bonheur
    ombre(g, x + 88, y - 28, 25, 25, 0.4, 3); vol(g, [x + 54, y - 66, 66, 68], p => p.piece(`M${x + 87} ${y - 62}l30 30l-30 30l-30-30z`, { m: 'soie', c: '#d02a1c', R: 4 })); g.save(); g.translate(x + 87, y - 32); g.rotate(Math.PI / 4); g.strokeStyle = '#f0bd3c'; g.lineWidth = 1.6; g.strokeRect(-18, -18, 36, 36); g.rotate(Math.PI * 0.75); hanzi(g, '福', 0, 0, 27, DORE[3]); g.restore();
    vol(g, [x, y - 66, 176, 70], p => { for (const a of [22, 38]) { p.trait(`M${x + a} ${y - 64}V${y - 8}`, 1.2, '#c22a18', { eff: [0.02, 0.02] }); for (let i = 0; i < 3; i++) p.piece(`M${x + a - 6} ${y - 54 + i * 15}a6 6 0 1 0 12 0a6 6 0 1 0-12 0zM${x + a - 2} ${y - 56 + i * 15}v4h4v-4z`, { m: 'or', c: '#e0a83a', R: 2.4 }); for (const d of [-2, 0, 2]) p.trait(`M${x + a} ${y - 12}l${d} 11`, 0.9, '#d8301c'); }
      const C = x + 144; p.piece(`M${C - 15} ${y}q-6-22 5-28h20q11 6 5 28z`, { m: 'laque', c: ['#ffffff', '#e2ddd2'], R: 13 }); for (const s of [-1, 1]) p.piece(`M${C + s * 6} ${y - 48}l${s * 8}-9l${s * 3} 14z`, { m: 'laque', c: '#fff8ee', R: 3 }); p.piece(ell(C, y - 38, 16, 13), { m: 'laque', c: ['#ffffff', '#e8e2d6'], R: 11 }); p.piece(`M${C + 12} ${y - 28}q12-4 9-22q-1-6-6-5q-5 1-4 7q0 9-5 13z`, { m: 'laque', c: '#fff8ee', R: 5 }); p.piece(rond(C - 11, y - 28, 22, 4, 2), { m: 'soie', c: '#d8301c', R: 2 }); p.piece(ell(C, y - 14, 7, 9), { m: 'or', c: '#f0bd3c', R: 5 }); for (const s of [-1, 1]) p.trait(`M${C + s * 9} ${y - 39}q${-s * 3}-4 ${-s * 6} 0`, 1.3, '#2a1c16'); p.piece(ell(C, y - 35, 1.8, 1.2), { m: 'peau', c: '#e0607a', R: 1, ombre: 0 }); }); });
  soir(g, 624); return g.canvas;
}

/* ---------- La maison de Bao : 3 × 2 cases de 130 × 200 ---------- */
async function maison() {
  const g = toile([0, 0, L, 400], E); mur(g, 0, 0, L, 350, '#f1dfba', { seed: 6, ombre: 20, sale: 0.25 }); poutres(g, 10); sol(g, 346, { cs: NOYER, pas: 32, yh: 230, reflet: 0.2, bas: 400 }); bois(g, 0, 340, L, 9, NOYER, { seed: 4 });
  for (const x of [130, 260]) colonne(g, x, 24, 352, 9);
  // 1. L'étagère des badges
  etagere(g, 16, 50, 98, 106, 2, 3, (p, x, y, i, j) => { const c = ['#e8b03a', '#c8ced4', '#c07a3e', '#4f9a94', '#d8432a', '#e8b03a'][j * 3 + i]; p.piece(`M${x - 6} ${y - 40}h5l3 14h-5zM${x + 6} ${y - 40}h-5l-3 14h5z`, { m: 'soie', c: j ? '#2f5f8a' : '#c8372a', R: 2 }); p.piece(ell(x, y - 16, 12, 12), { m: 'or', c, R: 6 }); p.piece(ell(x, y - 16, 7.4, 7.4), { m: 'or', c, R: 3, ombre: 0.2 }); });
  // 2. Le coin boutique : le coffre et ses pièces
  ombre(g, 195, 158, 46, 6, 0.4, 4); bois(g, 144, 152, 102, 8, LAQUE, { seed: 5 }); for (const x of [156, 228]) bois(g, x, 160, 6, 14, LAQUE, { vert: true, seed: x }); await image(g, 'coffre', 154, 76, 82);
  vol(g, [140, 110, 112, 46], p => { for (const [x, y] of [[152, 149], [152, 146], [152, 143], [240, 149], [240, 146], [232, 150], [162, 151]]) pieceOr(p, x, y, 8); }); lueur(g, 195, 118, 60, [255, 214, 120], 0.3);
  for (const x of [156, 234]) lanterne(g, x, 60, 9);
  // 3. Les grades : le rouleau du lauréat et le bonnet de lettré
  rouleau(g, 296, 46, 58, 82, q => { hanzi(q, '状元', 325, 86, 24, '#1f1a18', { vert: true, dore: false }); q.fillStyle = '#b5261a'; q.fillRect(341, 106, 7, 7); }); bois(g, 278, 154, 94, 7, NOYER, { seed: 8 });
  vol(g, [270, 118, 110, 40], p => { for (const s of [-1, 1]) p.piece(`M${325 + s * 16} 146q${s * 14}-6 ${s * 28}-2q${s * 3} 3 0 6q${s * -16} 1 ${s * -28} 0z`, { m: 'soie', c: '#2a2830', R: 3 }); p.piece('M305 154q-1-16 8-18q2-12 12-12t12 12q9 2 8 18z', { m: 'soie', c: ['#4a4854', '#17151c'], R: 9 }); p.piece(ell(325, 144, 4.4, 5), { m: 'or', c: '#e8b03a', R: 3 }); });
  // 4. La porte ronde qui donne sur le jardin
  { const fin = dessin(g, q => q.arc(65, 288, 50, 0, 7)); const c = toile([10, 230, 112, 116], E), n = bruit(4); pixels(c, (x, y) => { const v = (y - 230) / 116; return y < 300 + 4 * n(x / 20, 1) ? rampe(['#8ec8ea', '#c8e6f0', '#f4f0d8'], v * 1.6) : rampe(['#5a8a3a', '#86b450', '#b8d878'], 0.5 + 0.5 * fbm(n, x / 7, y / 4, 4)); }); pose(g, c.canvas, 10, 230); await image(g, 'hd/bati-pavillon', 56, 254, 62); await image(g, 'hd/cerisier-printemps', 4, 238, 82); await image(g, 'hd/azalee-printemps', 54, 308, 56); const r = alea(3); for (let i = 0; i < 90; i++) brin(g, 14 + r() * 102, 326 + r() * 14, -1.57 + (r() - 0.5), 4 + r() * 6, 1, rampe(['#3f6a2a', '#8fbc58'], r())); fin(); }
  vol(g, [8, 230, 114, 118], p => { p.trait(ell(65, 288, 51, 51), 9, '#7a3a22', { eff: [0.001, 0.001] }); p.trait(ell(65, 287, 50, 50), 3.4, '#c98a58', { eff: [0.001, 0.001] }); });
  // 5. La porte ouverte sur la rue du village
  { const fin = dessin(g, q => q.rect(152, 236, 86, 112)); const c = toile([152, 236, 86, 112], E), n = bruit(7); pixels(c, (x, y) => (y < 316 ? rampe(['#8ec8ea', '#d4ebf0', '#f8efd4'], (y - 236) / 70) : rampe(['#a8987a', '#cdbd9c', '#e8dcc0'], 0.5 + 0.5 * fbm(n, x / 9, y / 3, 3)))); pose(g, c.canvas, 152, 236); await image(g, 'hd/bati-pagode', 206, 234, 26); await image(g, 'hd/maison-jiulou', 176, 262, 66); await image(g, 'hd/maison-chaguan', 136, 270, 66); fin(); }
  for (const [x, s] of [[146, 1], [228, -1]]) { bois(g, x, 234, 16, 114, LAQUE, { vert: true, seed: x }); voile(g, x, 234, 16, 114, [[0, s > 0 ? 'rgba(30,8,6,0)' : 'rgba(30,8,6,.5)'], [1, s > 0 ? 'rgba(30,8,6,.5)' : 'rgba(30,8,6,0)']], 'multiply', false); vol(g, [x, 286, 16, 16], p => p.piece(ell(x + (s > 0 ? 12 : 4), 294, 2.6, 2.6), { m: 'or', c: '#e8b03a', R: 2 })); }
  bois(g, 140, 226, 110, 10, NOYER, { seed: 6 }); enseigne(g, 195, 222, 58, 18, '宝宝家', 12, gamme([30, 50, 92]));
  // 6. Le paravent rond du signe chinois
  ombre(g, 325, 350, 48, 6, 0.5, 4); { const fin = dessin(g, q => q.arc(325, 280, 45, 0, 7)); const c = toile([280, 235, 90, 90], E), n = bruit(9); pixels(c, (x, y) => rampe(['#1f4a5a', '#2f7480', '#69a8a4', '#cfe0c4'], 0.4 + 0.5 * fbm(n, x / 26, y / 9, 4) + (y - 280) / 160)); pose(g, c.canvas, 280, 235); await image(g, 'dragonor', 284, 238, 84); fin(); }
  vol(g, [274, 228, 102, 126], p => { p.trait(ell(325, 280, 46, 46), 7, '#6a2f1c', { eff: [0.001, 0.001] }); p.trait(ell(325, 279, 46, 46), 2.4, '#d8a060', { eff: [0.001, 0.001] }); p.piece('M290 350q2-12 14-12h42q12 0 14 12z', { m: 'bois', c: ['#9a5a34', '#4a2414'], R: 5 }); for (const s of [-1, 1]) p.piece(`M${325 + s * 30} 340q${s * -2}-16 ${s * 6}-22l${s * 6} 5q${s * -6} 8 ${s * -3} 17z`, { m: 'bois', c: ['#9a5a34', '#4a2414'], R: 3 }); });
  soir(g, 400); return g.canvas;
}
const TEXTE = `${cour}${place}${maison}`;
export const LIEUX = Object.fromEntries(Object.entries({ cour, place, maison }).map(([id, f]) => [`lieux/${id}`, [async () => { await ecriture(TEXTE); return f(); }, 0.72]]));
