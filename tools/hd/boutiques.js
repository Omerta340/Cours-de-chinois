// Neuf boutiques du village, chacune avec son architecture et son intérieur. Une ouverture est percée : la lumière du jeu
// (jour ou nuit) passe derrière les marchandises. Les ouvertures sont dans js/village-dessins.js (OUVERT) : le jeu y pose la lumière.
import { alea, borne, lisse, bruit, fbm, mele, css, rampe, eclat, toile, pixels, calque2, brin, feuille, branche } from './peintre.js';
import { TUILES, gamme, bois, mur, blocs, toit, croisee, baguette } from './batis.js';
import { cadreMaison, OUVERT } from '../../js/village-dessins.js';
import { sol, pilier, frise, porte, bandes, LAQUE, BOIS, DORE, PAVE, GRANIT } from './village.js';

const SOMBRE = gamme('#5a3420'), CLAIR = gamme('#b98350'), BAMBOU = ['#6b4a1c', '#a5792f', '#d3a853', '#efd08a', '#fff0c4'], GRIS = ['#3b434c', '#616d78', '#8a96a0', '#b5bfc5', '#e0e6e6'], BLANC = ['#9a9486', '#c9c2b2', '#ece6d8', '#fbf8ef', '#ffffff'];
const rond = (g, x, y, r, c, ry = r) => { const k = g.createRadialGradient(x - r * 0.35, y - ry * 0.4, r * 0.1, x, y, r * 1.05); k.addColorStop(0, css(mele(c, '#ffffff', 0.5))); k.addColorStop(0.45, css(c)); k.addColorStop(1, css(eclat(c, 0.55))); g.fillStyle = k; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); };
const ligne = (g, d, c, w, a = 1) => { g.strokeStyle = css(c, a); g.lineWidth = w; g.stroke(new Path2D(d)); };
const socle = (g, hw, marche = true) => { blocs(g, -hw, -13, 2 * hw, 8, { bl: 10, as: 2, cs: GRANIT, seed: 4 }); blocs(g, -hw - 3, -6, 2 * hw + 6, 6.6, { bl: 17, cs: PAVE, seed: 7 }); if (marche) blocs(g, -18, -3, 36, 3.6, { bl: 18, cs: GRANIT, seed: 9 }); };
// Perce les ouvertures n° i et peint ce qu'on voit dedans
function dedans(g, id, i, peindre) {
  const p = new Path2D(OUVERT[id][i]);
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(p); g.restore();
  const c = toile(g.cadre, g.e); c.clip(p); c.fillStyle = 'rgba(112,64,34,.42)'; c.fillRect(...g.cadre); peindre(c); // le mur du fond, brun et translucide
  c.fillStyle = 'rgba(16,8,6,.2)'; c.fillRect(...g.cadre);
  c.save(); c.shadowColor = 'rgba(12,6,6,.9)'; c.shadowBlur = 5 * g.e; c.shadowOffsetY = 2.5 * g.e; c.strokeStyle = 'rgba(12,6,6,.7)'; c.lineWidth = 1.4; c.stroke(p); c.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, 0, 0); g.restore();
}
/* Ce qu'il y a dedans */
const etagere = (g, x, y, w) => bois(g, x, y, w, 1.3, SOMBRE);
const livres = (g, x, y, w, h, s) => { const r = alea(s); for (let q = x; q < x + w - 1;) { const l = 1.1 + r() * 1.2, k = h * (0.72 + r() * 0.28), c = ['#c23c2b', '#2f6fae', '#e0a52c', '#3d8a4c', '#7a4fb0', '#e9e0cc', '#24506a'][(r() * 7) | 0]; g.fillStyle = css(c); g.fillRect(q, y - k, l, k); g.fillStyle = css(eclat(c, 0.62)); g.fillRect(q + l * 0.72, y - k, l * 0.28, k); g.fillStyle = css(DORE[3]); g.fillRect(q + 0.2, y - k * 0.8, l * 0.5, 0.35); q += l + (r() < 0.12 ? 1.6 : 0.12); } };
const bocaux = (g, x, y, w, cs, s, k = 1) => { const r = alea(s); for (let q = x + 1.7 * k; q < x + w - 1; q += 3.7 * k) { const c = cs[(r() * cs.length) | 0]; bois(g, q - 1.4 * k, y - 3.6 * k, 2.8 * k, 3.6 * k, gamme(c), { rond: true, vert: true }); g.fillStyle = css(eclat(c, 0.55)); g.fillRect(q - 1.1 * k, y - 4.3 * k, 2.2 * k, 0.9 * k); g.fillStyle = 'rgba(255,250,232,.8)'; g.fillRect(q - 0.8 * k, y - 2.6 * k, 1.5 * k, 1.3 * k); } };
const paniers = (g, x, y, n, l = 13) => { for (let i = 0; i < n; i++) { bois(g, x - l / 2, y - (i + 1) * 4.6, l, 4.4, BAMBOU, { rond: true, vert: false, seed: i + 2 }); g.fillStyle = 'rgba(70,40,12,.55)'; g.fillRect(x - l / 2, y - (i + 1) * 4.6 + 3.9, l, 0.5); } rond(g, x, y - n * 4.6 - 0.8, l / 2, '#dcb566', 2.4); rond(g, x, y - n * 4.6 - 3.2, 1.1, '#a5792f'); };
const lampe = (g, x, y0, y, r = 3) => { ligne(g, `M${x} ${y0}V${y - r}`, '#2a1810', 0.5); rond(g, x, y, r, '#f6b04a', r * 1.12); g.fillStyle = css(DORE[1]); g.fillRect(x - r * 0.6, y - r * 1.25, r * 1.2, 0.8); g.fillRect(x - r * 0.6, y + r * 1.02, r * 1.2, 0.8); };
const table = (g, x, y, w) => { bois(g, x - w / 2, y - 7, w, 1.5, SOMBRE); for (const d of [-1, 1]) bois(g, x + d * (w / 2 - 1.4) - 0.6, y - 5.6, 1.2, 5.6, SOMBRE, { vert: true }); };
const comptoir = (g, x, y, w, h, cs = CLAIR) => { bois(g, x, y - h, w, h, cs); for (let q = x + 1.5; q < x + w - 4; q += w / Math.round(w / 11)) ligne(g, `M${q} ${y - h + 3}h${w / Math.round(w / 11) - 3}v${h - 5}h${-(w / Math.round(w / 11) - 3)}z`, cs[0], 0.5, 0.7); bois(g, x - 1.4, y - h - 1.6, w + 2.8, 2.4, cs); g.fillStyle = 'rgba(20,10,6,.3)'; g.fillRect(x, y - h + 0.9, w, 1); };
const garde = (g, x0, x1, y, h, cs) => { baguette(g, `M${x0} ${y - h}H${x1}`, cs, 1.8); let d = `M${x0} ${y - h * 0.62}H${x1}M${x0} ${y - 1}H${x1}`; for (let x = x0 + 3; x < x1 - 1; x += 6) d += `M${x} ${y - h * 0.62}V${y - 1}M${x} ${y - h * 0.32}h6`; baguette(g, d, cs, 0.75); };
const store = (g, x, y, w, h) => { bois(g, x, y, w, h, BAMBOU, { vert: false }); for (let k = 1; k < h; k += 1.1) ligne(g, `M${x} ${y + k}h${w}`, '#7a5420', 0.22, 0.7); bois(g, x - 0.4, y + h - 0.6, w + 0.8, 1.8, BAMBOU, { rond: true, vert: false }); };
// Une corniche ou un couronnement de pierre, avec sa neige
const corniche = (g, x, y, w, h, cs, snow) => { blocs(g, x, y, w, h, { cs, bl: 26, seed: (w | 0) + 3 }); g.fillStyle = 'rgba(20,16,14,.28)'; g.fillRect(x + 2, y + h, w - 4, 1.6); if (snow) neigeSur(g, x, x + w, y); };
const neigeSur = (g, x0, x1, y, e = 2.6) => branche(g, [[x0, y + 0.3, e * 0.6], [(x0 + x1) / 2, y - 0.5, e], [x1, y + 0.3, e * 0.6]], ['#bccde0', '#ffffff'], 3, 0);
const T = (o, snow) => ({ neige: snow, pas: 3, ...o });

