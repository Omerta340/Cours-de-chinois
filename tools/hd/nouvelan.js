// Le grand Nouvel An : la façade aux 22 portes (js/views/nouvelan.js) et l'étal de fête posé dans la rue du village.
import { toile, pixels, bruit, fbm, borne, lisse, rampe, css, mele, calque2 } from './peintre.js';
import { TUILES, toit, bois } from './batis.js';
import { vol, rond, ell, hanzi } from './decors.js';

const LAQUE = ['#4c0c0a', '#8a1a13', '#c02c1e', '#dd4a34', '#ffb090'], VERT = ['#0c3230', '#155049', '#25786a', '#5cb09a', '#c4ead8'], OR = '#f0b53a';
const or = (p, d, R = 2, o = {}) => p.piece(d, { m: 'or', c: OR, R, cerne: 0.4, ...o });
const police = () => document.fonts.load('40px WenKai', '福年货春');

const lampion = (g, x, y, r, fil = 8) => vol(g, [x - r - 4, y - r - fil - 4, 2 * r + 8, 2 * r + fil + r * 1.4 + 10], p => {
  p.trait(`M${x} ${y - r - fil}V${y - r * 0.8}`, 0.7, '#7a1a12', { eff: [0, 0] });
  for (const d of [-2, -1, 0, 1, 2]) p.trait(`M${x + d * 0.4} ${y + r * 0.9}q${d * 0.4} ${r * 0.5} ${d * 0.9} ${r * 1.1}`, 0.6, '#d23a24', { eff: [0, 0.2] });
  p.piece(ell(x, y, r, r * 0.84), { m: 'soie', c: ['#ff6a44', '#e23a26', '#a5170f'], R: r * 0.8, cerne: 0.4, alb: q => { q.strokeStyle = 'rgba(255,205,130,.55)'; q.lineWidth = r * 0.05; for (const k of [0.25, 0.55, 0.82]) { q.beginPath(); q.ellipse(x, y, r * k, r * 0.84, 0, 0, 7); q.stroke(); } } });
  for (const s of [-1, 1]) or(p, rond(x - r * 0.4, y + s * r * 0.8 - r * 0.11, r * 0.8, r * 0.22, r * 0.08), 1.4);
});
const petards = (g, x, y, n) => vol(g, [x - 8, y - 6, 16, n * 5 + 14], p => {
  p.trait(`M${x} ${y - 5}V${y + n * 5}`, 0.6, '#8a2016', { eff: [0, 0] });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const Y = y + i * 5; p.piece(`M${x} ${Y}l${s * 5} 2.4l${-s * 1.2} 2.6l${-s * 4.6} -2.2z`, { m: 'papier', c: ['#f0533a', '#a8170f'], R: 1.4, cerne: 0.5 }); }
  or(p, ell(x, y - 4, 2.2, 2.2), 1.2);
});
const losange = (g, x, y, r) => { vol(g, [x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4], p => { p.piece(`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}z`, { m: 'papier', c: ['#e8412c', '#b81d14'], R: 2, cerne: 0.5 }); }); g.strokeStyle = '#f0b53a'; g.lineWidth = r * 0.06; g.stroke(new Path2D(`M${x} ${y - r * 0.82}L${x + r * 0.82} ${y}L${x} ${y + r * 0.82}L${x - r * 0.82} ${y}z`)); hanzi(g, '福', x, y, r * 0.95, '#ffd257'); };

