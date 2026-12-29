// Le grand rouleau de l'onglet Apprendre, peint comme les paysages « bleu et vert » des Song : montagnes d'azurite et de malachite au pied ocre,
// un fin trait d'or sur les crêtes, des bancs de brume. Un tronçon par ville, puis une saison par niveau HSK (3 : printemps, 4 : été, 5 : automne, 6 : hiver).
// Fond transparent : la soie est posée par l'app, et le même tronçon passe en encre grise tant que l'unité n'est pas finie.
// Images : node tools/build-hd.js --encre rouleau/   Repère 390 × 250 ; la route entre en haut (x = 117) et sort en bas (x = 273) ; l'étape est en (98, 128).
import { alea, borne, lisse, bruit, fbm, cretes, mele, rampe, toile, pixels, brin } from './peintre.js';
import { montagne } from './fonds.js';
import { pierre } from './peintre.js';
import { peinsVille } from './villes.js';
import { VILLES_DESSINS } from '../../js/villes-encre.js';
import { image, pose, ombre, vol } from './decors.js';

const L = 390, H = 250, E = 2.6;
export const ROUTE = 'M117 -4C117 44 74 78 82 118C92 170 273 158 273 254';

const AZUR = ['#16324c', '#28648f', '#4a93b4', '#a4d0d2'], JADE = ['#17443a', '#2f7d64', '#62ad86', '#c6e2b4'], ROUX = ['#5a2a1c', '#a8562c', '#d68a44', '#f3cf90'], NEIGE = ['#4a6078', '#8ba4b8', '#c9d7e0', '#ffffff'];
// Une montagne : sommets [x, hauteur, largeur], couleur au sommet, ocre au pied, puis elle se perd dans la brume
export function mont(g, base, S, cs, { seed = 1, a = 1, perte = 0.5 } = {}) {
  const n = bruit(seed), haut = x => Math.max(0, ...S.map(([X, h, l]) => h * Math.max(0, 1 - Math.abs((x - X) / l) ** 1.5))) , top = x => { const h = haut(x); return base - h * (0.9 + 0.16 * n(x / 19, seed)) - 1.6 * n(x / 5, 3) * Math.min(1, h / 20); };
  let d = `M-6 ${base}`; for (let x = -6; x <= L + 6; x += 2) d += `L${x} ${haut(x) > 1 ? top(x).toFixed(1) : base}`; d += `L${L + 6} ${base}z`;
  const c = toile(g.cadre, g.e); montagne(c, d, { cs, brume: '#dcc190', h: 260, seed, plis: 15, relief: 1.05, pics: 5, fin: 0.16 });
  const e = toile(g.cadre, g.e); e.strokeStyle = '#d9a63c'; e.lineWidth = 0.9; e.stroke(new Path2D(d));
  e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-atop'; e.setTransform(g.e, 0, 0, g.e, 0, 0);
  pixels(c, (x, y, s) => { if (!s[3]) return null; const h = haut(x), v = (y - top(x)) / Math.max(24, h), o = mele(s, rampe(['#8a5a2c', '#c08a4c', '#e3bd80'], (s[0] + s[1] + s[2]) / 620), 0.8 * lisse(0.3, 0.78, v + 0.16 * fbm(n, x / 22, y / 12, 3))); return [o[0], o[1], o[2], s[3] * a * lisse(1.02, perte, v + 0.2 * fbm(n, x / 34, y / 14, 3)) * lisse(0, 1.5, h)]; });
  g.save(); pose(g, c.canvas, 0, 0); g.globalAlpha = 0.75 * a; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.drawImage(e.canvas, 0, 0); g.restore();
}
// Des nappes de brume : elles effacent ce qui est dessous, jusqu'à la soie
export const brume = (g, y, h, f = 1, seed = 1) => { const n = bruit(seed + 60); pixels(g, (x, Y, s) => (s[3] ? [s[0], s[1], s[2], s[3] * (1 - f * lisse(1, 0.2, Math.abs(Y - y - 9 * n(x / 60, seed)) / h + 0.45 * fbm(n, x / 46, Y / 9, 4)))] : null)); };
// Bords du tronçon perdus dans la brume : deux tronçons se suivent sans couture, dans n'importe quel ordre
const bords = g => { const n = bruit(77); pixels(g, (x, y, s) => (s[3] ? [s[0], s[1], s[2], s[3] * lisse(3, 34, y + 12 * n(x / 44, 1)) * lisse(H - 3, H - 34, y + 12 * n(x / 44, 5))] : null)); };
// L'eau : lavis bleu-vert et rides à l'encre
function eau(g, y0, y1, c = '#5f9fae', seed = 3) {
  const n = bruit(seed); pixels(g, (x, y, s) => { const b = lisse(y0 - 3, y0 + 12, y + 6 * n(x / 40, 2)) * lisse(y1 + 4, y1 - 14, y + 7 * n(x / 36, 7)); if (b <= 0) return null; const r = Math.sin(y * 1.5 + 2.6 * n(x / 13, y / 5)) * 0.5 + 0.5, k = b * (0.42 + 0.2 * fbm(n, x / 50, y / 8, 3)), t = mele(c, r > 0.86 ? '#234a58' : '#cfe6dc', r > 0.86 ? 0.5 : 0.35 * r), A = k + s[3] * (1 - k); return A ? [0, 1, 2].map(i => (t[i] * k + s[i] * s[3] * (1 - k)) / A).concat(A) : null; });
}
// La route : sable clair bordé d'encre, quelques cailloux ; et la terrasse de l'étape
function route(g, neige) { // 1 : de la neige autour de l'étape seulement ; 2 : partout
  const p = new Path2D(ROUTE), n = bruit(5), r = alea(9), c = toile([0, 0, L, H], g.e), t = (w, k, a = 1, x = 0, y = 0) => { c.save(); c.translate(x, y); c.globalAlpha = a; c.strokeStyle = k; c.lineWidth = w; c.stroke(p); c.restore(); };
  c.filter = `blur(${2 * g.e}px)`; t(24, '#5a3c1c', 0.4, 1, 3); c.filter = 'none'; t(19, '#5e4226', 0.9); t(17, '#eed7a6');
  if (neige) pixels(c, (x, y, s) => (s[3] > 0.98 ? [...mele(s, '#e9eef2', neige > 1 ? 1 : lisse(4, 60, y) * lisse(H - 4, H - 60, y)), s[3]] : null));
  pixels(c, (x, y, s) => (s[3] > 0.98 ? [...mele(mele(s, '#8a6434', 0.42 * borne(fbm(n, x / 8, y / 6, 4) + 0.12)), '#fffaf0', 0.5 * borne(fbm(n, x / 5 + 40, y / 4, 3))), s[3]] : null)); pose(g, c.canvas, 0, 0);
  ombre(g, 100, 144, 44, 15, 0.5, 5); const d = toile([0, 0, L, H], g.e); d.fillStyle = '#7c6a50'; d.beginPath(); d.ellipse(98, 139, 41, 18, 0, 0, 7); d.fill(); d.fillStyle = neige ? '#f4f7f9' : '#e2cda0'; d.beginPath(); d.ellipse(98, 134, 41, 18, 0, 0, 7); d.fill();
  pixels(d, (x, y, s) => { if (s[3] < 0.5) return null; const a = Math.atan2((y - 134) / 18, (x - 98) / 41), R = Math.hypot((x - 98) / 41, (y - 134) / 18), sec = Math.abs(Math.sin(a * 6 + (R > 0.62 ? 0.26 : 0))), joint = lisse(0.09, 0, sec * R) + lisse(0.035, 0, Math.abs(R - 0.62)) + lisse(0.03, 0, Math.abs(R - 0.97)); return [...mele(mele(s, '#7a5c34', 0.36 * borne(fbm(n, x / 6, y / 4, 4) + 0.2)), '#4a3420', borne(joint) * 0.55), s[3]]; }); pose(g, d.canvas, 0, 0);
  for (let i = 0; i < 6; i++) pierre(g, [58, 140, 128, 226, 292, 252][i] + r() * 6, [96, 158, 60, 186, 214, 232][i], 5 + r() * 4, { seed: i + 2, mousse: 0.4 });
}
const herbes = (g, seed, cs, k = 150) => { const r = alea(seed); for (let i = 0; i < k; i++) { const x = r() * L, y = 60 + r() * 170; if (Math.hypot((x - 98) / 46, (y - 136) / 24) < 1) continue; brin(g, x, y, -1.57 + (r() - 0.5) * 1.1, 2.5 + r() * 4, 0.7, rampe(cs, r()), 0, 0.7); } };
const ALEA = (r, a, b) => a + r() * (b - a);
// Le fond de montagnes, différent à chaque graine ; bas : hauteur libre pour la ville
function chaine(g, seed, C = [AZUR, JADE]) {
  const r = alea(seed * 7 + 1), pics = (n, x0, x1, h0, h1, l0, l1) => Array.from({ length: n }, (_, i) => [x0 + (i + ALEA(r, 0.2, 0.8)) * (x1 - x0) / n, ALEA(r, h0, h1), ALEA(r, l0, l1)]);
  mont(g, 120, pics(4, 0, L, 58, 104, 46, 78), C[0], { seed: seed + 1, a: 0.6, perte: 0.3 }); brume(g, 108, 20, 0.9, seed);
  mont(g, 146, pics(2, -30, 90, 66, 116, 42, 68), C[1], { seed: seed + 2 }); mont(g, 134, pics(2, 250, 420, 76, 124, 42, 66), C[seed % 2], { seed: seed + 3 });
}
const avant = (g, seed, C) => { const r = alea(seed * 5 + 2); mont(g, 236, [[ALEA(r, -20, 20), ALEA(r, 30, 44), 62], [80, 22, 64]], C[0], { seed: seed + 5, perte: 0.6 }); mont(g, 240, [[ALEA(r, 360, 400), ALEA(r, 62, 92), 62], [316, 34, 48], [196, 16, 50]], C[1], { seed: seed + 6, perte: 0.6 }); };

