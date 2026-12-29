// Les paysages des dix poèmes et des quatre chansons (js/paysages.js les anime) : 390 × 300, et à part ce qui bouge (oie, paysan, graines rouges, jasmin, tigres).
// Images : node tools/build-hd.js --encre poemes/
import { alea, borne, lisse, bruit, fbm, mele, css, rampe, toile, pixels, brin, feuille, feuillage, branche, pierre, calque2 } from './peintre.js';
import { mont, brume } from './rouleau.js';
import { bois, blocs, mur, toit, gamme, TUILES } from './batis.js';
import { image, pose, vol, ombre, lueur, ell } from './decors.js';

const LAQUE = gamme([164, 40, 30]), L = 390, H = 300, E = 2.6, CADRE = [0, 0, L, H];
const AZUR = ['#16324c', '#28648f', '#4a93b4', '#a4d0d2'], JADE = ['#17443a', '#2f7d64', '#62ad86', '#c6e2b4'], ROUX = ['#5a2a1c', '#a8562c', '#d68a44', '#f3cf90'], NEIGE = ['#4a6078', '#8ba4b8', '#c9d7e0', '#ffffff'], NUIT = ['#0a1226', '#16244a', '#26396a', '#40588c'], ROSE = ['#5a4a78', '#8f77a4', '#c7a3bf', '#f3d2d2'];
const calque = (g, f, a = 1) => { const c = toile(CADRE, g.e); f(c); g.save(); g.globalAlpha = a; pose(g, c.canvas, 0, 0); g.restore(); };
// Le ciel : un dégradé et des nuées
const ciel = (cs, nuee = '#ffffff', f = 0.5, seed = 4) => { const g = toile(CADRE, E), n = bruit(seed); pixels(g, (x, y) => [...mele(rampe(cs, y / 190), nuee, f * borne(1.6 * fbm(n, x / 74, y / 20, 5) - 0.05)), 1]); return g; };
// Un plan de montagnes avec sa brume au pied
const plan = (g, base, S, cs, { b = base - 8, h = 26, f = 1, seed = 1, a = 1 } = {}) => calque(g, c => { mont(c, base, S, cs, { seed }); brume(c, b, h, f, seed); }, a);
// L'eau : le reflet de ce qui est au-dessus, brisé par les rides, sous un lavis de couleur
function lac(g, y0, cs, { reflet = 0.5, seed = 3, y1 = H, bord = null } = {}) {
  const n = bruit(seed), k = g.e, W = L * k, src = g.getImageData(0, 0, W, Math.ceil(y0 * k)).data, haut = Math.floor(y0 * k);
  pixels(g, (x, y) => {
    const Y0 = bord ? y0 + bord(x) : y0; if (y < Y0 || y > y1) return null;
    const v = (y - Y0) / (y1 - Y0), r = n(x / (9 + 40 * v), y / (1.1 + 3.4 * v)), X = Math.round(borne((x + r * (2 + 9 * v)) * k, 0, W - 1)), Y = Math.round(borne((Y0 - (y - Y0) * 0.9 + r * 3) * k, 0, haut - 1)), i = (Y * W + X) * 4;
    let c = mele(rampe(cs, v), [src[i], src[i + 1], src[i + 2]], reflet * (1 - 0.55 * v)); c = mele(c, '#ffffff', 0.32 * lisse(0.28, 0.62, r) * (1 - 0.5 * v)); return [...mele(c, '#0c2a38', 0.2 * lisse(-0.25, -0.6, r)), lisse(0, 2.2, y - Y0 + 0.8)];
  });
}
// Une berge, un pré : f(x) donne le bord
function terre(g, f, cs, { seed = 2, herbe = null, n: N = 500, bas = H } = {}) {
  const n = bruit(seed), r = alea(seed + 4);
  pixels(g, (x, y) => { const d = y - f(x) - 1.6 * n(x / 7, 2); if (d < 0 || y > bas) return null; const t = 0.62 - 0.4 * borne(d / 90) + 0.3 * fbm(n, x / 26, y / 9, 4) - 0.2 * lisse(4, 0, d); return [...rampe(cs, borne(t, 0.02, 0.98)), lisse(0, 1.4, d)]; });
  if (herbe) for (let i = 0; i < N; i++) { const x = r() * L, y = f(x) + (r() ** 1.5) * (bas - f(x)); if (y > bas) continue; const v = (y - f(x)) / 90; brin(g, x, y, -1.57 + (r() - 0.5) * 1, 3 + 7 * v + r() * 4, 0.6 + 0.7 * v, rampe(herbe, borne(r() * 0.8 + 0.1)), (r() - 0.5) * 0.8, 0.8); }
}
const nenuphars = async (g, L2) => { for (const [i, [x, y, w]] of L2.entries()) await image(g, `hd/obj-nenuphar-${i % 2}`, x, y, w); };
// Le grain du papier et les coins plus sombres : tout tient ensemble
const vernis = (g, a = 0.3, c = [60, 34, 30]) => { const n = bruit(91); pixels(g, (x, y, s) => { const d = Math.hypot((x - L / 2) / 250, (y - 140) / 210), k = 1 + 0.05 * n(x * 1.6, y * 1.6) + 0.012 * n(x / 2, y / 60); return [...mele([s[0] * k, s[1] * k, s[2] * k], c, a * lisse(0.6, 1.35, d)), 1]; }); return g.canvas; };
const nuit = (g, c, a) => { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, L, H); g.restore(); };
const sommets = (seed, n, x0, x1, h0, h1, l0, l1) => { const r = alea(seed); return Array.from({ length: n }, (_, i) => [x0 + (i + 0.2 + 0.6 * r()) * (x1 - x0) / n, h0 + r() * (h1 - h0), l0 + r() * (l1 - l0)]); };

