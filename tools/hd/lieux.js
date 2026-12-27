// Les six lieux de la navigation : la cour d'école (S'exercer), la place du marché (Découvrir), la maison de Bao (Profil), le cabinet du lettré (Mots et règles), la salle aux trésors (Collection), le pavillon de thé (Amis).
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
  bois(g, 126, 164, 138, 18, CHENE, { seed: 4 }); voile(g, 126, 164, 138, 18, [[0, 'rgba(60,24,12,0)'], [1, 'rgba(40,16,10,.5)']]);
  for (const x of [134, 256]) colonne(g, x, 66, 168, 9); bois(g, 126, 62, 138, 11, gamme([26, 86, 92]), { seed: 3 });
  toit(g, { x: 195, y: 66, w: 88, r: 62, h: 34, cs: TUILES.jade, l: 7, seed: 5, pas: 4 }); enseigne(g, 195, 72, 52, 17, '戏台', 12);
  // 3. Le grand gong
  ombre(g, 325, 184, 48, 6, 0.5, 4); for (const x of [282, 368]) { bois(g, x - 4, 82, 8, 100, LAQUE, { vert: true, rond: true, seed: x }); bois(g, x - 12, 176, 24, 8, LAQUE, { seed: 2 }); } bois(g, 270, 78, 110, 9, LAQUE, { rond: true, vert: false, seed: 6 });
  vol(g, [264, 72, 122, 20], p => { for (const x of [272, 378]) p.piece(ell(x, 82, 5, 6), { m: 'or', c: '#e8b03a', R: 4 }); });
  pose(fond, g.canvas, 0, 0); g = toile([0, 262, L, 156], E);
  // 4. La table du conteur
  ombre(g, 65, 402, 58, 7, 0.45, 5); plateau(g, 10, 340, 110, 18, NOYER, { bas: 40, seed: 7, pied: 8, tablier: 9 });
  vol(g, [4, 270, 124, 90], p => { pile(p, 20, 350, 34, 7, 3); pile(p, 24, 312, 26, 3, 8); p.piece('M100 344q-6-14 2-24h10q8 10 2 24z', { m: 'laque', c: ['#ffffff', '#cfdce6'], R: 7, alb: q => { q.strokeStyle = '#2f68a8'; q.lineWidth = 1.4; for (const y of [326, 338]) { q.beginPath(); q.moveTo(90, y); q.quadraticCurveTo(107, y + 4, 124, y); q.stroke(); } } }); for (const [a, b] of [[-5, -26], [1, -32], [6, -24]]) { p.trait(`M107 322L${107 + a * 1.4} ${322 + b}`, 1.8, '#a8703a', { eff: [0.05, 0.05] }); p.piece(ell(107 + a * 1.4, 320 + b, 1.8, 4), { m: 'peau', c: '#241a18', R: 1.6, ombre: 0 }); } livreOuvert(p, 78, 346); });
  // 5. La table à thé, deux tabourets : on y parle à deux
  ombre(g, 195, 402, 62, 8, 0.45, 5); for (const x of [146, 244]) { vol(g, [x - 20, 348, 40, 60], p => { p.piece(`M${x - 13} 360q-6 20 0 40h26q6-20 0-40z`, { m: 'laque', c: ['#4f9a94', '#1f4f56'], R: 12, alb: q => { q.strokeStyle = 'rgba(240,220,160,.75)'; q.lineWidth = 1.4; for (const y of [368, 392]) { q.beginPath(); q.moveTo(x - 22, y); q.quadraticCurveTo(x, y + 6, x + 22, y); q.stroke(); } } }); p.piece(ell(x, 359, 14, 5), { m: 'laque', c: '#c8372a', R: 4 }); }); }
  plateau(g, 158, 334, 74, 20, CHENE, { bas: 44, seed: 11, pied: 7, tablier: 8 }); vol(g, [150, 290, 92, 66], p => { theiere(p, 195, 334, 13); verre(p, 170, 341, 5.5); verre(p, 222, 341, 5.5); });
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
  await etal(2, [168, 40, 60], () => {}); // la tête de lion et les lanternes bougent : elles sont posées par l'app
  await etal(3, [96, 82, 60], (x, y) => { vol(g, [x, y - 66, 176, 70], p => { const D = x + 40; for (const s of [-1, 0, 1]) p.piece(`M${D + s * 16 - 3} ${y - 18}h6l-1 18h-4z`, { m: 'or', c: ['#7f9a7a', '#3a5a4a'], R: 3 }); p.piece(rond(D - 25, y - 46, 50, 30, 9), { m: 'or', c: ['#9ab48a', '#3f6250'], R: 11, alb: q => { q.strokeStyle = 'rgba(30,50,40,.7)'; q.lineWidth = 1.6; for (let i = -20; i < 20; i += 9) q.strokeRect(D + i, y - 36, 5, 9); } }); for (const s of [-1, 1]) p.trait(`M${D + s * 18} ${y - 46}v-9h${s * 7}v9`, 3, '#4f7260', { eff: [0.02, 0.02] });
    p.piece(`M${x + 86} ${y - 56}h14q3 4-1 8q-2 5 6 10q15 12 7 28l-6 10h-26l-6-10q-8-16 7-28q8-5 6-10q-4-4-1-8z`, { m: 'laque', c: ['#ffffff', '#cfdce8'], R: 14, alb: q => { q.strokeStyle = q.fillStyle = '#2a5a9a'; q.lineWidth = 1.5; for (const v of [40, 8]) { q.beginPath(); q.moveTo(x + 66, y - v); q.quadraticCurveTo(x + 93, y - v + 5, x + 120, y - v); q.stroke(); } for (const [a, b, r] of [[93, 24, 6], [81, 27, 4], [105, 27, 4]]) { q.beginPath(); q.arc(x + a, y - b, r, 0, 7); q.fill(); } } });
    for (let i = 0; i < 9; i++) p.piece(rond(x + 124 + i * 4.6, y - 34, 4.2, 34, 1), { m: 'bois', c: ['#e2c07a', '#a87a3a'], R: 1.8, cerne: 0.5 }); }); for (const [i, t] of [...'史记'].entries()) hanzi(g, t, x + 145, y - 25 + i * 13, 11, '#3a1a10', { dore: false }); });
  await etal(4, [86, 62, 132], async (x, y) => { // le théâtre d'ombres : la lune, le dragon et la fée derrière la toile éclairée
    bois(g, x + 16, y - 64, 142, 64, LAQUE, { seed: 3 }); { const q = toile([x + 22, y - 60, 130, 56], E), n = bruit(8); pixels(q, (X, Y) => mele([255, 246, 206], [238, 164, 72], borne(Math.hypot((X - x - 87) / 74, (Y - y + 32) / 40) + 0.12 * n(X / 9, Y / 9)))); pose(g, q.canvas, x + 22, y - 60); }
    vol(g, [x + 20, y - 62, 134, 60], p => p.piece(ell(x + 118, y - 40, 15, 15), { m: 'soie', c: ['#fffbe8', '#ffe6a4'], R: 12, ombre: 0.1 })); { const fin = dessin(g, q => q.rect(x + 22, y - 60, 130, 56)); await image(g, 'lapin', x + 104, y - 38, 32); await image(g, 'hd/nuage-1', x + 70, y - 24, 60, { a: 0.8 }).catch(() => {}); fin(); } });
  await etal(5, [178, 34, 26], (x, y) => { // le 福 à l'envers, les sapèques, le chat porte-bonheur
    ombre(g, x + 88, y - 28, 25, 25, 0.4, 3); vol(g, [x + 54, y - 66, 66, 68], p => p.piece(`M${x + 87} ${y - 62}l30 30l-30 30l-30-30z`, { m: 'soie', c: '#d02a1c', R: 4 })); g.save(); g.translate(x + 87, y - 32); g.rotate(Math.PI / 4); g.strokeStyle = '#f0bd3c'; g.lineWidth = 1.6; g.strokeRect(-18, -18, 36, 36); g.rotate(Math.PI * 0.75); hanzi(g, '福', 0, 0, 27, DORE[3]); g.restore();
    vol(g, [x, y - 66, 176, 70], p => { for (const a of [22, 38]) { p.trait(`M${x + a} ${y - 64}V${y - 8}`, 1.2, '#c22a18', { eff: [0.02, 0.02] }); for (let i = 0; i < 3; i++) p.piece(`M${x + a - 6} ${y - 54 + i * 15}a6 6 0 1 0 12 0a6 6 0 1 0-12 0zM${x + a - 2} ${y - 56 + i * 15}v4h4v-4z`, { m: 'or', c: '#e0a83a', R: 2.4 }); for (const d of [-2, 0, 2]) p.trait(`M${x + a} ${y - 12}l${d} 11`, 0.9, '#d8301c'); }
      const C = x + 144; p.piece(`M${C - 15} ${y}q-6-22 5-28h20q11 6 5 28z`, { m: 'laque', c: ['#ffffff', '#e2ddd2'], R: 13 }); for (const s of [-1, 1]) p.piece(`M${C + s * 6} ${y - 48}l${s * 8}-9l${s * 3} 14z`, { m: 'laque', c: '#fff8ee', R: 3 }); p.piece(ell(C, y - 38, 16, 13), { m: 'laque', c: ['#ffffff', '#e8e2d6'], R: 11 }); p.piece(rond(C - 11, y - 28, 22, 4, 2), { m: 'soie', c: '#d8301c', R: 2 }); p.piece(ell(C, y - 14, 7, 9), { m: 'or', c: '#f0bd3c', R: 5 }); for (const s of [-1, 1]) p.trait(`M${C + s * 9} ${y - 39}q${-s * 3}-4 ${-s * 6} 0`, 1.3, '#2a1c16'); p.piece(ell(C, y - 35, 1.8, 1.2), { m: 'peau', c: '#e0607a', R: 1, ombre: 0 }); }); });
  soir(g, 624); return g.canvas;
}

