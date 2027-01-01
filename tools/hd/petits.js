// Les petits dessins : ceux de la carte de Chine (js/views/carte.js ; Bao et la barque du pêcheur existent déjà), le corps du lion qui danse (js/fx.js)
import { Peintre, mele } from './matiere.js';
import { ell, rond } from './decors.js';
import { gongbi } from './gongbi.js';
import { LAQ, BOIS, BLEU, ENCRE, ln, rp, nuage, T, tourne, vagues } from './icones.js';

const C = ['#e0a860', '#8a5224'], POIL = ['#6e5444', '#241610'];
const chameau = (p, x, c) => p.dans(q => q.translate(x, 0), () => {
  for (const [a, b, k] of [[36, 33, 1], [62, 65, 1], [30, 31, 0], [57, 54, 0]]) p.piece(Peintre.tube(`M${a} 58Q${a + 2} 70 ${b} 84`, 4, 2.2).d, { m: 'poil', c: k ? [mele(C[0], '#3a1c0c', 0.3), C[1]] : C, R: 3, sens: () => [0, 1] });
  p.piece(Peintre.tube('M66 54Q82 58 79 42Q77 32 84 29', 5.4, 3.6).d, { m: 'poil', c: C, R: 4, sens: () => [0.3, 1] });
  p.piece('M24 58Q20 46 30 44Q32 31 38 31T46 43Q50 31 56 31T64 45Q72 48 70 60Q62 68 46 67T24 58z', { m: 'poil', c: C, R: 9, sens: () => [-0.6, 1], long: 2.4 });
  p.piece('M80 24Q84 20 92 26Q98 28 97 33Q90 36 82 34Q78 30 80 24z', { m: 'poil', c: C, R: 4, sens: () => [1, 0.4] }); rp(p.g, ell(87, 27.6, 1.2, 1.2), ENCRE);
  p.piece('M38 42Q47 48 56 42L60 62Q47 69 34 62z', { m: 'soie', c, R: 4, alb: q => { nuage(q, 47, 55, 0.8); ln(q, 'M34 60Q47 67 60 60', '#f4cf72', 1.6); } });
  p.piece(rond(36, 35, 22, 8, 3.4), { m: 'soie', c: ['#f8dc9c', '#b8742c'], R: 3 }); T(p, 'M44 34v10M51 34v10', '#8e1810', 1.4);
});
const voile = (p, d, lattes, c) => p.piece(d, { m: 'lin', c, R: 5, alb: q => lattes.forEach(l => ln(q, l, '#5a1c0c', 1.3, 0.8)) });
const peins = {
  'carte/chameaux': [[0, 14, 232, 78], 1.3, p => { p.piece('M2 89Q60 79 116 85T230 88Q116 98 2 89z', { m: 'papier', c: ['#eecb88', '#c08a44'], R: 3, ombre: 0, cerne: 0.2 }); chameau(p, -16, BLEU); chameau(p, 58, ['#58a078', '#22583e']); chameau(p, 132, LAQ); }],
  'carte/yak': [[4, 10, 92, 66], 2, p => {
    for (const x of [28, 40, 62, 72]) p.piece(rond(x, 54, 7, 20, 2), { m: 'poil', c: POIL, R: 3, sens: () => [0, 1] });
    p.piece('M8 40Q4 52 9 62Q13 54 13 42z', { m: 'poil', c: ['#f0e6d4', '#a89880'], R: 3, sens: () => [0, 1], long: 4 });
    p.piece('M10 40Q14 22 36 24Q46 14 60 20Q78 22 80 40Q80 54 76 64Q70 58 64 67Q56 60 48 68Q40 60 32 67Q26 60 16 64Q10 54 10 40z', { m: 'poil', c: POIL, R: 12, sens: (x, y) => [(x - 46) * 0.12, 6], long: 5 });
    p.piece('M72 28Q84 24 90 34Q94 46 88 52Q80 54 76 46Q70 38 72 28z', { m: 'poil', c: POIL, R: 6, sens: () => [0.5, 1], long: 3 }); p.piece(ell(88, 49, 4.6, 3.6), { m: 'peau', c: ['#d8c4ac', '#8a7460'], R: 3 }); rp(p.g, ell(84, 37, 1.3, 1.3), '#fff4dc'); rp(p.g, ell(84.3, 37.2, 0.8, 0.8), '#120a06');
    for (const d of ['M76 29Q68 20 75 12', 'M84 28Q94 22 90 12']) p.piece(Peintre.tube(d, 2.4, 0.5).d, { m: 'corne', c: ['#fff4d8', '#a88a5c'], R: 2 });
    p.piece('M34 24Q46 30 58 21L62 44Q48 52 32 46z', { m: 'soie', c: LAQ, R: 4, alb: q => { nuage(q, 47, 37, 0.9); ln(q, 'M32 43Q48 49 62 41', '#f4cf72', 2); } });
  }],
  'carte/jonque': [[0, 2, 96, 84], 2, p => {
    T(p, 'M44 4V62M74 24V62', '#5a3418', 2);
    voile(p, 'M43 6Q20 22 18 54L48 57Q56 30 43 6z', ['M36 17L49 19', 'M28 27L51.6 30', 'M22 38L51.8 42', 'M19 48L50 51'], ['#e8643c', '#9a2c14']); voile(p, 'M73 24Q60 36 60 56L80 57Q83 38 73 24z', ['M67 33L78.6 35', 'M62 44L81 46'], ['#f09a50', '#b05018']);
    p.piece('M4 54Q24 62 50 60T94 50Q90 68 80 76H20Q8 68 4 54z', { m: 'bois', c: BOIS, R: 6, alb: q => { ln(q, 'M7 60Q28 67 52 65T91 57', '#f4cf72', 1.4); ln(q, 'M12 67Q32 72 52 70T86 65', '#3a180c', 0.7); } }); p.piece(rond(78, 42, 13, 12, 2), { m: 'bois', c: ['#b8683c', '#5c2414'], R: 2 }); rp(p.g, rond(82, 46, 5, 5, 1), '#f8d080');
    p.piece('M1 79Q10 68 24 74T48 74T72 74T95 79Q48 94 1 79z', { m: 'laque', c: ['#62b0d0', '#1e5c8a'], R: 3, ombre: 0, alb: q => vagues(q, 0, 80, 96, 2, 6, '#dcf0f4', 0.8) });
  }],
  // Le costume du lion : dos de soie rouge, écailles brodées d'or, franges de laine ; une patte de Bao en pantalon orange
  'lion-corps': [[0, 8, 190, 78], 2.6, p => {
    p.piece('M12 60Q-4 54 4 34Q10 46 18 48z', { m: 'poil', c: ['#fffaf0', '#e0b060'], R: 4, sens: () => [-0.5, -1], long: 5 });
    p.piece('M6 66Q4 30 50 24Q100 14 150 24Q186 32 188 62L189 72Q98 82 5 73z', { m: 'soie', c: ['#f04a34', '#9a1610'], R: 16, alb: q => {
      for (let y = 26, j = 0; y < 74; y += 8, j++) for (let x = (j % 2) * 8; x < 196; x += 16) { ln(q, `M${x - 8} ${y}a8 8 0 0 0 16 0`, '#8e1810', 2.2, 0.6); ln(q, `M${x - 8} ${y - 0.8}a8 8 0 0 0 16 0`, '#f8cc58', 1.5); ln(q, `M${x - 4.4} ${y - 1}a4.4 4.4 0 0 0 8.8 0`, '#f8cc58', 0.7, 0.8); }
      for (const [x, y, c] of [[40, 42, '#3f9a78'], [82, 36, '#4a86c4'], [124, 37, '#3f9a78'], [162, 46, '#4a86c4']]) { rp(q, ell(x, y, 8, 8), '#f8dc9c'); rp(q, ell(x, y, 6.6, 6.6), c); nuage(q, x, y, 0.5, '#fff0c8', 1.4, 1); } } });
    const frange = (d, l, c, n, sens) => { const o = document.createElementNS('http://www.w3.org/2000/svg', 'path'); o.setAttribute('d', d); const L = o.getTotalLength(); for (let i = 0; i <= n; i++) { const a = o.getPointAtLength(L * i / n); p.piece(`M${a.x - 2.6} ${a.y}q2.6-2 5.2 0l${1 + (i % 3) * 0.4} ${l * sens}q-3.4 1.6-6.8 0z`, { m: 'poil', c, R: 2, sens: () => [0, sens], long: 3, ombre: 0.3 }); } };
    frange('M5 70Q98 80 189 69', 9, ['#ffe08a', '#d8902c'], 44, 1); p.piece(Peintre.tube('M5 69.5Q98 79 189 68.5', 2, 2).d, { m: 'or', c: ['#f8d878', '#b8741c'], R: 2 });
    frange('M18 33Q95 5 178 36', 8, ['#ffffff', '#e8d8b8'], 34, -1); p.piece(Peintre.tube('M18 33Q95 8 178 36', 2.2, 2.2).d, { m: 'soie', c: ['#4a9a86', '#1d5148'], R: 2 });
  }],
  'lion-patte': [[-2, 58, 18, 38], 2.6, p => {
    p.piece('M0 62Q6.5 58 13 62L12.6 78H.4z', { m: 'soie', c: ['#f8a83c', '#c05c14'], R: 5, alb: q => nuage(q, 6.5, 69, 0.45, '#ffe6a0', 1.2, 0.9) }); p.piece('M1 77h11v10H1z', { m: 'poil', c: ['#4a4040', '#181212'], R: 4, sens: () => [0, 1] });
    p.piece('M-1.4 90Q-1 84.6 6.5 85Q14.6 85 14.6 91Q10 94.6 5 94.4Q-1 94 -1.4 90z', { m: 'poil', c: ['#4a4040', '#181212'], R: 4, sens: () => [1, 0.3] }); p.piece(rond(-0.6, 75.4, 14.2, 3.4, 1.6), { m: 'or', c: ['#f8d878', '#b8741c'], R: 1.6 });
  }],
  'carte/rizieres': [[0, 12, 120, 68], 1.7, p => { const t = [['#a8c85c', '#5c8a34'], ['#c4d870', '#74a03c'], ['#8cbc58', '#447a34'], ['#d8e07c', '#90b048'], ['#a4cc64', '#548c38']];
    [[60, 46, 30], [60, 54, 38], [60, 62, 46], [60, 70, 54], [60, 78, 60]].forEach(([x, y, w], i) => p.piece(`M${x - w} ${y}Q${x - w * 0.5} ${y - 26 + i * 2} ${x + (i % 2 ? 8 : -8)} ${y - 24 + i * 2}T${x + w} ${y}Q${x} ${y + 8} ${x - w} ${y}z`, { m: 'papier', c: t[i], R: 3, ombre: 0.4, alb: q => { for (let j = 0; j < 30; j++) ln(q, `M${x - w + j * w / 15} ${y - 2 - (j * 7) % 15}l.6-2.6`, '#3c6a24', 0.7, 0.6); } }));
    for (const [d, w] of [['M36 42Q58 32 82 40', 1.8], ['M28 51Q60 40 92 50', 2], ['M22 60Q58 50 98 59', 2.2], ['M14 69Q60 58 106 68', 2.4]]) { T(p, d, '#3c7a9c', w + 0.9); T(p, d, '#d8f0f8', w); } }],
};
const grue = async () => {
  const [aile, aile2, corps] = await Promise.all(['aile', 'aile2', 'corps'].map(async n => { const i = new Image(); i.src = `/art/hd/b/grue-${n}.webp`; await i.decode(); return i; })), p = new Peintre([0, 0, 120, 74], 2), g = p.g;
  const met = (i, x, y, l, a, k = 1) => tourne(p, x, y, a, () => { g.scale(k, 1); g.drawImage(i, -l / 2, -l * i.height / i.width, l, l * i.height / i.width); });
  met(aile2, 66, 50, 42, 0.5); g.drawImage(corps, 4, 40, 104, 104 * corps.height / corps.width); met(aile, 62, 56, 34, -0.1);
  return gongbi(p.c, { t: 1, bord: 0.7 });
};
export const PETITS = { 'carte/grue': [grue, 0.8, 0.85], ...Object.fromEntries(Object.entries(peins).map(([n, [cadre, s, f]]) => [n, [() => { const p = new Peintre(cadre, s); f(p); return gongbi(p.c, { t: 1 }); }, 0.8, 0.85]])) };