const PAYSAGES = {
  // L'oie : un étang de printemps sous le saule
  async oie() {
    const g = ciel(['#8cc4e4', '#cfe9ee', '#fbf3d8'], '#ffffff', 0.8);
    plan(g, 152, sommets(3, 4, -10, 400, 44, 84, 50, 84), AZUR, { h: 34, a: 0.55 }); plan(g, 158, sommets(8, 4, -20, 410, 20, 46, 50, 80), JADE, { h: 22, a: 0.85, seed: 5 });
    await image(g, 'hd/bati-shuixie', 286, 98, 78); await image(g, 'hd/cerisier-printemps', 236, 92, 66); await image(g, 'hd/pecher-printemps', 352, 104, 54);
    lac(g, 156, ['#c4e6d4', '#7cc2a8', '#3c8f80', '#1f5f5c'], { bord: x => 2 * Math.sin(x / 40), reflet: 0.55 });
    terre(g, x => (x < 128 ? 206 + (x / 128) ** 3 * 96 : 400), ['#1f4a26', '#3f7a34', '#79ab4a', '#c6d880'], { herbe: ['#2c6330', '#5f9a3e', '#a8cc5c', '#e2eea0'], n: 420 });
    for (const p of ['fond', 'tronc', 'devant']) await image(g, `hd/saule-${p}-printemps`, -46, -16, 196);
    await nenuphars(g, [[300, 250, 44], [336, 268, 54], [270, 276, 48], [226, 200, 24], [356, 206, 26]]); await image(g, 'hd/roseaux-printemps', 336, 172, 50);
    return vernis(g, 0.2);
  },
  // Pensée d'une nuit calme : la chambre, la fenêtre ronde, et la lune sur le sol
  async lune() {
    const g = ciel(['#0e1a3e', '#22386c', '#4a6496'], '#9fb4dc', 0.3), n = bruit(6), r = alea(3), X = 252, Y = 92, R = 74;
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(r() * L, r() * 150, 0.3 + r() * 0.6, 0, 7); g.fill(); }
    lueur(g, 268, 62, 90, [220, 232, 255], 0.55); await image(g, 'hd/lune', 246, 40, 44); plan(g, 168, sommets(4, 3, 170, 340, 20, 40, 40, 60), NUIT, { h: 14, a: 0.9 });
    await image(g, 'hd/bambou-fond-ete', 166, -20, 74); await image(g, 'hd/bambou-devant-ete', 292, -8, 66); calque2(g, [170, 10, 170, 170], c => { c.fillStyle = 'rgba(20,34,84,.5)'; c.fillRect(170, 10, 170, 170); }, 0, 1, 'multiply'); lueur(g, 268, 62, 60, [226, 236, 255], 0.4);
    // Le mur troué d'une porte de lune, le bois sombre
    const m = toile(CADRE, g.e); pixels(m, (x, y) => (y > 206 ? null : [...rampe(['#1a2442', '#34436c', '#5a6b98', '#93a4cc'], borne(0.5 + 0.22 * fbm(n, x / 60, y / 44, 4) + 0.4 * lisse(150, 60, Math.hypot(x - X, y - Y)) - 0.22 * lisse(60, 206, y))), 1]));
    m.save(); m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(X, Y, R, 0, 7); m.fill(); m.restore(); pose(g, m.canvas, 0, 0);
    for (const [d, w, c] of [[4, 9, '#1a0f0b'], [4, 7.4, '#4a2e1f'], [3, 4, '#7a543a'], [1.6, 1.2, '#b98a62']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(X, Y, R + d, 0, 7); g.stroke(); }
    // Le sol : des lames, et la clarté de la lune qui s'y pose comme du givre
    pixels(g, (x, y) => { if (y < 204) return null; const d = y - 150, u = (x - X) * 90 / d, i = Math.floor(u / 17), b = Math.min(u / 17 - i, 1 - u / 17 + i); let k = 0.36 + 0.16 * n(u / 3 + i * 9, y / 40) - 0.3 * lisse(0.05, 0, b) - 0.1 * lisse(60, 100, y - 204), c = rampe(['#0e0b14', '#2a2230', '#4a3c4c', '#7c6a78'], borne(k)); const e = Math.hypot((x - X + (y - 204) * 0.5) / (62 + (y - 204) * 0.32), (y - 250) / 38), l = lisse(1.06, 0.8, e + 0.03 * n(x / 9, y / 5)); return [...mele(c, '#dfe9fb', 0.74 * l * (0.86 + 0.14 * n(x / 3, y / 2))), 1]; });
    bois(g, 0, 199, L, 7, ['#160d0c', '#34211a', '#5a3c2c', '#8a6448', '#b48c68']);
    // Le lit à colonnes, ses rideaux et sa couette
    ombre(g, 74, 262, 92, 12, 0.6, 7); const B = ['#1c0f0c', '#40241a', '#6a4230', '#99694c', '#c99a74'];
    bois(g, -8, 214, 158, 12, B); bois(g, 0, 226, 10, 40, B, { rond: true, vert: true }); bois(g, 134, 226, 10, 40, B, { rond: true, vert: true, seed: 4 }); bois(g, 138, 54, 7, 172, B, { rond: true, vert: true, seed: 7 }); bois(g, -8, 48, 162, 11, B, { seed: 6 });
    vol(g, [-20, 40, 190, 200], p => {
      p.piece('M-20 190Q10 180 60 183T138 192V216H-20z', { m: 'soie', c: ['#8fa4cc', '#53689a', '#2c3a64'], R: 9, cerne: 0.5 }); p.piece('M-20 178q26 -12 48 0q8 8 0 15q-24 6 -48 1z', { m: 'soie', c: ['#e8eefa', '#a9b8d8', '#6d7ea6'], R: 7, cerne: 0.5 });
      p.piece('M-8 58H146V70Q128 80 110 70Q92 80 74 70Q56 80 38 70Q20 80 -8 70z', { m: 'soie', c: ['#7a8fc0', '#475a8c', '#26335a'], R: 5, cerne: 0.5 });
      p.piece('M146 60Q142 110 126 138Q136 150 130 216H142Q146 140 148 60z', { m: 'soie', c: ['#9db0da', '#5b70a4', '#2e3d6a'], R: 6, cerne: 0.5 }); p.trait('M123 138Q131 142 143 138', 2, '#d9b45a');
    });
    nuit(g, '#a8b8e8', 0.2); lueur(g, 268, 62, 46, [240, 244, 255], 0.75); lueur(g, X, Y, 150, [150, 176, 240], 0.32); lueur(g, X - 26, 250, 90, [214, 228, 255], 0.42); return vernis(g, 0.36, [6, 8, 26]);
  },
  // Aube de printemps : le verger après la pluie
  async aube() {
    const g = ciel(['#86a9dc', '#e9bfd0', '#ffd9b0', '#fff0cf'], '#fff2ea', 0.75, 9); lueur(g, 292, 132, 130, [255, 220, 170], 0.75);
    plan(g, 164, sommets(5, 4, -10, 400, 52, 92, 46, 80), ROSE, { h: 36, a: 0.6 }); plan(g, 172, sommets(12, 4, -20, 410, 22, 52, 50, 80), JADE, { h: 26, a: 0.7, seed: 6 });
    terre(g, x => 172 + 7 * Math.sin(x / 46), ['#2c5a34', '#4f8a44', '#8cb85c', '#dce6a0'], { herbe: ['#3a7038', '#6fa648', '#b4d068', '#eef2b4'], n: 1100 });
    await image(g, 'hd/bati-pavillon', 176, 84, 122); await image(g, 'hd/pecher-printemps', 128, 122, 62); await image(g, 'hd/pecher-printemps', 290, 118, 70, { miroir: true });
    await image(g, 'hd/cerisier-printemps', -34, 46, 190); await image(g, 'hd/cerisier-printemps', 284, 92, 150, { miroir: true });
    const r = alea(8); for (let i = 0; i < 420; i++) { const x = r() * L, y = 206 + r() * 92, k = (y - 190) / 60; feuille(g, x, y, r() * 3, 1.6 + 2 * k, 1 + k, rampe(['#e87fa4', '#ffb6cc', '#ffe3ec', '#ffffff'], r()), 0.92); }
    calque(g, c => { const n = bruit(5); pixels(c, (x, y) => { const b = lisse(30, 0, Math.abs(y - 176 - 6 * n(x / 40, 2))); return b ? [255, 246, 236, 0.6 * b * borne(0.5 + fbm(n, x / 50, y / 10, 4))] : null; }); });
    return vernis(g, 0.18);
  },
  // La tour des Cigognes : le soleil derrière les monts, le fleuve Jaune jusqu'à la mer
  async tour() {
    const g = ciel(['#5a7ab4', '#c99ab0', '#f6b27c', '#ffe2a0'], '#ffd9b4', 0.7, 7); lueur(g, 96, 124, 150, [255, 196, 110], 0.9); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(96, 118, 17, 0, 7); g.fill();
    plan(g, 170, [[34, 74, 66], [110, 44, 60], [168, 30, 54]], ['#3c3558', '#6a567c', '#a8789a', '#eab0a0'], { h: 22, a: 0.95 }); plan(g, 176, [[-6, 62, 60], [66, 34, 52]], ['#2c3148', '#514f70', '#8a6a80', '#d89a84'], { h: 14, seed: 4 });
    // Le fleuve, en méandres, du premier plan à l'horizon
    const n = bruit(4), axe = y => { const t = (y - 168) / 132; return 214 + 62 * Math.sin(t * 5.6 + 0.4) * t ** 0.8 - 120 * t * t; }, demi = y => 7 + 104 * Math.max(0, (y - 172) / 128) ** 1.35;
    pixels(g, (x, y) => { if (y < 162) return null; const t = Math.max(0, y - 172) / 128, d = Math.abs(x - axe(y)) - demi(y) - 3 * n(x / 14, y / 7) * t; if (d < 0 || y < 172) { const q = n(x / (6 + 40 * t), y / (0.9 + 3.4 * t)); return [...mele(rampe(['#ffe9b4', '#f3cd84', '#dba552', '#b27c38'], t + 0.14 * q), '#fffbe6', 0.8 * lisse(0.12, 0.5, q)), 1]; } return [...mele(rampe(['#e0b070', '#a48a4c', '#6c7a3c', '#3c5a30'], t * 1.1 + 0.25 * fbm(n, x / 24, y / 7, 4)), '#5a4020', 0.6 * lisse(3, 0, d)), 1]; });
    terre(g, x => (x > 176 ? 304 - 118 * lisse(176, 262, x) : 400), ['#24301c', '#4c5a2c', '#8a8440', '#d8b868'], { herbe: ['#3c5428', '#75803a', '#c0a850', '#f0d890'], n: 500 });
    // La tour : trois étages sur leur socle
    ombre(g, 312, 194, 76, 8, 0.5, 5); blocs(g, 256, 176, 112, 18, { bl: 12 }); mur(g, 290, 28, 44, 150, '#7a2a1c', { seed: 3 });
    for (const [y, w] of [[176, 96], [130, 82], [88, 68]]) {
      mur(g, 312 - w / 2 + 4, y - 32, w - 8, 32, '#8f3322', { seed: y }); g.fillStyle = '#ffd98a'; for (let i = 0; i < 4; i++) g.fillRect(312 - w * 0.36 + i * w * 0.195, y - 25, w * 0.13, 15); g.strokeStyle = '#4a1c14'; g.lineWidth = 0.7; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const X = 312 - w * 0.36 + i * w * 0.195 + k * w * 0.0433; g.beginPath(); g.moveTo(X, y - 25); g.lineTo(X, y - 10); g.stroke(); }
      for (let i = 0; i < 6; i++) bois(g, 312 - w / 2 + 2 + i * (w - 7) / 5, y - 33, 3, 33, LAQUE, { rond: true, vert: true, seed: i }); bois(g, 312 - w / 2 - 3, y - 9, w + 6, 2, LAQUE); for (let X = -w / 2; X <= w / 2; X += 5) bois(g, 312 + X - 0.6, y - 9, 1.2, 9, LAQUE, { vert: true }); bois(g, 312 - w / 2 - 4, y - 1.5, w + 8, 4, LAQUE, { seed: 4 });
      toit(g, { x: 312, y: y - 32, w: w / 2 + 14, r: w / 2 - (y < 100 ? 16 : 2), h: y < 100 ? 24 : 13, cs: TUILES.jade, l: 7, seed: y, pas: 3.2 });
    }
    await image(g, 'hd/pin-automne', 212, 116, 86); await image(g, 'hd/rue-automne', 360, 150, 44); for (const [x, y, k] of [[250, 262, 15], [372, 270, 20], [226, 276, 9]]) pierre(g, x, y, k, { seed: x, mousse: 0.3 });
    nuit(g, '#ffdcb8', 0.45); lueur(g, 96, 124, 110, [255, 190, 110], 0.35); return vernis(g, 0.34, [70, 30, 40]);
  },
  // Neige sur le fleuve : presque rien
  async neige() {
    const g = ciel(['#b4c2cf', '#d6dfe6', '#eef2f4'], '#ffffff', 0.7, 3);
    plan(g, 150, sommets(6, 5, -10, 400, 70, 118, 40, 66), NEIGE, { h: 46, a: 0.6, b: 146 }); plan(g, 164, [[30, 104, 66], [110, 56, 50], [330, 92, 70], [400, 120, 60]], NEIGE, { h: 34, seed: 7, b: 158 });
    await image(g, 'hd/pin-hiver', -14, 92, 84); await image(g, 'hd/pin-hiver', 330, 104, 72, { miroir: true }); await image(g, 'hd/prunier-hiver', 40, 126, 44);
    lac(g, 172, ['#e4eaee', '#c2ced8', '#9fb0be', '#7f94a6'], { reflet: 0.4, bord: x => 5 * Math.sin(x / 60) });
    terre(g, x => (x < 110 ? 246 + (x / 110) ** 2 * 60 : x > 316 ? 262 + ((390 - x) / 74) ** 2 * 44 : 400), ['#8fa2b4', '#c4d0da', '#eaf0f4', '#ffffff']); await image(g, 'hd/roseaux-hiver', 60, 216, 46); await image(g, 'hd/roseaux-hiver', 332, 222, 40);
    calque(g, c => { const n = bruit(8); pixels(c, (x, y) => { const b = lisse(26, 0, Math.abs(y - 170 - 7 * n(x / 50, 2))); return b ? [246, 249, 251, 0.85 * b * borne(0.6 + fbm(n, x / 60, y / 12, 4))] : null; }); });
    return vernis(g, 0.16, [90, 104, 122]);
  },
  // Les graines rouges : le jardin du Sud, flou, derrière la branche (à part)
  async haricots() {
    const g = ciel(['#fdf0cc', '#f7dfae', '#e8c88c'], '#fffbe8', 0.8, 5), flou = toile(CADRE, 1), r = alea(4);
    feuillage(flou, Array.from({ length: 22 }, () => [r() * L, 90 + r() * 230, 24 + r() * 26]), { cs: ['#2f6b46', '#5a9a58', '#9cc470', '#e2e8a0'], t: 14, d: 0.8, seed: 6 }); g.save(); g.filter = `blur(${7 * g.e}px)`; g.globalAlpha = 0.8; g.drawImage(flou.canvas, 0, 0, L, H); g.restore();
    lueur(g, 90, 60, 170, [255, 244, 200], 0.7); for (let i = 0; i < 16; i++) lueur(g, r() * L, 60 + r() * 220, 9 + r() * 16, [255, 250, 214], 0.28);
    g.save(); g.filter = `blur(${2.4 * g.e}px)`; await image(g, 'hd/bati-portelune', 214, 158, 190, { a: 0.7 }); g.restore();
    return vernis(g, 0.3, [96, 60, 20]);
  },
  // Pitié pour les paysans : midi sur la rizière
  async riz() {
    const g = ciel(['#4f9fdc', '#a6d6ee', '#f4f0cc'], '#ffffff', 0.8, 8); lueur(g, 196, 26, 120, [255, 248, 200], 1); g.fillStyle = '#fffdf0'; g.beginPath(); g.arc(196, 26, 14, 0, 7); g.fill();
    plan(g, 140, sommets(9, 4, -10, 400, 40, 74, 50, 80), AZUR, { h: 30, a: 0.5 }); plan(g, 148, sommets(2, 5, -20, 410, 18, 42, 50, 70), JADE, { h: 14, a: 0.9, seed: 3 });
    await image(g, 'hd/maison-shuiguo', 22, 104, 60, { flou: 0.3 }); await image(g, 'hd/bambou-fond-ete', 0, 62, 42); await image(g, 'hd/osmanthe-ete', 78, 108, 44); await image(g, 'hd/rue-ete', 330, 106, 42);
    lac(g, 148, ['#cfe6dc', '#9cc4b4', '#6c9a88'], { reflet: 0.6, seed: 7 });
    const n = bruit(3), r = alea(12); for (const [y, h] of [[150, 3], [172, 4.4], [206, 6.6], [262, 10]]) pixels(g, (x, Y) => { const d = Math.abs(Y - y - 0.02 * h * (x - 195) - n(x / 30, y) * h * 0.3) - h * 0.4; return d > 0.6 ? null : [...rampe(['#4a3a20', '#7c6a34', '#a8a04c'], 0.5 - d / h + 0.3 * n(x / 6, Y)), lisse(0.6, -0.6, d)]; });
    for (let j = 0; j < 15; j++) { const v = j / 14, y = 158 + v ** 1.7 * 148, pas = 7 + 24 * v; for (let x = -10 + (j % 2) * pas / 2; x < L + 10; x += pas) { const X = x + (r() - 0.5) * pas * 0.2; if (Math.abs(X - 214) < 40 * (0.6 + v) && y > 186 && y < 240) continue; const l = 6 + 26 * v; g.fillStyle = `rgba(24,60,40,${0.3})`; g.beginPath(); g.ellipse(X, y, l * 0.3, l * 0.07, 0, 0, 7); g.fill(); for (let i = 0; i < 9 + 7 * v; i++) brin(g, X + (r() - 0.5) * l * 0.16, y, -1.57 + (r() - 0.5) * 1.1, l * (0.7 + 0.5 * r()), 0.5 + 1.1 * v, rampe(['#2c6a2c', '#5a9c34', '#a0cc48', '#e8f09a'], r()), (r() - 0.5) * 0.9, 0.95); } }
    return vernis(g, 0.18);
  },
  // La cascade du mont Lu
  async cascade() {
    const g = ciel(['#7fa6d8', '#c8b4dc', '#f6e2dc'], '#ffffff', 0.7, 11); lueur(g, 60, 20, 140, [255, 236, 200], 0.7);
    plan(g, 176, [[62, 156, 50], [138, 104, 44]], ['#3c2c5c', '#6a4f90', '#a488bc', '#e4cce0'], { h: 50, b: 160, a: 0.9 });
    calque(g, c => { const n = bruit(15); pixels(c, (x, y) => { const d = Math.hypot((x - 66 - 14 * Math.sin(y / 18)) / (18 + (60 - y) * 0.3), (y - 24) / 40); return d > 1 ? null : [198, 160, 220, 0.8 * lisse(1, 0.2, d) * borne(0.5 + fbm(n, x / 20, y / 14, 4))]; }); });
    plan(g, 268, [[206, 232, 60], [290, 262, 84], [392, 220, 74]], AZUR, { h: 20, b: 276, seed: 4 }); plan(g, 276, [[338, 150, 74], [404, 190, 60]], JADE, { h: 12, b: 284, seed: 9 }); plan(g, 280, [[-6, 170, 64], [66, 112, 58], [132, 66, 40]], JADE, { h: 12, b: 288, seed: 6 });
    // L'eau qui tombe, entre les deux parois
    const n = bruit(2), ax = y => 216 + 5 * Math.sin(y / 34) + (y > 128 ? 5 : 0), dm = y => 7 + 11 * lisse(40, 240, y);
    pixels(g, (x, y) => { if (y < 38 || y > 262) return null; const u = (x - ax(y)) / (dm(y) + 1.8 * n(x / 3, y / 22)), s = n(x / 1.5, y / 40) + 0.5 * n(x / 0.7, y / 18); return Math.abs(u) > 1.4 ? null : Math.abs(u) > 1 ? [40, 84, 108, 0.4 * lisse(1.4, 1, Math.abs(u))] : [...rampe(['#6fa0c0', '#b8d8e8', '#f0f9fc', '#ffffff'], borne(0.62 + 0.4 * s - 0.3 * u * u)), 1]; });
    lac(g, 256, ['#cfe8ee', '#7fb6c4', '#3f7f90'], { reflet: 0.3, seed: 5 });
    for (const [x, y, k] of [[150, 268, 17], [184, 276, 11], [262, 270, 15], [288, 280, 20], [122, 284, 13], [244, 284, 8]]) pierre(g, x, y, k, { seed: x, mousse: 0.6 });
    calque(g, c => { const m = bruit(18); pixels(c, (x, y) => { const d = Math.hypot((x - 224) / 74, (y - 256) / 26); return d > 1 ? null : [255, 255, 255, 0.9 * lisse(1, 0.1, d) * borne(0.55 + fbm(m, x / 18, y / 10, 4))]; }); });
    await image(g, 'hd/pin-ete', 2, 128, 128); await image(g, 'hd/pin-ete', 312, 96, 84, { miroir: true }); await image(g, 'hd/pin-ete', 262, 158, 50); return vernis(g, 0.26, [30, 30, 60]);
  },
  // Promenade en montagne : le sentier, les nuages, les érables
  async erables() {
    const g = ciel(['#8fb8dc', '#dfe6e2', '#fbe6c0'], '#ffffff', 0.9, 6);
    plan(g, 170, sommets(7, 4, -10, 400, 92, 144, 46, 72), AZUR, { h: 44, a: 0.5 }); plan(g, 206, [[232, 176, 74], [330, 120, 70], [130, 104, 60]], ROUX, { h: 40, b: 196, seed: 5 });
    await image(g, 'hd/maison-chaguan', 224, 64, 46); await image(g, 'hd/erable-automne', 206, 62, 30); await image(g, 'hd/erable-automne', 262, 72, 26);
    // Les nuages d'où sort la maison
    calque(g, c => { const n = bruit(9); pixels(c, (x, y) => { const b = lisse(20, 0, Math.abs(y - 122 - 9 * n(x / 34, 1))) * lisse(80, 180, x) * lisse(400, 330, x); return b ? [255, 253, 248, borne(1.3 * b * borne(0.62 + 1.1 * fbm(n, x / 26, y / 11, 5)))] : null; }); });
    plan(g, 262, [[60, 96, 90], [380, 110, 80]], ROUX, { h: 24, b: 262, seed: 8 }); terre(g, x => 226 + 12 * Math.sin(x / 60 + 1), ['#4a2c16', '#8a5a26', '#c89a44', '#f0d48c'], { herbe: ['#7a4a1c', '#b98030', '#e2b850', '#f8e4a0'], n: 700 });
    // Le sentier de pierre, qui se perd en montant
    const r = alea(6); for (let i = 0; i < 46; i++) { const t = i / 45, y = 300 - 172 * t ** 0.72, x = 176 + 58 * Math.sin(t * 7.4) * (1 - 0.55 * t) + 34 * t, k = 21 * (1 - t) ** 1.25 + 1.6; g.save(); g.globalAlpha = 1 - 0.5 * t; g.fillStyle = '#4a3424'; g.beginPath(); g.ellipse(x, y + k * 0.14, k, k * 0.3, 0.1, 0, 7); g.fill(); g.fillStyle = css(rampe(['#a89c88', '#cfc4ac', '#efe6d0'], r())); g.beginPath(); g.ellipse(x, y, k * 0.96, k * 0.26, 0.1, 0, 7); g.fill(); g.restore(); }
    await image(g, 'hd/erable-automne', 282, 92, 168); await image(g, 'hd/erable-automne', -58, 76, 190); await image(g, 'hd/erable-automne', 116, 158, 56); await image(g, 'hd/pin-automne', 96, 128, 52);
    for (let i = 0; i < 260; i++) { const x = r() * L, y = 240 + r() * 60, k = (y - 220) / 60; feuille(g, x, y, r() * 3, 2 + 2.6 * k, 1.4 + 1.2 * k, rampe(['#9a1c14', '#d63a22', '#f58a3a', '#ffd070'], r()), 0.95); }
    return vernis(g, 0.24, [80, 40, 20]);
  },
  // Nuit au pont des Érables : le givre, les feux des pêcheurs, la cloche du temple
  async cloche() {
    const g = ciel(['#0b1430', '#1d2f5e', '#40568a', '#7488ae'], '#8ea6d0', 0.3, 13), r = alea(2); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`; g.beginPath(); g.arc(r() * L, r() * 110, 0.3 + r() * 0.6, 0, 7); g.fill(); }
    lueur(g, 72, 104, 90, [255, 232, 190], 0.6); await image(g, 'hd/lune', 54, 86, 36);
    plan(g, 160, sommets(10, 4, -10, 400, 40, 78, 50, 80), NUIT, { h: 30, a: 0.85 }); plan(g, 172, [[300, 84, 90], [390, 60, 60]], NUIT, { h: 16, seed: 5 });
    const f = toile(CADRE, g.e); await image(f, 'hd/maison-simiao', 262, 74, 78); await image(f, 'hd/bati-pagode', 338, 40, 44); await image(f, 'hd/bati-pont', -34, 118, 190); await image(f, 'hd/pin-automne', 232, 82, 50); f.save(); f.globalCompositeOperation = 'source-atop'; f.fillStyle = 'rgba(22,36,88,.62)'; f.fillRect(0, 0, L, H); f.restore(); pose(g, f.canvas, 0, 0);
    for (const [x, y, k] of [[301, 126, 15], [288, 134, 7], [314, 134, 7], [360, 72, 6], [360, 92, 7], [360, 112, 8]]) lueur(g, x, y, k * 1.7, [255, 190, 96], 0.8);
    lac(g, 180, ['#5a70a0', '#2f4478', '#182850', '#0c1734'], { reflet: 0.65, seed: 9 });
    const T = toile(CADRE, g.e); terre(T, x => (x > 250 ? 292 - 60 * lisse(250, 380, x) : 400), ['#0e1420', '#26303c', '#5a6a80', '#b8c8dc'], { herbe: ['#33404c', '#64788c', '#a8bcd0', '#e8f0fa'], n: 420 }); await image(T, 'hd/erable-automne', 268, 84, 164); T.save(); T.globalCompositeOperation = 'source-atop'; T.fillStyle = 'rgba(26,30,84,.42)'; T.fillRect(0, 0, L, H); T.restore(); pose(g, T.canvas, 0, 0);
    calque(g, c => { const n = bruit(28); pixels(c, (x, y) => { const b = lisse(18, 0, Math.abs(y - 180 - 5 * n(x / 40, 2))); return b ? [168, 188, 224, 0.5 * b * borne(0.5 + fbm(n, x / 60, y / 9, 4))] : null; }); });
    return vernis(g, 0.45, [4, 6, 24]);
  },
  /* ---------- Le karaoké (js/chansons.js) ---------- */
  // 茉莉花 : un jardin de l'aube, flou, derrière la branche de jasmin (à part)
  async jasmin() {
    const g = ciel(['#5f9fc6', '#a4cfd0', '#f2deae', '#eab88e'], '#ffffff', 0.7, 15), f = toile(CADRE, 1), r = alea(14); lueur(g, 90, 70, 170, [255, 246, 214], 0.8);
    await image(f, 'hd/bati-shuixie', 20, 104, 170); await image(f, 'hd/saule-devant-printemps', -30, -30, 190); feuillage(f, Array.from({ length: 24 }, () => [r() * L, 206 + r() * 110, 22 + r() * 24]), { cs: ['#245a44', '#4a8a5a', '#8cbc74', '#dcecb0'], t: 12, d: 0.85, seed: 3 });
    for (let i = 0; i < 40; i++) { f.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; f.beginPath(); f.arc(r() * L, 200 + r() * 96, 3 + r() * 5, 0, 7); f.fill(); }
    g.save(); g.filter = `blur(${2.1 * g.e}px) saturate(1.25)`; g.drawImage(f.canvas, 0, 0, L, H); g.restore(); for (let i = 0; i < 18; i++) lueur(g, r() * L, 40 + r() * 250, 8 + r() * 18, [255, 252, 226], 0.26);
    return vernis(g, 0.26, [40, 70, 60]);
  },
  // 康定情歌 : la ville dans sa vallée, le croissant de lune, la montagne des chevaux
  async kangding() {
    const g = ciel(['#1c2858', '#4c5498', '#b482ac', '#f4bc96'], '#ffd8dc', 0.5, 17), r = alea(5); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(r() * L, r() * 80, 0.3 + r() * 0.6, 0, 7); g.fill(); }
    lueur(g, 300, 48, 70, [255, 240, 206], 0.5); const c = toile(CADRE, g.e); await image(c, 'hd/lune', 278, 26, 44); c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(289, 42, 20, 0, 7); c.fill(); c.restore(); pose(g, c.canvas, 0, 0);
    plan(g, 176, sommets(16, 4, -10, 400, 86, 128, 60, 90), ['#46507c', '#8089b4', '#c9c6dc', '#fff4ee'], { h: 30, a: 0.95 }); plan(g, 196, [[36, 116, 96], [120, 60, 70]], ['#1f3a44', '#3a6a60', '#7c9c74', '#e0c08c'], { h: 20, seed: 6 }); plan(g, 198, [[372, 84, 90], [300, 44, 60]], ['#1f3a44', '#3a6a60', '#7c9c74', '#e0c08c'], { h: 18, seed: 9 });
    terre(g, x => 196 + 3 * Math.sin(x / 30), ['#2a4644', '#4e7360', '#86986e', '#d0b484'], { seed: 12 });
    for (const [n, x, y, w] of [['louchuang', 112, 158, 34], ['chaguan', 146, 146, 36], ['simiao', 184, 150, 40], ['louchuang', 226, 160, 32], ['chaguan', 256, 152, 32], ['shuiguo', 88, 180, 38], ['shuiguo', 170, 184, 36], ['chaguan', 214, 176, 34]]) await image(g, n === 'louchuang' ? 'hd/bati-louchuang' : `hd/maison-${n}`, x, y, w);
    nuit(g, '#b9a6d8', 0.42); for (let i = 0; i < 46; i++) lueur(g, 92 + r() * 190, 168 + r() * 44, 1.6 + r() * 3.4, [255, 206, 120], 0.85);
    calque(g, q => { const n = bruit(28); pixels(q, (x, y) => { const b = lisse(16, 0, Math.abs(y - 222 - 4 * n(x / 40, 2))); return b ? [226, 200, 224, 0.6 * b * borne(0.5 + fbm(n, x / 50, y / 9, 4))] : null; }); });
    terre(g, x => 222 + 16 * Math.sin(x / 74 + 2.4), ['#15302c', '#2c5a44', '#5c8a52', '#c4b46c'], { herbe: ['#22483a', '#4a7c4a', '#8cac5c', '#e8d48c'], n: 1000 });
    for (let i = 0; i < 90; i++) { const x = r() * L, y = 236 + r() * 60, k = (y - 210) / 60; g.fillStyle = ['#ffd45c', '#ff9ab8', '#ffffff', '#c89aff'][i % 4]; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + Math.cos(j * 1.257) * 1.5 * k, y + Math.sin(j * 1.257) * 1.1 * k, 1.2 * k, 0.9 * k, j * 1.257, 0, 7); g.fill(); } }
    bois(g, 22, 96, 5, 176, ['#2a1a14', '#5a3a28', '#8a5e40', '#c09468'], { rond: true, vert: true }); return vernis(g, 0.34, [20, 16, 50]);
  },
  // 送别 : hors du long pavillon, au bord du vieux chemin, l'herbe verte jusqu'au ciel
  async adieu() {
    const g = ciel(['#6f8fbe', '#d9a8ac', '#f9c184', '#ffe9b8'], '#ffe6d0', 0.8, 21); lueur(g, 188, 136, 150, [255, 200, 120], 0.95); g.fillStyle = '#fff2c8'; g.beginPath(); g.arc(188, 124, 16, 0, 7); g.fill();
    plan(g, 164, sommets(23, 5, 120, 400, 40, 74, 44, 70), ['#7a6a94', '#a88cac', '#dcaeb0', '#ffd8b0'], { h: 22, a: 0.7 }); plan(g, 172, sommets(12, 5, 90, 410, 18, 44, 40, 60), ['#4a4a74', '#786a90', '#b48c98', '#f0b890'], { h: 18, a: 0.9, seed: 4 });
    const n = bruit(6), axe = y => { const t = (y - 168) / 132; return 214 + 34 * Math.sin(t * 5) - 40 * t; }, demi = y => 2 + 46 * ((y - 168) / 132) ** 1.4;
    terre(g, x => 170 + 5 * Math.sin(x / 50), ['#26502c', '#4a8038', '#8cb24c', '#f0dc8c'], { herbe: ['#2f6430', '#5f963c', '#a4c454', '#f0e49a'], n: 1700 });
    pixels(g, (x, y) => { if (y < 171) return null; const t = (y - 168) / 132, d = Math.abs(x - axe(y)) - demi(y) - 2.6 * n(x / 9, y / 5) * (0.3 + t); return d > 1 ? null : [...rampe(['#7a5a38', '#b48c58', '#dcb880', '#f8e4b4'], borne(0.55 + 0.3 * fbm(n, x / 14, y / 4, 4) - 0.25 * lisse(-6, 0, d))), 0.95 * lisse(1, -1, d)]; });
    ombre(g, 84, 226, 92, 9, 0.45, 5); await image(g, 'hd/bati-pavillon', 4, 92, 160); for (const p of ['fond', 'tronc', 'devant']) await image(g, `hd/saule-${p}-ete`, 236, 34, 200); for (const [x, y, k] of [[236, 268, 13], [92, 276, 17], [250, 278, 7]]) pierre(g, x, y, k, { seed: x, mousse: 0.4 });
    nuit(g, '#ffdcb8', 0.4); lueur(g, 188, 132, 120, [255, 196, 116], 0.4); return vernis(g, 0.3, [80, 40, 40]);
  },
  // 两只老虎 : la forêt de bambous où passent deux tigres (à part)
  async tigres() {
    const g = ciel(['#bfe4d4', '#e2f2d0', '#fff6cf'], '#ffffff', 0.7, 8), r = alea(9); lueur(g, 210, 70, 170, [255, 252, 214], 0.9); plan(g, 170, sommets(3, 4, -10, 400, 40, 80, 50, 80), JADE, { h: 30, a: 0.4 });
    for (const [x, y, w] of [[-10, 14, 92], [66, 40, 74], [118, 52, 60], [250, 48, 66], [292, 24, 88], [180, 62, 50]]) await image(g, 'hd/bambou-fond-ete', x, y, w); calque(g, q => { q.fillStyle = 'rgba(226,244,206,.35)'; q.fillRect(0, 0, L, 200); });
    terre(g, x => 186 + 6 * Math.sin(x / 60), ['#2a4f28', '#5a8a3a', '#a4bc58', '#f0eaa4'], { herbe: ['#33682e', '#6a9e40', '#aecc60', '#f0f0a8'], n: 900 });
    const n = bruit(4); pixels(g, (x, y) => { const d = Math.abs(y - 254 - 5 * Math.sin(x / 70)) - 24 - 4 * n(x / 16, y / 6); return d > 1 ? null : [...rampe(['#8a6a3c', '#c09c60', '#e4cc92', '#fbf0c8'], borne(0.55 + 0.35 * fbm(n, x / 22, y / 5, 4))), 0.92 * lisse(1, -2, d)]; });
    for (const [x, y, w] of [[-46, -22, 130], [306, -30, 136]]) await image(g, 'hd/bambou-devant-ete', x, y, w); for (const [x, y, k] of [[60, 222, 14], [330, 226, 17], [348, 294, 16], [30, 296, 14]]) pierre(g, x, y, k, { seed: x, mousse: 0.6 });
    for (let i = 0; i < 26; i++) { const x = r() * L, y = r() < 0.5 ? 216 + r() * 14 : 284 + r() * 14; feuille(g, x, y, r() * 3, 6 + r() * 4, 1.6, rampe(['#6a8a34', '#b4b850', '#e8dc8c'], r()), 0.9); } return vernis(g, 0.2, [30, 60, 30]);
  },
};
/* ---------- Ce qui bouge ---------- */
const seul = (z, e, f) => () => { const g = toile(z, e); f(g, corps => vol(g, z, corps)); return g.canvas; };
const TIGRE = ['#ffb04c', '#ee7c1c', '#a8480c'];
const raies = (q, R2) => { q.strokeStyle = '#2a1610'; q.lineCap = 'round'; q.lineWidth = 2.4; for (const [a, b, x, y] of R2) { q.beginPath(); q.moveTo(a, b); q.quadraticCurveTo((a + x) / 2 + 1.5, (b + y) / 2, x, y); q.stroke(); } };
const tigre = (V, bandeau) => V(p => {
  const blanc = { m: 'poil', c: ['#fffdf6', '#f0dfc6', '#b89470'], R: 5, cerne: 0.4, long: 1.4 }, noir = { m: 'laque', c: '#1c110c', R: 1.4, cerne: 0.2 };
  if (bandeau) p.piece('M-38 -24Q-54 -26 -54 -42Q-54 -54 -46 -57Q-40 -57 -42 -51Q-48 -48 -46 -40Q-44 -33 -34 -32z', { m: 'poil', c: TIGRE, R: 4, cerne: 0.6, long: 1.6, alb: q => raies(q, [[-55, -40, -46, -41], [-55, -47, -47, -47], [-48, -29, -44, -35]]) });
  p.piece('M-42 -18Q-44 -36 -24 -38Q0 -41 20 -36Q30 -28 24 -12Q6 -5 -26 -7Q-40 -8 -42 -18z', { m: 'poil', c: TIGRE, R: 13, cerne: 0.7, long: 2.2, alb: q => raies(q, [[-32, -40, -30, -24], [-22, -41, -21, -22], [-11, -42, -10, -25], [0, -42, 0, -22], [11, -40, 10, -26]]) });
  p.piece('M-24 -9Q0 -14 18 -10Q8 -4 -8 -5Q-20 -5 -24 -9z', blanc);
  for (const [x, y] of [[16, -53], [40, -53]]) { p.piece(ell(x, y, 6.4, 6), { m: 'poil', c: TIGRE, R: 4, cerne: 0.6, long: 1.4 }); p.piece(ell(x, y + 0.6, 3.4, 3.2), { m: 'peau', c: ['#ffd6c4', '#d88a74'], R: 2, cerne: 0.3 }); }
  p.piece('M8 -34Q6 -54 28 -55Q50 -54 48 -34Q46 -17 28 -17Q10 -17 8 -34z', { m: 'poil', c: TIGRE, R: 14, cerne: 0.7, long: 2, alb: q => raies(q, [[28, -55, 28, -47], [22, -54, 23.5, -48], [34, -54, 32.5, -48], [8, -36, 14, -35], [9, -30, 14, -30.5], [48, -36, 42, -35], [47, -30, 42, -30.5]]) });
  p.piece('M16 -27Q16 -32 24 -31Q28 -33 32 -31Q40 -32 40 -27Q39 -18 28 -18Q17 -18 16 -27z', blanc); p.piece('M25 -31.4Q28 -33 31 -31.4Q30 -27.6 28 -27.4Q26 -27.6 25 -31.4z', { m: 'laque', c: ['#ff9a8c', '#c84a48'], R: 1.8, cerne: 0.3 });
  p.piece('M23.6 -25Q28 -22.6 32.4 -25Q31.6 -19 28 -18.8Q24.4 -19 23.6 -25z', { m: 'laque', c: ['#a8322c', '#5a1010'], R: 2, cerne: 0.4 }); p.piece('M25.4 -21.4Q28 -23 30.6 -21.4Q30 -19 28 -18.9Q26 -19 25.4 -21.4z', { m: 'peau', c: ['#ff9c98', '#d85c60'], R: 1.2, cerne: 0.2 });
  if (bandeau) { p.piece('M7.6 -40Q28 -44 48.6 -40L48.4 -33Q28 -37 7.8 -33z', { m: 'soie', c: ['#f05a48', '#c4241c', '#7a0c0c'], R: 3, cerne: 0.5 }); p.piece('M8 -39Q-2 -46 -8 -42Q-4 -38 -9 -34Q0 -32 8 -34z', { m: 'soie', c: ['#f05a48', '#b01c18', '#6a0a0a'], R: 2.4, cerne: 0.5 }); }
  else for (const x of [20, 36]) { p.piece(ell(x, -37.4, 3.8, 4.4), { m: 'laque', c: ['#fff', '#fff6dc'], R: 1, cerne: 0.5 }); p.piece(ell(x + 0.6, -37, 2.7, 3.4), noir); p.piece(ell(x + 1.5, -38.6, 1, 1.1), { m: 'laque', c: '#ffffff', R: 1, cerne: 0 }); }
});
const PIECES = {
  // L'oie à front bosselé, le cou en S, posée sur l'eau (0 : la ligne d'eau)
  oie: seul([-34, -44, 68, 50], 5, (g, V) => V(p => {
    p.piece('M-27 -9Q-31 -17 -25 -19Q-17 -20 -12 -15Q-2 -21 11 -17Q24 -13 23 -4Q17 5 -2 5Q-20 5 -27 -9z', { m: 'poil', c: ['#ffffff', '#dfe6ea', '#a9b8c4'], R: 9, cerne: 0.5, long: 2.2 });
    p.piece('M9 -8Q21 -14 15 -25Q12 -33 18 -38Q24 -42 28 -37Q30 -32 25 -30Q21 -27 24 -20Q27 -8 17 -1Q10 0 9 -8z', { m: 'poil', c: ['#ffffff', '#e4eaee', '#b4c2cc'], R: 5, cerne: 0.5, long: 1.4 });
    p.piece('M-24 -13Q-10 -17 6 -11Q10 -4 0 0Q-14 1 -24 -13z', { m: 'poil', c: ['#ffffff', '#d2dce2', '#98a8b6'], R: 5, cerne: 0.5, long: 2.6 }); p.trait('M-18 -8Q-8 -4 2 -5M-14 -11Q-4 -8 5 -8', 0.5, '#8899a8');
    p.piece('M26 -38.6Q31 -38 34 -34.4Q30 -32.6 25.6 -33.6z', { m: 'corne', c: ['#ffb04a', '#e07a1c'], R: 1.6, cerne: 0.5 }); p.piece(ell(26, -39.4, 2.1, 1.9), { m: 'corne', c: ['#ffb95c', '#d8701a'], R: 1.6, cerne: 0.5 }); p.piece(ell(22.6, -36.8, 0.9, 1), { m: 'laque', c: '#17130f', R: 1, cerne: 0.2 });
  })),
  // Le paysan : les jambes et le chapeau ; ses bras et la houe tournent à part (épaule en (0, -40))
  paysan: seul([-22, -66, 44, 70], 5, (g, V) => V(p => {
    for (const [x, d] of [[-7, -1], [3, 1]]) p.piece(`M${x} -22Q${x + d * 2} -10 ${x + d} 0h7Q${x + 7 + d} -10 ${x + 6} -22z`, { m: 'lin', c: ['#5a7098', '#2c3c5c'], R: 3, cerne: 0.5 });
    p.piece('M-10 -20Q-14 -36 -3 -44Q8 -46 11 -36Q13 -26 9 -18Q0 -14 -10 -20z', { m: 'lin', c: ['#7f97bc', '#48608c', '#2c3c60'], R: 7, cerne: 0.5 }); p.trait('M-10 -22Q0 -18 9.4 -21', 1.6, '#c9a25c');
    p.piece(ell(8, -46, 6, 6.4), { m: 'peau', c: ['#eebc90', '#b57a50'], R: 4, cerne: 0.5 }); p.piece('M-13 -46Q3 -58 8 -64Q14 -58 25 -42Q8 -40 -13 -46z', { m: 'lin', c: ['#f0d48c', '#c09448', '#80581f'], R: 6, cerne: 0.6, alb: q => { q.strokeStyle = 'rgba(100,66,20,.5)'; q.lineWidth = 0.4; for (let i = -8; i <= 10; i++) { q.beginPath(); q.moveTo(8, -64); q.lineTo(7 + i * 2, -42); q.stroke(); } } });
  })),
  houe: seul([-8, -10, 60, 48], 5, (g, V) => V(p => {
    p.piece('M10 21L47 -6l1.6 2L12 24z', { m: 'bois', c: ['#c99a5c', '#7c5426'], R: 1.4, cerne: 0.5 }); p.piece('M44 -8q8 4 7 16q-3 1 -5 0q0 -8 -5 -12z', { m: 'or', c: ['#b8c4d0', '#56616c'], R: 1.6, cerne: 0.6 });
    p.piece('M-4 -4Q2 -6 6 0L18 16l-4 4L-3 6z', { m: 'lin', c: ['#7f97bc', '#3c527c'], R: 4, cerne: 0.5 }); p.piece('M4 2L28 5l0 5L4 9z', { m: 'peau', c: ['#eebc90', '#b57a50'], R: 2.4, cerne: 0.5 }); for (const [x, y] of [[17, 18], [29, 8]]) p.piece(ell(x, y, 2.8, 2.6), { m: 'peau', c: ['#eebc90', '#b57a50'], R: 2, cerne: 0.5 });
  })),
  // La branche aux graines rouges, attachée en haut à gauche (0, 0)
  branche: seul([-10, -30, 330, 240], 3.2, (g, V) => {
    const cs = ['#2a1a10', '#5a3c24', '#8a6440', '#c09a68'], F = ['#17402a', '#2f7040', '#62a04c', '#c0d870'], r = alea(21), R = [];
    const B = [[[-10, -14, 9], [60, 14, 7.4], [140, 26, 5.6], [220, 60, 3.8], [290, 112, 1.6]], [[60, 14, 5], [96, 58, 3.6], [112, 112, 2]], [[140, 26, 4.4], [176, 84, 3], [186, 142, 1.6]], [[104, 20, 3.6], [156, -4, 2.4], [214, -8, 1.2]], [[220, 60, 3], [244, 104, 2], [246, 146, 1]]];
    B.slice().reverse().forEach((b, i) => branche(g, b, cs, i + 3, 1.2));
    // Les feuilles, par paires le long de tiges fines
    for (const b of B) for (let k = 0; k < b.length - 1; k++) for (let i = 0; i < 4; i++) { const t = (i + r()) / 4, x = b[k][0] + (b[k + 1][0] - b[k][0]) * t, y = b[k][1] + (b[k + 1][1] - b[k][1]) * t, a = r() * 6.28, l = 30 + r() * 22; g.strokeStyle = '#4c6a34'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.7 + 5); g.stroke(); for (let j = 1; j <= 5; j++) for (const s of [-1, 1]) { const u = j / 5, X = x + Math.cos(a) * l * u, Y = y + (Math.sin(a) * l * 0.7 + 5) * u, A = a + s * 1.05; feuille(g, X + Math.cos(A) * 6, Y + Math.sin(A) * 6, A, 13, 6.4, rampe(F, 0.2 + 0.7 * r()), 0.98); } }
    for (const [x, y, a] of [[112, 112, 0.2], [186, 142, -0.2], [246, 146, 0.1], [150, 66, 0.3], [84, 46, -0.3], [214, -8, 0.5], [288, 112, 0]]) R.push([x, y, a]);
    V(p => { for (const [x, y, a] of R) for (const s of [-1, 0, 1]) {
      const A = 1.57 + a + s * 0.5, l = 34, P = (t, w) => `${(x + Math.cos(A) * l * t - Math.sin(A) * w).toFixed(1)} ${(y + Math.sin(A) * l * t + Math.cos(A) * w).toFixed(1)}`;
      p.piece(`M${P(0, 0)}Q${P(0.3, 7)} ${P(1, 1)}Q${P(0.3, -7)} ${P(0, 0)}z`, { m: 'bois', c: ['#c89a5c', '#8a5a2a', '#4c2c12'], R: 4, cerne: 0.6 }); p.piece(`M${P(0.1, 0)}Q${P(0.35, 4.4)} ${P(0.9, 0.8)}Q${P(0.35, -4.4)} ${P(0.1, 0)}z`, { m: 'peau', c: ['#fbeec8', '#d8b87c'], R: 2, cerne: 0.3 });
      for (const t of [0.24, 0.42, 0.6, 0.76]) { const [X, Y] = P(t, 0).split(' ').map(Number); p.piece(ell(X, Y, 3.3 - t, 3.1 - t), { m: 'laque', c: ['#ff5a40', '#d8180f', '#7c0806'], R: 3, cerne: 0.4 }); }
    } });
  }),
  // La branche de jasmin, attachée en bas à droite (0, 0)
  jasmin: seul([-320, -236, 336, 252], 3.2, (g, V) => {
    const r = alea(31), T = [[[14, 8, 8], [-50, -48, 6.4], [-130, -92, 4.6], [-216, -120, 3], [-290, -160, 1.4]], [[-50, -48, 4.4], [-70, -120, 3], [-110, -190, 1.4]], [[-130, -92, 3.6], [-196, -60, 2.4], [-256, -56, 1.2]], [[-90, -70, 3], [-150, -150, 2.2], [-206, -196, 1.2]], [[-216, -120, 2.4], [-262, -104, 1.2]]];
    T.slice().reverse().forEach((b, i) => branche(g, b, ['#24301c', '#4c5e34', '#7c8c50', '#b8c080'], i + 5, 0.8));
    const forme = (x, y, a, l, w, t0 = 0) => { const P = (t, u) => `${(x + Math.cos(a) * l * t - Math.sin(a) * u).toFixed(1)} ${(y + Math.sin(a) * l * t + Math.cos(a) * u).toFixed(1)}`; return [`M${P(t0, 0)}C${P(0.2, w)} ${P(0.75, w * 1.05)} ${P(1, 0)}C${P(0.75, -w * 1.05)} ${P(0.2, -w)} ${P(t0, 0)}z`, P]; };
    V(p => {
      for (const b of T) for (let k = 0; k < b.length - 1; k++) for (let i = 0; i < 2; i++) for (const c of [-1, 1]) { const t = (i + 0.3 + 0.4 * r()) / 2, x = b[k][0] + (b[k + 1][0] - b[k][0]) * t, y = b[k][1] + (b[k + 1][1] - b[k][1]) * t, a = Math.atan2(b[k + 1][1] - b[k][1], b[k + 1][0] - b[k][0]) + c * (0.8 + 0.5 * r()), l = 30 + r() * 18, [d, P] = forme(x, y, a, l, l * 0.24), v = r(); p.piece(d, { m: 'soie', c: v < 0.4 ? ['#7cb860', '#2f7440', '#12402a'] : v < 0.8 ? ['#5c9e52', '#24613a', '#0f3626'] : ['#b8d47c', '#5a9448', '#285a30'], R: 5, cerne: 0.5 }); p.trait(`M${P(0.05, 0)}L${P(0.93, 0)}`, 0.7, 'rgba(226,244,176,.6)'); }
      for (const [x, y, k] of [[-290, -160, 0.8], [-216, -122, 1.25], [-256, -56, 0.9], [-150, -150, 1.1], [-112, -192, 0.9], [-204, -196, 0.75], [-128, -88, 1.4], [-70, -122, 1.05], [-48, -40, 1.2], [-262, -102, 0.7]]) {
        const a0 = r() * 6; for (const [nb, l, w, c] of [[8, 19, 5.6, ['#ffffff', '#e6ecdf', '#aebfa6']], [7, 14, 4.8, ['#ffffff', '#f2f4ea', '#c2ceb6']], [5, 8.6, 3.6, ['#ffffff', '#fbf8e6', '#d4d8b4']]]) for (let i = 0; i < nb; i++) p.piece(forme(x, y, a0 + l + i * 6.283 / nb + (r() - 0.5) * 0.2, l * k * (0.92 + 0.16 * r()), w * k)[0], { m: 'soie', c, R: 3.4, cerne: 0.35 });
        p.piece(ell(x, y, 2.4 * k, 2.2 * k), { m: 'peau', c: ['#fff2b0', '#d8c050'], R: 2, cerne: 0.3 });
      }
      for (const [x, y, a] of [[-306, -136, 2.6], [-270, -190, 4], [-236, -78, 2.4], [-92, -214, 4.4], [-176, -170, 4.3], [-20, -80, 5], [-226, -210, 3.6], [-160, -40, 2]]) { p.trait(`M${x} ${y}l${(-Math.cos(a) * 13).toFixed(1)} ${(-Math.sin(a) * 13).toFixed(1)}`, 1.3, '#6c8a44'); p.piece(forme(x, y, a, 15, 4.6)[0], { m: 'soie', c: ['#ffffff', '#eef0de', '#b4c29a'], R: 4, cerne: 0.4 }); p.piece(forme(x, y, a, 5, 2.6)[0], { m: 'soie', c: ['#a8cc6c', '#5c8a40'], R: 2, cerne: 0.4 }); }
    });
  }),
  // Les deux tigres, de profil, sans leurs pattes (posées à part) : l'un porte un bandeau sur les yeux, l'autre n'a pas de queue
  tigre1: seul([-62, -62, 118, 66], 4.4, (g, V) => tigre(V, true)), tigre2: seul([-62, -62, 118, 66], 4.4, (g, V) => tigre(V, false)),
  patte: seul([-9, -7, 20, 36], 4.4, (g, V) => V(p => { p.piece('M-7 -3Q-1 -8 6 -3Q7 8 4 17Q10 18 10 24Q4 27 -4 24Q-5 12 -7 -3z', { m: 'poil', c: TIGRE, R: 6, cerne: 0.6, long: 1.6, alb: q => raies(q, [[-6, 6, 3, 8], [-5, 12, 2, 13]]) }); p.piece('M-4 19Q3 16 9 19Q12 24 7 26Q0 28 -4 25z', { m: 'poil', c: ['#fffaf0', '#e8d4b8', '#b08a60'], R: 4, cerne: 0.5, long: 1.2 }); p.trait('M2 25v-2.6M5.6 25v-2.6', 0.6, '#7a4a24'); })),
};
// Les vignettes de la liste : le paysage en petit, ses pièces au repos [pièce, x, y, largeur]
const REPOS = { oie: [['oie', 212, 174, 34], ['oie', 144, 188, 50], ['oie', 210, 210, 70]], haricots: [['branche', -12, 0, 382]], riz: [['paysan', 185, 159, 42], ['houe', 200, 176, 57]], neige: [['hd/obj-barque', 158, 182, 81]], cloche: [['hd/barque', 116, 209, 105]], jasmin: [['jasmin', 74, 54, 336]], tigres: [...[[44, 'tigre1'], [196, 'tigre2']].flatMap(([x, t]) => [0, 24, 58, 84].map(d => ['patte', x + 20 + d, 226, 28]).concat([[t, x, 170, 165]]))] };
const petite = n => async () => { const c = await PAYSAGES[n](), g = toile(CADRE, 1.1); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, L, H); for (const [p, x, y, w] of REPOS[n] || []) { if (PIECES[p]) { const i = PIECES[p](); g.drawImage(i, x, y, w, w * i.height / i.width); } else await image(g, p, x, y, w); } return g.canvas; };
export const POEMES_PEINTS = Object.fromEntries([...Object.entries(PAYSAGES).map(([n, f]) => [`poemes/${n}`, [f, 0.7, 0.6]]), ...Object.keys(PAYSAGES).map(n => [`poemes/p-${n}`, [petite(n), 0.76]]), ...Object.entries(PIECES).map(([n, f]) => [`poemes/v-${n}`, [f, 0.8, 0.8]])]);
