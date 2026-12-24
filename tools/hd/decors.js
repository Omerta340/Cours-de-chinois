// Les décors des dialogues (js/theatre.js) : un fond, et ce qui passe devant les personnages (table, comptoir). Repère 390 × 520, plus 200 au-dessus (le plafond ou le ciel : on les voit quand la scène remplit tout l'écran) ; les pieds se posent vers y = 480.
import { alea, borne, lisse, bruit, fbm, cretes, mele, css, rampe, eclat, toile, pixels, calque2, brin, feuille, pierre } from './peintre.js';
import { TUILES, gamme, bois, mur, blocs, toit, croisee, baguette } from './batis.js';
import { Peintre } from './matiere.js';

const L = 390, H = 520, HAUT = -200, E = 3;
const LAQUE = gamme([176, 40, 30]), NOYER = gamme([104, 64, 38]), CHENE = gamme([168, 116, 70]), DORE = ['#8a5410', '#c98a1e', '#f0bd3c', '#ffe08a', '#fff6d0'], GRANIT = ['#5f656b', '#8b9196', '#b4b9bb', '#d8dbda', '#f4f5f2'];
// Une fenêtre à croisillons : le trou doit être net, quelle que soit la dernière couleur utilisée
const fenetre = (g, ...a) => { g.fillStyle = '#000'; croisee(g, ...a); };
const LAMPE = [255, 206, 130], JOUR = [255, 246, 222];