export const BOUTIQUES = {
  // Maison de thé : un étage ouvert, balcon, stores de bambou et tables à thé
  chaguan(g, snow) {
    const P = gamme('#7d3f22');
    sol(g, 60); mur(g, -54, -62, 108, 62, '#fff3dc', { seed: 5, ombre: 11 }); mur(g, -48, -122, 96, 56, '#f7e6c6', { seed: 9, ombre: 12 });
    dedans(g, 'chaguan', 1, c => { for (const x of [-44, 20]) { etagere(c, x, -96, 24); bocaux(c, x + 1, -96, 22, ['#2f7a5a', '#b5482c', '#d9a83c'], x + 50); } lampe(c, -14, -113, -104, 2.6); lampe(c, 14, -113, -104, 2.6); table(c, -8, -84, 20); table(c, 30, -84, 16); rond(c, -8, -92.6, 2.2, '#a8452a', 1.8); rond(c, -3, -91.9, 1, '#f3ead8'); rond(c, 30, -92.6, 2.2, '#2f7a5a', 1.8); });
    store(g, -46, -114, 27, 11); store(g, 19, -114, 27, 7);
    for (const x of [-46, -17, 17, 46]) pilier(g, x, -122, -68, 4.6, P);
    garde(g, -46, 46, -68, 15, P); frise(g, -48, 48, -121, 6, gamme('#22685c'));
    socle(g, 54);
    dedans(g, 'chaguan', 0, c => { etagere(c, -15, -32, 30); bocaux(c, -14, -32, 28, ['#2f7a5a', '#d9a83c', '#b5482c'], 3); lampe(c, 0, -48, -41, 3); comptoir(c, -13, -6, 26, 11); });
    porte2(g, -15, -48, 30, 42, P); for (const x of [-46, 24]) { croisee(g, x, -46, 22, 20, P, 0); bois(g, x - 1, -22, 24, 9, P); ligne(g, `M${x + 1} -20h20v5h-20z`, P[0], 0.5, 0.8); }
    for (const x of [-51, -19.4, 19.4, 51]) pilier(g, x, -62, -5.4, 5.4, P); frise(g, -54, 54, -60.6, 6, gamme('#22685c'));
    toit(g, T({ y: -61, w: 68, r: 52, h: 12, cs: TUILES.jade, l: 5, seed: 5 }, snow)); toit(g, T({ y: -120, w: 65, r: 32, h: 28, cs: TUILES.jade, l: 7.4, seed: 9 }, snow));
  },
  // Restaurant de nouilles : cuisine ouverte sur la rue, briques grises, cheminée
  mianguan(g, snow) {
    sol(g, 58);
    blocs(g, 26, -116, 11, 30, { cs: GRIS, bl: 5.5, as: 9, seed: 3 }); corniche(g, 24.4, -118, 14.2, 3, GRIS, snow);
    blocs(g, -53, -84, 106, 84, { cs: GRIS, bl: 7.6, as: 24, seed: 5 }); g.fillStyle = 'rgba(24,18,16,.34)'; g.fillRect(-53, -82, 106, 8);
    dedans(g, 'mianguan', 0, c => {
      etagere(c, -44, -44, 60); for (let i = 0; i < 9; i++) for (let k = 0; k < 2 + (i % 2); k++) rond(c, -40 + i * 6.6, -45.4 - k * 1.7, 2.7, '#f4efe4', 1.2);
      ligne(c, 'M-42 -56H14', '#5a3420', 1); const r = alea(4); for (let x = -40; x < -14; x += 0.8) ligne(c, `M${x} -56q${r() - 0.5} 8 0 ${15 + r() * 3}`, r() < 0.5 ? '#f3d083' : '#ffe9b0', 0.55);
      for (const [x, l] of [[-6, 9], [-1, 7], [4, 10]]) { ligne(c, `M${x} -56v${l}`, '#4a4a4c', 0.8); rond(c, x, -56 + l, 1.8, '#9aa2a8'); }
      bois(c, -40, -31, 22, 12, gamme('#3c4148'), { rond: true, vert: false }); rond(c, -29, -31, 11, '#575e66', 2); rond(c, -29, -31.4, 9, '#f0d28a', 1.4); for (let i = 0; i < 7; i++) ligne(c, `M${-35 + i * 2} -31.6q1 -1.4 2 0`, '#fff0c0', 0.5);
      paniers(c, -6, -19, 2, 11); rond(c, 8, -21.6, 4, '#f4efe4', 2.6); ligne(c, 'M4.4 -21.4h7.4', '#2f6fae', 0.8);
    });
    dedans(g, 'mianguan', 1, c => { etagere(c, 22, -30, 22); bocaux(c, 23, -30, 20, ['#b5482c', '#5a3420', '#d9a83c'], 6); lampe(c, 33, -50, -42, 2.8); table(c, 33, -6, 16); });
    bois(g, -46, -60, 64, 3.4, SOMBRE); bois(g, -46, -59, 3, 41, SOMBRE, { vert: true }); bois(g, 15, -59, 3, 53, SOMBRE, { vert: true }); porte2(g, 21, -50, 24, 44, SOMBRE);
    comptoir(g, -46, -6, 63, 13.4, CLAIR); for (let x = -40; x < 14; x += 13) { bois(g, x, -10, 7, 1.6, SOMBRE); for (const d of [0.8, 5.2]) bois(g, x + d, -8.6, 1, 8.4, SOMBRE, { vert: true }); }
    blocs(g, -56, -6, 112, 6.6, { bl: 17, cs: PAVE, seed: 7 }); for (let x = -40; x < 14; x += 13) { bois(g, x - 0.4, -11, 8, 1.8, CLAIR); for (const d of [0.8, 5.4]) bois(g, x + d, -9.4, 1.1, 8, CLAIR, { vert: true }); }
    toit(g, T({ y: -81, w: 67, r: 46, h: 23, cs: TUILES.ardoise, l: 5, seed: 6 }, snow));
  },
  // Raviolis : un pignon et une grande fenêtre ronde où fument les paniers
  jiaozi(g, snow) {
    const P = gamme('#8a4b2a'), pi = 'M-50 -84C-34 -87 -18 -100 0 -116C18 -100 34 -87 50 -84V0H-50Z';
    sol(g, 56); const c0 = toile(g.cadre, g.e); mur(c0, -50, -118, 100, 118, '#fff8ea', { seed: 8, ombre: 0 }); c0.globalCompositeOperation = 'destination-in'; c0.fill(new Path2D(pi)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c0.canvas, 0, 0); g.restore();
    g.save(); g.clip(new Path2D(pi)); g.strokeStyle = 'rgba(40,24,14,.35)'; g.lineWidth = 9; g.filter = `blur(${2 * g.e}px)`; g.stroke(new Path2D('M-54 -80C-34 -84 -18 -97 0 -113C18 -97 34 -84 54 -80')); g.restore();
    bois(g, -50, -62, 100, 4, P); bois(g, -50, -84, 100, 3.6, P); bois(g, -1.8, -110, 3.6, 26, P, { vert: true }); for (const d of [-1, 1]) baguette(g, `M${d * 26} -84L${d * 8} -100`, P, 2.4);
    socle(g, 50, false);
    dedans(g, 'jiaozi', 0, c => { paniers(c, -29, -20, 4, 13); paniers(c, -14, -20, 3, 14); lampe(c, -21, -58, -50, 2.8); etagere(c, -44, -19.6, 46); for (let i = 0; i < 6; i++) rond(c, -4 + (i % 3) * 3, -22 - (i > 2) * 2, 1.9, '#fff6e4', 1.4); });
    dedans(g, 'jiaozi', 1, c => { etagere(c, 16, -31, 22); bocaux(c, 17, -31, 20, ['#2f6fae', '#f0eadc', '#b5482c'], 9); lampe(c, 27, -48, -41, 2.6); });
    baguette(g, 'M-42 -36a20 20 0 1 0 40 0a20 20 0 1 0 -40 0', P, 3.4); baguette(g, 'M-22 -56V-46M-42 -36H-34M-10 -36H-2M-36 -50L-31 -45M-8 -50L-13 -45', P, 0.9);
    porte2(g, 16, -48, 22, 42, P); for (const x of [-47, 7, 47]) pilier(g, x, -84, -5.4, 4.8, P);
    // Le toit en deux pentes, vu de face : tuiles rondes le long du pignon
    const A = TUILES.ardoise; for (const d of [-1, 1]) { branche(g, [[d * 64, -83, 5], [d * 44, -87, 6], [d * 22, -99, 6.4], [0, -118, 6]], [A[0], A[1], A[2]], 5, 0.5); for (let t = 0; t <= 1; t += 0.075) { const x = d * (62 - 60 * t), y = -84.4 - 34 * t ** 1.75; rond(g, x, y + 2.4, 2, '#5d6f80'); } if (snow) branche(g, [[d * 64, -86, 2.6], [d * 44, -90, 4.4], [d * 22, -102, 4.8], [0, -121, 4]], ['#bccde0', '#ffffff', '#ffffff'], 5, 0); }
    branche(g, [[0, -112, 5], [0, -119, 6.6], [0, -124, 3]], [A[0], A[2], A[4]], 3, 0);
  },
  // Fruits et légumes : une halle ouverte, des cageots en gradins
  shuiguo(g, snow) {
    const P = gamme('#a8602c'); sol(g, 58); mur(g, -51, -74, 102, 74, '#ffeec8', { seed: 4, ombre: 10 });
    dedans(g, 'shuiguo', 0, c => {
      for (const y of [-42, -30]) { etagere(c, -48, y, 96); let k = 0; for (let x = -46; x < 44; x += 13, k++) { bois(c, x, y - 4, 11.4, 4, BAMBOU, { vert: false }); const col = ['#e23c2c', '#ff9a2a', '#7fb93c', '#f4d13c', '#8a4fae', '#ffb27a', '#c9d84a'][(k + (y === -30 ? 3 : 0)) % 7]; for (let i = 0; i < 9; i++) rond(c, x + 1.6 + (i % 5) * 2.1 + (i > 4) * 1, y - 4.4 - (i > 4) * 1.7, 1.25, col); } }
      for (const x of [-20, 22]) for (let i = 0; i < 7; i++) ligne(c, `M${x} -60q${(i - 3) * 1.7} 3 ${(i - 3) * 1.2} 8`, i % 2 ? '#f6cf2c' : '#e0b01c', 1.5); lampe(c, 0, -60, -51, 3);
    });
    for (const x of [-48, -16, 16, 48]) pilier(g, x, -74, -5.4, 4.8, P); bois(g, -51, -62, 102, 3.4, P); frise(g, -51, 51, -73, 5.6, gamme('#3f8a4c'));
    // Les gradins : trois rangs de cageots qui descendent vers la rue
    const F = ['#e23c2c', '#ffa030', '#6fae34', '#f4d13c', '#7a3f9e', '#ff7f5a', '#9acb4a', '#c22f4a'];
    for (const [j, y, h] of [[0, -20, 6], [1, -13, 7]]) for (let i = 0, x = -50 + j; i < 6; i++, x += 16.6) { const c = F[(i * 3 + j * 5) % 8], gros = i % 3 === 1; for (let k = 0; k < (gros ? 10 : 18); k++) rond(g, x + 1.6 + (k % (gros ? 5 : 9)) * (gros ? 2.9 : 1.55), y - 0.4 - Math.floor(k / (gros ? 5 : 9)) * (gros ? 2.2 : 1.4), gros ? 1.8 : 1.05, c); bois(g, x, y, 15.4, h, CLAIR); ligne(g, `M${x} ${y + h / 2}h15.4`, CLAIR[0], 0.5, 0.6); g.fillStyle = '#fffbe8'; g.fillRect(x + 5, y + 1.4, 5.4, 3); ligne(g, `M${x + 6} ${y + 3}h3.4`, '#c22f2a', 0.6); }
    blocs(g, -55, -6, 110, 6.6, { bl: 17, cs: PAVE, seed: 7 });
    toit(g, T({ y: -72, w: 66, r: 57, h: 17, cs: gamme('#d5812f'), l: 3, seed: 7 }, snow));
  },
  // Thé au lait : une échoppe moderne, carrelage blanc, enseigne ronde et comptoir
  naicha(g, snow) {
    const R = gamme('#ff9cc2'), F = 'M-48 0V-82a10 10 0 0 1 10 -10H-22C-18 -112 18 -112 22 -92H38a10 10 0 0 1 10 10V0Z';
    sol(g, 54); const c0 = toile(g.cadre, g.e); mur(c0, -48, -110, 96, 110, '#ffd6e4', { seed: 6, ombre: 0, sale: 0.25 }); blocs(c0, -48, -24, 96, 18, { cs: ['#d9b9c6', '#f3dfe6', '#fffafc', '#ffffff', '#ffffff'], bl: 5, as: 5, seed: 3 }); c0.globalCompositeOperation = 'destination-in'; c0.fill(new Path2D(F)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c0.canvas, 0, 0); g.restore();
    baguette(g, 'M-47 -8V-82a9 9 0 0 1 9 -9H-21.6C-17.6 -111 17.6 -111 21.6 -91H38a9 9 0 0 1 9 9V-8', gamme('#fff4f8'), 2.6);
    dedans(g, 'naicha', 0, c => { etagere(c, -40, -42, 52); bocaux(c, -39, -42, 50, ['#ff9cc2', '#8fd0b0', '#f4d68a', '#c9a0e0'], 4); etagere(c, -40, -33.6, 52); for (let i = 0; i < 8; i++) { const x = -36 + i * 6; bois(c, x - 1.7, -39, 3.4, 5.4, gamme(['#c98a5a', '#e7b8a0', '#a9c98a'][i % 3]), { rond: true, vert: true }); c.fillStyle = '#fff'; c.fillRect(x - 2, -39.8, 4, 1); ligne(c, `M${x} -39.6l1.2 -2.6`, '#e0407a', 0.6); } bois(c, -34, -32, 12, 8, gamme('#aeb6bd')); rond(c, -28, -28, 2.2, '#e0407a'); lampe(c, -24, -60, -53, 2.6); lampe(c, 0, -60, -53, 2.6); });
    dedans(g, 'naicha', 1, c => { for (const y of [-34, -22]) { etagere(c, 18, y, 22); bocaux(c, 19, y, 20, ['#ff9cc2', '#8fd0b0', '#f4d68a'], 8 - y); } lampe(c, 29, -54, -46, 2.8); });
    baguette(g, 'M-42 -24V-54a5 5 0 0 1 5 -5H8a5 5 0 0 1 5 5V-24', gamme('#ffffff'), 2.4); baguette(g, 'M18 -6V-46a11 11 0 0 1 22 0V-6', gamme('#ffffff'), 2.4);
    comptoir(g, -44, -22, 59, 3.4, gamme('#fff0f5'));
    for (let i = 0; i < 9; i++) { const x = -46 + i * 7; g.fillStyle = css(i % 2 ? '#fffafc' : '#ff86b4'); g.beginPath(); g.moveTo(x + 1.4, -66); g.lineTo(x + 6.6, -66); g.lineTo(x + 7, -57); g.arc(x + 3.5, -57, 3.5, 0, 3.1416); g.fill(); g.fillStyle = 'rgba(160,30,90,.16)'; g.fillRect(x, -59, 7, 2); }
    bois(g, -46, -67.4, 65, 2.2, gamme('#ff6fa6')); blocs(g, -52, -6, 104, 6.6, { bl: 17, cs: PAVE, seed: 7 });
    if (snow) { neigeSur(g, -46, -23, -92); neigeSur(g, 23, 46, -92); branche(g, [[-20, -97, 1.6], [-10, -105.4, 3], [0, -107.6, 3.2], [10, -105.4, 3], [20, -97, 1.6]], ['#bccde0', '#ffffff'], 3, 0); }
  },
  // Librairie : murs blancs à redents (马头墙) du Huizhou, deux vitrines de livres
  shudian(g, snow) {
    const A = TUILES.ardoise, pas = [[52, -84], [35, -101], [17, -118]];
    sol(g, 58); for (const [w, y] of pas) mur(g, -w, y, 2 * w, -y - (w === 52 ? 0 : 80), '#fbf8f0', { seed: w, ombre: 6, sale: 1 });
    socle(g, 52);
    for (const [i, x] of [[1, -46], [2, 21]]) { dedans(g, 'shudian', i, c => { for (let k = 0; k < 3; k++) { const y = -37.4 + k * 8.4; livres(c, x + 0.6, y, 24, 7.4, k * 7 + i); etagere(c, x, y, 25); } }); baguette(g, `M${x + 12.5} -47V-20`, SOMBRE, 0.9); bois(g, x - 1.6, -48.6, 28.2, 2.4, SOMBRE); bois(g, x - 2.2, -20.4, 29.4, 2.6, SOMBRE); for (const X of [x - 1.6, x + 24.4]) bois(g, X, -47, 2.2, 27, SOMBRE, { vert: true }); toit(g, T({ x: x + 12.5, y: -49, w: 17, r: 15, h: 5, cs: A, l: 1.4, seed: 4 }, snow)); }
    dedans(g, 'shudian', 0, c => { for (let k = 0; k < 3; k++) { livres(c, -13, -34 + k * 9, 26, 7.6, k + 20); etagere(c, -13, -34 + k * 9, 26); } lampe(c, 0, -48, -44, 2.4); });
    blocs(g, -19, -52, 6, 46, { cs: GRIS, bl: 6, as: 12 }); blocs(g, 13, -52, 6, 46, { cs: GRIS, bl: 6, as: 12, seed: 5 }); blocs(g, -21, -57, 42, 6, { cs: GRIS, bl: 7, as: 2, seed: 8 }); toit(g, T({ y: -56, w: 25, r: 18, h: 7, cs: A, l: 4, seed: 3 }, snow));
    for (const x of [-34, 26]) croisee(g, x, -76, 8, 9, SOMBRE, 1); g.save(); baguette(g, 'M-6 -98a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M0 -104V-92M-6 -98H6', gamme('#616d78'), 1.2); g.restore();
    for (const [w, y] of [...pas]) { const p = pas[pas.findIndex(q => q[0] === w) + 1]?.[0] ?? 0; if (!p) toit(g, T({ y: y + 1.6, w: w + 4, r: w + 1, h: 6, cs: A, l: 5, seed: w }, snow)); else for (const d of [-1, 1]) toit(g, T({ x: d * (w + p) / 2, y: y + 1.6, w: (w - p) / 2 + 3.6, r: (w - p) / 2 + 1, h: 5.4, cs: A, l: 4, seed: w + d }, snow)); }
  },
  // Pharmacie : devanture de bois sombre, meuble aux cent tiroirs
  yaodian(g, snow) {
    const V = gamme('#2f6a4a'); sol(g, 58); blocs(g, -53, -90, 106, 90, { cs: GRIS, bl: 7.4, as: 26, seed: 7 });
    bois(g, -45, -80, 90, 74, SOMBRE); socle(g, 53);
    dedans(g, 'yaodian', 0, c => {
      bois(c, -44, -52, 88, 46, gamme('#8a5630')); for (let y = -50; y < -20; y += 5) for (let x = -42.6; x < 42; x += 6.1) { bois(c, x, y, 5.5, 4.4, CLAIR, { vert: false, seed: x + y }); ligne(c, `M${x} ${y}h5.5v4.4h-5.5z`, '#3a2010', 0.35); rond(c, x + 2.7, y + 2.6, 0.55, '#ffd35a'); c.fillStyle = 'rgba(255,248,225,.85)'; c.fillRect(x + 1.2, y + 0.7, 3, 1); }
      lampe(c, -26, -52, -45, 2.8); lampe(c, 26, -52, -45, 2.8);
    });
    comptoir(g, -42, -6, 25, 13, SOMBRE); comptoir(g, 17, -6, 25, 13, SOMBRE); bocaux(g, -41, -20.6, 23, ['#f0eadc', '#2f6a4a', '#d9a83c'], 5, 1.25); { baguette(g, 'M29 -21V-31M22 -30H36', DORE, 0.8); for (const x of [22, 36]) { ligne(g, `M${x} -30l-2.4 5h4.8z`, DORE[1], 0.3); rond(g, x, -24.6, 2.6, '#f0bd3c', 0.8); } }
    for (const x of [-44, -16, 16, 44]) pilier(g, x, -80, -5.4, 4.6, V); bois(g, -46, -56, 92, 3.4, V);
    for (let x = -42; x < 40; x += 14.2) baguette(g, `M${x} -60h11.6v-8h-11.6zM${x + 5.8} -68v8M${x} -64h11.6`, V, 0.9); frise(g, -53, 53, -88.6, 7, V);
    toit(g, T({ y: -86, w: 68, r: 48, h: 13, cs: gamme('#3f7a5a'), l: 6, seed: 4 }, snow)); mur(g, -34, -103, 68, 8, '#f4f0e2', { seed: 5, ombre: 4 }); toit(g, T({ y: -101, w: 46, r: 24, h: 15, cs: gamme('#3f7a5a'), l: 5, seed: 8 }, snow));
  },
  // Poste : façade des années 1920, arcades, fronton rond
  youju(g, snow) {
    const V = ['#174028', '#25633d', '#3f8f5c', '#7dbd8f', '#cfe9d3'], arc = (x, r, y) => `M${x - r} -6V${y}A${r} ${r} 0 0 1 ${x + r} ${y}V-6`;
    sol(g, 58); const fr = 'M-24 -88C-22 -104 -12 -110 0 -110C12 -110 22 -104 24 -88Z', c0 = toile(g.cadre, g.e); blocs(c0, -26, -112, 52, 26, { cs: V, bl: 7, as: 8, seed: 2 }); c0.globalCompositeOperation = 'destination-in'; c0.fill(new Path2D(fr)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c0.canvas, 0, 0); g.restore();
    blocs(g, -52, -88, 104, 88, { cs: V, bl: 7, as: 26, seed: 4 }); baguette(g, 'M-25 -88C-23 -105 -12 -111 0 -111C12 -111 23 -105 25 -88', BLANC, 3); rond(g, 0, -97, 7.6, '#ffd83a'); g.fillStyle = '#fffdf2'; g.fillRect(-4.6, -100, 9.2, 6.2); ligne(g, 'M-4.6 -100l4.6 3.8l4.6 -3.8M-4.6 -100h9.2v6.2h-9.2z', '#25633d', 0.7);
    for (const i of [1, 2]) dedans(g, 'youju', i, c => { const x = i === 1 ? -34 : 34; for (const y of [-34, -26]) { etagere(c, x - 11, y, 22); for (let k = 0; k < 4; k++) { bois(c, x - 9.6 + k * 5, y - 4.4, 4.2, 4.4, gamme('#c98a4a')); ligne(c, `M${x - 7.5 + k * 5} ${y - 4.4}v4.4M${x - 9.6 + k * 5} ${y - 2.2}h4.2`, '#c22f2a', 0.4); } } lampe(c, x, -50, -44, 2.4); });
    dedans(g, 'youju', 0, c => { for (let y = -46; y < -20; y += 5) for (let x = -12; x < 11; x += 5) { bois(c, x, y, 4.4, 4.4, gamme('#7a5a34')); c.fillStyle = '#fff8e6'; c.fillRect(x + 0.8, y + 1.6 + (x % 2), 2.8, 1.8); } comptoir(c, -13, -6, 26, 12); });
    for (const [x, r, y] of [[-34, 11, -38], [0, 13, -40], [34, 11, -38]]) { baguette(g, arc(x, r + 0.8, y), BLANC, 2.6); if (x) { comptoir(g, x - r, -6, 2 * r, 14, V); baguette(g, `M${x} ${y - r}V-21M${x - r} -30H${x + r}M${x - r} ${y}H${x + r}`, BLANC, 0.9); } else baguette(g, `M${-r} ${y}H${r}M0 ${y - r}V${y}M-9 ${y - 9}L0 ${y}L9 ${y - 9}`, BLANC, 0.9); blocs(g, x - 2, y - r - 4, 4, 5, { cs: BLANC, bl: 30 }); }
    for (const x of [-49.4, -18.6, 18.6, 49.4]) { blocs(g, x - 2.6, -84, 5.2, 78, { cs: BLANC, bl: 30, as: 9, seed: 3 }); blocs(g, x - 3.6, -85, 7.2, 3, { cs: BLANC, bl: 30 }); }
    corniche(g, -56, -90, 112, 4.4, BLANC, false); corniche(g, -53, -62, 106, 2.6, BLANC, false); for (let x = -50; x < 50; x += 4) if (Math.abs(x) > 26) blocs(g, x, -95, 1.8, 5, { cs: BLANC, bl: 9 }); for (const d of [-1, 1]) corniche(g, d > 0 ? 26 : -54, -97, 28, 2.6, BLANC, snow);
    blocs(g, -56, -6, 112, 6.6, { bl: 17, cs: GRANIT, seed: 7 }); blocs(g, -18, -3, 36, 3.6, { bl: 18, cs: GRANIT, seed: 9 }); if (snow) branche(g, [[-23, -99, 1.6], [-12, -110.6, 3], [0, -113, 3.4], [12, -110.6, 3], [23, -99, 1.6]], ['#bccde0', '#ffffff'], 3, 0);
  },
  // Grand restaurant : trois étages, trois toits d'or, galeries aux lanternes
  jiulou(g, snow) {
    const N = gamme('#1f5a78'); sol(g, 60);
    mur(g, -35, -158, 70, 42, '#ffe9cc', { seed: 3, ombre: 10 }); mur(g, -46, -112, 92, 44, '#ffe9cc', { seed: 5, ombre: 10 }); mur(g, -54, -62, 108, 62, '#fff0dc', { seed: 7, ombre: 11 });
    dedans(g, 'jiulou', 2, c => { lampe(c, -16, -150, -141, 2.4); lampe(c, 16, -150, -141, 2.4); table(c, 0, -124, 20); rond(c, 0, -132.4, 3, '#f4efe4', 1.4); });
    dedans(g, 'jiulou', 1, c => { for (const x of [-26, 0, 26]) lampe(c, x, -104, -95, 2.6); table(c, -20, -76, 20); table(c, 20, -76, 20); for (const x of [-20, 20]) { rond(c, x, -84.4, 3.4, '#f4efe4', 1.5); rond(c, x, -85.4, 2, '#c9552c', 1.1); } });
    for (const x of [-33, -11.6, 11.6, 33]) pilier(g, x, -158, -118, 4, LAQUE); garde(g, -33, 33, -118, 11, LAQUE); frise(g, -35, 35, -157, 5, N);
    for (const x of [-44, -14.6, 14.6, 44]) pilier(g, x, -112, -68, 4.6, LAQUE); garde(g, -44, 44, -68, 12.6, LAQUE); frise(g, -46, 46, -111, 5.6, N);
    socle(g, 54); dedans(g, 'jiulou', 0, c => { bois(c, -13, -44, 26, 24, gamme('#a02a1e')); rond(c, 0, -33, 8, '#f0bd3c'); rond(c, 0, -33, 6, '#a02a1e'); lampe(c, -9, -48, -42, 2); lampe(c, 9, -48, -42, 2); comptoir(c, -13, -6, 26, 12); });
    porte2(g, -15, -48, 30, 42, LAQUE); for (const x of [-46, 24]) croisee(g, x, -46, 22, 24, LAQUE, 1); bandes(g, 20.2, -47, 27);
    for (const x of [-51, 51]) pilier(g, x, -62, -5.4, 6, LAQUE); frise(g, -54, 54, -60.6, 6, N);
    const Or = ['#5e2f0c', '#a35d17', '#dd9527', '#f5c65a', '#fff0b4']; toit(g, T({ y: -61, w: 69, r: 52, h: 12, cs: Or, l: 6, seed: 5 }, snow)); toit(g, T({ y: -110, w: 59, r: 42, h: 11, cs: Or, l: 6, seed: 7 }, snow)); toit(g, T({ y: -156, w: 50, r: 22, h: 25, cs: Or, l: 8, seed: 9 }, snow));
  },
};
// Un encadrement de porte (l'ouverture est déjà percée)
function porte2(g, x, y, w, h, cs) { bois(g, x - 2.4, y - 2.6, w + 4.8, 3, cs); for (const X of [x - 2.4, x + w - 0.4]) bois(g, X, y, 2.8, h, cs, { vert: true }); }
export function boutique(id, w, h, snow) { const g = toile(cadreMaison(w, h), 6); BOUTIQUES[id](g, snow); return g.canvas; }