/* ---------- Une porte de la façade : 100 × 124, la vignette d'un jour ---------- */
const cadre = g => { bois(g, 2, 6, 11, 114, VERT, { rond: true, vert: true }); bois(g, 87, 6, 11, 114, VERT, { rond: true, vert: true, seed: 4 }); bois(g, 0, 0, 100, 12, VERT, { seed: 7 }); vol(g, [0, 0, 100, 124], p => { for (const x of [18, 39, 61, 82]) or(p, ell(x, 6, 2.6, 2.6), 1.6); }); bois(g, 0, 118, 100, 6, ['#5a564e', '#86806f', '#b2ab97', '#d6cfbb', '#f0ebdc'], { seed: 9 }); };
const vantail = (g, x, w, s) => {
  bois(g, x, 12, w, 106, LAQUE, { vert: true, seed: 3 + x });
  vol(g, [x, 12, w, 106], p => {
    for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) or(p, ell(x + w * (0.2 + 0.3 * i), 24 + j * 16.4 + (j > 2 ? 2 : 0), w * 0.075, 2.5), 2, { ombre: 0.6 });
    const X = s < 0 ? x + w - 5.5 : x + 5.5; or(p, ell(X, 65, 4.6, 5.2), 2.6); p.trait(`M${X - 3.4} 67a3.4 4.6 0 1 0 6.8 0`, 1.5, '#b9801c', { eff: [0, 0] });
  });
};
export const porte = () => { const g = toile([0, 0, 100, 124], 2.4); vantail(g, 13, 36.6, -1); vantail(g, 50.4, 36.6, 1); g.fillStyle = 'rgba(30,4,2,.75)'; g.fillRect(49.4, 12, 1.2, 106); calque2(g, [10, 8, 80, 24], c => { c.fillStyle = 'rgba(20,4,2,.55)'; c.fillRect(13, 10, 74, 6); }, 3); cadre(g); return g.canvas; };
export const porteOuverte = () => {
  const g = toile([0, 0, 100, 124], 2.4), n = bruit(5);
  pixels(g, (x, y) => { if (x < 12 || x > 88 || y < 10 || y > 119) return null; const d = Math.hypot((x - 50) / 40, (y - 62) / 56); return [...rampe(['#fffbe6', '#ffeab0', '#f8c869', '#dc8a3c', '#a8501f'].map(c => c), borne(d * 0.82 + 0.06 * fbm(n, x / 14, y / 14, 3))), 1]; });
  vantail(g, 13, 9, -1); vantail(g, 78, 9, 1); // les battants, rabattus contre le mur
  calque2(g, [10, 8, 80, 24], c => { c.fillStyle = 'rgba(60,20,4,.5)'; c.fillRect(13, 10, 74, 5); }, 3); cadre(g); return g.canvas;
};
// Le toit de la façade, sa poutre peinte et ses lampions : 440 × 122
export const toitFete = async () => {
  await police(); const g = toile([0, 0, 440, 122], 2.4);
  toit(g, { x: 220, y: 66, w: 216, r: 176, h: 50, cs: TUILES.or, l: 12, pas: 5.4, seed: 4 });
  bois(g, 16, 68, 408, 18, VERT, { seed: 3 }); bois(g, 16, 85, 408, 5, LAQUE, { seed: 5 });
  vol(g, [16, 66, 408, 24], p => { for (let i = 0; i < 17; i++) or(p, i % 2 ? ell(28 + i * 24, 77, 4.4, 4.4) : rond(20 + i * 24, 74, 16, 6, 3), 2); });
  bois(g, 160, 58, 120, 34, LAQUE, { seed: 8 }); vol(g, [156, 54, 128, 42], p => p.piece('M160 58h120v34h-120zM164 62v26h112v-26z', { m: 'or', c: OR, R: 2, cerne: 0.5 })); hanzi(g, '新年快乐', 220, 75.5, 22, '#ffd257');
  for (const [x, r] of [[44, 13], [96, 11], [140, 10], [300, 10], [344, 11], [396, 13]]) lampion(g, x, 104, r, 4);
  return g.canvas;
};
/* ---------- L'étal de fête : couplets, lampions, pétards, mandarines ---------- */
export const etalFete = async () => {
  await police(); const g = toile([-60, -100, 120, 102], 3), MANDARINE = ['#ffb84a', '#f0841e', '#b84e0c'];
  calque2(g, [-60, -8, 120, 12], c => { c.fillStyle = 'rgba(30,18,20,.4)'; c.beginPath(); c.ellipse(0, -1, 52, 2.6, 0, 0, 7); c.fill(); }, 1.6);
  bois(g, -48, -84, 4.4, 83, LAQUE, { rond: true, vert: true }); bois(g, 43.6, -84, 4.4, 83, LAQUE, { rond: true, vert: true, seed: 5 }); bois(g, -44, -70, 88, 42, ['#5a1410', '#7a1f17', '#94291d', '#a83626', '#c05a40'], { seed: 6, vert: true });
  // Au mur du fond : les couplets à vendre et les 福
  for (const [x, t] of [[-36, '春满乾坤'], [36, '福满人间']]) { vol(g, [x - 7, -70, 14, 42], p => p.piece(rond(x - 5, -69, 10, 39, 0.6), { m: 'papier', c: ['#f0482f', '#c4241a'], R: 1.4, cerne: 0.5 })); hanzi(g, t, x, -49.5, 8, '#ffd257', { vert: true }); }
  losange(g, -16, -52, 11); losange(g, 16, -52, 11); petards(g, 0, -64, 6);
  // L'auvent, à festons
  vol(g, [-60, -100, 120, 34], p => {
    p.piece('M-48 -97H48L57 -78H-57Z', { m: 'soie', c: ['#ff6c4c', '#d63322', '#96160f'], R: 7, cerne: 0.6, alb: q => { q.strokeStyle = 'rgba(255,205,96,.8)'; q.lineWidth = 1.2; for (let i = -4; i <= 4; i++) { q.beginPath(); q.moveTo(i * 10.6, -97); q.lineTo(i * 12.7, -78); q.stroke(); } } });
    for (let i = 0; i < 9; i++) p.piece(`M${-57 + i * 12.67} -78.4h12.67q-1.6 8.4 -6.33 8.4q-4.7 0 -6.34 -8.4z`, { m: 'soie', c: i % 2 ? ['#ffe08a', '#e0a02c'] : ['#f0523a', '#a81a12'], R: 2.6, cerne: 0.5 });
    or(p, rond(-50, -99.4, 100, 3.2, 1.4), 1.5);
  });
  for (const x of [-51, 51]) lampion(g, x, -58, 6.4, 6);
  // Le comptoir : drap rouge brodé, corbeilles de mandarines, enveloppes, boîtes
  bois(g, -52, -30, 104, 4.4, ['#3a2113', '#6b4226', '#99673d', '#c99a66', '#efcf9f'], { seed: 8 });
  vol(g, [-54, -28, 108, 28], p => { p.piece('M-50 -26H50L51.5 -2Q40 -4 30 -2T10 -2T-10 -2T-30 -2T-51.5 -2Z', { m: 'soie', c: ['#e8472f', '#bb2418', '#7e110c'], R: 5, cerne: 0.6 }); p.trait('M-50 -6.4H50', 1.1, '#f0b53a', { eff: [0, 0] }); });
  hanzi(g, '年货', 0, -15.4, 13, '#ffd257');
  vol(g, [-54, -46, 108, 20], p => {
    for (const x of [-34, 34]) { for (const [dx, dy] of [[-7, -3.6], [0, -3.8], [7, -3.6], [-3.6, -8.4], [3.6, -8.4], [0, -12.8]]) p.piece(ell(x + dx, -31.4 + dy, 3.7, 3.4), { m: 'peau', c: MANDARINE, R: 3.4, cerne: 0.5 }); p.piece(`M${x - 13} -33.4H${x + 13}L${x + 10} -29H${x - 10}Z`, { m: 'bois', c: ['#d8a860', '#8a5a26'], R: 2, cerne: 0.6 }); p.trait(`M${x} -46q2 -3 5 -2.6`, 1.2, '#3f8a3c'); }
    for (const [x, a] of [[-13, -1], [-6, 0.5], [1.5, -0.4], [9, 1], [15, -0.5]]) p.piece(`M${x - 3} ${-38 + a}h6v8h-6z`, { m: 'papier', c: ['#f0482f', '#b81d14'], R: 1.2, cerne: 0.5 });
  });
  return g.canvas;
};
/* ---------- Quatre vignettes de jours, absentes des dessins de l'app ---------- */
const vignette = f => () => { const g = toile([0, 0, 100, 100], 2); calque2(g, [0, 80, 100, 20], c => { c.fillStyle = 'rgba(60,24,10,.35)'; c.beginPath(); c.ellipse(50, 90, 36, 4, 0, 0, 7); c.fill(); }, 2); vol(g, [0, 0, 100, 100], f); return g.canvas; };
const JAUNE = ['#fff6d8', '#f0cf86', '#b9853a'];
export const JOURS_PEINTS = {
  // Les bonbons de malt, en forme de melon, roulés dans le sésame
  tang: vignette(p => { for (const [x, y, r] of [[30, 72, 17], [70, 73, 17], [50, 76, 18], [40, 50, 15], [62, 51, 15], [51, 32, 13]]) { p.piece(ell(x, y, r, r * 0.86), { m: 'peau', c: JAUNE, R: r, cerne: 0.7, alb: q => { q.strokeStyle = 'rgba(150,96,30,.45)'; q.lineWidth = 1; for (const k of [-0.6, -0.2, 0.2, 0.6]) { q.beginPath(); q.ellipse(x, y, Math.abs(r * k), r * 0.86, 0, k < 0 ? 1.57 : -1.57, k < 0 ? 4.71 : 1.57); q.stroke(); } q.fillStyle = '#6b4a22'; for (let i = 0; i < 16; i++) { q.beginPath(); q.ellipse(x + Math.cos(i * 2.4) * r * 0.75 * Math.sqrt(i / 16), y + Math.sin(i * 2.4) * r * 0.62 * Math.sqrt(i / 16), 1, 0.6, i, 0, 7); q.fill(); } } }); } }),
  // Une fleur de papier rouge et ses ciseaux
  ciseaux: vignette(p => {
    let d = ''; for (let i = 0; i < 8; i++) { const a = i * 0.7854, c = Math.cos(a), s = Math.sin(a), u = Math.cos(a + 0.3927), v = Math.sin(a + 0.3927), P = (k, X, Y) => `${(42 + X * k).toFixed(1)} ${(46 + Y * k).toFixed(1)}`; d += `M${P(8, c, s)}Q${P(30, Math.cos(a - 0.36), Math.sin(a - 0.36))} ${P(37, c, s)}Q${P(30, Math.cos(a + 0.36), Math.sin(a + 0.36))} ${P(8, c, s)}zM${P(15, u, v)}L${P(24, u, v)}L${P(20, Math.cos(a + 0.55), Math.sin(a + 0.55))}z`; }
    p.piece(`${d}${ell(42, 46, 13, 13)}`, { m: 'papier', c: ['#f0452c', '#c0241a'], R: 2, cerne: 0.5 }); p.piece(ell(42, 46, 5, 5), { m: 'papier', c: ['#ffe9c8', '#f0d09a'], R: 1, cerne: 0.4 });
    const trou = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;
    for (const d of ['M50 46L72 70L78 75L74 79L68 74z', 'M42 62L70 68L77 71L75 77L68 74z']) p.piece(d, { m: 'or', c: ['#f4f8fb', '#a9b6c2', '#59636e'], R: 2, cerne: 0.7 });
    for (const [x, y] of [[84, 72], [77, 84]]) p.piece(`${ell(x, y, 8, 8)}${trou(x, y, 4.8)}`, { m: 'or', c: ['#5a6068', '#1c2025'], R: 1.6, cerne: 0.6 });
  }),
  // Trois lingots d'or
  lingot: vignette(p => { for (const [x, y, k] of [[28, 78, 0.8], [72, 78, 0.8], [50, 66, 1.15]]) { const f = (a, b) => `${(x + a * k).toFixed(1)} ${(y + b * k).toFixed(1)}`; p.piece(`M${f(-30, -16)}Q${f(-24, 12)} ${f(0, 12)}T${f(30, -16)}Q${f(18, -4)} ${f(0, -4)}T${f(-30, -16)}z`, { m: 'or', c: ['#ffe27a', '#e6a21c', '#9a5a10'], R: 8 * k, cerne: 0.7 }); p.piece(`M${f(-17, -5)}Q${f(-15, -22)} ${f(0, -23)}T${f(17, -5)}Q${f(0, 4)} ${f(-17, -5)}z`, { m: 'or', c: ['#fff0a4', '#f2b832', '#b87414'], R: 9 * k, cerne: 0.6 }); } }),
  // Le balai de sorgho, noué de rouge
  balai: vignette(p => {
    p.piece('M66 6l6 3L52 52l-6-3z', { m: 'bois', c: ['#d8a860', '#8a5a26'], R: 3, cerne: 0.7 });
    p.piece('M44 46Q54 44 58 54Q64 72 52 92Q34 94 14 82Q22 58 44 46z', { m: 'bois', c: ['#f0cf86', '#c48f3e', '#7a4c1c'], R: 10, cerne: 0.7, alb: q => { q.strokeStyle = 'rgba(96,54,16,.55)'; q.lineWidth = 0.7; for (let i = 0; i < 26; i++) { const t = i / 25; q.beginPath(); q.moveTo(45 + t * 12, 48 + t * 4); q.quadraticCurveTo(26 + t * 34, 64 + t * 6, 14 + t * 39, 83 + t * 10); q.stroke(); } } });
    for (const [a, b, c, d] of [[41, 50, 59, 58], [38, 55, 60, 64]]) p.trait(`M${a} ${b}Q${(a + c) / 2 + 2} ${(b + d) / 2 - 1} ${c} ${d}`, 2.6, '#d3301f', { eff: [0, 0] });
  }),
};