// Une ville : son dessin sans le ciel, les bords effacés, posé dans la vallée
async function ville(id, seed) {
  const g = toile([0, 0, L, H], E), svg = VILLES_DESSINS[id]().replace(/<g data-peint="(ciel|soleil|etoiles|nuage)"[^>]*\/>/g, ''), c = await peinsVille(svg), n = bruit(seed + 9);
  chaine(g, seed); brume(g, 128, 26, 0.95, seed + 3);
  const v = toile([0, 0, L, H], E), [X, Y, W, HH] = [128, -6, 262, 160]; v.drawImage(c, X, Y, W, HH);
  pixels(v, (x, y, s) => (s[3] ? [s[0], s[1], s[2], s[3] * lisse(0, 34, x - X + 15 * fbm(n, x / 14, y / 20, 3)) * lisse(0, 20, X + W - x + 8 * n(y / 14, 3)) * lisse(-2, 26, Y + HH - y + 13 * fbm(n, x / 22, y / 9, 3))] : null));
  pose(g, v.canvas, 0, 0); avant(g, seed, seed % 2 ? [JADE, AZUR] : [AZUR, JADE]); bords(g);
  route(g, id === 'travail' ? 1 : 0); herbes(g, seed, ['#2f5a34', '#5a8a48', '#a8b86a']);
  await image(g, `hd/pin-${id === 'travail' ? 'hiver' : 'ete'}`, 296, 152, 96, { miroir: seed % 2 }); await image(g, `hd/${['rue', 'osmanthe', 'erable', 'rue'][seed % 4]}-${id === 'travail' ? 'hiver' : 'ete'}`, -12, 58, 62);
  return g.canvas;
}
// Les saisons des niveaux HSK : quatre tronçons chacune
const SAISON = { 3: ['printemps', [AZUR, JADE], 'cerisier'], 4: ['ete', [JADE, AZUR], 'osmanthe'], 5: ['automne', [ROUX, JADE], 'erable'], 6: ['hiver', [NEIGE, NEIGE], 'prunier'] };
const HAMEAU = [
  async (g, n, s) => { eau(g, 78, 146); await image(g, `hd/bati-pavillon${n}`, 250, 26, 104); await image(g, 'hd/bati-pont', 142, 70, 116); },
  async (g, n) => { await image(g, `hd/maison-simiao${n}`, 208, 12, 156); await image(g, `hd/bati-pagode${n}`, 340, 6, 44); },
  async (g, n) => { await image(g, `hd/cascade${n}`, 306, 6, 60).catch(() => {}); await image(g, `hd/bati-paifang${n}`, 168, 40, 112); await image(g, `hd/bati-louchuang${n}`, 284, 42, 90); },
  async (g, n) => { eau(g, 84, 148, '#6aa6a4', 8); await image(g, `hd/bati-shuixie${n}`, 186, 36, 126); await image(g, `hd/bati-portelune${n}`, 306, 46, 76); },
];
async function saison(hsk, k) {
  const g = toile([0, 0, L, H], E), [s, C, arbre] = SAISON[hsk], n = hsk === 6 ? '-neige' : '', seed = hsk * 10 + k;
  chaine(g, seed, C); brume(g, 126, 30, 0.95, seed + 3); await HAMEAU[k](g, n, s); avant(g, seed, C); bords(g); route(g, hsk === 6 ? 2 : 0);
  herbes(g, seed, hsk === 5 ? ['#7a5a24', '#b58a3a', '#e2c270'] : hsk === 6 ? ['#8a98a0', '#c0ccd2', '#ffffff'] : ['#2f5a34', '#5a8a48', '#a8c46a']);
  await image(g, `hd/${arbre}-${s}`, k % 2 ? 296 : 288, 138, 104, { miroir: k % 2 }); await image(g, `hd/${k % 2 ? 'pin' : arbre}-${s}`, -26, 40, 84);
  return g.canvas;
}
export const ROULEAU = {};
Object.keys(VILLES_DESSINS).forEach((id, i) => { ROULEAU[`rouleau/${id}`] = [() => ville(id, i + 1), 0.6, 0.6]; });
for (const h of [3, 4, 5, 6]) for (const k of [0, 1, 2, 3]) ROULEAU[`rouleau/hsk${h}-${k}`] = [() => saison(h, k), 0.6, 0.6];
// Ce qui bouge sur le rouleau, chacun sur fond transparent (css/style.css, .rl-…) : la brume, les rides de l'eau, la grue (corps et aile), et la tache d'encre par laquelle les couleurs se répandent
const seul = (z, e, f) => () => { const g = toile(z, e); f(g); return g.canvas; };
Object.assign(ROULEAU, {
  'rouleau/v-brume': [seul([0, 0, 260, 64], 2, g => { const n = bruit(12); pixels(g, (x, y) => { const b = lisse(0, 70, x) * lisse(260, 190, x) * lisse(0, 26, y + 10 * n(x / 30, 2)) * lisse(64, 34, y + 8 * n(x / 24, 5)); return b <= 0 ? null : [246, 236, 212, 0.85 * b * borne(0.55 + 0.75 * fbm(n, x / 44, y / 12, 4))]; }); }), 0.6, 0.7],
  'rouleau/v-rides': [seul([0, 0, 220, 44], 3, g => { const n = bruit(4), r = alea(6); for (let i = 0; i < 46; i++) { const x = 14 + r() * 180, y = 3 + r() * 38, w = 7 + r() * 17, b = lisse(0, 34, x) * lisse(220, 180, x + w); g.strokeStyle = i % 3 ? `rgba(255,255,255,${0.8 * b})` : `rgba(28,74,92,${0.5 * b})`; g.lineWidth = 0.7 + r() * 0.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + 2.4 * n(i, 3), x + w, y); g.stroke(); } }), 0.7, 0.8],
  'rouleau/v-grue': [seul([0, 0, 72, 30], 4, g => vol(g, [0, 0, 72, 30], p => { p.trait('M50 16L70 20', 1, '#2a2622', { eff: [0.02, 0.3] }); p.trait('M50 15L69 17', 1, '#2a2622', { eff: [0.02, 0.3] }); p.piece('M22 13q12-5 24-1q8 1 11 4q-12 6-24 4q-9-1-11-7z', { m: 'peau', c: ['#ffffff', '#dfe3e2'], R: 6 }); p.trait('M27 15Q17 15 9 10', 2.6, '#26221f', { eff: [0.02, 0.02] }); p.piece('M12 8q-5-3-7 0q-1 3 3 4q4 0 4-4z', { m: 'peau', c: '#ffffff', R: 3 }); p.trait('M5 9.5L0.8 9', 1.1, '#6a5a3a', { eff: [0.02, 0.4] }); p.piece('M6 7.6q2-1.8 4 0q-2 1-4 0z', { m: 'laque', c: '#c8281e', R: 1 }); p.piece('M50 13q8 0 11 4q-7 2-12-1z', { m: 'peau', c: '#26221f', R: 2 }); })), 0.8, 0.9],
  'rouleau/v-aile': [seul([0, 0, 40, 40], 4, g => vol(g, [0, 0, 40, 40], p => { p.piece('M6 38q-4-20 8-36q6 0 10 5q6 4 9 12q3 8 1 13q-12 8-28 6z', { m: 'peau', c: ['#ffffff', '#dce1e2'], R: 6, alb: q => { q.fillStyle = '#26221f'; q.beginPath(); q.moveTo(12, 0); q.quadraticCurveTo(16, 8, 28, 24); q.lineTo(38, 34); q.lineTo(38, 0); q.fill(); q.strokeStyle = 'rgba(90,100,104,.5)'; q.lineWidth = 0.7; for (let i = 0; i < 6; i++) { q.beginPath(); q.moveTo(7 + i * 2, 36); q.lineTo(14 + i * 4, 8 + i * 4); q.stroke(); } } }); })), 0.8, 0.9],
  'rouleau/v-encre': [seul([-60, -60, 120, 120], 4, g => { const n = bruit(21); pixels(g, (x, y) => { const a = Math.atan2(y, x), R = Math.hypot(x, y), b = 40 + 9 * n(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5) + 5 * n(Math.cos(a) * 5 + 9, Math.sin(a) * 5) + 5 * fbm(n, x / 9, y / 9, 3); return R > b + 9 ? null : [0, 0, 0, lisse(b + 9, b - 7, R)]; }); }), 0.6, 0.8],
});