/* ---------- La maison de Bao : 3 × 2 cases de 130 × 200 ---------- */
async function maison() {
  const g = toile([0, 0, L, 400], E); mur(g, 0, 0, L, 350, '#f1dfba', { seed: 6, ombre: 20, sale: 0.25 }); poutres(g, 10); sol(g, 346, { cs: NOYER, pas: 32, yh: 230, reflet: 0.2, bas: 400 }); bois(g, 0, 340, L, 9, NOYER, { seed: 4 });
  for (const x of [130, 260]) colonne(g, x, 24, 352, 9);
  // 1. L'étagère des badges
  etagere(g, 16, 50, 98, 106, 2, 3, (p, x, y, i, j) => { const c = ['#e8b03a', '#c8ced4', '#c07a3e', '#4f9a94', '#d8432a', '#e8b03a'][j * 3 + i]; p.piece(`M${x - 6} ${y - 40}h5l3 14h-5zM${x + 6} ${y - 40}h-5l-3 14h5z`, { m: 'soie', c: j ? '#2f5f8a' : '#c8372a', R: 2 }); p.piece(ell(x, y - 16, 12, 12), { m: 'or', c, R: 6 }); p.piece(ell(x, y - 16, 7.4, 7.4), { m: 'or', c, R: 3, ombre: 0.2 }); });
  // 2. Le coin boutique : le coffre et ses pièces
  ombre(g, 195, 158, 46, 6, 0.4, 4); bois(g, 144, 152, 102, 8, LAQUE, { seed: 5 }); for (const x of [156, 228]) bois(g, x, 160, 6, 14, LAQUE, { vert: true, seed: x }); 
  vol(g, [140, 110, 112, 46], p => { for (const [x, y] of [[152, 149], [152, 146], [152, 143], [240, 149], [240, 146], [232, 150], [162, 151]]) pieceOr(p, x, y, 8); }); lueur(g, 195, 118, 60, [255, 214, 120], 0.3);
  // 3. Les grades : le rouleau du lauréat et le bonnet de lettré
  rouleau(g, 296, 46, 58, 82, q => { hanzi(q, '状元', 325, 86, 24, '#1f1a18', { vert: true, dore: false }); q.fillStyle = '#b5261a'; q.fillRect(341, 106, 7, 7); }); bois(g, 278, 154, 94, 7, NOYER, { seed: 8 });
  vol(g, [270, 118, 110, 40], p => { for (const s of [-1, 1]) p.piece(`M${325 + s * 16} 146q${s * 14}-6 ${s * 28}-2q${s * 3} 3 0 6q${s * -16} 1 ${s * -28} 0z`, { m: 'soie', c: '#2a2830', R: 3 }); p.piece('M305 154q-1-16 8-18q2-12 12-12t12 12q9 2 8 18z', { m: 'soie', c: ['#4a4854', '#17151c'], R: 9 }); p.piece(ell(325, 144, 4.4, 5), { m: 'or', c: '#e8b03a', R: 3 }); });
  // 4. La porte ronde qui donne sur le jardin
  { const fin = dessin(g, q => q.arc(65, 288, 50, 0, 7)); const c = toile([10, 230, 112, 116], E), n = bruit(4); pixels(c, (x, y) => { const v = (y - 230) / 116; return y < 300 + 4 * n(x / 20, 1) ? rampe(['#8ec8ea', '#c8e6f0', '#f4f0d8'], v * 1.6) : rampe(['#5a8a3a', '#86b450', '#b8d878'], 0.5 + 0.5 * fbm(n, x / 7, y / 4, 4)); }); pose(g, c.canvas, 10, 230); await image(g, 'hd/bati-pavillon', 56, 254, 62); await image(g, 'hd/cerisier-printemps', 4, 238, 82); await image(g, 'hd/azalee-printemps', 54, 308, 56); const r = alea(3); for (let i = 0; i < 90; i++) brin(g, 14 + r() * 102, 326 + r() * 14, -1.57 + (r() - 0.5), 4 + r() * 6, 1, rampe(['#3f6a2a', '#8fbc58'], r())); fin(); }
  vol(g, [8, 230, 114, 118], p => { p.trait(ell(65, 288, 51, 51), 9, '#7a3a22', { eff: [0.001, 0.001] }); p.trait(ell(65, 287, 50, 50), 3.4, '#c98a58', { eff: [0.001, 0.001] }); });
  // 5. La porte ouverte sur la rue du village
  { const fin = dessin(g, q => q.rect(152, 236, 86, 112)); const c = toile([152, 236, 86, 112], E), n = bruit(7); pixels(c, (x, y) => (y < 316 ? rampe(['#8ec8ea', '#d4ebf0', '#f8efd4'], (y - 236) / 70) : rampe(['#a8987a', '#cdbd9c', '#e8dcc0'], 0.5 + 0.5 * fbm(n, x / 9, y / 3, 3)))); pose(g, c.canvas, 152, 236); await image(g, 'hd/bati-pagode', 206, 234, 26); await image(g, 'hd/maison-jiulou', 176, 262, 66); await image(g, 'hd/maison-chaguan', 136, 270, 66); fin(); }
  for (const x of [144, 238]) bois(g, x, 234, 8, 114, LAQUE, { vert: true, rond: true, seed: x });
  bois(g, 140, 226, 110, 10, NOYER, { seed: 6 }); enseigne(g, 195, 222, 58, 18, '宝宝家', 12, gamme([30, 50, 92]));
  // 6. Le paravent rond du signe chinois
  ombre(g, 325, 350, 48, 6, 0.5, 4); { const fin = dessin(g, q => q.arc(325, 280, 45, 0, 7)); const c = toile([280, 235, 90, 90], E), n = bruit(9); pixels(c, (x, y) => rampe(['#1f4a5a', '#2f7480', '#69a8a4', '#cfe0c4'], 0.4 + 0.5 * fbm(n, x / 26, y / 9, 4) + (y - 280) / 160)); pose(g, c.canvas, 280, 235); fin(); }
  vol(g, [274, 228, 102, 126], p => { p.trait(ell(325, 280, 46, 46), 7, '#6a2f1c', { eff: [0.001, 0.001] }); p.trait(ell(325, 279, 46, 46), 2.4, '#d8a060', { eff: [0.001, 0.001] }); p.piece('M290 350q2-12 14-12h42q12 0 14 12z', { m: 'bois', c: ['#9a5a34', '#4a2414'], R: 5 }); for (const s of [-1, 1]) p.piece(`M${325 + s * 30} 340q${s * -2}-16 ${s * 6}-22l${s * 6} 5q${s * -6} 8 ${s * -3} 17z`, { m: 'bois', c: ['#9a5a34', '#4a2414'], R: 3 }); });
  soir(g, 400); return g.canvas;
}
/* ---------- Le cabinet du lettré : 3 × 2 cases de 130 × 250 ---------- */
async function cabinet() {
  const g = toile([0, 0, L, 500], E), PAPIER = '#f7efd9'; mur(g, 0, 0, L, 430, '#dcdcc0', { seed: 8, ombre: 22, sale: 0.22 }); poutres(g, 8); sol(g, 424, { cs: NOYER, pas: 32, yh: 250, reflet: 0.2, bas: 500 }); bois(g, 0, 417, L, 9, NOYER, { seed: 4 });
  // 1. La bibliothèque
  etagere(g, 14, 52, 102, 160, 4, 1, (p, x, y, i, j) => { const r = alea(j + 5); for (let X = 17; X < 108;) { const l = 5 + r() * 6, h = 22 + r() * 9, c = rampe(['#8e2a20', '#c98a3a', '#2f6a6a', '#2a3f6a', '#7a5a8a', '#4f7a4a'], r()); if (r() < 0.12) { X += 9; continue; } p.piece(`M${X} ${y}v${-h}h${l}v${h}z`, { m: 'lin', c, R: 2, ombre: 0.3, cerne: 0.5, alb: q => { q.fillStyle = 'rgba(255,240,200,.75)'; q.fillRect(X + 1.2, y - h + 5, l - 2.4, 7); } }); X += l + 0.4; } });
  // 2. Le portant des cloches de bronze (les cloches sonnent : elles sont posées par l'app)
  ombre(g, 195, 214, 58, 6, 0.4, 4); for (const x of [142, 248]) { bois(g, x - 4, 74, 8, 138, LAQUE, { vert: true, rond: true, seed: x }); bois(g, x - 12, 206, 24, 9, LAQUE, { seed: 3 }); } for (const y of [80, 144]) bois(g, 134, y, 122, 8, LAQUE, { rond: true, vert: false, seed: y });
  vol(g, [126, 66, 138, 30], p => { for (const x of [134, 256]) p.piece(ell(x, 84, 6, 7), { m: 'or', c: '#e8b03a', R: 5 }); });
  // 3. L'ordre des mots : des tablettes accrochées dans l'ordre
  for (const [y, t] of [[66, '我喝茶'], [138, '他看书']]) { bois(g, 272, y, 106, 7, NOYER, { rond: true, vert: false, seed: y }); [...t].forEach((k, i) => { const x = 291 + i * 34; g.strokeStyle = '#4a2c14'; g.lineWidth = 1; for (const d of [-8, 8]) { g.beginPath(); g.moveTo(x + d, y + 5); g.lineTo(x + d, y + 14); g.stroke(); } ombre(g, x + 2, y + 36, 13, 20, 0.35, 2.4); bois(g, x - 14, y + 13, 28, 44, gamme([[196, 84, 60], [208, 152, 74], [92, 138, 120]][i]), { vert: true, seed: y + i }); hanzi(g, k, x, y + 35, 21, '#fff6dc'); }); }
  // 4. Le grand caractère sur son chevalet
  ombre(g, 65, 452, 48, 6, 0.45, 4); for (const [a, b] of [[36, 20], [94, 110]]) { g.strokeStyle = '#4a2c18'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, 300); g.lineTo(b, 450); g.stroke(); g.strokeStyle = '#9a6a40'; g.lineWidth = 2; g.beginPath(); g.moveTo(a - 1, 300); g.lineTo(b - 1, 449); g.stroke(); }
  bois(g, 14, 400, 102, 8, CHENE, { seed: 3 }); ombre(g, 68, 356, 42, 44, 0.35, 4); bois(g, 17, 302, 96, 98, CHENE, { seed: 7 }); mur(g, 23, 308, 84, 86, PAPIER, { seed: 4, ombre: 0, sale: 0 }); g.strokeStyle = 'rgba(200,50,40,.7)'; g.lineWidth = 1.2; g.strokeRect(27, 313, 76, 76); g.setLineDash([4, 3]); g.lineWidth = 0.8; for (const [a, b, c, d] of [[27, 313, 103, 389], [103, 313, 27, 389], [65, 313, 65, 389], [27, 351, 103, 351]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.setLineDash([]);
  // 5. La table du calligraphe et son porte-pinceaux
  ombre(g, 195, 456, 60, 7, 0.45, 5); plateau(g, 138, 386, 114, 20, NOYER, { bas: 46, seed: 7, pied: 8, tablier: 9 }); { const q = toile([166, 388, 44, 14], E); q.fillStyle = PAPIER; q.beginPath(); q.moveTo(170, 389); q.lineTo(206, 389); q.lineTo(210, 401); q.lineTo(166, 401); q.fill(); pose(g, q.canvas, 166, 388); hanzi(g, '山', 188, 395, 9, '#1f1a18', { dore: false }); }
  vol(g, [130, 300, 130, 106], p => { p.piece('M150 396v-82h4v82zM232 396v-82h4v82z', { m: 'bois', c: '#8a3a24', R: 2 }); p.piece('M144 316q49 -14 98 0v5q-49 -12 -98 0z', { m: 'bois', c: ['#b0583a', '#5a2414'], R: 3 }); p.piece('M144 398h16v4h-16zM226 398h16v4h-16z', { m: 'bois', c: '#8a3a24', R: 2 }); p.piece('M214 392h24q3 6 0 9h-24q-3-4 0-9z', { m: 'laque', c: '#2a282c', R: 3 }); p.piece(ell(226, 395, 9, 2.6), { m: 'laque', c: '#0e0d10', R: 1, ombre: 0 }); });
  // 6. La jarre aux rouleaux
  ombre(g, 325, 454, 44, 7, 0.5, 5); vol(g, [270, 296, 112, 160], p => { for (const [x, y, a, c] of [[300, 316, -9, '#efe0ba'], [318, 304, -3, '#f8efd8'], [352, 318, 10, '#e6d3a6']]) { p.piece(`M${x + a - 6} ${y}h12l${-a * 0.8} 80h-12z`, { m: 'lin', c, R: 5 }); p.piece(ell(x + a, y, 6, 2.6), { m: 'lin', c: '#d9c08a', R: 1.6 }); p.trait(`M${x + a * 0.6 - 6} ${y + 22}h12`, 2, '#b5352a', { eff: [0.02, 0.02] }); } });
  vol(g, [276, 360, 100, 98], p => p.piece('M290 372h70q10 8 12 26q2 30-14 54h-66q-16-24-14-54q2-18 12-26z', { m: 'laque', c: ['#ffffff', '#cfdce8'], R: 20, alb: q => { q.strokeStyle = q.fillStyle = '#2a5a9a'; q.lineWidth = 2; for (const y of [382, 440]) { q.beginPath(); q.moveTo(270, y); q.quadraticCurveTo(325, y + 9, 380, y); q.stroke(); } for (const [x, y, r] of [[325, 412, 9], [306, 408, 6], [344, 408, 6], [315, 426, 4.4], [336, 426, 4.4]]) for (let k = 0; k < 5; k++) { q.beginPath(); q.ellipse(x + Math.cos(k * 1.257) * r * 0.55, y + Math.sin(k * 1.257) * r * 0.55, r * 0.5, r * 0.36, k * 1.257, 0, 7); q.fill(); } } })); vol(g, [284, 364, 82, 16], p => { p.piece(ell(325, 372, 36, 5.4), { m: 'laque', c: '#e8eef2', R: 3 }); });
  soir(g, 500); return g.canvas;
}

/* ---------- La salle aux trésors (Collection) : 3 × 3 cases de 130 × 180 ---------- */
async function tresors() {
  const g = toile([0, 0, L, 540], E), PAPIER = '#f7efd9'; mur(g, 0, 0, L, 486, '#47787a', { seed: 5, ombre: 26, sale: 0.16 });
  { const n = toile([0, 0, L, 486], E); n.strokeStyle = 'rgba(236,196,110,.3)'; n.lineWidth = 0.8; for (let y = 14, k = 0; y < 480; y += 26, k++) for (let x = k % 2 ? 0 : 22; x < L + 20; x += 44) for (const [d, q] of [[0, 5], [5, 3.4], [-5, 3.4]]) { n.beginPath(); n.arc(x + d, y + Math.abs(d) * 0.35, q, 3.14, 6.28); n.stroke(); } pose(g, n.canvas, 0, 0); }
  poutres(g, 4); sol(g, 484, { cs: NOYER, pas: 32, yh: 280, reflet: 0.24, bas: 540 }); bois(g, 0, 476, L, 10, NOYER, { seed: 4 }); for (const x of [130, 260]) colonne(g, x, 18, 490, 8);
  const console_ = (x, y, w) => { ombre(g, x + w / 2, y + 12, w / 2, 7, 0.4, 5); for (const d of [10, w - 18]) bois(g, x + d, y + 6, 8, 15, NOYER, { vert: true, seed: x + d }); bois(g, x, y, w, 8, NOYER, { seed: x + 2 }); };
  for (const x of [65, 195, 325]) for (const y of [84, 262, 440]) lueur(g, x, y, 74, [255, 224, 160], 0.34);
  // 1. Le meuble aux trésors
  etagere(g, 13, 28, 104, 116, 2, 2, () => {}); bois(g, 63, 32, 5, 108, NOYER, { vert: true, seed: 2 });
  await image(g, 'tresors/qinghuaci', 16, 34, 48); await image(g, 'tresors/yuanbao', 15, 88, 50); await image(g, 'tresors/yuxi', 66, 89, 48);
  // 2. Les portraits : deux au mur, le troisième bouge (posé par l'app)
  for (const [x, y, k, c] of [[164, 58, 'tigre', 'or'], [226, 58, 'dragon', 'jade']]) await portrait(g, x, y, 25, k, c);
  // 3. La tringle aux soies (les soies ondulent : posées par l'app)
  bois(g, 270, 30, 110, 7, LAQUE, { rond: true, vert: false, seed: 9 }); vol(g, [260, 22, 130, 24], p => { for (const x of [269, 381]) p.piece(ell(x, 33.5, 5, 6), { m: 'or', c: '#e8b03a', R: 4 }); }); console_(270, 146, 110);
  // 4. Les titres : le tableau d'honneur (posé par l'app), un sceptre ruyi sur sa console
  console_(10, 310, 110); await image(g, 'tresors/ruyi', 34, 254, 62);
  // 5. Les badges : les empreintes de sceaux sur le papier, la pâte rouge (le sceau est posé par l'app)
  plateau(g, 138, 308, 114, 20, NOYER, { bas: 20, seed: 7, pied: 8, tablier: 7 }); mur(g, 160, 214, 70, 78, PAPIER, { seed: 4, ombre: 0, sale: 0 }); g.strokeStyle = 'rgba(120,70,30,.6)'; g.lineWidth = 2; g.strokeRect(160, 214, 70, 78);
  [...'始课全三周月'].forEach((c, i) => { const x = 174 + (i % 3) * 21, y = 232 + (i > 2) * 26; vol(g, [x - 11, y - 11, 22, 22], p => p.piece(ell(x, y, 8.4, 8.4), { m: 'soie', c: i < 4 ? '#c8372a' : '#b9a88c', R: 1.4, ombre: 0 })); hanzi(g, c, x, y + 0.5, 10, '#fff6e2', { dore: false }); });
  vol(g, [140, 296, 40, 26], p => { p.piece('M146 304h26v10q-13 5-26 0z', { m: 'laque', c: ['#ffffff', '#bcd0e0'], R: 5 }); p.piece(ell(159, 304, 13, 4), { m: 'soie', c: '#d8301f', R: 3 }); });
  // 6. Le jardin : un cerisier nain sur sa sellette
  plateau(g, 280, 312, 90, 16, LAQUE, { bas: 18, seed: 5, pied: 7, tablier: 6 }); await image(g, 'hd/cerisier-printemps', 274, 194, 102); vol(g, [284, 292, 82, 26], p => { p.piece('M290 296h70l-6 17h-58z', { m: 'laque', c: ['#5a8ab8', '#1f4a7a'], R: 6 }); p.piece('M287 294h76v5h-76z', { m: 'laque', c: '#3a6a9a', R: 2 }); p.piece(ell(325, 295, 32, 3), { m: 'lin', c: '#5a7a34', R: 2, ombre: 0 }); });
  // 7. Les fêtes : le portant des lanternes (elles se balancent : posées par l'app)
  ombre(g, 65, 502, 50, 6, 0.5, 4); bois(g, 61, 386, 8, 112, LAQUE, { vert: true, rond: true, seed: 4 }); bois(g, 44, 494, 42, 9, LAQUE, { seed: 3 }); bois(g, 14, 382, 102, 7, LAQUE, { rond: true, vert: false, seed: 8 }); vol(g, [4, 374, 122, 24], p => { for (const x of [13, 117]) p.piece(ell(x, 385, 5, 6), { m: 'or', c: '#e8b03a', R: 4 }); });
  // 8. Les cadres sur leur pupitre (le grand tourne : posé par l'app)
  ombre(g, 195, 502, 54, 6, 0.5, 4); for (const [a, b] of [[176, 154], [214, 236]]) { g.lineCap = 'round'; g.strokeStyle = '#4a2c18'; g.lineWidth = 6; g.beginPath(); g.moveTo(a, 384); g.lineTo(b, 498); g.stroke(); g.strokeStyle = '#9a6a40'; g.lineWidth = 2; g.beginPath(); g.moveTo(a - 1, 384); g.lineTo(b - 1, 497); g.stroke(); } bois(g, 146, 468, 98, 8, CHENE, { seed: 3 });
  vol(g, [160, 392, 70, 70], p => p.piece(ell(195, 427, 32, 32), { m: 'lin', c: PAPIER, R: 3 })); hanzi(g, '福', 195, 427, 30, '#b5261a', { dore: false });
  await image(g, 'cadres/jade', 141, 450, 44); await image(g, 'cadres/or', 205, 450, 44);
  // 9. L'album de Bao, ouvert sur la table
  ombre(g, 325, 504, 58, 7, 0.45, 5); plateau(g, 268, 446, 114, 24, NOYER, { bas: 44, seed: 6, pied: 8, tablier: 9 }); vol(g, [276, 398, 100, 62], p => { p.piece('M325 404q-22-9-42-3l-4 46q24-5 46 4q22-9 46-4l-4-46q-20-6-42 3z', { m: 'peau', c: '#7a2a1e', R: 4 }); for (const k of [-1, 1]) p.piece(`M325 404q${k * 20}-8 ${k * 38}-3l${k * 3} 42q${k * -21}-4 ${k * -41} 4z`, { m: 'lin', c: '#fbf4e0', R: 4 }); });
  for (const [x, k] of [[291, 'bao'], [334, 'lapin']]) { g.fillStyle = k === 'bao' ? '#bfe0ea' : '#f3d7a8'; g.fillRect(x, 408, 26, 28); await image(g, `mascotte/${k}-forme`, x + 1, 409, 24); g.strokeStyle = '#fffdf6'; g.lineWidth = 2.4; g.strokeRect(x, 408, 26, 28); }
  soir(g, 540); return g.canvas;
}
// Un portrait rond : la mascotte à mi-corps dans son cadre
async function portrait(g, x, y, r, animal, cadre) {
  ombre(g, x + 2, y + 4, r, r, 0.4, 4); const fin = dessin(g, q => q.arc(x, y, r * 0.86, 0, 7)); g.fillStyle = { tigre: '#f3d9a4', dragon: '#dfeadb' }[animal] || '#e6dcf0'; g.fillRect(x - r, y - r, 2 * r, 2 * r); await image(g, `mascotte/${animal}-forme`, x - r * 1.1, y - r * 0.88, r * 2.2); fin(); await image(g, `cadres/${cadre}`, x - r * 1.22, y - r * 1.22, r * 2.44);
}

/* ---------- Le pavillon de thé (Amis) : la terrasse 390 × 290, puis trois cases de 130 × 180 ---------- */
async function pavillon() {
  const g = toile([0, 0, L, 470], E); ciel(g, 130, ['#8cc0dc', '#c4dfe4', '#f6e6c4', '#f9d6a8']); await image(g, 'hd/monts-0', -60, 34, 560, { flou: 0.8, a: 0.9 });
  { const c = toile([0, 122, L, 80], E), n = bruit(9); pixels(c, (x, y) => { const v = (y - 122) / 80, r0 = Math.sin(y * 1.7 + 3 * n(x / 16, y / 5)) * 0.5 + 0.5; return rampe(['#f3dcb0', '#a9cbbd', '#5f9f9c', '#3f7f86'], borne(v + 0.18 * (r0 - 0.5) + 0.2 * fbm(n, x / 40, y / 8, 3))); }); pose(g, c.canvas, 0, 122); }
  await image(g, 'hd/bati-shuixie', 28, 76, 82, { a: 0.95 }); await image(g, 'hd/lotus-ete', 262, 140, 90).catch(() => {});
  // Le plancher de la terrasse et son garde-corps
  sol(g, 196, { cs: CHENE, pas: 36, yh: 90, reflet: 0.14, bas: 470 }); for (let x = -8; x < L; x += 44) bois(g, x, 160, 6, 38, LAQUE, { vert: true, rond: true, seed: x }); bois(g, -4, 158, L + 8, 7, LAQUE, { rond: true, vert: false, seed: 5 }); bois(g, -4, 188, L + 8, 7, LAQUE, { rond: true, vert: false, seed: 8 });
  // Le pavillon : quatre colonnes, l'avant-toit et son enseigne
  for (const x of [22, 368]) colonne(g, x, 30, 232, 13); for (const x of [104, 286]) colonne(g, x, 36, 198, 8); bois(g, -4, 38, L + 8, 12, gamme([26, 86, 92]), { seed: 3 }); toit(g, { x: 195, y: 42, w: 214, r: 186, h: 40, cs: TUILES.jade, l: 5, seed: 5, pas: 5 }); enseigne(g, 195, 50, 70, 20, '知音亭', 14, gamme([30, 50, 92]));
  // Les tabourets ; la table est posée par l'app, devant ma mascotte
  for (const [x, y] of [[96, 240], [294, 240], [44, 280], [346, 280]]) { ombre(g, x, y + 3, 22, 5, 0.45, 4); vol(g, [x - 22, y - 28, 44, 34], p => { p.piece(`M${x - 13} ${y - 22}q-7 11 0 23q13 5 26 0q7-12 0-23z`, { m: 'laque', c: ['#ffffff', '#a9c2d6'], R: 9, alb: q => { q.strokeStyle = '#2a5a9a'; q.lineWidth = 1.6; for (const d of [-16, -4]) { q.beginPath(); q.moveTo(x - 20, y + d); q.quadraticCurveTo(x, y + d + 6, x + 20, y + d); q.stroke(); } } }); p.piece(ell(x, y - 22, 14.5, 4.6), { m: 'soie', c: '#c8372a', R: 4 }); }); }
  // 1. Le pupitre de ma carte (la lettre est posée par l'app)
  ombre(g, 65, 430, 48, 7, 0.45, 5); plateau(g, 16, 388, 98, 22, NOYER, { bas: 38, seed: 7, pied: 8, tablier: 9 }); vol(g, [84, 350, 34, 50], p => { for (const [a, b] of [[94, -6], [99, 1], [104, 7]]) { p.trait(`M${a} 380L${a + b} 356`, 1.8, '#a8713a', { eff: [0.02, 0.02] }); p.piece(`M${a + b - 2} 358q2-9 4 0z`, { m: 'peau', c: '#1f1a18', R: 1 }); } p.piece('M89 376h20l-2 17h-16z', { m: 'laque', c: ['#ffffff', '#5f8fb8'], R: 5 }); }); vol(g, [18, 384, 30, 16], p => { p.piece(rond(22, 387, 22, 9, 3), { m: 'laque', c: '#2a282c', R: 3 }); p.piece(ell(33, 391, 7, 2.4), { m: 'laque', c: '#0e0d10', R: 1, ombre: 0 }); });
  // 2. Le portail : le chemin derrière, ses vœux de bienvenue de chaque côté (les battants sont posés par l'app)
  ombre(g, 195, 434, 58, 6, 0.5, 4); { const fin = dessin(g, q => q.rect(160, 328, 70, 104)); const c = toile([160, 328, 70, 104], E), n = bruit(7); pixels(c, (x, y) => (y < 384 ? rampe(['#8ec8ea', '#d4ebf0', '#f8efd4'], (y - 328) / 58) : Math.abs(x - 195) < 6 + (y - 384) * 0.55 ? rampe(['#c9b48c', '#e8d8b0', '#f6ead0'], 0.5 + 0.5 * fbm(n, x / 7, y / 3, 3)) : rampe(['#4f7f36', '#86b450', '#b8d878'], 0.5 + 0.5 * fbm(n, x / 6, y / 4, 4)))); pose(g, c.canvas, 160, 328); await image(g, 'hd/bati-pavillon', 170, 344, 50); await image(g, 'hd/cerisier-printemps', 138, 340, 60); fin(); }
  for (const x of [148, 230]) { bois(g, x, 322, 13, 112, LAQUE, { vert: true, seed: x }); mur(g, x + 1.5, 330, 10, 86, '#b5261a', { seed: x, ombre: 0, sale: 0 }); } hanzi(g, '有朋自远方来', 236.5, 373, 10, '#ffe2a0', { vert: true }); hanzi(g, '不亦乐乎', 154.5, 373, 10, '#ffe2a0', { vert: true });
  bois(g, 142, 318, 106, 10, NOYER, { seed: 6 }); toit(g, { x: 195, y: 320, w: 66, r: 48, h: 22, cs: TUILES.ardoise, l: 5, seed: 6, pas: 4 }); enseigne(g, 195, 324, 40, 14, '欢迎', 10);
  // 3. Le rouleau des explications sur son portant (le rouleau est posé par l'app)
  ombre(g, 325, 432, 48, 6, 0.5, 4); for (const x of [284, 366]) { bois(g, x - 3, 318, 7, 112, NOYER, { vert: true, rond: true, seed: x }); bois(g, x - 11, 424, 23, 8, NOYER, { seed: 2 }); } bois(g, 276, 320, 98, 8, NOYER, { rond: true, vert: false, seed: 6 });
  soir(g, 470); return g.canvas;
}

/* ---------- Ce qui bouge : chaque objet seul, sur fond transparent ; css/style.css le pose dans sa case (.v-…) ---------- */
const seul = (z, e, f) => async () => { const g = toile(z, e); await f(g); return g.canvas; };
const soie = c => seul([0, 0, 26, 100], 4, g => vol(g, [0, 0, 26, 100], p => { p.piece('M2 2h22q-2 30 0 60q1 18-1 33q-10-6-20 0q-2-16-1-33q2-30 0-60z', { m: 'soie', c, R: 7 }); p.trait('M3 90q10-6 20 0', 1.4, '#f4d27a', { eff: [0.02, 0.02] }); }));
const VIE = {
  lanterne: seul([-44, -44, 88, 88], 4, g => lanterne(g, 0, 0, 10)),
  gong: seul([286, 82, 78, 88], 4, g => { vol(g, [286, 82, 78, 88], p => { for (const x of [306, 344]) p.trait(`M${x} 84L${x + (x < 325 ? 4 : -4)} 106`, 1.4, '#7a1a10', { eff: [0.02, 0.02] }); p.piece(ell(325, 132, 34, 34), { m: 'or', c: ['#f4cf6a', '#a86a1c'], R: 8 }); p.piece(ell(325, 132, 24, 24), { m: 'or', c: ['#e0a840', '#8a5214'], R: 12, ombre: 0.2 }); p.piece(ell(325, 132, 8, 8), { m: 'or', c: '#ffe29a', R: 7 }); }); }),
  maillet: seul([344, 108, 42, 78], 4, g => vol(g, [344, 108, 42, 78], p => { p.trait('M354 180L372 126', 3, '#8a4a24', { eff: [0.02, 0.02] }); p.piece(ell(373, 122, 7, 8), { m: 'soie', c: '#d8432a', R: 6 }); })),
  patte: seul([0, 0, 24, 40], 5, g => vol(g, [0, 0, 24, 40], p => { p.piece('M3 36q10-3 8-18q-1-10 6-11q8 1 6 12q-2 16-14 20q-5 1-6-3z', { m: 'laque', c: ['#ffffff', '#e8e2d6'], R: 6 }); for (const x of [14, 17.5]) p.trait(`M${x} 9v4`, 0.8, '#b8a898'); })),
  vapeur: seul([0, 0, 40, 64], 3, g => { const n = bruit(3); pixels(g, (x, y) => { const v = (64 - y) / 64, d = Math.abs(x - 20 - 8 * n(y / 15, 2) * v) / (3 + 8 * v); return d > 1 ? null : [255, 255, 255, 0.62 * (1 - d * d) * lisse(0, 0.16, v) * lisse(1, 0.35, v) * (0.55 + 0.45 * n(x / 6, y / 11))]; }); }),
  battant: seul([0, 0, 43, 112], 4, g => { bois(g, 0, 0, 43, 112, LAQUE, { vert: true, seed: 5 }); voile(g, 0, 0, 43, 112, [[0, 'rgba(30,8,6,.35)'], [0.3, 'rgba(30,8,6,0)'], [1, 'rgba(30,8,6,.18)']], 'multiply', false); vol(g, [0, 0, 43, 112], p => { for (const x of [8, 21.5, 35]) for (let y = 12; y < 108; y += 19) p.piece(ell(x, y, 2.4, 2.4), { m: 'or', c: '#e0a83a', R: 2 }); p.piece(ell(37, 58, 4.4, 4.4), { m: 'or', c: '#e8b03a', R: 3 }); p.trait(ell(37, 65, 3.4, 4), 1.3, '#c98a1e', { eff: [0.01, 0.01] }); }); }),
  cloche: seul([-15, 0, 30, 46], 5, g => vol(g, [-15, 0, 30, 46], p => { p.trait('M0 0V8', 2, '#7a1a10', { eff: [0.02, 0.02] }); p.piece('M-3 6h6v5h-6z', { m: 'or', c: '#6f8f72', R: 2 }); p.piece('M-8 10h16q4 14 5 32q-13-7-26 0q1-18 5-32z', { m: 'or', c: ['#a8bd84', '#4a6a52'], R: 9, alb: q => { q.strokeStyle = 'rgba(28,48,38,.7)'; q.lineWidth = 1; for (const y of [16, 27]) { q.beginPath(); q.moveTo(-14, y); q.lineTo(14, y); q.stroke(); } q.fillStyle = '#e0b85a'; for (const x of [-5, 0, 5]) { q.beginPath(); q.arc(x, 21.5, 1.6, 0, 7); q.fill(); } } }); })),
  pinceau: seul([-6, 0, 12, 62], 5, g => vol(g, [-6, 0, 12, 62], p => { p.trait('M0 0V6', 0.8, '#7a1a10', { eff: [0.02, 0.02] }); p.trait('M0 5V40', 3.4, '#b07a3e', { eff: [0.01, 0.01] }); p.trait('M0 5v4M0 36v5', 3.8, '#2a1c16', { eff: [0.01, 0.01] }); p.piece('M-3 41h6q1.6 9-3 18q-4.6-9-3-18z', { m: 'peau', c: ['#4a4440', '#120e0e'], R: 3 }); })),
  livre: seul([0, 0, 14, 40], 5, g => vol(g, [0, 0, 14, 40], p => p.piece('M2 38v-34h10v34z', { m: 'lin', c: '#c8372a', R: 3, alb: q => { q.fillStyle = '#ffe9b0'; q.fillRect(3.6, 9, 6.8, 11); } }))),
  yong: seul([0, 0, 76, 76], 4, g => hanzi(g, '永', 38, 39, 66, '#1c1716', { dore: false })),
  soie1: soie(['#e8604a', '#a8231c']), soie2: soie(['#f4c65a', '#c98a24']), soie3: soie(['#5fb79a', '#1f6a5a']), soie4: soie(['#7a9ad8', '#2f4a8a']),
  portrait: seul([-36, -46, 72, 84], 4, async g => { g.strokeStyle = '#c8372a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-14, -20); g.lineTo(0, -45); g.lineTo(14, -20); g.stroke(); await portrait(g, 0, 4, 27, 'lapin', 'dragon'); }),
  honneur: seul([-56, -24, 112, 68], 4, g => { g.strokeStyle = '#d8a83a'; g.lineWidth = 1.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 12, -24); g.lineTo(s * 38, 2); g.stroke(); } ombre(g, 1, 22, 48, 16, 0.4, 3); enseigne(g, 0, 20, 104, 40, '学士', 25, gamme([34, 30, 36])); }),
  sceau: seul([-16, 0, 32, 46], 4, g => vol(g, [-16, 0, 32, 46], p => { p.piece('M-6 4q6-5 12 0q4 7 1 13h-14q-3-6 1-13z', { m: 'laque', c: ['#a8dcc0', '#3f8a6a'], R: 6 }); p.piece('M-11 16h22v22h-22z', { m: 'laque', c: ['#bfe8d0', '#4f9a78'], R: 5 }); p.piece('M-11 37h22v5h-22z', { m: 'soie', c: '#c8281e', R: 1.5 }); })),
  table: seul([-72, -34, 144, 84], 4, g => { ombre(g, 0, 42, 50, 5, 0.45, 4); vol(g, [-72, -34, 144, 84], p => { p.piece('M-12 8h24l6 28q-18 7-36 0z', { m: 'bois', c: ['#9a5a34', '#4a2414'], R: 7 }); p.piece('M-64 2q0 14 64 14t64-14v6q-4 14-64 14t-64-14z', { m: 'bois', c: ['#8a4a2a', '#3f1c10'], R: 4 }); p.piece(ell(0, 2, 64, 13), { m: 'bois', c: ['#c98a58', '#8a4e2c'], R: 5 }); theiere(p, 0, -8, 13); for (const [x, y] of [[-40, 0], [40, 0], [-22, 8], [24, 8]]) { p.piece(`M${x - 6} ${y - 5}h12q-1 9-6 9t-6-9z`, { m: 'laque', c: ['#ffffff', '#bcd0e0'], R: 3 }); p.piece(ell(x, y - 5, 6, 1.9), { m: 'laque', c: '#b8792e', R: 1, ombre: 0 }); } }); }),
  aide: seul([0, 0, 66, 92], 4, g => { rouleau(g, 6, 5, 54, 80, q => { hanzi(q, '问', 33, 40, 34, '#1f1a18', { dore: false }); q.fillStyle = '#b5261a'; q.fillRect(44, 66, 7, 7); }); }),
  parchemin: seul([0, 0, 18, 88], 4, g => vol(g, [0, 0, 18, 88], p => { p.piece('M3 5h12v82h-12z', { m: 'lin', c: '#fbf3df', R: 5 }); p.piece(ell(9, 5, 6, 2.6), { m: 'lin', c: '#d9c08a', R: 1.6 }); p.trait('M3 26h12', 2.4, '#b5352a', { eff: [0.02, 0.02] }); })),
};
const TEXTE = `${cour}${place}${maison}${cabinet}${tresors}${pavillon}学士问永`;
export const LIEUX = Object.fromEntries([...Object.entries({ cour, place, maison, cabinet, tresors, pavillon }).map(([id, f]) => [`lieux/${id}`, [async () => { await ecriture(TEXTE); return f(); }, 0.72]]), ...Object.entries(VIE).map(([id, f]) => [`lieux/v-${id}`, [async () => { await ecriture(TEXTE); return f(); }, 0.76, 0.85]])]);