/* ---------- Les outils du décorateur ---------- */
export const pose = (g, c, x, y) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, Math.round((x - g.cadre[0]) * g.e), Math.round((y - g.cadre[1]) * g.e)); g.restore(); };
// Des objets en volume : f reçoit un peintre de matières dont le cadre est z
const vol = (g, z, f) => { const p = new Peintre(z, g.e); f(p); pose(g, p.c, z[0], z[1]); };
export const ombre = (g, x, y, rx, ry, a = 0.4, flou = 3) => calque2(g, [x - rx - 12, y - ry - 12, 2 * rx + 24, 2 * ry + 24], c => { c.fillStyle = `rgba(24,12,8,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }, flou);
const voile = (g, x, y, w, h, stops, mode = 'multiply', vert = true) => { g.save(); g.globalCompositeOperation = mode; const G = g.createLinearGradient(x, y, vert ? x : x + w, vert ? y + h : y); stops.forEach(([t, c]) => G.addColorStop(t, c)); g.fillStyle = G; g.fillRect(x, y, w, h); g.restore(); };
const lueur = (g, x, y, r, c = LAMPE, a = 0.5, mode = 'screen') => { g.save(); g.globalCompositeOperation = mode; const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, css(c, a)); G.addColorStop(0.35, css(c, a * 0.45)); G.addColorStop(1, css(c, 0)); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
const hanzi = (g, t, x, y, s, c = DORE[2], { vert = false, a = 1, dore = true } = {}) => {
  g.save(); g.globalAlpha = a; g.font = `${s}px WenKai`; g.textAlign = 'center'; g.textBaseline = 'middle';
  [...t].forEach((k, i) => { const X = vert ? x : x + (i - (t.length - 1) / 2) * s * 1.12, Y = vert ? y + (i - (t.length - 1) / 2) * s * 1.1 : y; if (dore) { g.fillStyle = 'rgba(30,10,4,.55)'; g.fillText(k, X + s * 0.05, Y + s * 0.07); } g.fillStyle = css(c); g.fillText(k, X, Y); if (dore) { g.globalAlpha = a * 0.5; g.fillStyle = css(DORE[4]); g.fillText(k, X - s * 0.015, Y - s * 0.02); g.globalAlpha = a; } });
  g.restore();
};
const rond = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const ell = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
// Enseigne laquée, cadre doré
function enseigne(g, x, y, w, h, t, s, cs = LAQUE) {
  ombre(g, x + 2, y + h / 2 + 3, w / 2, h / 2 - 2, 0.35, 2.4); bois(g, x - w / 2, y - h / 2, w, h, cs, { seed: 5 });
  baguette(g, `M${x - w / 2 + 1.4} ${y - h / 2 + 1.4}h${w - 2.8}v${h - 2.8}h${-(w - 2.8)}z`, DORE, 1.9); hanzi(g, t, x, y, s);
}
// Le sol en perspective : lames qui fuient, dalles, ou tapis de jonc. yh : la ligne d'horizon
function sol(g, y0, { cs = NOYER, quoi = 'lames', yh = 150, pas = 34, reflet = 0.16, seed = 3, bas = H } = {}) {
  const n = bruit(seed), T = (() => { const r = alea(seed + 8); return Array.from({ length: 999 }, () => r()); })(), c = toile([0, y0, L, bas - y0], g.e);
  pixels(c, (x, y) => {
    const d = y - yh, u = (x - L / 2) * 200 / d, v = 60000 / d, tt = (i, j) => T[(((i * 71 + j * 37) % 997) + 997) % 997];
    let k, i, j, b;
    if (quoi === 'lames') { i = Math.floor(u / pas); j = Math.floor(v / 130 + tt(i, 3)); b = Math.min(u / pas - i, 1 - u / pas + i) * pas * d / 200; k = 0.5 + (tt(i, j) - 0.5) * 0.26 + 0.11 * n(u / 4.4 + i * 9, v / 60) + 0.06 * n(u * 0.9, v / 26) - 0.5 * lisse(0.9, 0.2, b); const q = v / 130 + tt(i, 3) - j; if (q < 0.012) k -= 0.3; }
    else { const p = pas * 1.25; i = Math.floor(u / p); j = Math.floor(v / p); const a = Math.min(u / p - i, 1 - u / p + i), e = Math.min(v / p - j, 1 - v / p + j); b = Math.min(a * p * d / 200, e * p * d * d / 60000); k = (quoi === 'damier' ? ((i + j) & 1 ? 0.78 : 0.34) : 0.6) + (tt(i, j) - 0.5) * 0.16 + 0.12 * fbm(n, u / 9, v / 9, 4) - 0.34 * lisse(0.8, 0.15, b); }
    k += reflet * lisse(110, 0, y - y0) - 0.22 * lisse(60, 190, y - y0) - 0.34 * lisse(9, 0, y - y0);
    return rampe(cs, borne(k, 0.02, 0.98));
  });
  pose(g, c.canvas, 0, y0);
}
// Lanterne rouge : soie tendue sur ses côtes, pompon, halo
function lanterne(g, x, y, r = 17, t = '', c = ['#e23a26', '#a5170f']) {
  g.strokeStyle = '#4a1a10'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - r - 70); g.lineTo(x, y - r); g.stroke(); lueur(g, x, y, r * 4.4, [255, 150, 70], 0.42);
  vol(g, [x - r - 8, y - r - 8, 2 * r + 16, 2 * r + 34], p => {
    p.trait(`M${x} ${y + r}V${y + r + 7}`, 0.9, '#8a1a10'); for (const d of [-2, -1, 0, 1, 2]) p.trait(`M${x + d * 0.5} ${y + r + 6}q${d * 0.5} 6 ${d * 1.1} 12`, 0.7, '#c22a18');
    p.piece(ell(x, y, r, r * 0.84), { m: 'soie', c, R: r * 0.8, ombre: 0, alb: q => { q.strokeStyle = 'rgba(255,190,110,.5)'; q.lineWidth = 0.6; for (const k of [0.25, 0.55, 0.82]) { q.beginPath(); q.ellipse(x, y, r * k, r * 0.84, 0, 0, 7); q.stroke(); } } });
    for (const s of [-1, 1]) p.piece(rond(x - r * 0.42, y + s * r * 0.8 - 2, r * 0.84, 4, 1.4), { m: 'or', c: '#f0b53a', R: 2 });
  });
  lueur(g, x, y + 1, r * 0.95, [255, 214, 120], 0.6); if (t) hanzi(g, t, x, y, r * 0.95, DORE[2]);
}
// Table ou comptoir vu de devant : plateau (dessus en fuite), tablier, pieds ; pour la couche « devant »
function plateau(g, x, y, w, prof, cs, { tablier = 12, bas = H - y, seed = 4, plein = false, pied = 12 } = {}) {
  const n = bruit(seed), c = toile([x - 6, y - 2, w + 12, prof + 4], g.e);
  pixels(c, (px, py) => { const v = (py - y) / prof; if (v < 0 || v > 1) return null; const m = 14 * (1 - v), t = (px - x) / w; if (px < x + m || px > x + w - m) return null; const k = 0.62 + 0.16 * n(px / 26 / (0.7 + 0.3 * v), py / 1.3) + 0.12 * n(px / 9, py * 1.4) + 0.12 * lisse(0.5, 0, Math.abs(t - 0.38)) - 0.1 * v; return rampe(cs, borne(k)); });
  if (plein) { bois(g, x + 3, y + prof + 4, w - 6, bas, cs, { seed: seed + 2, vert: false }); voile(g, x + 3, y + prof + 4, w - 6, bas, [[0, 'rgba(40,18,10,.75)'], [0.2, 'rgba(60,30,18,.25)'], [1, 'rgba(30,14,10,.6)']]); }
  else for (const X of [x + 10, x + w - 10 - pied]) bois(g, X, y + prof + 4, pied, bas, cs, { rond: true, vert: true, seed: seed + 3 });
  pose(g, c.canvas, x - 6, y - 2); bois(g, x, y + prof - 0.5, w, 5, cs, { seed: seed + 5 }); if (tablier && !plein) { bois(g, x + 8, y + prof + 4.4, w - 16, tablier, cs, { seed: seed + 6 }); voile(g, x + 8, y + prof + 4.4, w - 16, tablier, [[0, 'rgba(30,12,8,.7)'], [0.6, 'rgba(60,30,18,.12)'], [1, 'rgba(60,30,18,.3)']]); }
  g.fillStyle = 'rgba(255,244,214,.34)'; g.fillRect(x + 1, y + prof - 0.4, w - 2, 0.7);
}
// Vaisselle et petites choses, en volume
const bol = (p, x, y, r, c, dedans) => { p.piece(`M${x - r} ${y}c0 ${r * 0.62} ${r * 0.4} ${r * 0.8} ${r * 0.62} ${r * 0.86}h${r * 0.76}c${r * 0.22} ${-r * 0.06} ${r * 0.62} ${-r * 0.24} ${r * 0.62} ${-r * 0.86}z`, { m: 'laque', c, R: r * 0.5 }); p.piece(ell(x, y, r, r * 0.27), { m: 'laque', c: '#fffaf0', R: 1.4 }); if (dedans) p.piece(ell(x, y + 0.4, r * 0.86, r * 0.2), { m: 'lin', c: dedans, R: 2.4, ombre: 0 }); };
const plat = (p, x, y, r, quoi, seed = 1) => { const a = alea(seed); p.piece(ell(x, y + 1.6, r, r * 0.29), { m: 'laque', c: '#f6f2e8', R: 3 }); p.trait(ell(x, y + 1.2, r * 0.88, r * 0.24), 0.8, '#3f6fa8'); quoi.forEach(([c, m = 'laque', t = 0.17, nb = 12]) => { for (let i = 0; i < nb; i++) { const an = a() * 6.3, d = Math.sqrt(a()) * r * 0.64, s = r * t * (0.7 + a() * 0.6); p.piece(ell(x + Math.cos(an) * d, y - r * 0.04 + Math.sin(an) * d * 0.26 - (1 - d / r) * r * 0.16, s, s * 0.74), { m, c, R: s * 0.8, ombre: 0.3, cerne: 0.4 }); } }); };
function theiere(p, x, y, r, c = '#8a3f26') { // une théière en terre de Yixing
  const a = Peintre.tube(`M${x + r * 0.86} ${y - r * 0.34}c${r * 0.9} ${-r * 0.5} ${r * 0.9} ${r * 1.1} ${-r * 0.1} ${r * 0.9}`, r * 0.13, r * 0.11), b = Peintre.tube(`M${x - r * 0.8} ${y + r * 0.24}q${-r * 0.5} ${-r * 0.1} ${-r * 0.72} ${-r * 0.72}`, r * 0.2, r * 0.09);
  p.piece(a.d, { m: 'corne', c, R: 1.6 }); p.piece(b.d, { m: 'corne', c, R: 2 }); p.piece(`M${x - r} ${y}c0 ${-r * 0.9} ${2 * r} ${-r * 0.9} ${2 * r} 0c0 ${r} ${-r * 0.4} ${r * 0.86} ${-r} ${r * 0.86}s${-r} ${r * 0.14} ${-r} ${-r * 0.86}z`, { m: 'corne', c, R: r * 0.7 });
  p.piece(ell(x, y - r * 0.62, r * 0.5, r * 0.17), { m: 'corne', c, R: 2 }); p.piece(ell(x, y - r * 0.84, r * 0.13, r * 0.12), { m: 'corne', c, R: 1.4 });
}
const verre = (p, x, y, r, c = '#fbf7ec', dedans = '#b98a3a') => { p.piece(`M${x - r} ${y}l${r * 0.22} ${r * 1.5}q${r * 0.78} ${r * 0.34} ${r * 1.56} 0l${r * 0.22} ${-r * 1.5}z`, { m: 'laque', c, R: r * 0.6 }); p.piece(ell(x, y, r, r * 0.28), { m: 'laque', c: '#fffdf4', R: 1 }); p.piece(ell(x, y + 0.2, r * 0.8, r * 0.2), { m: 'laque', c: dedans, R: 1, ombre: 0 }); };
const baguettes = (p, x, y, l = 44) => { for (const d of [0, 3]) p.trait(`M${x} ${y + d}L${x + l} ${y - 3 + d * 1.3}`, 1.7, '#9a2a1c', { eff: [0.02, 0.6] }); };
const panier = (p, x, y, r, n = 2) => { for (let i = 0; i < n; i++) { const Y = y - i * r * 0.42; p.piece(`M${x - r} ${Y}v${r * 0.36}q${r} ${r * 0.34} ${2 * r} 0v${-r * 0.36}z`, { m: 'bois', c: ['#d9ac6a', '#a87436'], R: 3.4, rel: q => { q.strokeStyle = '#606060'; q.lineWidth = 0.7; q.beginPath(); q.moveTo(x - r, Y + r * 0.18); q.quadraticCurveTo(x, Y + r * 0.5, x + r, Y + r * 0.18); q.stroke(); } }); p.piece(ell(x, Y, r, r * 0.27), { m: 'bois', c: '#e6c489', R: 2 }); } const T = y - (n - 1) * r * 0.42; p.piece(ell(x, T + 0.4, r * 0.86, r * 0.21), { m: 'bois', c: '#8a5c2c', R: 1, ombre: 0 }); for (const [a, b] of [[-0.45, 0.03], [0.02, -0.07], [0.47, 0.03], [-0.2, 0.12], [0.24, 0.12]]) p.piece(`M${x + a * r - r * 0.25} ${T + b * r + 1}c0 ${-r * 0.36} ${r * 0.5} ${-r * 0.36} ${r * 0.5} 0c0 ${r * 0.12} ${-r * 0.5} ${r * 0.12} ${-r * 0.5} 0z`, { m: 'peau', c: ['#fffaf0', '#ead9bd'], R: r * 0.2, ombre: 0.25 }); };
// Étagère : planches et montants ; f(peintre, x, y, i, rang) pose un objet dont le pied est en (x, y)
function etagere(g, x, y, w, h, rangs, n, f, cs = NOYER, fond = 'rgba(40,20,12,.55)') {
  ombre(g, x + w / 2 + 3, y + h / 2 + 4, w / 2, h / 2, 0.4, 4); bois(g, x, y, w, h, gamme(eclat(cs[1], 0.8)), { vert: true, seed: 9 }); g.fillStyle = fond; g.fillRect(x, y, w, h); const p = h / rangs;
  for (let j = 0; j < rangs; j++) { const Y = y + (j + 1) * p - 3; voile(g, x, y + j * p, w, p, [[0, 'rgba(20,8,4,.7)'], [0.35, 'rgba(20,8,4,.1)'], [1, 'rgba(20,8,4,0)']]); vol(g, [x - 2, Y - p + 2, w + 4, p + 2], P => { for (let i = 0; i < n; i++) f(P, x + (i + 0.5) * w / n, Y + 0.6, i, j); }); bois(g, x, Y, w, 3.4, cs, { seed: j + 3 }); g.fillStyle = 'rgba(20,8,4,.4)'; g.fillRect(x, Y + 3.4, w, 1.6); }
  for (const X of [x - 3, x + w - 1]) bois(g, X, y - 3, 4.4, h + 5, cs, { vert: true, rond: true, seed: X | 0 }); bois(g, x - 5, y - 6, w + 10, 5, cs, { seed: 12 });
}
const poutres = (g, y, cs = NOYER) => { bois(g, -4, y, L + 8, 15, cs, { rond: true, vert: false, seed: 7 }); for (let x = 22; x < L; x += 58) { bois(g, x - 6, -4, 12, y + 8, cs, { vert: true, rond: true, seed: x }); } voile(g, 0, y + 15, L, 34, [[0, 'rgba(30,12,8,.55)'], [1, 'rgba(30,12,8,0)']]); };
const colonne = (g, x, y0, y1, w, cs = LAQUE) => { ombre(g, x + w * 0.7, (y0 + y1) / 2, w * 0.3, (y1 - y0) / 2, 0.3, 4); bois(g, x - w / 2, y0, w, y1 - y0, cs, { rond: true, vert: true, seed: x | 0 }); blocs(g, x - w * 0.72, y1 - 9, w * 1.44, 10, { bl: 60, cs: GRANIT }); };
// Lambris : panneaux de bois en bas du mur
const lambris = (g, y0, y1, cs = NOYER, pas = 65) => { bois(g, 0, y0, L, y1 - y0, cs, { seed: 6 }); for (let x = 0; x < L; x += pas) { voile(g, x + 7, y0 + 9, pas - 14, y1 - y0 - 18, [[0, 'rgba(20,8,4,.5)'], [0.12, 'rgba(20,8,4,.12)'], [1, 'rgba(255,220,170,.1)']], 'source-over'); baguette(g, `M${x + 7} ${y0 + 9}h${pas - 14}v${y1 - y0 - 18}h${-(pas - 14)}z`, cs, 1.4); } bois(g, 0, y0 - 3, L, 5, cs, { rond: true, vert: false }); bois(g, 0, y1 - 5, L, 6, cs, { rond: true, vert: false }); };
// Dehors, par la fenêtre : ciel, toits au loin, lueurs du soir (peint derrière tout ce qui est déjà là)
function dehors(g, z, nuit) {
  const c = toile(z, g.e), [x, y, w, h] = z, n = bruit(12), r = alea(5);
  pixels(c, (px, py) => { const v = (py - y) / h; return mele(rampe(nuit ? ['#16213f', '#2d3a66', '#7a5a7c', '#e0915e'] : ['#8fc3e6', '#bfe0ee', '#f3ecd2', '#fbe3bd'], v * 1.05), nuit ? '#b8a0c0' : '#ffffff', borne(0.7 * fbm(n, px / 34, py / 11, 4)) * (nuit ? 0.35 : 0.9)); });
  for (const [k, Y] of [[0.42, 0.62], [0.66, 0.78], [1, 1]]) for (let X = x - 20; X < x + w + 20; X += 34 * k + r() * 22) { const W = 26 * k + 8 + r() * 12, B = y + h * Y, T = 24 * k + r() * 16; c.fillStyle = css(mele(nuit ? '#2a2138' : '#b9a893', nuit ? '#4c3a58' : '#d8ccb4', 1 - k)); c.fillRect(X, B - T, W, T + 40); toit(c, { x: X + W / 2, y: B - T + 1, w: W / 2 + 6 * k, r: W * 0.34, h: 11 * k + 3, cs: nuit ? ['#151826', '#242a40', '#3a4460', '#5a6684', '#8a94ac'] : TUILES.ardoise, l: 2.4, seed: (X * 3) | 0, pas: 2.4, faite: false }); if (nuit) for (let q = X + 4; q < X + W - 5; q += 8) if (r() > 0.4) { c.fillStyle = '#ffcb6a'; c.fillRect(q, B - T + 9, 4, 5.4); } }
  if (nuit) voile(c, x, y + h * 0.5, w, h * 0.5, [[0, 'rgba(255,150,80,0)'], [1, 'rgba(255,150,80,.4)']], 'screen');
  g.save(); g.globalCompositeOperation = 'destination-over'; pose(g, c.canvas, x, y); g.restore();
}
// La lumière finale : coins sombres, clarté au milieu
const lumiere = (g, c = LAMPE, a = 0.26, nuit = 0.5) => { g.save(); g.globalCompositeOperation = 'multiply'; const G = g.createRadialGradient(L / 2, 250, 130, L / 2, 220, 440); G.addColorStop(0, 'rgba(90,50,40,0)'); G.addColorStop(1, `rgba(52,26,34,${nuit})`); g.fillStyle = G; g.fillRect(0, HAUT, L, H - HAUT); g.restore(); lueur(g, L / 2, 230, 300, c, a, 'soft-light'); };
// Plafond en fuite : lames et solives, de plus en plus sombres vers nous
function plafond(g, y1, cs = NOYER, pas = 40) {
  const n = bruit(21), c = toile([0, HAUT, L, y1 - HAUT], g.e);
  pixels(c, (x, y) => { const d = 190 - y, u = (x - L / 2) * 200 / d, v = 60000 / d, i = Math.floor(u / pas), b = Math.min(u / pas - i, 1 - u / pas + i), j = v / 62 - Math.floor(v / 62), sol = j < 0.3; let k = 0.46 + 0.1 * n(u / 4 + i * 9, v / 60) - 0.3 * lisse(0.05, 0.01, b); if (sol) k = 0.56 + 0.1 * n(u / 60, v / 2) - 0.5 * lisse(0.22, 0.3, j); else k -= 0.3 * lisse(0.42, 0.3, j); return rampe(cs, borne(k - 0.3 * lisse(120, 390, d), 0.02, 0.98)); });
  pose(g, c.canvas, 0, HAUT); bois(g, -4, y1 - 8, L + 8, 13, cs, { rond: true, vert: false, seed: 7 }); voile(g, 0, y1 + 5, L, 34, [[0, 'rgba(30,12,8,.55)'], [1, 'rgba(30,12,8,0)']]);
}
// Un ciel à la gouache, avec ses nuages étirés
function ciel(g, y1, cs = ['#6fb4e2', '#a9d6ee', '#dff0ee', '#fbeccb'], nuage = '#ffffff') { const n = bruit(12), c = toile([0, HAUT, L, y1 - HAUT], g.e); pixels(c, (x, y) => { const v = (y - HAUT) / (y1 - HAUT); return mele(rampe(cs, v), nuage, borne(1.5 * fbm(n, x / 70, y / 24, 5) - 0.1) * 0.8); }); pose(g, c.canvas, 0, HAUT); }
// Un morceau déjà peint pour le jardin ou le village (art/…) ; miroir : retourné ; flou : au loin
const IMG = new Map();
export async function image(g, nom, x, y, w, { miroir = false, flou = 0, a = 1, h } = {}) {
  if (!IMG.has(nom)) { const i = new Image(); i.src = `/art/${nom}.webp`; await i.decode(); IMG.set(nom, i); }
  const i = IMG.get(nom); g.save(); g.globalAlpha = a; if (flou) g.filter = `blur(${flou * g.e}px)`; if (miroir) { g.translate(2 * x + w, 0); g.scale(-1, 1); } g.drawImage(i, x, y, w, h || w * i.height / i.width); g.restore();
}
// Une affiche ou un rouleau suspendu : papier, baguettes, dessin f(g) dans son cadre
const rouleau = (g, x, y, w, h, f, c = '#f7efd9', soie = '#8a5a3a') => { ombre(g, x + w / 2 + 3, y + h / 2 + 4, w / 2, h / 2, 0.35, 3); mur(g, x, y, w, h, soie, { seed: 3, ombre: 0, sale: 0 }); mur(g, x + 4, y + 12, w - 8, h - 24, c, { seed: 8, ombre: 0, sale: 0 }); g.save(); g.beginPath(); g.rect(x + 4, y + 12, w - 8, h - 24); g.clip(); f(g); g.restore(); for (const Y of [y - 3, y + h - 2]) bois(g, x - 5, Y, w + 10, 5, NOYER, { rond: true, vert: false, seed: Y | 0 }); };
const encadre = (g, x, y, w, h, f, cs = DORE) => { ombre(g, x + w / 2 + 3, y + h / 2 + 5, w / 2, h / 2, 0.4, 4); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(g); g.restore(); voile(g, x, y, w, 7, [[0, 'rgba(20,8,4,.5)'], [1, 'rgba(20,8,4,0)']]); for (const [X, Y, W, HH] of [[x - 5, y - 5, w + 10, 6], [x - 5, y + h - 1, w + 10, 6], [x - 5, y - 5, 6, h + 10], [x + w - 1, y - 5, 6, h + 10]]) bois(g, X, Y, W, HH, cs, { rond: true, vert: HH > W, seed: (X + Y) | 0 }); };
// Montagnes à l'encre, pour les tableaux
const paysage = (g, x, y, w, h, seed = 3) => { const n = bruit(seed), c = toile([x, y, w, h], g.e); pixels(c, (px, py) => { const v = (py - y) / h; let o = rvb2('#f6eedb'); for (const [b, k, t] of [[0.32, 0.26, 0.35], [0.5, 0.2, 0.55], [0.7, 0.14, 0.8]]) { const m = b - k * fbm(n, (px + t * 900) / (w * 0.32), t * 9, 4) * 1.4; if (v > m) o = mele(o, '#2c3f46', t * borne(1 - (v - m) * 3.4)); } return o; }); pose(g, c.canvas, x, y); };
const rvb2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const plante = (g, x, y, k = 1, seed = 1) => { ombre(g, x, y, 22 * k, 5 * k, 0.45, 3); const r = alea(seed); for (let i = 0; i < 17; i++) { const a = -1.57 + (r() - 0.5) * 2.1, l = (46 + r() * 44) * k, c = rampe(['#1f4a2a', '#3a7a3c', '#7ab24e', '#cfe28a'], 0.2 + r() * 0.7); feuille(g, x + (r() - 0.5) * 12 * k, y - 26 * k, a, l, (6 + r() * 4) * k, c); } vol(g, [x - 24 * k, y - 36 * k, 48 * k, 40 * k], p => p.piece(`M${x - 19 * k} ${y - 30 * k}h${38 * k}l${-5 * k} ${29 * k}q${-14 * k} ${4 * k} ${-28 * k} 0z`, { m: 'laque', c: ['#3f79b0', '#1f4a7a'], R: 12 * k, alb: q => { q.strokeStyle = '#e6f0f6'; q.lineWidth = 1.2 * k; for (const Y of [24, 8]) { q.beginPath(); q.moveTo(x - 20 * k, y - Y * k); q.quadraticCurveTo(x, y - (Y - 4) * k, x + 20 * k, y - Y * k); q.stroke(); } } })); };
const valise = (g, x, y, w, h, c) => { ombre(g, x + w / 2, y + h, w / 2 + 3, 4, 0.5, 3); vol(g, [x - 4, y - 20, w + 8, h + 26], p => { p.piece(rond(x + w * 0.3, y - 16, w * 0.4, 22, 4), { m: 'laque', c: '#4a4e58', R: 2, ombre: 0 }); p.piece(rond(x + w * 0.36, y - 11, w * 0.28, 16, 3), { m: 'laque', c: '#1d120e', R: 1, ombre: 0 }); p.piece(rond(x, y, w, h, 7), { m: 'laque', c, R: 9, rel: q => { q.strokeStyle = '#5c5c5c'; q.lineWidth = 1.6; for (let i = 1; i < 5; i++) { q.beginPath(); q.moveTo(x + i * w / 5, y + 6); q.lineTo(x + i * w / 5, y + h - 6); q.stroke(); } } }); for (const X of [x + 7, x + w - 7]) p.piece(ell(X, y + h + 1.4, 3.6, 3.2), { m: 'laque', c: '#2a2a2e', R: 2 }); }); };
const livres = (p, x, y, w, seed = 1) => { const r = alea(seed); for (let X = x; X < x + w - 3;) { const l = 3.4 + r() * 3.6, h = 15 + r() * 8; p.piece(`M${X} ${y}v${-h}h${l}v${h}z`, { m: 'lin', c: rampe(['#8e2a20', '#c98a3a', '#2f6a6a', '#2a3f6a', '#d9c9a4', '#5a3a6a'], r()), R: 1.6, ombre: 0.3, cerne: 0.5 }); X += l + 0.3; } };
const pile = (p, x, y, w, n, seed = 1) => { const r = alea(seed); for (let i = 0; i < n; i++) { const d = (r() - 0.5) * 5; p.piece(rond(x + d, y - (i + 1) * 5.4, w - r() * 6, 5.2, 1.2), { m: 'lin', c: rampe(['#b5352a', '#2f6a8a', '#d9a23a', '#3f7a4a', '#6a4a8a'], r()), R: 2, alb: q => { q.fillStyle = '#fbf4e2'; q.fillRect(x + d + 2, y - (i + 1) * 5.4 + 1.4, w, 2.6); q.fillStyle = 'rgba(0,0,0,.0)'; } }); } };
const lampe = (g, x, y, r, c = '#2f5a4a', y0 = HAUT) => { g.strokeStyle = '#2a1c16'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y - r * 0.7); g.stroke(); lueur(g, x, y + r * 0.6, r * 5, LAMPE, 0.55); vol(g, [x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 10], p => { p.piece(ell(x, y + r * 0.42, r * 0.4, r * 0.4), { m: 'laque', c: '#fff2c4', R: 4, ombre: 0 }); p.piece(`M${x - r} ${y + r * 0.42}q${r * 0.1} ${-r} ${r * 0.72} ${-r * 1.14}h${r * 0.56}q${r * 0.62} ${r * 0.14} ${r * 0.72} ${r * 1.14}q${-r} ${r * 0.26} ${-2 * r} 0z`, { m: 'laque', c, R: r * 0.6 }); }); };
// Caisse de fruits inclinée vers nous ; quoi : [couleur, taille, forme]
function caisse(g, x, y, w, h, quoi, prix, seed = 1) {
  ombre(g, x + w / 2, y + h, w / 2 + 2, 6, 0.4, 3); g.fillStyle = '#3a2414'; g.fillRect(x + 1, y, w - 2, h * 0.5); const r = alea(seed), [cs, t, fo = 1] = quoi;
  vol(g, [x - 4, y - t * 1.6, w + 8, h + t * 2], p => { for (let j = 0; j < 3; j++) for (let X = x + t * 0.9 + (j % 2) * t * 0.7; X < x + w - t * 0.5; X += t * 1.62) { const Y = y - t * 0.2 + j * t * 0.72 + (r() - 0.5) * 1.6, c = cs[(r() * cs.length) | 0]; p.piece(ell(X, Y, t * 0.92, t * 0.9 * fo), { m: 'peau', c: [mele(c, '#ffffff', 0.2), c, mele(c, '#3a0c10', 0.3)], R: t * 0.8, ombre: 0.4, cerne: 0.5, alb: quoi[3] ? q => quoi[3](q, X, Y, t) : null }); if (!quoi[3]) { p.piece(ell(X - t * 0.3, Y - t * 0.34, t * 0.16, t * 0.12), { m: 'laque', c: '#fffaf0', R: 1, ombre: 0, cerne: 0 }); p.trait(`M${X} ${Y - t * 0.6 * fo}q1-2 2.4-3`, 0.8, '#4a2c14'); } } });
  for (let i = 0; i < 2; i++) bois(g, x, y + h * 0.36 + i * h * 0.33, w, h * 0.29, CHENE, { seed: seed + i }); for (const X of [x - 1, x + w - 5]) bois(g, X, y + h * 0.28, 6, h * 0.74, CHENE, { vert: true, seed: seed + 5 });
  if (prix) { bois(g, x + w / 2 - 17, y + h * 0.42, 34, 15, gamme([236, 214, 160]), { seed: 3 }); hanzi(g, prix, x + w / 2, y + h * 0.42 + 7.8, 10.5, '#9a1c14', { dore: false }); }
}

/* ---------- Ce que plusieurs lieux partagent ---------- */
const POMMES = [['#d8302a', '#e0503a', '#c22a24'], 8.4], ORANGES = [['#f08a24', '#f6a03a', '#e87a1a'], 8.4], PRUNES = [['#7a2a5a', '#5a1f4a', '#8f3a62'], 6.6], RAISINS = [['#6a3a8a', '#7f4fa0', '#52306e'], 5.6], PASTEQUES = [['#3f7a3a'], 14, 0.92, (q, x, y, t) => { q.strokeStyle = '#1f4a22'; q.lineWidth = 1.8; for (const d of [-0.7, -0.35, 0, 0.35, 0.7]) { q.beginPath(); q.ellipse(x, y, Math.abs(d) * t, t, 0, d < 0 ? 1.57 : -1.57, d < 0 ? 4.71 : 1.57); q.stroke(); } }];
const brinHerbe = (g, x, y, r) => brin(g, x, y, -1.57 + (r() - 0.5) * 0.9, 4 + r() * 7, 1, rampe(['#3f6a2a', '#6ea043', '#b4d070'], r()));
// Bâche rayée d'un étal, festonnée
function bache(g, x, y, w, h, c) {
  ombre(g, x + w / 2, y + h + 6, w / 2 - 4, 8, 0.45, 5); const N = Math.round(w / 21), p = w / N;
  vol(g, [x - 6, y - 4, w + 12, h + 22], P => { for (let i = 0; i < N; i++) { const a = x + i * p, m = q => x + w / 2 + (q - x - w / 2) * 0.86, k = i % 2 ? '#fbf3e2' : c; P.piece(`M${m(a)} ${y}L${m(a + p)} ${y}L${a + p} ${y + h}q${-p / 2} 17 ${-p} 0z`, { m: 'lin', c: [mele(k, '#ffffff', 0.16), k, mele(k, '#2a0c10', 0.24)], R: 7, ombre: 0.2, cerne: 0.5 }); } });
  bois(g, x + w * 0.07 - 4, y - 4, w * 0.86 + 8, 6, CHENE, { rond: true, vert: false });
}
// Les tours de Shanghai, au bord de l'eau
function shanghai(g, y, nuit) {
  const r = alea(11), F = nuit ? ['#141a3a', '#2a2f5e', '#454a84'] : ['#7f9fb8', '#a4bfd0', '#cfdfe6'];
  for (const k of [0, 1]) for (let x = g.cadre[0] - 10; x < g.cadre[0] + g.cadre[2]; x += 15 + r() * 16) { const w = 13 + r() * 15, h = (k ? 34 : 66) + r() * (k ? 46 : 74), G = g.createLinearGradient(x, 0, x + w, 0); G.addColorStop(0, css(mele(F[2 - k], '#ffffff', nuit ? 0 : 0.3))); G.addColorStop(1, css(F[1 - k])); g.fillStyle = G; g.fillRect(x, y - h, w, h); if (r() > 0.5) { g.fillRect(x + w * 0.3, y - h - 6, w * 0.4, 7); g.fillRect(x + w * 0.48, y - h - 18, 1.2, 14); }
    for (let Y = y - h + 4; Y < y - 3; Y += 4.4) for (let X = x + 2; X < x + w - 2.4; X += 3.6) { if (nuit ? r() > 0.46 : 1) { g.fillStyle = nuit ? css(rampe(['#ffcf6a', '#ffe9b0', '#8ad0ff', '#ff9ac0'], r()), 0.85) : `rgba(255,255,255,${0.12 + r() * 0.3})`; g.fillRect(X, Y, 1.9, 2.3); } } }
  const x = g.cadre[0] + g.cadre[2] * 0.3; vol(g, [x - 30, y - 196, 60, 198], p => { const c = nuit ? ['#ff8ac0', '#8a3a9a'] : ['#e8b0b8', '#a86a80'], t = nuit ? ['#9a8ad8', '#4a4484'] : ['#dfe4ea', '#93a4b4']; for (const d of [-13, 13]) p.piece(`M${x + d} ${y}L${x + d * 0.24} ${y - 62}h${d > 0 ? -3 : 3}L${x + d * 0.6} ${y}z`, { m: 'laque', c: t, R: 2 }); p.piece(`M${x - 4} ${y}V${y - 136}h8V${y}z`, { m: 'laque', c: t, R: 3 }); p.piece(ell(x, y - 56, 15, 14), { m: 'laque', c, R: 12 }); p.piece(ell(x, y - 124, 10.6, 10), { m: 'laque', c, R: 8 }); p.piece(ell(x, y - 148, 4, 4), { m: 'laque', c, R: 3 }); p.piece(`M${x - 1.4} ${y - 150}L${x} ${y - 192}l1.4 42z`, { m: 'laque', c: t, R: 1 }); });
  if (nuit) { lueur(g, x, y - 56, 60, [255, 120, 190], 0.5); lueur(g, x, y - 124, 44, [255, 120, 190], 0.5); }
}
// Le hall de l'hôtel, de jour et de nuit
function hotel(g, nuit) {
  mur(g, 0, -40, L, 380, nuit ? '#d9b98a' : '#f0dfc0', { seed: 4, ombre: 28, sale: 0.15 }); plafond(g, -38, gamme([128, 84, 54])); lambris(g, 262, 334, gamme([112, 62, 40]));
  fenetre(g, 28, 84, 118, 150, NOYER, 1); dehors(g, [22, 78, 130, 162], nuit); for (const [x, s] of [[14, 1], [128, -1]]) vol(g, [x - 8, 66, 50, 206], p => p.piece(`M${x} 74h30q${s * 5} 80 ${s > 0 ? -7 : 7} 190h${s > 0 ? -23 : -23}z`, { m: 'soie', c: ['#c8483a', '#7a1a14'], R: 8, rel: q => { q.strokeStyle = '#565656'; q.lineWidth = 1.6; for (const d of [6, 13, 21]) { q.beginPath(); q.moveTo(x + d, 76); q.lineTo(x + d - s * 2, 262); q.stroke(); } } })); bois(g, 4, 68, 166, 8, gamme([128, 84, 54]), { rond: true, vert: false });
  // Le casier aux clés, derrière la réception
  etagere(g, 206, 96, 158, 130, 4, 5, (p, x, y, i, j) => { if ((i * 3 + j * 5) % 7 < 5) { p.trait(`M${x} ${y - 25}v5`, 0.9, '#c98a1e', { eff: [0.02, 0.02] }); p.piece(ell(x, y - 17, 3.4, 3.4), { m: 'or', c: '#e8b13a', R: 1.4 }); p.trait(`M${x} ${y - 14}v9M${x} ${y - 7}h3.4`, 1.4, '#c98a1e', { eff: [0.02, 0.02] }); } else p.piece(rond(x - 9, y - 12, 18, 11, 1), { m: 'papier', c: '#fbf4e2', R: 1.4 }); }, gamme([128, 78, 46]));
  enseigne(g, 284, 58, 128, 42, '北京宾馆', 24); sol(g, 334, { cs: ['#5a4236', '#a88a6c', '#d6bf9c', '#efe2c8', '#fffaee'], quoi: 'damier', pas: 40, reflet: 0.28 });
  calque2(g, [60, 356, 270, 160], c => { c.fillStyle = '#9a2a24'; c.fill(new Path2D('M122 360h146l54 160h-254z')); c.strokeStyle = '#e8b85a'; c.lineWidth = 3; c.stroke(new Path2D('M129 364h132l48 156h-228z')); }, 0.4, 0.85); plante(g, 182, 344, 0.86, 5);
  lanterne(g, 86, 14, 18, '福'); lanterne(g, 206, 2, 14); lumiere(g, nuit ? LAMPE : JOUR, 0.36, nuit ? 0.66 : 0.42); if (nuit) { lueur(g, 86, 16, 150, [255, 170, 90], 0.3); lueur(g, 340, 420, 130, LAMPE, 0.25); }
}
function hotelDevant(g) {
  valise(g, 12, 436, 52, 68, ['#4a7ab0', '#1f3f6a']); ombre(g, 280, 520, 124, 14, 0.5, 8); plateau(g, 184, 444, 222, 34, gamme([126, 70, 42]), { plein: true, seed: 12 });
  vol(g, [176, 384, 214, 100], p => { p.piece('M206 466q0-17 15-17t15 17z', { m: 'or', c: '#f0bd4a', R: 8 }); p.piece(ell(221, 448, 2.6, 2.6), { m: 'or', c: '#f0bd4a', R: 2 }); p.piece(ell(221, 466, 18, 3.4), { m: 'bois', c: '#5a2a1a', R: 3 }); p.piece('M256 474l44-3l3-10l-44 2z', { m: 'papier', c: ['#fffdf4', '#e8dcc0'], R: 1.6 }); p.trait('M284 470l20-16', 2.2, '#2a3f6a', { eff: [0.02, 0.4] }); p.piece('M352 466v-20h5v20z', { m: 'or', c: '#c98a1e', R: 2 }); p.piece(ell(354, 467, 13, 3.4), { m: 'or', c: '#c98a1e', R: 3 }); p.piece('M335 448l9-30h22l9 30z', { m: 'lin', c: ['#fff0c4', '#e8b868'], R: 9 }); }); lueur(g, 355, 436, 60, LAMPE, 0.5);
}
// Le salon chez soi
function salon(g, nuit) {
  mur(g, 0, -40, L, 380, nuit ? '#e4bd8c' : '#f3e2c4', { seed: 8, ombre: 26, sale: 0.2 }); plafond(g, -38, gamme([146, 102, 66])); bois(g, 0, 322, L, 14, CHENE, { seed: 4 });
  fenetre(g, 138, 70, 114, 138, NOYER, 0); dehors(g, [132, 64, 126, 150], nuit); for (const [x, s] of [[118, 1], [240, -1]]) vol(g, [x - 8, 52, 50, 196], p => p.piece(`M${x} 60h30q${s * 5} 76 ${s > 0 ? -8 : 8} 176h-22z`, { m: 'lin', c: nuit ? ['#b5653a', '#6a2f1c'] : ['#8fb8a8', '#4a7a70'], R: 8, rel: q => { q.strokeStyle = '#565656'; q.lineWidth = 1.6; for (const d of [6, 13, 21]) { q.beginPath(); q.moveTo(x + d, 62); q.lineTo(x + d - s * 2, 236); q.stroke(); } } })); bois(g, 108, 53, 174, 7, CHENE, { rond: true, vert: false });
  encadre(g, 26, 84, 74, 96, q => paysage(q, 26, 84, 74, 96, 7), NOYER); etagere(g, 292, 88, 82, 118, 3, 3, (p, x, y, i, j) => { if ((i + j) % 3 === 2) { p.piece(`M${x - 7} ${y}q-5-12 2-20q-1-3 0-5h10q1 2 0 5q7 8 2 20z`, { m: 'laque', c: ['#3f79b0', '#e8efe6', '#c8503a'][j], R: 7 }); } else livres(p, x - 13, y, 26, i + j * 3 + 1); }, CHENE);
  sol(g, 334, { cs: gamme([164, 112, 74]), pas: 28 }); // le canapé
  ombre(g, 195, 382, 134, 10, 0.45, 6); vol(g, [54, 252, 282, 136], p => { const c = nuit ? ['#b04a3a', '#6a2018'] : ['#5f8f9a', '#2f5a68']; p.piece('M74 372V292q0-26 26-26h190q26 0 26 26v80z', { m: 'lin', c, R: 20 }); for (const x of [96, 197]) p.piece(rond(x, 322, 98, 34, 10), { m: 'lin', c, R: 12 }); for (const x of [58, 296]) p.piece(rond(x, 304, 36, 74, 15), { m: 'lin', c, R: 15 }); for (const [x, k] of [[110, '#f0c65a'], [242, '#e9dfc6']]) p.piece(rond(x, 292, 40, 36, 8), { m: 'soie', c: [mele(k, '#ffffff', 0.2), k], R: 13 }); });
  if (nuit) lanterne(g, 60, 26, 17, '福'); else lampe(g, 60, 34, 18, '#e8dcc0'); lampe(g, 332, 30, 17, nuit ? '#b5352a' : '#e8dcc0'); lumiere(g, nuit ? LAMPE : JOUR, 0.36, nuit ? 0.6 : 0.36); if (nuit) lueur(g, 195, 430, 170, LAMPE, 0.2);
}

/* ---------- Les lieux : [fond(g), devant(g)] ---------- */
const LIEUX = {
  restaurant: [g => {
    mur(g, 0, 18, L, 232, '#f0d3a4', { seed: 4, ombre: 30, sale: 0.35 }); lambris(g, 246, 322, gamme([126, 58, 36]));
    fenetre(g, 34, 96, 92, 118, LAQUE, 0); fenetre(g, 264, 96, 92, 118, LAQUE, 0); dehors(g, [30, 90, 330, 130], true);
    sol(g, 322, { cs: gamme([122, 72, 46]), pas: 30 });
    // Le menu : tablettes de bois pendues entre les fenêtres
    ['宫保鸡丁', '麻婆豆腐', '红烧牛肉', '西红柿蛋'].forEach((t, i) => { const x = 153 + i * 28; ombre(g, x + 2, 165, 9, 38, 0.35, 2); bois(g, x - 10, 124, 20, 80, CHENE, { vert: true, seed: i + 2 }); g.strokeStyle = '#6a3a1c'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, 112); g.lineTo(x, 125); g.stroke(); hanzi(g, t, x, 165, 15.5, '#3a1a10', { vert: true, dore: false }); });
    plafond(g, 30, gamme([112, 52, 32])); for (const x of [10, 380]) colonne(g, x, 26, 334, 24);
    enseigne(g, 195, 78, 150, 44, '家常菜馆', 27);
    // La table du fond, ses tabourets
    ombre(g, 195, 352, 92, 9, 0.5, 5); plateau(g, 118, 296, 154, 11, gamme([134, 74, 42]), { bas: 40, tablier: 7, pied: 7 }); for (const x of [92, 298]) { ombre(g, x, 352, 20, 4, 0.5, 3); plateau(g, x - 17, 318, 34, 6, gamme([150, 84, 46]), { bas: 24, tablier: 4, pied: 4 }); }
    vol(g, [120, 262, 150, 44], p => { theiere(p, 150, 290, 9); verre(p, 176, 291, 4.4); verre(p, 190, 294, 4.4); bol(p, 214, 290, 10, '#3f79b0', '#fff8ea'); panier(p, 246, 293, 13, 2); });
    for (const [x, y, r] of [[78, 60, 17], [312, 60, 17], [40, 40, 11], [350, 40, 11]]) lanterne(g, x, y + 6, r, r > 12 ? '福' : '');
    lumiere(g, LAMPE, 0.42, 0.62); for (const x of [78, 312]) lueur(g, x, 70, 120, [255, 170, 90], 0.3);
  }, g => {
    ombre(g, 195, 520, 190, 18, 0.5, 8); plateau(g, 8, 440, 374, 46, gamme([142, 62, 34]), { tablier: 18, seed: 11, pied: 18 });
    vol(g, [0, 396, 390, 100], p => {
      plat(p, 112, 458, 34, [['#d8432a'], ['#f3d27a', 'corne', 0.15, 9], ['#4f9a3a', 'laque', 0.1, 9]], 3); plat(p, 202, 466, 36, [['#fff4dc', 'peau', 0.2, 13], ['#c23418', 'laque', 0.11, 14], ['#3f8a34', 'laque', 0.07, 10]], 8);
      bol(p, 40, 458, 19, '#3f79b0', '#fffaf0'); baguettes(p, 58, 480, 52); panier(p, 292, 462, 27, 2); theiere(p, 352, 452, 15); verre(p, 252, 473, 7);
    });
  }],
  hotel: [g => hotel(g, false), hotelDevant],
  hotelsoir: [g => hotel(g, true), hotelDevant],
  marche: [async g => {
    ciel(g, 230); await image(g, 'hd/monts-0', -60, 78, 700, { flou: 1.2, a: 0.8 }); await image(g, 'hd/bati-paifang', 146, 128, 100, { flou: 0.7 }); await image(g, 'hd/maison-shuiguo', -46, 30, 220, { flou: 0.4 }); await image(g, 'hd/maison-chaguan', 206, 22, 232, { flou: 0.4 });
    sol(g, 226, { cs: ['#5b5140', '#8a7d6a', '#b9aa90', '#ddd0b6', '#f7eedb'], quoi: 'dalles', pas: 40, yh: 120, reflet: 0.1 });
    // Les étals du fond, sous leurs bâches rayées
    for (const [x, w, c, F] of [[-34, 176, '#c8372a', [POMMES, ORANGES]], [248, 176, '#2f7a5a', [PASTEQUES, PRUNES]]]) {
      for (const X of [x + 8, x + w - 8]) bois(g, X - 3, 116, 6, 214, CHENE, { rond: true, vert: true, seed: X + 40 }); ombre(g, x + w / 2, 332, w / 2, 9, 0.45, 5);
      voile(g, x + 8, 160, w - 16, 130, [[0, 'rgba(50,24,20,.55)'], [1, 'rgba(50,24,20,.1)']], 'source-over'); caisse(g, x + 10, 236, w / 2 - 14, 40, F[0], '', 3); caisse(g, x + w / 2 + 4, 236, w / 2 - 14, 40, F[1], '', 7); bois(g, x + 2, 276, w - 4, 54, CHENE, { seed: 6 }); voile(g, x + 2, 276, w - 4, 54, [[0, 'rgba(40,18,10,.6)'], [0.4, 'rgba(40,18,10,.1)'], [1, 'rgba(40,18,10,.4)']]);
      bache(g, x - 8, 84, w + 16, 62, c);
    }
    enseigne(g, 195, 60, 118, 42, '水果店', 26, gamme([38, 104, 74])); for (const x of [150, 240]) { g.strokeStyle = '#4a2c14'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, -34); g.lineTo(x, 40); g.stroke(); }
    bois(g, -4, -42, L + 8, 8, CHENE, { rond: true, vert: false, seed: 9 }); for (const x of [28, 92, 298, 362]) lanterne(g, x, 34, 13); lumiere(g, JOUR, 0.3, 0.32);
  }, g => {
    ombre(g, 195, 520, 190, 16, 0.5, 8); bois(g, -4, 470, 398, 60, CHENE, { seed: 21 }); voile(g, 0, 470, 390, 50, [[0, 'rgba(40,18,10,.55)'], [0.4, 'rgba(40,18,10,.05)'], [1, 'rgba(40,18,10,.4)']]);
    caisse(g, 6, 446, 86, 46, POMMES, '三元', 2); caisse(g, 100, 448, 92, 46, ORANGES, '两元', 5); caisse(g, 200, 446, 88, 46, RAISINS, '八元', 8); caisse(g, 296, 448, 88, 46, PRUNES, '五元', 11);
  }],
  pharmacie: [g => {
    mur(g, 0, -40, L, 380, '#e2ecdf', { seed: 4, ombre: 26, sale: 0.2 }); plafond(g, -40, gamme([150, 112, 76]));
    // Le mur aux cent tiroirs, chacun son herbe
    const H1 = '人参当归甘草枸杞菊花陈皮红枣桂枝茯苓黄芪薄荷生姜山药莲子百合川芎白术麦冬金银花杏仁贝母', r = alea(4); ombre(g, 195, 330, 176, 10, 0.5, 6); bois(g, 20, 92, 350, 234, NOYER, { vert: true, seed: 5 });
    for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { const x = 26 + i * 42.4, y = 98 + j * 37.6; bois(g, x, y, 40, 34.6, gamme([146 + r() * 16, 88 + r() * 12, 48 + r() * 8]), { seed: i * 7 + j }); g.strokeStyle = 'rgba(30,14,8,.55)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, 39, 33.6); g.strokeStyle = 'rgba(255,226,170,.35)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + 38, y + 2); g.stroke(); mur(g, x + 7, y + 6, 26, 12.6, '#f4ead0', { seed: i, ombre: 0, sale: 0 }); const k = ((j * 8 + i) * 2) % (H1.length - 1); hanzi(g, H1.slice(k, k + 2), x + 20, y + 12.6, 10, '#3a1a10', { dore: false }); }
    vol(g, [20, 92, 350, 236], p => { for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) p.piece(`M${41 + i * 42.4} ${123 + j * 37.6}a5 4.4 0 0 0 10 0z`, { m: 'or', c: '#d8a040', R: 1.6 }); });
    bois(g, 14, 86, 362, 9, NOYER, { rond: true, vert: false, seed: 8 }); vol(g, [20, 40, 350, 50], p => { for (const [i, c] of ['#3f79b0', '#e8efe6', '#5a8f6a', '#e8efe6', '#3f79b0', '#8a3f26', '#e8efe6', '#5a8f6a'].entries()) { const x = 44 + i * 43; if (i === 3 || i === 4) continue; p.piece(`M${x - 9} 86q-6-14 2-24q-2-3 0-5h14q2 2 0 5q8 10 2 24z`, { m: 'laque', c, R: 9 }); p.piece(ell(x, 56, 8, 2.6), { m: 'laque', c: '#8a2a20', R: 2 }); } });
    enseigne(g, 195, 52, 128, 42, '大药房', 27, gamme([24, 108, 76])); sol(g, 330, { cs: ['#7d8a84', '#a9b5ae', '#cdd6ce', '#e8eee6', '#fbfdf8'], quoi: 'damier', pas: 44, reflet: 0.26 }); lampe(g, 60, 20, 20, '#e8efe6'); lampe(g, 330, 20, 20, '#e8efe6'); lumiere(g, JOUR, 0.3, 0.4);
  }, g => {
    ombre(g, 195, 520, 190, 16, 0.5, 8); plateau(g, 4, 446, 382, 34, gamme([150, 92, 54]), { plein: true, seed: 12 });
    vol(g, [0, 396, 390, 90], p => {
      p.piece('M30 440q2 24 20 26h10q18-2 20-26z', { m: 'corne', c: ['#c9c2b2', '#8d8578'], R: 9 }); p.piece(ell(55, 440, 25, 6.4), { m: 'corne', c: '#ded7c6', R: 2 }); p.piece(ell(55, 441, 20, 4.4), { m: 'corne', c: '#6d6558', R: 1, ombre: 0 }); p.piece(Peintre.tube('M58 440L78 412', 4, 5.6).d, { m: 'corne', c: '#c9c2b2', R: 4 });
      for (const [x, c, t] of [[118, '#e9f1ee', '#2f8a5a'], [150, '#f4ead0', '#c23a2a'], [180, '#e9f1ee', '#2f6fae']]) { p.piece(rond(x, 438, 26, 28, 2), { m: 'papier', c, R: 3 }); p.piece(rond(x + 2, 447, 22, 8, 1), { m: 'papier', c: t, R: 1, ombre: 0 }); }
      p.piece('M232 466q-5-16 0-30h30q5 14 0 30z', { m: 'laque', c: ['#dfeee6', '#9fc2b0'], R: 10 }); p.piece(ell(247, 435, 15, 4), { m: 'bois', c: '#a8703a', R: 3 }); p.trait('M318 466V404M290 412h56', 2.6, '#a8742a', { eff: [0.02, 0.02] }); for (const x of [292, 344]) { p.trait(`M${x} 412l-11 26M${x} 412l11 26`, 0.7, '#8a5410', { eff: [0.02, 0.02] }); p.piece(`M${x - 14} 438q14 13 28 0z`, { m: 'or', c: '#e0a83a', R: 5 }); } p.piece(ell(318, 466, 16, 4.4), { m: 'or', c: '#e0a83a', R: 3 }); p.piece(ell(292, 437, 8, 3), { m: 'poil', c: '#8a5a34', R: 3 });
    });
  }],
  taxi: [async g => {
    // Vu à travers le pare-brise : la lunette arrière et la rue, les sièges, le ciel de toit
    ciel(g, 190); await image(g, 'hd/maison-jiulou', -10, -34, 210, { flou: 1.6 }); await image(g, 'hd/maison-simiao', 196, -40, 220, { flou: 1.6 }); await image(g, 'hd/rue-printemps', 160, 20, 80, { flou: 1.2 }); voile(g, 0, 130, L, 70, [[0, 'rgba(120,110,96,0)'], [1, 'rgba(120,110,96,.9)']], 'source-over');
    const cuir = gamme([92, 70, 62]), c = toile([0, HAUT, L, H - HAUT], g.e); bois(c, 0, HAUT, L, H - HAUT, gamme([196, 186, 172]), { seed: 3 }); voile(c, 0, HAUT, L, 260, [[0, 'rgba(60,44,40,.8)'], [1, 'rgba(60,44,40,.12)']]); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(new Path2D(rond(48, 24, 294, 132, 34))); c.fill(new Path2D('M0 40h26q10 60 6 130l-32 14z')); c.fill(new Path2D('M390 40h-26q-10 60-6 130l32 14z')); c.globalCompositeOperation = 'source-over'; pose(g, c.canvas, 0, HAUT);
    vol(g, [0, -40, L, 560], p => {
      p.trait(rond(48, 24, 294, 132, 34), 4.4, '#2c2624', { eff: [0.01, 0.01] }); p.piece('M30 176q165-22 330 0v110h-330z', { m: 'lin', c: ['#7d6358', '#5a443c'], R: 16 });
      for (const x of [101, 289]) { for (const d of [-14, 14]) p.piece(rond(x + d - 2.4, 214, 4.8, 40, 2), { m: 'or', c: '#c9ccd2', R: 2 }); p.piece(rond(x - 40, 168, 80, 54, 20), { m: 'lin', c: ['#8f7366', '#5f483f'], R: 16 }); p.piece(`M${x - 78} 520q-4-190 14-250q8-30 44-32h40q36 2 44 32q18 60 14 250z`, { m: 'lin', c: ['#8f7366', '#4c3832'], R: 26, rel: q => { q.strokeStyle = '#585858'; q.lineWidth = 2; q.beginPath(); q.moveTo(x - 34, 260); q.quadraticCurveTo(x - 44, 380, x - 38, 520); q.moveTo(x + 34, 260); q.quadraticCurveTo(x + 44, 380, x + 38, 520); q.stroke(); } }); }
      p.piece(rond(146, -4, 98, 26, 9), { m: 'laque', c: ['#4a4442', '#221c1a'], R: 6 }); p.piece(rond(151, 0, 88, 18, 6), { m: 'laque', c: ['#a9c4d2', '#6d8a9c'], R: 3, ombre: 0 });
    });
    // La breloque rouge du rétroviseur
    lanterne(g, 195, 62, 11, '福'); g.strokeStyle = '#8a1a10'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(195, 22); g.lineTo(195, 52); g.stroke(); lumiere(g, JOUR, 0.34, 0.5);
  }, g => {
    vol(g, [0, 380, L, 140], p => {
      p.piece('M-10 450q205-34 410 0v80h-410z', { m: 'lin', c: ['#5c5350', '#2c2523'], R: 18 }); p.piece(rond(132, 454, 104, 60, 8), { m: 'laque', c: ['#3a3432', '#1b1614'], R: 6 }); p.piece(rond(140, 462, 88, 28, 4), { m: 'laque', c: '#0c1210', R: 2, ombre: 0 }); for (const x of [26, 76]) { p.piece(ell(x, 480, 17, 11), { m: 'laque', c: '#1b1614', R: 4 }); for (const d of [-5, 0, 5]) p.trait(`M${x - 13} ${480 + d}h26`, 1.4, '#6a605c', { eff: [0.1, 0.1] }); }
      p.trait('M236 520c-6-66 26-102 58-102s64 36 58 102', 9, '#1b1614', { eff: [0.001, 0.001] }); p.trait('M238 516c-4-62 26-95 56-95s60 33 56 95', 1.4, '#7d726c', { eff: [0.1, 0.2] }); p.piece('M262 520q4-34 32-36q28 2 32 36z', { m: 'laque', c: ['#4a4442', '#221c1a'], R: 9 }); p.piece(ell(294, 502, 8, 7), { m: 'or', c: '#c9ccd2', R: 3 });
    });
    g.font = 'bold 21px monospace'; g.textAlign = 'center'; g.fillStyle = '#ff5a3a'; g.fillText('¥14.00', 184, 483); lueur(g, 184, 476, 40, [255, 90, 60], 0.35); hanzi(g, '出租车', 184, 502, 9.6, '#ffd89a', { dore: false });
  }],
  vetements: [g => {
    mur(g, 0, -30, L, 360, '#f3e3dc', { seed: 6, ombre: 26, sale: 0.15 }); plafond(g, -28, gamme([168, 120, 92]));
    etagere(g, 24, 96, 92, 118, 3, 3, (p, x, y, i, j) => { const C = ['#c8506a', '#e9d3a8', '#4a7aa8', '#7aa88a', '#d98a4a', '#8a6aa8', '#f1ece2', '#b5352a', '#3a5a7a']; for (let k = 0; k < 3; k++) p.piece(rond(x - 13, y - 7.6 - k * 7.4, 26, 7.4, 3), { m: 'lin', c: C[(i * 3 + j * 2 + k) % 9], R: 3, ombre: 0.3 }); }, CHENE);
    // Le portant : robes et vestes de soie
    ombre(g, 286, 330, 90, 7, 0.4, 5); vol(g, [150, 86, 240, 250], p => {
      p.piece(rond(196, 104, 180, 5, 2.4), { m: 'or', c: '#d9b45a', R: 2.4 }); for (const x of [200, 370]) { p.piece(rond(x, 106, 5, 220, 2), { m: 'or', c: '#d9b45a', R: 2.4 }); p.piece(ell(x + 2, 327, 14, 3.6), { m: 'or', c: '#c99a3a', R: 3 }); }
      for (const [x, c, l] of [[226, ['#d8404a', '#8a1a2a'], 1], [262, ['#4a8ab0', '#1f4a6a'], 0], [298, ['#f0c65a', '#b57a1e'], 1], [336, ['#5aa88a', '#1f5a4a'], 0]]) { const b = l ? 292 : 236; p.trait(`M${x} 107q6 2 3 7t-3 5`, 1.3, '#8a8a90', { eff: [0.02, 0.02] });
        p.piece(`M${x - 6} 120q6 4 12 0l12 7l5 ${l ? 26 : 62}l-9 2l-3-16q-2 22 0 40l5 ${b - 200}h-34l5 ${-(b - 200)}q2-18 0-40l-3 16l-9-2l5 ${-(l ? 26 : 62)}z`, { m: 'soie', c, R: 9, rel: q => { q.strokeStyle = '#5f5f5f'; q.lineWidth = 1.2; for (const d of [-7, 0, 7]) { q.beginPath(); q.moveTo(x + d * 0.5, 170); q.lineTo(x + d * 1.2, b); q.stroke(); } }, alb: q => { q.strokeStyle = '#ffe08a'; q.lineWidth = 1; q.beginPath(); q.moveTo(x - 5, 121); q.quadraticCurveTo(x + 4, 134, x + 14, 142); q.stroke(); for (let k = 0; k < 6; k++) { q.fillStyle = 'rgba(255,224,138,.75)'; q.beginPath(); q.arc(x - 9 + (k % 3) * 9, 176 + (k / 3 | 0) * 26, 1.8, 0, 7); q.fill(); } } }); }
    });
    enseigne(g, 195, 52, 140, 42, '时装店', 27, gamme([150, 52, 82])); sol(g, 330, { cs: gamme([196, 150, 108]), pas: 26, reflet: 0.22 });
    calque2(g, [30, 350, 330, 110], c => { c.fillStyle = '#b5485a'; c.beginPath(); c.ellipse(195, 404, 150, 40, 0, 0, 7); c.fill(); c.strokeStyle = '#f0cf8a'; c.lineWidth = 3; c.beginPath(); c.ellipse(195, 404, 138, 35, 0, 0, 7); c.stroke(); }, 0.5, 0.75); lampe(g, 74, 24, 18, '#d8a05a'); lampe(g, 316, 24, 18, '#d8a05a'); lumiere(g, JOUR, 0.34, 0.4);
  }, g => {
    ombre(g, 195, 520, 190, 16, 0.5, 8); plateau(g, 4, 450, 382, 32, gamme([206, 160, 118]), { plein: true, seed: 15 });
    vol(g, [0, 396, 390, 92], p => { for (const [x, L2] of [[24, ['#c8506a', '#f1ece2', '#4a7aa8']], [82, ['#7aa88a', '#e0a24a']], [270, ['#8a6aa8', '#f1ece2', '#d8404a']]]) L2.forEach((c, k) => p.piece(rond(x, 456 - k * 9, 48, 10, 4), { m: 'lin', c, R: 4, alb: q => { q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(x + 20, 456 - k * 9, 8, 10); } }));
      p.piece('M336 466q-6-24 2-38h28q8 14 2 38z', { m: 'papier', c: ['#f6e6c6', '#d9a86a'], R: 5 }); p.trait('M344 430q8-20 16 0', 1.6, '#8a2a20', { eff: [0.05, 0.05] }); p.piece('M150 466q0-26 28-26t28 26z', { m: 'lin', c: ['#e9cf94', '#b58a44'], R: 12 }); p.piece(ell(178, 466, 42, 6), { m: 'lin', c: '#dcbc7a', R: 4 }); p.trait('M150 460q28 7 56 0', 3.4, '#b5352a', { eff: [0.02, 0.02] }); });
  }],
  the: [async g => {
    mur(g, 0, -30, L, 330, '#ecdcb8', { seed: 9, ombre: 26, sale: 0.3 }); plafond(g, -28, gamme([104, 72, 46]));
    // La porte de lune, le bambou et les montagnes derrière
    const c = toile([90, 60, 210, 210], g.e); ciel(c, 270, ['#bfe0ea', '#dcefe8', '#f3efd6', '#f8e8c4']); await image(c, 'hd/monts-0', 40, 128, 620, { flou: 0.8 }); await image(c, 'hd/collines-printemps-0', 20, 214, 560); await image(c, 'hd/bati-pavillon', 170, 142, 96); await image(c, 'hd/bambou-fond-printemps', 92, 40, 110, { h: 230 }); await image(c, 'hd/bambou-devant-printemps', 236, 60, 84, { h: 214 });
    g.save(); g.beginPath(); g.arc(195, 164, 92, 0, 7); g.clip(); pose(g, c.canvas, 90, 60); voile(g, 100, 70, 190, 60, [[0, 'rgba(40,24,20,.5)'], [1, 'rgba(40,24,20,0)']]); g.restore(); baguette(g, ell(195, 164, 94, 94), NOYER, 7); baguette(g, ell(195, 164, 86, 86), NOYER, 1.4);
    lambris(g, 268, 332, gamme([112, 70, 42])); rouleau(g, 22, 70, 58, 150, q => { hanzi(q, '茶', 51, 132, 40, '#1f1a18', { dore: false }); hanzi(q, '一期一会', 51, 183, 9, '#1f1a18', { dore: false }); q.fillStyle = '#b5261a'; q.fillRect(62, 193, 9, 9); });
    etagere(g, 316, 74, 60, 142, 3, 2, (p, x, y, i, j) => { const C = ['#8a3f26', '#3f79b0', '#5a8f6a', '#d9c9a4', '#2f4a3a', '#b5762a'][(i + j * 2) % 6]; if ((i + j) % 3 === 1) theiere(p, x, y - 9, 9.4, C); else { p.piece(`M${x - 9} ${y}v-20q9-7 18 0v20z`, { m: 'laque', c: C, R: 7 }); p.piece(ell(x, y - 22, 7, 3.4), { m: 'laque', c: mele(C, '#000000', 0.3), R: 2.4 }); } });
    sol(g, 332, { cs: ['#7d6a3a', '#a89454', '#cbb878', '#e4d6a0', '#f6edc8'], quoi: 'dalles', pas: 62, reflet: 0.14 }); for (const [x, y] of [[60, 20], [330, 20]]) lanterne(g, x, y, 15, '茶', ['#f3dca4', '#c98a3a']); lumiere(g, JOUR, 0.36, 0.44);
  }, g => {
    ombre(g, 195, 520, 190, 18, 0.5, 8); plateau(g, 14, 446, 362, 42, gamme([116, 62, 36]), { seed: 14, pied: 18, tablier: 16 });
    vol(g, [0, 396, 390, 100], p => { p.piece(rond(96, 456, 190, 20, 5), { m: 'bois', c: ['#c99a5a', '#8a5a2a'], R: 4, rel: q => { q.strokeStyle = '#4a4a4a'; q.lineWidth = 1.2; for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(104, 459 + i * 1.8); q.lineTo(278, 459 + i * 1.8); q.stroke(); } } }); theiere(p, 178, 448, 22); for (const x of [116, 136, 226, 246, 266]) verre(p, x, 456, 7.4, '#eef4ee', '#c98f34'); p.piece('M36 470q-4-24 2-32h28q6 8 2 32z', { m: 'laque', c: ['#4a8a6a', '#1f4a3a'], R: 10 }); p.piece(ell(52, 437, 14, 4), { m: 'laque', c: '#2f5a44', R: 3 }); plat(p, 328, 468, 26, [['#e6a24a', 'corne', 0.24, 7], ['#8a3a2a', 'corne', 0.17, 6], ['#f3e0a8', 'peau', 0.15, 8]], 6); });
  }],
  gare: [async g => {
    // Le hall : verrière, train à grande vitesse derrière, tableau des départs
    ciel(g, 300); voile(g, 0, 150, L, 150, [[0, 'rgba(150,170,185,0)'], [1, 'rgba(150,170,185,.8)']], 'source-over');
    vol(g, [0, 150, L, 170], p => { p.piece('M-20 296V214q60-34 170-38h260v120z', { m: 'laque', c: ['#ffffff', '#c9d2dc'], R: 26 }); p.piece('M-6 236q60-34 150-37v22q-80 2-140 28z', { m: 'laque', c: ['#2c3a4c', '#101822'], R: 6 }); for (let x = 168; x < 390; x += 46) p.piece(rond(x, 203, 32, 21, 5), { m: 'laque', c: ['#4a6076', '#18222e'], R: 3 }); p.piece('M-20 262q180-20 430-18v7q-250-2-430 18z', { m: 'laque', c: '#c8302a', R: 2 }); });
    bois(g, -4, 292, L + 8, 16, GRANIT, { seed: 4 }); for (const y of [-160, -90, -20]) blocs(g, 0, y, L, 5, { bl: 60, cs: ['#5b6672', '#8a97a4', '#b7c2cc', '#dfe6ec', '#ffffff'] }); for (let x = 0; x <= L; x += 65) { bois(g, x - 3, HAUT, 6, 508, ['#5b6672', '#8a97a4', '#b7c2cc', '#dfe6ec', '#ffffff'], { rond: true, vert: true, seed: x + 3 }); }
    sol(g, 306, { cs: ['#7d828a', '#a4aab2', '#c6ccd2', '#e4e8ec', '#fbfcfd'], quoi: 'dalles', pas: 46, reflet: 0.3 });
    ombre(g, 195, 122, 172, 58, 0.45, 6); bois(g, 22, 60, 346, 118, ['#0c1118', '#141b26', '#1e2836', '#2e3a4c', '#4a5a70'], { seed: 3 }); baguette(g, 'M23 61H367V177H23z', ['#3a424c', '#6a7480', '#98a2ae', '#ccd4dc', '#ffffff'], 2.4); for (const x of [90, 300]) bois(g, x - 3, HAUT, 6, 262, GRANIT, { rond: true, vert: true });
    [['车次', '开往', '开车', '站台'], ['G1', '上海', '14:00', '3'], ['G79', '广州', '14:20', '7'], ['D321', '西安', '14:35', '5'], ['G307', '成都', '15:05', '2']].forEach((l, j) => l.forEach((t, i) => { const x = [62, 148, 238, 324][i], y = 76 + j * 23; g.font = `${j ? 17 : 13}px WenKai`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = j ? ['#ffb43a', '#ffb43a', '#ff7a4a', '#7ae08a'][i] : '#cfd8e2'; g.fillText(t, x, y); })); lueur(g, 195, 124, 190, [255, 170, 80], 0.2);
    lumiere(g, JOUR, 0.3, 0.36);
  }, g => {
    valise(g, 14, 432, 54, 72, ['#d8683a', '#8a3214']); ombre(g, 270, 520, 130, 14, 0.5, 8); plateau(g, 178, 446, 226, 32, ['#5b6672', '#8a97a4', '#b7c2cc', '#dfe6ec', '#ffffff'], { plein: true, seed: 12 }); enseigne(g, 288, 502, 96, 25, '售票处', 16, gamme([28, 78, 134]));
    vol(g, [170, 400, 220, 84], p => { p.piece(rond(196, 426, 52, 36, 3), { m: 'laque', c: ['#3a4452', '#171d26'], R: 4 }); p.piece(rond(200, 430, 44, 27, 2), { m: 'laque', c: ['#9fd0e6', '#4a86a8'], R: 2, ombre: 0 }); p.piece(rond(214, 461, 16, 5, 1), { m: 'laque', c: '#2a323e', R: 2 }); for (let i = 0; i < 3; i++) p.piece(`M${318 + i * 5} ${464 - i * 3}l40-4l3 9l-40 4z`, { m: 'papier', c: ['#f6d6d0', '#e8a89c'], R: 1.4 }); });
  }],
  diner: [g => salon(g, true), g => {
    ombre(g, 195, 520, 190, 18, 0.5, 8); plateau(g, 6, 440, 378, 48, gamme([132, 66, 38]), { seed: 16, pied: 18, tablier: 16 });
    vol(g, [0, 380, 390, 116], p => {
      p.piece('M146 446q0 30 49 30t49-30z', { m: 'or', c: ['#e8b868', '#9a5a24'], R: 14 }); p.piece(ell(195, 446, 49, 13), { m: 'or', c: '#e8b868', R: 3 }); p.piece(ell(195, 446, 43, 10.6), { m: 'laque', c: '#b5301c', R: 1.4, ombre: 0 }); const r = alea(3); for (let i = 0; i < 16; i++) { const a = r() * 6.3, d = 14 + r() * 24; p.piece(ell(195 + Math.cos(a) * d, 446 + Math.sin(a) * d * 0.24, 4 + r() * 3, 2.2 + r() * 1.4), { m: 'laque', c: ['#f3e6c4', '#4f9a3a', '#e8a08a', '#ffd257'][(r() * 4) | 0], R: 2, ombre: 0.3 }); } p.piece('M186 446v-22h18v22z', { m: 'or', c: ['#f0cc84', '#9a5a24'], R: 7 }); p.piece(ell(195, 424, 9, 2.8), { m: 'laque', c: '#3a1a10', R: 1 });
      plat(p, 82, 462, 34, [['#e8a08a', 'peau', 0.2, 12], ['#c8503a', 'peau', 0.14, 8]], 4); plat(p, 306, 464, 34, [['#5aa83a', 'laque', 0.18, 14], ['#b8e08a', 'laque', 0.12, 9]], 9); bol(p, 30, 446, 16, '#c8302a', '#fffaf0'); bol(p, 358, 446, 16, '#c8302a', '#fffaf0'); baguettes(p, 116, 482, 46); baguettes(p, 246, 484, 46); });
  }],
  salon: [g => salon(g, false), g => {
    ombre(g, 195, 520, 190, 18, 0.5, 8); plateau(g, 20, 456, 350, 36, gamme([176, 124, 78]), { seed: 16, pied: 16, tablier: 12 });
    vol(g, [0, 396, 390, 104], p => { theiere(p, 114, 458, 16, '#4a8a9a'); verre(p, 150, 466, 7); verre(p, 172, 469, 7); plat(p, 246, 474, 32, [['#e88a2a', 'peau', 0.26, 8], ['#c8302a', 'peau', 0.22, 5]], 4); pile(p, 304, 480, 44, 3, 5); });
  }],
  classe: [g => {
    mur(g, 0, -40, L, 380, '#eee4cc', { seed: 2, ombre: 26, sale: 0.25 }); plafond(g, -38, gamme([176, 146, 108])); mur(g, 0, 256, L, 78, '#7fa89a', { seed: 5, ombre: 0, sale: 0.4 }); bois(g, 0, 253, L, 5, CHENE, { seed: 2 });
    ombre(g, 195, 164, 168, 76, 0.35, 6); mur(g, 32, 84, 326, 146, '#24503f', { seed: 7, ombre: 7, sale: 0 }); const n = bruit(4), c = toile([32, 84, 326, 146], g.e); pixels(c, (x, y) => [...rvb2('#dfe9e0'), 60 * borne(fbm(n, x / 60, y / 16, 4) + 0.1)]); for (const [X, Y, W, HH] of [[26, 78, 338, 8], [26, 228, 338, 9], [26, 78, 8, 158], [356, 78, 8, 158]]) bois(g, X, Y, W, HH, CHENE, { rond: true, vert: HH > W, seed: X });
    const craie = '#f6f4e6'; g.font = '15px WenKai'; hanzi(g, '今天我们学习', 146, 112, 21, craie, { dore: false, a: 0.92 }); hanzi(g, '中文', 116, 162, 46, craie, { dore: false, a: 0.9 }); g.fillStyle = 'rgba(255,214,120,.9)'; g.textAlign = 'center'; g.fillText('zhōng wén', 116, 201); hanzi(g, '妈麻马骂', 276, 150, 20, '#ffd9a0', { dore: false, a: 0.92 }); g.strokeStyle = 'rgba(255,190,190,.9)'; g.lineWidth = 2; g.lineCap = 'round'; for (const [i, d] of ['M-7 0H7', 'M-7 5L7-5', 'M-7-4L0 5L7-5', 'M-7-5L7 5'].entries()) { g.save(); g.translate(242.4 + i * 22.4, 178); g.stroke(new Path2D(d)); g.restore(); }
    vol(g, [30, 216, 330, 22], p => { for (const [x, k] of [[70, '#ffffff'], [84, '#ffd257'], [98, '#e88a8a']]) p.piece(rond(x, 224, 11, 3.4, 1.4), { m: 'peau', c: k, R: 1.6 }); p.piece(rond(300, 219, 30, 9, 2), { m: 'lin', c: ['#5a6a8a', '#2a3448'], R: 3 }); });
    enseigne(g, 195, 48, 190, 30, '好好学习 天天向上', 15); sol(g, 334, { cs: gamme([178, 130, 88]), pas: 24, reflet: 0.2 });
    for (const x of [70, 320]) { ombre(g, x, 398, 44, 6, 0.4, 4); plateau(g, x - 42, 352, 84, 11, CHENE, { bas: 32, tablier: 10, pied: 5, seed: x }); } vol(g, [20, 326, 350, 36], p => { pile(p, 40, 358, 28, 3, 2); pile(p, 318, 358, 28, 2, 9); }); plante(g, 366, 338, 0.7, 3); lumiere(g, JOUR, 0.34, 0.34);
  }, g => {
    ombre(g, 195, 520, 190, 18, 0.5, 8); plateau(g, 14, 454, 362, 34, CHENE, { seed: 17, pied: 16, tablier: 16 });
    vol(g, [0, 392, 390, 104], p => { p.piece('M112 474l70-7v-7l-70 5zM182 467l70 7v-9l-70-5z', { m: 'papier', c: ['#fffdf4', '#e2d6bc'], R: 4 }); p.piece('M110 467q38-13 72-3q34-10 72 3l-6 8q-34-11-66-1q-32-10-66 1z', { m: 'papier', c: ['#fffdf4', '#efe4cc'], R: 5, alb: q => { q.fillStyle = 'rgba(60,50,60,.5)'; for (let i = 0; i < 4; i++) { q.fillRect(124, 464 + i * 2.6, 44, 0.8); q.fillRect(196, 464 + i * 2.6, 44, 0.8); } } });
      pile(p, 28, 478, 56, 4, 3); p.piece('M306 474v-26h22v26z', { m: 'laque', c: ['#4a8ab0', '#1f4a6a'], R: 8 }); for (const [x, c] of [[310, '#e8b13a'], [316, '#c8302a'], [323, '#3f8a4a']]) p.trait(`M${x} 452L${x + (x - 316) * 1.3} 424`, 2.8, c, { eff: [0.02, 0.3] }); p.piece(ell(352, 456, 15, 15), { m: 'laque', c: ['#6ab0d8', '#2a6a9a'], R: 13, alb: q => { q.fillStyle = '#7ab86a'; q.beginPath(); q.ellipse(347, 450, 6, 5, 0.5, 0, 7); q.ellipse(357, 460, 5, 6, 0.2, 0, 7); q.fill(); } }); p.piece('M343 474q9-5 18 0z', { m: 'bois', c: '#8a5226', R: 2 }); });
  }],
  bureau: [g => {
    mur(g, 0, -40, L, 380, '#e6e2da', { seed: 3, ombre: 20, sale: 0.1 }); g.fillStyle = '#eceae4'; g.fillRect(0, HAUT, L, 164); voile(g, 0, HAUT, L, 164, [[0, 'rgba(90,86,90,.5)'], [1, 'rgba(90,86,90,.1)']]);
    const c = toile([28, 36, 334, 214], g.e); ciel(c, 250, ['#7db7dc', '#b2d8ea', '#e6eee8', '#f8e3c4']); shanghai(c, 250, false); pose(g, c.canvas, 28, 36); for (const x of [28, 139, 250, 361]) bois(g, x - 3, 32, 6, 222, ['#3a424c', '#5a6470', '#8a96a2', '#c0cad2', '#f0f4f6'], { rond: true, vert: true, seed: x }); for (const y of [32, 250]) bois(g, 24, y, 342, 7, ['#3a424c', '#5a6470', '#8a96a2', '#c0cad2', '#f0f4f6'], { rond: true, vert: false, seed: y });
    bois(g, 0, 300, L, 34, gamme([150, 112, 82]), { seed: 4 }); sol(g, 334, { cs: ['#4a5660', '#66747e', '#84929c', '#a6b2ba', '#ccd4d8'], quoi: 'dalles', pas: 40, reflet: 0.12 });
    etagere(g, 290, 268, 90, 66, 2, 3, (p, x, y) => livres(p, x - 14, y, 27, (x + y) | 0), gamme([176, 136, 100])); plante(g, 34, 344, 1, 6); lampe(g, 110, 14, 17, '#3a4652'); lampe(g, 280, 14, 17, '#3a4652'); lumiere(g, JOUR, 0.3, 0.3);
  }, g => {
    ombre(g, 195, 520, 190, 18, 0.5, 8); plateau(g, 8, 452, 374, 36, gamme([188, 146, 106]), { seed: 18, pied: 16, tablier: 14 });
    vol(g, [0, 392, 390, 104], p => { p.piece('M140 468l-8-46q0-3 3-3h84q3 0 3 3l-8 46z', { m: 'laque', c: ['#dfe4ea', '#9aa4b0'], R: 4 }); p.piece(ell(177, 444, 6, 6), { m: 'laque', c: '#7a8694', R: 2, ombre: 0 }); p.piece('M128 468h98l8 8h-114z', { m: 'laque', c: ['#eef1f5', '#aab4c0'], R: 2 }); p.piece('M26 480l52-5l-4-12l-46 4z', { m: 'papier', c: '#fffdf4', R: 1.4 }); p.piece('M34 476l52-7l-6-11l-48 6z', { m: 'papier', c: ['#ffffff', '#efe8d8'], R: 1.4, alb: q => { q.fillStyle = 'rgba(60,60,80,.45)'; for (let i = 0; i < 3; i++) q.fillRect(42, 463 + i * 3, 32, 0.8); } }); verre(p, 268, 458, 10, '#3f79b0', '#5a3018'); pile(p, 304, 480, 52, 3, 8); });
  }],
  cafe: [g => {
    blocs(g, 0, -60, L, 400, { cs: ['#5a2a1c', '#8c4630', '#b9694a', '#dc9a78', '#f7ccb0'], bl: 26, as: 32, seed: 4 }); plafond(g, -58, gamme([88, 60, 44])); lambris(g, 262, 334, gamme([84, 56, 40]));
    ombre(g, 196, 158, 70, 72, 0.4, 5); mur(g, 128, 78, 134, 152, '#2a2c2e', { seed: 7, ombre: 5, sale: 0 }); for (const [X, Y, W, HH] of [[122, 72, 146, 8], [122, 226, 146, 8], [122, 72, 8, 162], [260, 72, 8, 162]]) bois(g, X, Y, W, HH, CHENE, { rond: true, vert: HH > W, seed: X }); hanzi(g, '咖啡馆', 195, 102, 24, '#ffe9b8', { dore: false, a: 0.95 }); [['咖啡', '22元'], ['拿铁', '28元'], ['红茶', '18元'], ['蛋糕', '26元']].forEach(([a, b], i) => { hanzi(g, a, 160, 134 + i * 24, 16, '#f6f4e6', { dore: false, a: 0.92 }); g.font = '14px WenKai'; g.fillStyle = 'rgba(255,190,140,.95)'; g.textAlign = 'center'; g.fillText(b, 228, 135 + i * 24); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(182, 137 + i * 24, 24, 1); });
    const T = (p, x, y, i, j) => { const C = ['#e9e2d2', '#c8503a', '#3f6a8a', '#d9a24a', '#5a7a5a'][(i * 2 + j) % 5]; p.piece(`M${x - 7} ${y - 13}h14l-1.6 13h-10.8z`, { m: 'laque', c: C, R: 5 }); p.trait(`M${x + 6} ${y - 10}q7 1 1 7`, 1.8, C, { eff: [0.05, 0.05] }); p.piece(ell(x, y - 13, 7, 1.8), { m: 'laque', c: '#3a1f14', R: 1, ombre: 0 }); }; etagere(g, 20, 92, 86, 118, 3, 3, T, CHENE); etagere(g, 286, 92, 86, 118, 3, 3, (p, x, y, i, j) => (j === 1 ? livres(p, x - 13, y, 26, i + 3) : T(p, x, y, i, j)), CHENE);
    sol(g, 334, { cs: gamme([128, 84, 58]), pas: 30 }); for (const x of [62, 195, 328]) lampe(g, x, 34, 18, '#2a2c2e'); lumiere(g, LAMPE, 0.4, 0.56);
  }, g => {
    ombre(g, 195, 520, 190, 18, 0.5, 8); plateau(g, 6, 450, 378, 40, gamme([150, 96, 58]), { seed: 19, pied: 18, tablier: 14 });
    const tasse = (p, x, y, c) => { p.piece(ell(x, y + 17, 21, 5), { m: 'laque', c, R: 3 }); p.trait(`M${x + 12} ${y + 3}q13 1 3 10`, 3, c, { eff: [0.05, 0.05] }); p.piece(`M${x - 14} ${y}q1 17 14 18q13-1 14-18z`, { m: 'laque', c, R: 8 }); p.piece(ell(x, y, 14, 3.9), { m: 'laque', c: '#fffaf0', R: 1.4 }); p.piece(ell(x, y + 0.3, 12, 3), { m: 'laque', c: '#7a4524', R: 1, ombre: 0 }); p.piece(`M${x - 3.4} ${y - 0.6}q3.4-2 3.4 1q0-3 3.4-1q0 2-3.4 3q-3.4-1-3.4-3z`, { m: 'laque', c: '#fbe9cf', R: 1, ombre: 0, cerne: 0 }); };
    vol(g, [0, 400, 390, 96], p => { tasse(p, 96, 452, '#e9e2d2'); tasse(p, 292, 452, '#3f79b0'); p.piece(ell(192, 476, 36, 8), { m: 'laque', c: '#fffaf0', R: 3 }); p.piece('M168 472l44-10v-16l-44 9z', { m: 'lin', c: ['#f6dfae', '#e2b46a'], R: 3, alb: q => { q.fillStyle = '#fff6e6'; q.fillRect(160, 456, 60, 4); } }); p.piece('M168 455l44-9l-16-6q-20 2-28 15z', { m: 'laque', c: ['#fffaf0', '#f0d8c4'], R: 3 }); p.piece(ell(190, 443, 5.6, 5.2), { m: 'laque', c: '#d8302a', R: 4 }); });
  }],
  hutong: [async g => {
    ciel(g, 240); await image(g, 'hd/maison-jiulou', 118, -46, 196, { flou: 1 }); await image(g, 'hd/rue-printemps', -14, -36, 120, {}); 
    const G = ['#4a4f54', '#6c7378', '#8d9599', '#b1b8ba', '#d6dbdb'];
    // Les murs de briques grises, le portail rouge et son petit toit
    for (const [x, w] of [[-10, 130], [274, 130]]) { blocs(g, x, 96, w, 246, { cs: G, bl: 19, as: 24, seed: 4 }); toit(g, { x: x + w / 2, y: 100, w: w / 2 + 8, r: w / 2, h: 22, cs: TUILES.ardoise, l: 1, seed: 3, pas: 4, bout: false }); }
    mur(g, 116, 118, 162, 226, '#b8352a', { seed: 5, ombre: 16, sale: 0.4 }); bois(g, 140, 150, 114, 194, gamme([152, 34, 26]), { vert: true, seed: 3 }); g.fillStyle = 'rgba(30,8,6,.7)'; g.fillRect(196, 150, 2, 194); vol(g, [130, 140, 134, 206], p => { for (const x of [152, 168, 184, 210, 226, 242]) for (let y = 172; y < 336; y += 22) p.piece(ell(x, y, 3.2, 3.2), { m: 'or', c: '#e0a83a', R: 2.6 }); for (const x of [182, 212]) { p.piece(ell(x, 250, 8, 8), { m: 'or', c: '#e0a83a', R: 4 }); p.trait(ell(x, 262, 6, 7), 1.8, '#c98a1e', { eff: [0.01, 0.01] }); } });
    for (const x of [128, 266]) colonne(g, x, 118, 346, 15); bois(g, 112, 116, 170, 13, gamme([26, 86, 92]), { seed: 3 }); toit(g, { x: 197, y: 118, w: 112, r: 84, h: 42, cs: TUILES.ardoise, l: 8, seed: 5, pas: 4 }); enseigne(g, 197, 139, 84, 21, '胡同人家', 14, gamme([30, 50, 92]));
    blocs(g, 104, 340, 186, 12, { cs: GRANIT, bl: 62, as: 1 });
    sol(g, 350, { cs: G, quoi: 'dalles', pas: 40, yh: 180, reflet: 0.1 }); for (const x of [140, 254]) lanterne(g, x, 176, 14, '福');
    plante(g, 34, 372, 0.9, 4); // un vélo appuyé au mur
    ombre(g, 334, 392, 56, 5, 0.4, 3); vol(g, [270, 300, 124, 100], p => { for (const x of [306, 362]) { p.trait(ell(x, 366, 24, 24), 3, '#26292c', { eff: [0.01, 0.01] }); for (let k = 0; k < 9; k++) { const a = k * 0.7; p.trait(`M${x} 366L${x + Math.cos(a) * 22} ${366 + Math.sin(a) * 22}`, 0.6, '#aab2b8', { eff: [0.02, 0.02] }); } } p.trait('M306 366L322 328H352L334 366H306M322 328L334 366M352 328L362 366M352 328L349 316M349 316h-12M349 316h9M322 328L319 318', 3.6, '#2f7a6a', { eff: [0.01, 0.01] }); p.piece('M308 317q11-6 22 0l-3 4h-15z', { m: 'laque', c: '#5a2a1a', R: 2.6 }); p.piece('M352 318h28l-4 20h-20z', { m: 'bois', c: ['#d9ac6a', '#a87436'], R: 5 }); });
    lumiere(g, JOUR, 0.34, 0.34);
  }],
  parc: [async g => {
    ciel(g, 230); await image(g, 'hd/loin-0', -120, 60, 760, { flou: 1 }); await image(g, 'hd/monts-0', -60, 96, 680, { flou: 0.5 }); await image(g, 'hd/bati-pagode', 306, 60, 56, { flou: 0.5 }); await image(g, 'hd/collines-printemps-0', -40, 196, 720);
    // Le lac et ses reflets
    const n = bruit(9), c = toile([0, 224, L, 130], g.e); pixels(c, (x, y) => { const v = (y - 224) / 130, r = fbm(n, x / (18 + v * 60), y / (1.2 + v * 3.4), 4); return mele(rampe(['#cfe6e2', '#8fc4cc', '#5a9eb0', '#3f8296'], v + r * 0.24), '#ffffff', borne(r * 1.6 - 0.62) * 0.8); }); pose(g, c.canvas, 0, 224);
    g.save(); g.beginPath(); g.rect(0, 246, L, 90); g.clip(); g.translate(0, 496); g.scale(1, -1); await image(g, 'hd/bati-pavillon', 14, 116, 160, { flou: 1.6, a: 0.4 }); g.restore(); await image(g, 'hd/bati-pavillon', 14, 118, 160); await image(g, 'hd/bati-pont', 160, 180, 190); 
    { const h = toile([0, 312, L, 208], g.e), m = bruit(6); pixels(h, (x, y) => { const b = 326 + 9 * m(x / 60, 3) - 6 * Math.cos((x - 195) / 90); if (y < b) return null; const v = (y - b) / 180, ch = Math.abs(x - 195 - 26 * Math.sin(y / 46)) - 34 - v * 80, t = fbm(m, x / 9, y / 4, 4); return mele(rampe(['#4f7f34', '#6ea043', '#96c05a', '#c4dc84'], 0.52 + 0.5 * t - v * 0.12), rampe(['#b39a6c', '#d8c294', '#f1e2bc'], 0.5 + 0.6 * t), lisse(4, -7, ch + 7 * t)); }); pose(g, h.canvas, 0, 312); const r = alea(3); for (let i = 0; i < 520; i++) { const x = r() * L, y = 332 + r() * 186; if (Math.abs(x - 195 - 26 * Math.sin(y / 46)) < 40 + (y - 326) / 180 * 80) continue; brinHerbe(g, x, y, r); } }
    await image(g, 'hd/cerisier-printemps', 258, 116, 190); for (const p of ['tronc', 'fond', 'devant']) await image(g, `hd/saule-${p}-printemps`, -116, 74, 250); await image(g, 'hd/azalee-printemps', -12, 366, 78); await image(g, 'hd/azalee-printemps', 322, 368, 80, { miroir: true }); lumiere(g, JOUR, 0.34, 0.24);
  }],
  palais: [async g => {
    ciel(g, 230); await image(g, 'hd/maison-simiao', 8, -96, 374); // la grande salle au fond de la cour
    for (const [x, m] of [[-52, 1], [300, 0]]) { mur(g, x, 120, 142, 134, '#b8352a', { seed: 5 + m, ombre: 12, sale: 0.3 }); toit(g, { x: x + 71, y: 122, w: 80, r: 72, h: 26, cs: TUILES.or, l: 1.4, seed: 4, pas: 4, bout: false }); }
    const M = ['#a8a498', '#c9c5b8', '#e4e0d4', '#f5f2ea', '#ffffff']; for (let i = 0; i < 3; i++) blocs(g, -4, 252 + i * 12, L + 8, 12.4, { cs: M, bl: 42, seed: i + 2 }); for (let i = 0; i < 5; i++) blocs(g, 140 - i * 6, 252 + i * 7.4, 110 + i * 12, 7.6, { cs: M, bl: 90, seed: i });
    vol(g, [0, 214, L, 44], p => { for (const x of [6, 34, 62, 90, 118, 272, 300, 328, 356, 384]) { p.piece(rond(x - 3.6, 224, 7.2, 30, 1), { m: 'corne', c: ['#ffffff', '#cfcabd'], R: 3 }); p.piece(ell(x, 221, 4, 5), { m: 'corne', c: '#ffffff', R: 3 }); } for (const [a, b] of [[6, 118], [272, 384]]) { p.piece(rond(a, 230, b - a, 5, 1), { m: 'corne', c: '#f3efe6', R: 2 }); p.piece(rond(a, 243, b - a, 9, 1), { m: 'corne', c: '#ece7da', R: 2 }); } });
    sol(g, 288, { cs: ['#7a766c', '#a29d90', '#c4bfb0', '#dedace', '#f3f0e6'], quoi: 'dalles', pas: 48, yh: 150, reflet: 0.1 }); for (const x of [36, 354]) { ombre(g, x, 376, 26, 6, 0.45, 4); vol(g, [x - 30, 296, 60, 86], p => { p.piece(`M${x - 13} 374l3-22h20l3 22z`, { m: 'or', c: ['#8a7a4a', '#4a4028'], R: 5 }); p.piece(`M${x - 24} 322q0 34 24 34t24-34z`, { m: 'or', c: ['#a8945a', '#5a4c2c'], R: 14 }); p.piece(ell(x, 322, 24, 6), { m: 'or', c: '#b8a468', R: 3 }); for (const s of [-1, 1]) p.trait(`M${x + s * 24} 328q${s * 7}-3 ${s * 2} -14`, 3, '#8a7a4a', { eff: [0.05, 0.3] }); }); }
    lumiere(g, JOUR, 0.36, 0.3);
  }],
  musee: [g => {
    mur(g, 0, -60, L, 394, '#d9d2c4', { seed: 3, ombre: 26, sale: 0.1 }); g.fillStyle = '#3a3634'; g.fillRect(0, HAUT, L, 144); voile(g, 0, HAUT, L, 150, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,.05)']]); bois(g, 0, 318, L, 18, gamme([92, 66, 50]), { seed: 3 });
    encadre(g, 116, 74, 158, 118, q => paysage(q, 116, 74, 158, 118, 5)); rouleau(g, 28, 62, 60, 186, q => { paysage(q, 32, 74, 52, 100, 9); hanzi(q, '山高水长', 58, 205, 11, '#1f1a18', { vert: true, dore: false }); }); rouleau(g, 304, 62, 60, 186, q => { hanzi(q, '龙', 334, 122, 44, '#1f1a18', { dore: false }); hanzi(q, '飞在天', 334, 184, 17, '#1f1a18', { vert: true, dore: false }); q.fillStyle = '#b5261a'; q.fillRect(346, 210, 9, 9); });
    for (const x of [58, 195, 334]) { vol(g, [x - 10, -52, 20, 26], p => p.piece(rond(x - 5, -46, 10, 16, 3), { m: 'laque', c: '#2a2826', R: 4 })); g.save(); g.globalCompositeOperation = 'screen'; const G = g.createLinearGradient(0, -30, 0, 250); G.addColorStop(0, 'rgba(255,230,180,.55)'); G.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(x - 6, -30); g.lineTo(x + 6, -30); g.lineTo(x + 66, 260); g.lineTo(x - 66, 260); g.fill(); g.restore(); }
    sol(g, 334, { cs: gamme([158, 112, 76]), pas: 24, reflet: 0.3 }); // le vase bleu et blanc sur son socle
    ombre(g, 195, 372, 34, 7, 0.45, 4); blocs(g, 168, 286, 54, 86, { cs: ['#a8a498', '#c9c5b8', '#e4e0d4', '#f5f2ea', '#ffffff'], bl: 90, seed: 3 }); vol(g, [160, 206, 70, 84], p => p.piece('M187 212h16q3 4-1 9q-2 6 6 12q17 14 9 34q-5 12-9 19h-26q-4-7-9-19q-8-20 9-34q8-6 6-12q-4-5-1-9z', { m: 'laque', c: ['#ffffff', '#dfe8ee'], R: 17, alb: q => { q.strokeStyle = '#2a5a9a'; q.lineWidth = 1.6; for (const y of [220, 238, 276]) { q.beginPath(); q.moveTo(160, y); q.quadraticCurveTo(195, y + 6, 230, y); q.stroke(); } q.fillStyle = '#2f68a8'; for (const [x, y, r] of [[195, 256, 7], [180, 252, 4.4], [210, 252, 4.4], [187, 268, 3.6], [204, 268, 3.6]]) for (let k = 0; k < 5; k++) { q.beginPath(); q.ellipse(x + Math.cos(k * 1.257) * r * 0.62, y + Math.sin(k * 1.257) * r * 0.62, r * 0.5, r * 0.36, k * 1.257, 0, 7); q.fill(); } } }));
    lumiere(g, LAMPE, 0.36, 0.46);
  }],
  quai: [g => {
    // Shanghai la nuit, depuis le Bund
    ciel(g, 262, ['#0f1636', '#23285a', '#5a3f7a', '#d9786a'], '#7a6a9a'); shanghai(g, 262, true); const n = bruit(9), c = toile([0, 262, L, 70], g.e); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.restore();
    { const s = g.getImageData(0, 0, g.canvas.width, g.canvas.height), W = g.canvas.width; pixels(c, (x, y) => { const d = y - 262, X = borne(x + 7 * n(x / 9, y / 1.4) * (0.4 + d / 40), 0, L - 1), Y = 262 - d * 2.2 + 5 * n(x / 30, y / 1.2), k = ((((Y - HAUT) * g.e) | 0) * W + ((X * g.e) | 0)) * 4; return mele([s.data[k], s.data[k + 1], s.data[k + 2]], '#141a3a', 0.34); }); } pose(g, c.canvas, 0, 262);
    sol(g, 330, { cs: ['#2c2a34', '#46434e', '#676270', '#8e8894', '#beb6bc'], quoi: 'dalles', pas: 46, yh: 170, reflet: 0.2 }); vol(g, [0, 286, L, 60], p => { p.piece(rond(-6, 292, L + 12, 6, 3), { m: 'or', c: '#8a8aa0', R: 3 }); p.piece(rond(-6, 312, L + 12, 3.4, 1.6), { m: 'or', c: '#6a6a80', R: 1.6 }); for (let x = 10; x < L; x += 46) p.piece(rond(x, 292, 6, 46, 2), { m: 'or', c: '#7a7a90', R: 3 }); });
    for (const x of [24, 366]) { bois(g, x - 3, 90, 6, 252, ['#14161c', '#23262e', '#3a3e4a', '#5e6474', '#98a0b0'], { rond: true, vert: true }); lueur(g, x, 84, 96, LAMPE, 0.7); vol(g, [x - 16, 62, 32, 40], p => p.piece(ell(x, 82, 11, 12), { m: 'laque', c: ['#fffbe6', '#ffd98a'], R: 9, ombre: 0 })); } lumiere(g, [255, 170, 160], 0.26, 0.34);
  }],
  montagne: [async g => {
    ciel(g, 240, ['#7fb4d8', '#b8dcec', '#e8f0e4', '#fbeccb']); await image(g, 'hd/loin-0', -160, 10, 900, { flou: 1.4 }); await image(g, 'hd/monts-0', -90, 44, 800, { flou: 0.6 }); const V = ['#2f4a34', '#4f7044', '#7f9a5a', '#b9c48a', '#e6e2b4'], n = bruit(14);
    // Des piliers de grès coiffés de pins, dans la brume, et le sentier de pierre
    const pilierRoche = (X, W, haut, base, loin, k) => { const c = toile([X - W, haut - 14, 2 * W, base - haut + 14], g.e); pixels(c, (x, y) => { const v = (y - haut) / (base - haut), l = W * (0.52 + 0.3 * v ** 1.6) * (1 + 0.16 * n(y / 15, k * 9)) * lisse(-0.05, 0.05, v + 0.05 * n(x / 7, k)), u = (x - X - 5 * n(y / 26, k * 5)) / l; if (Math.abs(u) > 1 || v < 0) return null; const st = cretes(n, x / 9 + k * 7, y / 60, 4), as = n(x / 40, y / 5.4 + k * 3), o = mele(rampe(['#4b4238', '#7d6c58', '#b39a7c', '#dcc6a2', '#fbeed2'], 0.62 - 0.36 * u + 0.26 * (st - 0.5) + 0.14 * as), rampe(V, 0.42 - 0.3 * u + 0.5 * fbm(n, x / 5, y / 5, 4)), lisse(0.5, 0.66, fbm(n, x / 20 + k, y / 22, 3) + 0.62 * lisse(0.2, 0, v) + 0.3)); return mele(o, '#e4eef0', borne(loin + 0.55 * v ** 2.6)); }); pose(g, c.canvas, X - W, haut - 14); };
    for (const [X, W, h, b, l, k] of [[150, 30, 118, 345, 0.5, 1], [246, 34, 96, 345, 0.48, 2], [92, 36, 74, 345, 0.3, 3], [312, 44, 40, 345, 0.24, 4], [204, 27, 130, 345, 0.36, 5], [36, 52, 22, 340, 0.08, 6], [372, 46, 104, 340, 0.06, 7]]) { pilierRoche(X, W, h, b, l, k); await image(g, 'hd/pin-printemps', X - W * 0.8, h - W * 1.24, W * 1.5, { a: 1 - l * 0.8, miroir: k % 2 }); }
    { const h = toile([0, 300, L, 220], g.e), m = bruit(6); pixels(h, (x, y) => { const b = 318 + 11 * m(x / 46, 3); if (y < b) return null; const v = (y - b) / 190, t = fbm(m, x / 9, y / 4, 4), ch = Math.abs(x - 195 - 20 * Math.sin(y / 40)) - 30 - v * 84, j = (y - 318) / (9 + v * 20); return mele(rampe(['#4a6a34', '#6e8f43', '#9ab05a', '#ccd284'], 0.5 + 0.5 * t - v * 0.12), rampe(['#6a675e', '#9a968a', '#c4bfb0', '#e8e4d6'], 0.62 + 0.4 * t - 0.5 * lisse(0.16, 0.02, j - Math.floor(j))), lisse(3, -5, ch + 6 * t)); }); pose(g, h.canvas, 0, 300); }
    pierre(g, 30, 392, 34, { seed: 4, mousse: 0.5 }); pierre(g, 366, 388, 30, { seed: 9, mousse: 0.5 }); const r = alea(3); for (let i = 0; i < 300; i++) { const x = r() * L, y = 330 + r() * 188; if (Math.abs(x - 195) < 60 + (y - 318) * 0.5) continue; brinHerbe(g, x, y, r); }
    voile(g, 0, 150, L, 170, [[0, 'rgba(240,246,244,0)'], [0.72, 'rgba(240,246,244,.42)'], [1, 'rgba(240,246,244,0)']], 'source-over'); lumiere(g, JOUR, 0.34, 0.26);
  }],
};
let police;
export async function ecriture(texte) {
  police ||= (async () => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/fonts/fonts.css'; await new Promise(o => { l.onload = o; document.head.append(l); }); })();
  await police; await document.fonts.load('20px WenKai', texte.replace(/[^\u4e00-\u9fff]/g, ''));
}
export async function decor(id, couche) {
  await ecriture(`${LIEUX[id].join('')}${hotel}${salon}`);
  const g = toile([0, HAUT, L, H - HAUT], E); await LIEUX[id][couche](g); return g.canvas;
}
export const DECORS = Object.fromEntries(Object.keys(LIEUX).flatMap(id => [[`decors/${id}`, [() => decor(id, 0), 0.72]], ...(LIEUX[id][1] ? [[`decors/${id}-devant`, [() => decor(id, 1), 0.76, 0.85]]] : [])]));
export { vol, voile, lueur, hanzi, rond, ell, enseigne, sol, lanterne, plateau, bol, theiere, verre, baguettes, panier, etagere, poutres, colonne, ciel, rouleau, plante, valise, pile, bache, LAQUE, NOYER, CHENE, DORE };
