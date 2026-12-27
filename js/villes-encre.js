// Les 16 villes de la route de la série, à l'encre et à l'aquarelle (source des images de art/villes/).
// Chaque dessin montre ce qui fait reconnaître la ville : son monument, son paysage, sa lumière.
// Cadre 360 × 220 ; les clés sont celles des unités (js/villes.js, js/views/carte.js). Images : node tools/build-hd.js --encre villes/
// Les pièces « vif(…) » bougent dans l'app (js/villes-vives.js) ; leurs calques : node tools/build-villes.js
// Les morceaux « peint(…) » (ciel, montagnes, eau, arbres, murs, tours, toits) prennent leur matière dans tools/hd/villes.js.
import { DEFS, PAL, circ, ell, wash, ink, blot } from './art-encre.js';

const { INK } = PAL;
const f1 = n => +n.toFixed(1);
let s0 = 1;
const rnd = () => (s0 = (s0 * 9301 + 49297) % 233280) / 233280;
const rect = (x, y, w, h) => `M${f1(x)} ${f1(y)}h${f1(w)}v${f1(h)}h${f1(-w)}z`;

const peint = (quoi, o) => `<g data-peint="${quoi}" data-o='${JSON.stringify(o)}'/>`;
const terre = (quoi, d, c, o) => peint(quoi, { d, c, ...o });
// ciel : [haut, milieu, bas]
function svg(seed, ciel, body) {
  s0 = seed;
  return `<svg viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg">${DEFS}${peint('ciel', { cs: ciel })}${body}</svg>`;
}
// Pièce mobile : découpée à part (tools/build-villes.js) et animée par js/villes-vives.js ; vide, elle marque seulement la place d'un effet
const vif = (quoi, dessin, o = {}) => `<g data-vif="${quoi}" data-o='${JSON.stringify(o)}'>${dessin}</g>`;
const brume = (y, h, o = {}) => vif('brume', '', { y, h, ...o });
// Lumières du soir : fenêtres [x, y, largeur, hauteur] ou halos [x, y, rayon]
const feux = L => vif('feux', '', { L });
const grille = (x0, x1, y0, y1, dx, dy, w, h) => { const L = []; for (let y = y0; y <= y1; y += dy) for (let x = x0; x <= x1; x += dx) L.push([f1(x), f1(y), w, h]); return L; };
const nuage = (x, y, s = 1, c = '#ffffff') => vif('nuage', peint('nuage', { x, y, s, c }), { s });
const oiseaux = (pts, c = '#3a3430') => vif('oiseau', pts.map(([x, y, s = 1]) => ink(`M${x - 3 * s} ${y - 1.4 * s}q${1.6 * s} ${-0.6 * s} ${3 * s} ${1.4 * s}q${1.4 * s} ${-2 * s} ${3 * s} ${-1.4 * s}`, 0.6, c, 0.8)).join(''), { pts, c });
// Fenêtres en grille (éclairées ou non)
function fenetres(x0, x1, y0, y1, dx, dy, w, h, c, o = 0.85) {
  let d = '';
  for (let y = y0; y <= y1; y += dy) for (let x = x0; x <= x1; x += dx) if (rnd() > 0.12) d += rect(x, y, w, h);
  return `<path d="${d}" fill="${c}" opacity="${o}"/>`;
}
// Toit chinois aux bords relevés : avant-toit en bas (y), faîte en haut
const toit = (x, y, w, h, c) => peint('toit', { x, y, w, h, c });
// Arbres, tours de verre (lum : part des bureaux allumés) et murs de pierre
const arbre = (x, y, s, c = '#5d8a45') => peint('arbre', { x, y, s, c });
const pin = (x, y, s, neige = false) => peint('pin', { x, y, s, neige });
const saule = (x, y, s = 1) => peint('saule', { x, y, s });
const tour = (x, y, w, bas, c, lum = 0, d = rect(x, y, w, bas - y)) => peint('tour', { d, z: [x, y, w, bas - y], c, lum });
const mur = (d, z, c, o) => peint('mur', { d, z, c, ...o });
const eau = (y0, y1, c, reflet = '#ffffff') => peint('eau', { y0, y1, c, reflet });
// Lampions rouges sur un fil
const lampions = (pts, r = 2.6) => pts.map(([x, y]) => vif('lampion', `${wash(ell(x, y, r, r * 1.15), '#d8392b', 0.95, false)}<path d="M${x} ${f1(y - r * 1.15)}v-2M${x} ${f1(y + r * 1.15)}v2" stroke="#e8b04a" stroke-width=".7"/><circle cx="${x}" cy="${y}" r="${f1(r * 0.45)}" fill="#ffd27a" opacity=".6"/>`, { x, y: f1(y - r * 1.15 - 2), r })).join('');

/* ---------- Pékin : le temple du Ciel, la Grande Muraille sur les collines ---------- */
function pekin() {
  const tambour = (cx, y0, y1, w) => `${wash(rect(cx - w / 2, y1, w, y0 - y1), '#b8352a', 0.95)}${[...Array(Math.round(w / 6))].map((_, i) => `<path d="M${f1(cx - w / 2 + 3 + i * 6)} ${y1 + 1}v${y0 - y1 - 2}" stroke="#7d1f16" stroke-width=".8" opacity=".6"/>`).join('')}${blot(rect(cx - w / 2, y1, w, 3), '#2f7a6a', 0.85)}`;
  const toitRond = (cx, y, w, h) => `${blot(`M${cx - w / 2} ${y}Q${cx} ${y + 6} ${cx + w / 2} ${y}L${cx + w * 0.27} ${y - h}Q${cx} ${y - h - 3} ${cx - w * 0.27} ${y - h}z`, '#2d4f93', 0.96)}${ink(`M${cx - w / 2} ${y}Q${cx} ${y + 6} ${cx + w / 2} ${y}`, 0.8, '#c9962e', 0.95)}${[...Array(7)].map((_, i) => ink(`M${f1(cx - w * 0.27 + i * w * 0.09)} ${y - h + 1}L${f1(cx - w / 2 + 3 + i * (w - 6) / 6)} ${y + 2}`, 0.35, '#1d3466', 0.6)).join('')}`;
  return svg(11, ['#8fb6d9', '#cfe0ea', '#f3ead8'], `
    ${nuage(40, 34, 1.1)}${nuage(250, 26, 1.3)}
    ${terre('mont', 'M-5 128L30 104L62 116L96 92L130 112L170 98L210 116L250 94L290 110L330 96L365 108V150H-5z', '#7f9f80', { arbres: { n: 700, t: 1.5, c: '#3f6b50' }, pics: 2 })}
    ${ink('M-5 120L18 108L30 104L44 110L62 116L80 102L96 92L112 104L130 112', 1.6, '#8a5a34', 0.8)}${ink('M250 94L270 104L290 110L310 100L330 96L350 104L365 108', 1.6, '#8a5a34', 0.8)}
    ${[18, 62, 96, 290, 330].map(x => blot(rect(x - 2, x === 96 ? 86 : x === 330 ? 90 : 100, 5, 6), '#8a5a34', 0.85)).join('')}
    ${terre('pre', 'M-5 150C60 136 120 142 180 138C240 134 300 140 365 134V220H-5z', '#7f9a55')}${terre('sol', 'M60 220C90 180 120 150 140 146H220C240 150 270 180 300 220z', '#cdbf9c', { dalles: 1 })}
    ${pin(28, 176, 1.6)}${pin(330, 178, 1.7)}${pin(58, 182, 1.1)}${pin(304, 184, 1.2)}
    <!-- Terrasses de marbre blanc -->
    ${[[150, 196, 188], [124, 188, 180], [100, 180, 172]].map(([w, y0, y1]) => `${wash(rect(180 - w / 2, y1, w, y0 - y1), '#f3efe6', 0.97)}${ink(`M${180 - w / 2} ${y1}H${180 + w / 2}`, 0.6, '#9a8f80', 0.8)}${[...Array(Math.round(w / 8))].map((_, i) => `<path d="M${f1(180 - w / 2 + 4 + i * 8)} ${y1}v-3" stroke="#bdb3a3" stroke-width=".7"/>`).join('')}`).join('')}
    ${tambour(180, 172, 150, 66)}${toitRond(180, 150, 100, 18)}
    ${tambour(180, 132, 120, 54)}${toitRond(180, 120, 80, 15)}
    ${tambour(180, 105, 95, 42)}${toitRond(180, 95, 62, 22)}
    ${wash(circ(180, 69, 3.4), '#d6a93a', 0.98, false)}<path d="M180 72v-1" stroke="#a87a1a"/>
    ${ink('M168 172v-8h24v8', 0.6, '#7d1f16', 0.7)}
    ${terre('sol', 'M-5 220V202C80 199 140 204 200 201C260 199 320 202 365 200V220z', '#c9bb9a', { dalles: 1 })}
    ${oiseaux([[110, 60], [122, 54, 0.8], [250, 70, 0.9]])}${vif('pigeons', '', { x: 180, y: 74, rx: 120, ry: 20 })}
    ${feux([[180, 160, 34], [180, 126, 26], [180, 100, 22], [172, 165, 16, 7]])}
  `);
}

/* ---------- Tianjin : l'« Œil de Tianjin » sur le pont, la rivière Hai, les villas des Cinq Avenues ---------- */
function tianjin() {
  const cx = 196, cy = 92, R = 62;
  let cabines = '', roue = ink(circ(cx, cy, R), 1.6, '#6c7a96') + ink(circ(cx, cy, R - 5), 0.6, '#8a97b0', 0.8);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    roue += `<path d="M${cx} ${cy}L${f1(x)} ${f1(y)}" stroke="#8a97b0" stroke-width=".45" opacity=".8"/>`;
    cabines += vif('cabine', wash(ell(f1(x), f1(y + 2.6), 2.6, 3), ['#e86a5a', '#f2b84b', '#5aa6c8', '#8fc06a'][i % 4], 0.95, false), { cx, cy, R, a, h: 2.6 });
  }
  return svg(12, ['#7d9fd0', '#c5d6ea', '#f6e3c8'], `
    ${nuage(30, 40)}${nuage(280, 30, 1.2)}
    ${[[6, 130, 34, 30], [44, 120, 30, 40], [300, 126, 30, 34], [334, 116, 30, 44]].map(([x, y, w, h]) => `${wash(rect(x, y, w, h), '#efe0c8', 0.95)}${blot(`M${x - 3} ${y}L${x + w / 2} ${y - 14}L${x + w + 3} ${y}z`, '#9b4a36', 0.9)}${fenetres(x + 4, x + w - 7, y + 6, y + h - 9, 8, 10, 3.4, 5, '#5a6a80')}`).join('')}
    ${mur('M-5 150H365V161H-5z', [-5, 150, 370, 11], '#c9bca2', { as: 3, bl: 7 })}
    ${vif('roue', roue, { cx, cy })}${cabines}
    ${ink(`M${cx} ${cy}L${cx - 34} 152M${cx} ${cy}L${cx + 34} 152`, 2.2, '#5a6680')}${wash(circ(cx, cy, 5), '#f2e8d8', 1)}
    <!-- Le pont Yongle -->
    ${wash('M70 152H322V160H70z', '#e9e1d2', 0.98)}${ink('M70 152H322', 0.9, INK, 0.7)}
    ${[110, 160, 232, 282].map(x => ink(`M${x - 18} 160Q${x} 140 ${x + 18} 160`, 1, '#7a7a86', 0.8)).join('')}
    ${eau(160, 220, '#6f93b2', '#f6e3c8', 16)}
    ${vif('bateau', `${ink('M40 196l26 0l-4 5h-20z', 1, '#3a3a46', 0.85)}${wash(rect(46, 190, 12, 6), '#f3ecdf', 0.95)}`, { v: 3.2, y: 201, feu: [52, 193] })}
    ${oiseaux([[90, 52], [104, 46, 0.8], [300, 70]])}
    ${feux([...[[6, 130, 34, 30], [44, 120, 30, 40], [300, 126, 30, 34], [334, 116, 30, 44]].flatMap(([x, y, w, h]) => grille(x + 4, x + w - 7, y + 6, y + h - 9, 8, 10, 3.4, 5)), ...[84, 112, 140, 168, 196, 224, 252, 280, 308].map(x => [x, 151, 7])])}
  `);
}

/* ---------- Nankin : la muraille des Ming, la montagne Pourpre et le mausolée de Sun Yat-sen, les platanes ---------- */
function nankin() {
  return svg(13, ['#9cb4d4', '#d9dfe6', '#f1e8d6'], `
    ${nuage(60, 30, 1.2)}${nuage(260, 40)}
    ${terre('mont', 'M-5 120C40 96 80 70 140 58C190 50 240 64 290 86C320 98 345 108 365 116V150H-5z', '#8b78ab', { arbres: { n: 1100, t: 1.7, c: '#5b5a86' }, h: 90, plis: 17 })}
    <!-- Mausolée : escalier blanc, salle aux tuiles bleues -->
    ${wash('M178 112L186 78H194L202 112z', '#f4f1ea', 0.95)}${[...Array(8)].map((_, i) => `<path d="M${f1(180 + i * 0.6)} ${f1(108 - i * 4)}h${f1(20 - i * 1.2)}" stroke="#c9c1b3" stroke-width=".6"/>`).join('')}
    ${wash(rect(176, 66, 28, 12), '#f4f1ea', 0.98)}${toit(190, 66, 36, 8, '#2f5d8f')}
    ${blot(rect(186, 70, 8, 8), '#2f3a46', 0.8)}
    <!-- La muraille et sa porte -->
    ${mur('M-5 120H365V170H-5z', [-5, 120, 370, 50], '#a39e94', { as: 6, bl: 10 })}
    ${[...Array(46)].map((_, i) => blot(rect(-4 + i * 8, 114, 5, 6), '#8d877c', 0.95)).join('')}
    ${ink('M-5 120H365', 0.8, INK, 0.6)}
    ${blot('M156 170V146Q180 118 204 146V170z', '#2f2b28', 0.9)}${ink('M152 170V145Q180 112 208 145V170', 1, '#5a544c', 0.8)}
    ${blot('M80 170V156Q92 142 104 156V170zM256 170V156Q268 142 280 156V170z', '#2f2b28', 0.85)}
    ${terre('sol', 'M-5 170H365V220H-5z', '#cbbf9f', { dalles: 1 })}
    ${[16, 70, 120, 240, 292, 346].map((x, i) => vif('arbre', arbre(x, 214, 2.5 + (i % 2) * 0.3, '#6f9a4a'), { y: 214 })).join('')}
    ${oiseaux([[100, 50], [114, 44, 0.8]])}${vif('feuilles', '', { c: ['#d9a441', '#c8812c', '#9aa64a'] })}
    ${feux([[190, 74, 20], [188, 71, 4, 6], [180, 156, 26], [92, 162, 13], [268, 162, 13]])}
  `);
}

/* ---------- Suzhou : canal, maisons blanches aux tuiles noires, pont en dos d'âne, porte de lune ---------- */
function suzhou() {
  const maison = (x, y, w, h, flip = false) => `${wash(rect(x, y, w, h), '#f7f3ea', 0.98)}${''}${toit(x + w / 2, y + 1, w + 2, 10, '#4a505a')}
    ${blot(rect(x + w * 0.25, y + h * 0.35, w * 0.16, h * 0.3) + rect(x + w * (flip ? 0.6 : 0.62), y + h * 0.35, w * 0.16, h * 0.3), '#3a3a3e', 0.85)}
    ${blot(`M${x + w - 6} ${y - 6}l5 -6l3 2l-4 6z`, '#3a3a3e', 0.9)}`;
  return svg(14, ['#a8c6dc', '#dbe7e6', '#f3ecdb'], `
    ${nuage(270, 30, 1.2)}${nuage(30, 26)}
    ${terre('mont', 'M-5 110C40 100 90 104 140 96C200 88 260 98 365 92V140H-5z', '#8fb09a', { arbres: { n: 900, t: 2, c: '#4d7a5a' }, pics: 2 })}
    ${maison(-2, 98, 52, 36)}${maison(54, 104, 40, 30, true)}${maison(266, 100, 48, 34)}${maison(318, 94, 46, 40, true)}
    <!-- Mur et porte de lune -->
    ${wash(rect(96, 106, 60, 30), '#f7f3ea', 0.98)}${toit(126, 107, 62, 7, '#4a505a')}
    ${wash(circ(126, 122, 12), '#7fae6a', 0.9)}${ink(circ(126, 122, 12), 1, '#6a6a6e', 0.8)}${wash(ell(126, 118, 6, 7), '#e98fa0', 0.6, false)}
    <!-- Le pont -->
    ${wash('M150 138C180 104 230 104 262 138H252C230 116 184 116 160 138z', '#cfc8b8', 0.98)}${ink('M150 138C180 104 230 104 262 138M160 138C184 116 230 116 252 138', 0.9, '#6e675c', 0.85)}
    ${eau(138, 220, '#7fa7a8', '#f3ecdb', 14)}
    <!-- Barque à toit noir -->
    ${vif('bateau', `${blot('M110 186Q140 196 176 186L172 192Q140 200 114 192z', '#5a4636', 0.92)}${blot('M126 186Q140 176 158 186z', '#2f2f34', 0.9)}${ink('M174 186l18 -22', 1, '#5a4636')}`, { v: -2.4, y: 195, feu: [124, 183] })}
    ${vif('saule', saule(338, 176, 1.1), { y: 176 })}${vif('saule', saule(22, 180, 0.9), { y: 180 })}
    ${oiseaux([[200, 56], [212, 50, 0.8]])}
    ${feux([...[[-2, 98, 52, 36], [54, 104, 40, 30], [266, 100, 48, 34], [318, 94, 46, 40]].flatMap(([x, y, w, h]) => [[x + w * 0.25, y + h * 0.35, w * 0.16, h * 0.3], [x + w * 0.61, y + h * 0.35, w * 0.16, h * 0.3]].map(q => q.map(f1))), [126, 120, 16]])}
  `);
}

/* ---------- Shanghai : le Bund au premier plan, Pudong et ses tours au coucher du soleil ---------- */
function shanghai() {
  const perle = (x, b) => `${ink(`M${x - 7} ${b}L${x - 2} ${b - 70}M${x + 7} ${b}L${x + 2} ${b - 70}M${x} ${b}V${b - 128}`, 1.6, '#6b4a5a', 0.9)}
    ${wash(circ(x, b - 52, 9), '#d1547a', 0.95)}${wash(circ(x, b - 98, 6.5), '#d1547a', 0.95)}${wash(circ(x, b - 116, 2.6), '#d1547a', 0.95)}
    ${blot(`M${x - 2} ${b - 61}h4v-31h-4z`, '#7d6a7a', 0.8)}${ink(`M${x} ${b - 128}v-16`, 0.8, '#6b4a5a')}`;
  return svg(15, ['#7c6fa8', '#e9a58f', '#f7d7a6', '#f3e6cf'], `
    ${peint('soleil', { x: 296, y: 88, r: 14, c: '#f6b060' })}
    
    ${[[90, 110, 14], [106, 120, 10], [206, 116, 14], [250, 104, 16], [270, 122, 12], [290, 112, 14], [312, 126, 18], [338, 118, 14], [70, 124, 14]].map(([x, top, w]) => tour(x, top, w, 152, '#8c8fb2', 0.14)).join('')}
    ${tour(118, 50, 21, 152, '#8d7fa4', 0.12, 'M118 152L121 66L126 62L128 50L131 62L136 66L139 152z')}${ink('M128 50v-12', 0.8, '#5a4a62')}
    ${tour(182, 46, 21, 152, '#7f90b8', 0.12, 'M182 152L184 46H200L203 152zM187 52h10l-2 9h-6z')}${tour(150, 16, 21, 152, '#7488b4', 0.1, 'M150 152L152 40Q156 24 160 16Q166 26 168 40L171 152z')}
    ${perle(232, 152)}
    ${eau(150, 186, '#7189a9', '#f7d7a6', 16)}
    ${vif('bateau', `${blot('M196 176h40l-5 6h-31z', '#3a3040', 0.9)}${wash(rect(204, 168, 20, 8), '#f3e6cf', 0.95)}${blot('M206 170h3v3h-3zM212 170h3v3h-3zM218 170h3v3h-3z', '#e0a040', 0.9)}`, { v: 3.4, y: 182, feu: [214, 171] })}
    ${mur('M-5 220V170H24V160H44V168H60V150H74V138L80 132L86 138V150H100V164H122V172H150V220z', [-5, 132, 155, 88], '#d8c3a0', { as: 4.4, bl: 9, patine: 0.2 })}
    ${wash('M100 164L111 146L122 164z', '#3f8f6e', 0.95)}
    ${wash(circ(80, 144, 3.4), '#f8f2e6', 1, false)}${ink(`${circ(80, 144, 3.4)}M80 144v-2.2M80 144h1.8`, 0.45, INK)}
    ${fenetres(4, 140, 178, 206, 9, 10, 3, 5, '#5a4a3c')}
    ${ink('M-5 170H24V160H44V168H60V150H74V138L80 132L86 138V150H100V164H122V172H150', 0.9, INK, 0.7)}
    ${terre('sol', 'M150 220V196H365V220z', '#c9b28c', { dalles: 1 })}
    ${[[160, 214], [178, 212], [196, 215]].map(([x, y]) => arbre(x, y, 1.15, '#4f7a3a')).join('')}
    ${[...Array(8)].map((_, i) => `<circle cx="${160 + i * 26}" cy="196" r="2.4" fill="#f4c66a" opacity=".9"/>${ink(`M${160 + i * 26} 198v14`, 0.7, '#3a3040')}`).join('')}
    ${oiseaux([[60, 58], [74, 52, 0.8], [84, 60, 0.7]])}${vif('balises', '', { L: [[232, 8], [128, 38], [160, 16]] })}
    ${feux([...[...Array(8)].map((_, i) => [160 + i * 26, 196, 8]), ...grille(4, 140, 178, 206, 9, 10, 3, 5)])}
  `);
}

/* ---------- Hangzhou : le lac de l'Ouest, la pagode Leifeng, le pont brisé, les lotus ---------- */
function hangzhou() {
  const etages = [[0, 30], [1, 27], [2, 24], [3, 21], [4, 18]];
  const pagode = etages.map(([i, w]) => `${wash(rect(250 - w / 2 + 3, 106 - i * 13 - 9, w - 6, 9), '#c8913a', 0.95)}${blot(rect(250 - 2, 106 - i * 13 - 7, 4, 5), '#6b3a1a', 0.85)}${toit(250, 106 - i * 13 - 9, w + 2, 4, '#7a3a22')}`).join('');
  return svg(16, ['#b9cfe0', '#e4ecec', '#f6efe0'], `
    ${nuage(60, 34)}${nuage(170, 24, 0.9)}
    ${terre('mont', 'M-5 104C30 84 70 78 110 90C140 80 170 76 200 86C230 70 270 66 300 80C325 74 345 80 365 88V120H-5z', '#8fb0b0', { pics: 7 })}
    ${brume(100, 14, { v: 2.2, a: 0.5 })}
    ${terre('mont', 'M-5 112C40 100 90 104 130 108C180 98 210 96 230 104C260 90 290 94 320 104L365 100V126H-5z', '#6f9a7c', { arbres: { n: 1500, t: 2, c: '#355f48' }, pics: 2, h: 60 })}
    ${ink('M88 84v-14', 0.7, '#5a6a5e', 0.8)}
    ${terre('mont', 'M212 118C226 99 272 97 288 118z', '#5f8a60', { arbres: { n: 700, t: 2.6, c: '#2f5a40' }, pics: 1, h: 70, plis: 6 })}
    ${pagode}${ink('M250 40v-8', 1, '#7a3a22')}
    ${eau(116, 220, '#9fc0c4', '#ffffff', 16)}
    <!-- Le pont brisé -->
    ${wash('M20 124C46 112 80 112 104 124H96C80 118 46 118 28 124z', '#e9e3d6', 0.98)}${ink('M20 124C46 112 80 112 104 124', 0.8, '#7a7468', 0.8)}
    <!-- Barque -->
    ${vif('bateau', `${blot('M168 150Q186 156 206 150L202 154Q186 158 172 154z', '#5a4636', 0.9)}${ink('M196 150l10 -14', 0.8, '#5a4636')}`, { v: -1.8, y: 157, feu: [174, 148] })}
    <!-- Lotus au premier plan -->
    ${[[30, 196, 16], [70, 206, 12], [120, 200, 14], [290, 202, 15], [334, 192, 17], [250, 210, 11]].map(([x, y, r]) => vif('nenuphar', `${wash(ell(x, y, r, r * 0.42), '#5f9a54', 0.88)}${ink(`M${x} ${y}l${r * 0.6} ${-r * 0.1}`, 0.5, '#3f6a3a', 0.7)}`)).join('')}
    ${[[52, 184], [306, 182], [146, 190]].map(([x, y]) => vif('tige', `${ink(`M${x} ${y + 16}V${y}`, 0.9, '#4f7a3a')}${wash(`M${x} ${y - 9}c-6 3-7 8-4 11c2 2 6 2 8 0c3-3 2-8-4-11z`, '#ef9db0', 0.9)}${wash(`M${x} ${y - 6}c-2 2-2 5 0 7c2-2 2-5 0-7z`, '#f8d3dc', 0.9, false)}`, { y: y + 16 })).join('')}
    ${vif('saule', saule(346, 150, 1.2), { y: 150 })}
    ${oiseaux([[130, 60], [142, 54, 0.8]])}${vif('libellule', '', { L: [[62, 178], [296, 174]] })}
    ${feux([...[0, 1, 2, 3, 4].flatMap(i => [[248, 99 - i * 13, 4, 5], [250, 101 - i * 13, 13]]), [250, 74, 44]])}
  `);
}

/* ---------- Hong Kong : la baie Victoria, les tours de Central, le pic, une jonque aux voiles rouges ---------- */
function hongkong() {
  const tours = [[20, 102, 16], [38, 92, 14], [56, 110, 18], [104, 76, 14], [122, 96, 14], [182, 98, 16], [200, 84, 12], [218, 104, 18], [256, 96, 14], [274, 110, 16], [300, 100, 14], [322, 112, 18], [344, 104, 16]];
  return svg(17, ['#33406e', '#6d6fa0', '#e7a29a', '#f2cfa6'], `
    ${terre('mont', 'M-5 120C30 80 70 62 110 66C150 70 170 50 210 46C260 42 300 70 365 84V150H-5z', '#4a6470', { arbres: { n: 1300, t: 2, c: '#27443f' }, h: 110, plis: 16 })}
    ${tours.map(([x, top, w]) => tour(x, top, w, 150, '#59658c', 0.3)).join('')}
    <!-- Two IFC -->
    ${tour(76, 30, 20, 150, '#6f7ca6', 0.42, 'M76 150V44L80 36L82 30H90L92 36L96 44V150z')}
    <!-- Bank of China : facettes en triangle -->
    ${tour(146, 22, 20, 150, '#7a8ab0', 0.16, 'M146 150V60L158 30L162 22L166 30V150z')}${ink('M146 60L166 90M166 60L146 90M146 90L166 120M166 90L146 120M146 120L166 150M166 120L146 150M158 30L166 60', 0.7, '#e8eef8', 0.85)}${ink('M162 22v-12M159 18v-6', 0.7, '#cfd6e6')}
    ${tour(234, 60, 18, 150, '#6a75a0', 0.42, 'M234 150V70L240 60H248L252 70V150z')}${ink('M244 60v-16', 0.8, '#cfd6e6')}
    ${eau(150, 220, '#3f5f86', '#ffd98a', 22)}
    <!-- Jonque aux voiles rouges -->
    ${vif('bateau', `${blot('M60 196Q90 204 122 196L118 202Q90 208 64 202z', '#3a2a22', 0.95)}
    ${[[74, 30], [94, 38], [112, 26]].map(([x, h]) => `${ink(`M${x} 196V${196 - h}`, 0.9, '#3a2a22')}${wash(`M${x} ${196 - h + 2}C${x + 12} ${196 - h + 6} ${x + 14} ${190 - h / 2} ${x + 12} 192H${x}z`, '#d6452e', 0.95)}${[1, 2, 3].map(k => `<path d="M${x} ${f1(196 - h + k * h / 4)}h${f1(12 + k)}" stroke="#8a2a1a" stroke-width=".5"/>`).join('')}`).join('')}`, { v: 2.6, y: 203, feu: [66, 194] })}
    <!-- Le Star Ferry -->
    ${vif('bateau', `${blot('M250 184h50l-4 6h-42z', '#2f6a4a', 0.95)}${wash(rect(256, 176, 38, 8), '#f3ecdf', 0.98)}${blot(rect(260, 178, 30, 3), '#2f6a4a', 0.8)}`, { v: -4, y: 190, feu: [275, 180] })}${vif('balises', '', { L: [[162, 9], [244, 44], [86, 29]] })}
  `);
}

/* ---------- Canton : la tour de Canton, la rivière des Perles, les maisons à arcades, le kapokier rouge ---------- */
function canton() {
  let treillis = '';
  for (let i = 0; i <= 14; i++) {
    const y = 150 - i * 8, w = 14 - 8 * Math.sin((i / 14) * Math.PI) * 0.9 + (i > 10 ? -1 : 0);
    treillis += `<path d="M${f1(196 - w)} ${y}L${f1(196 + w)} ${y - 8}M${f1(196 + w)} ${y}L${f1(196 - w)} ${y - 8}" stroke="#d2709a" stroke-width=".8" opacity=".9"/>`;
  }
  return svg(18, ['#5a6aa6', '#c98fb2', '#f4c7a2', '#f5e2c4'], `
    ${terre('mont', 'M-5 140C40 128 90 132 140 128C200 124 260 132 365 126V150H-5z', '#8a80ac', { pics: 4 })}
    ${[[110, 96, 16], [128, 108, 12], [240, 92, 18], [262, 104, 14], [290, 112, 16], [320, 100, 14], [76, 114, 16]].map(([x, top, w]) => tour(x, top, w, 150, '#7f7fae', 0.3)).join('')}
    ${wash('M181 150Q188 100 184 38H208Q204 100 211 150z', '#e7a0bf', 0.35, false)}${treillis}
    ${ink('M181 150Q188 100 184 38M211 150Q204 100 208 38', 1.1, '#b24f7d', 0.9)}${ink('M196 38V6', 1.2, '#b24f7d')}${wash(ell(196, 38, 12, 3), '#e7a0bf', 0.9)}${vif('led', '', { d: 'M181 150Q188 100 184 38H208Q204 100 211 150z', y0: 38, y1: 150 })}
    ${eau(150, 176, '#6c7ea8', '#ffd2a6', 14)}
    <!-- Maisons à arcades (骑楼) -->
    ${mur('M-5 220V170H365V220z', [-5, 170, 370, 50], '#e6c7a0', { as: 3.6, bl: 9, patine: 0.2 })}
    ${[...Array(10)].map((_, i) => `${blot(`M${f1(4 + i * 36)} 220V200Q${f1(16 + i * 36)} 186 ${f1(28 + i * 36)} 200V220z`, '#7a4a32', 0.85)}${blot(rect(8 + i * 36, 176, 8, 10) + rect(20 + i * 36, 176, 8, 10), '#6a8aa6', 0.8)}`).join('')}
    ${ink('M-5 170H365M-5 190H365', 1, '#9a6a4a', 0.7)}
    ${blot('M-5 166H365V171H-5z', '#b8553a', 0.85)}
    <!-- Kapokier en fleurs -->
    ${ink('M332 170c-2-16 2-30-4-46M330 140c8-6 14-8 22-8M328 130c-8-4-14-10-18-18', 2.2, '#4a3626')}
    ${[[322, 112], [312, 116], [352, 130], [344, 124], [338, 112], [326, 102], [316, 106]].map(([x, y]) => wash(circ(x, y, 3.2), '#e2402c', 0.95, false)).join('')}
    ${oiseaux([[60, 60], [72, 54, 0.8]])}${vif('petales', '', { x: 330, y: 114, c: ['#e2402c', '#f0705a'] })}${vif('balises', '', { L: [[196, 6]] })}
    ${feux([...Array(10)].flatMap((_, i) => [[8 + i * 36, 176, 8, 10], [20 + i * 36, 176, 8, 10], [16 + i * 36, 208, 15]]))}
  `);
}

/* ---------- Guilin : la colline en trompe d'éléphant, les pics de la rivière Li, le pêcheur aux cormorans ---------- */
function guilin() {
  const pics = L => L.map(([x, w, h]) => `M${x - w} 164C${x - w * 0.8} ${160 - h * 0.6} ${x - w * 0.5} ${160 - h} ${x} ${160 - h}C${x + w * 0.5} ${160 - h} ${x + w * 0.8} ${160 - h * 0.6} ${x + w} 164z`).join('');
  return svg(19, ['#c7d6dc', '#e6ece6', '#eef0e4'], `
    ${terre('mont', pics([[40, 26, 92], [110, 22, 104], [180, 28, 86], [250, 24, 100], [320, 30, 90]]), '#9fbcc0', { plis: 8, pics: 4, h: 92 })}
    ${brume(128, 26, { v: 2.6, a: 0.75 })}
    ${terre('mont', pics([[10, 26, 70], [80, 22, 80], [150, 30, 66], [214, 24, 78], [350, 22, 60]]), '#5f9078', { plis: 8, pics: 3, h: 96, relief: 0.95, arbres: { n: 2200, t: 2.4, c: '#2c5c48' } })}
    <!-- Colline en trompe d'éléphant -->
    ${terre('mont', 'M200 164C200 130 214 112 240 108C266 104 290 112 300 130C306 142 306 152 304 164z', '#5f8a58', { trou: 'M262 166C262 146 266 136 276 138C284 140 290 150 290 166z', plis: 6, pics: 1, h: 150, relief: 1, arbres: { n: 900, t: 3, c: '#2c5230' } })}
    ${brume(156, 14, { v: -3.2, a: 0.6 })}
    ${eau(160, 220, '#8fb4b0', '#ffffff', 16)}
    <!-- Radeau de bambou, pêcheur au chapeau conique, cormorans -->
    ${vif('bateau', `${blot('M70 192H150L146 198H74z', '#a88a54', 0.95)}${[...Array(7)].map((_, i) => `<path d="M${74 + i * 11} 192v6" stroke="#7a6034" stroke-width=".6"/>`).join('')}
    ${ink('M108 192v-14', 2.4, '#3a4a5a')}${wash(circ(108, 175, 3), '#e9c9a6', 0.95)}${blot('M98 174L108 166L118 174z', '#c9a25a', 0.95)}
    ${ink('M110 182l26 -16', 0.9, '#5a4630')}
    ${[[84, 190], [132, 190]].map(([x, y]) => blot(`M${x} ${y}c2-5 5-6 6-9c1 0 2 1 1 2c-1 3-2 5 1 7z`, '#2a2a2a', 0.9)).join('')}`, { v: 2, y: 198, feu: [142, 184] })}
    ${oiseaux([[170, 70], [182, 64, 0.8], [60, 80, 0.9]])}
  `);
}

/* ---------- Kunming : le lac Dian et ses mouettes, les monts de l'Ouest, l'arche du Cheval d'or, les fleurs ---------- */
function kunming() {
  return svg(20, ['#4f8fd0', '#9ec8ea', '#eaf2f2'], `
    ${nuage(40, 34, 1.3)}${nuage(220, 26, 1.1)}${nuage(300, 50)}
    ${terre('mont', 'M120 124C150 90 180 70 220 64C260 60 300 80 330 100L365 110V130H120z', '#6f9684', { arbres: { n: 1100, t: 2, c: '#35604a' }, h: 80, relief: 0.9 })}
    ${eau(120, 172, '#5f9fca', '#ffffff', 16)}
    <!-- L'arche du Cheval d'or et du Coq de jade -->
    ${[34, 62, 90].map(x => blot(rect(x - 3, 106, 6, 60), '#b8352a', 0.95)).join('')}
    ${wash(rect(30, 112, 64, 10), '#2f7a6a', 0.9)}${wash(rect(40, 115, 44, 4), '#d6a93a', 0.95, false)}
    ${toit(48, 106, 34, 8, '#c9962e', '#7a5512')}${toit(76, 106, 34, 8, '#c9962e', '#7a5512')}${toit(62, 96, 30, 8, '#c9962e', '#7a5512')}
    ${wash(rect(52, 100, 20, 6), '#b8352a', 0.95)}
    <!-- Mouettes rieuses -->
    ${vif('mouette', [[150, 96], [170, 88], [190, 102], [214, 92], [240, 106], [268, 96], [296, 110], [130, 110], [320, 94]].map(([x, y], i) => `${ink(`M${x - 6} ${y - 2}q3 -3 6 1q3 -4 6 -1`, 1.4, '#ffffff', 0.95)}${ink(`M${x - 1} ${y - 1}h2`, 1.2, '#2a2a2a', 0.8)}${i % 3 ? '' : ink(`M${x - 6} ${y - 2}l-1 1M${x + 6} ${y - 2}l1 1`, 0.6, '#2a2a2a', 0.8)}`).join(''), { pts: [[150, 96], [170, 88], [190, 102], [214, 92], [240, 106], [268, 96], [296, 110], [130, 110], [320, 94]] })}
    <!-- Champ de fleurs (la « ville du printemps éternel ») -->
    ${terre('pre', 'M-5 220V168C60 160 140 170 200 164C260 158 320 166 365 162V220z', '#6fa04c', { fleurs: 420, tons: ['#e2402c', '#f2b84b', '#e98fa0', '#c25ab0', '#ffffff'] })}
    ${vif('papillons', '', { L: [[120, 186], [220, 196], [292, 180]] })}
    ${feux([[62, 118, 40], [62, 106, 22]])}
  `);
}

/* ---------- Lhassa : le palais du Potala sur sa colline, l'Himalaya, les drapeaux de prières ---------- */
function lhassa() {
  const fen = (x0, x1, y0, y1, dx, dy, w = 3, h = 4) => {
    let d = '';
    for (let y = y0; y <= y1; y += dy) for (let x = x0; x <= x1; x += dx) d += `M${x} ${y}h${w}l.6 ${h}h${-w - 1.2}z`;
    return blot(d, '#2e221b', 0.85);
  };
  const drapeaux = (x0, y0, x1, y1, sag, n) => {
    const C = ['#2f6fb5', '#f6f2e8', '#c23b22', '#2e8b57', '#e3b23c'];
    let s = ink(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}`, 0.6, '#5a4a3c', 0.8);
    for (let i = 1; i < n; i++) {
      const t = i / n, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1;
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag) + t * t * y1;
      s += `<path d="M${f1(x)} ${f1(y)}h5.5l-.4 6.5h-4.8z" fill="${C[i % 5]}" opacity=".9" stroke="#8a7a6a" stroke-width=".25" transform="rotate(${Math.round(rnd() * 16 - 8)} ${f1(x)} ${f1(y)})"/>`;
    }
    return s;
  };
  const toitOr = (x, y, w) => `${blot(`M${x - w / 2 - 3} ${y + 4}q${w / 2 + 3} -2 ${w + 6} 0l-3 -5h${-w}z`, '#c9962e', 0.95)}${ink(`M${x - w / 2 - 3} ${y + 4}q${w / 2 + 3} -2 ${w + 6} 0`, 0.6, '#7a5512')}<path d="M${x} ${y - 1}v-5" stroke="#d6a93a" stroke-width="1.4"/><circle cx="${x}" cy="${y - 7}" r="1.4" fill="#e2b84a"/>`;
  // Escaliers en zigzag : des bandes blanches qui montent en lacets le long de la colline
  const lacets = (pts) => `${ink(pts, 3.2, '#f5efe4', 0.97)}${ink(pts, 0.5, '#8a7360', 0.8)}`;
  return svg(21, ['#5f93c9', '#a9cbe6', '#efe7d8'], `
    ${nuage(250, 38, 1.2)}${nuage(40, 30, 1.1)}
    ${terre('mont', 'M-5 120L30 86L52 100L84 64L110 92L140 74L176 98L206 70L236 94L268 60L300 90L330 76L365 96V140H-5z', '#7f9cc4', { neige: 1.12, h: 78, relief: 1, plis: 15, pics: 8 })}
    ${terre('mont', 'M-5 132L40 110L80 122L130 104L180 118L230 102L280 120L330 106L365 116V210H-5z', '#a39c78', { h: 90, relief: 0.9 })}
    ${terre('roc', 'M22 204C60 170 92 150 130 128C160 112 200 110 232 126C270 146 306 170 342 204z', '#a5835a')}
    ${wash('M70 170L78 126H154L158 170z', '#f5efe4', 0.97)}${wash('M206 170L210 126H286L294 170z', '#f5efe4', 0.97)}
    ${wash('M70 170L74 150L158 150L158 170z', '#e7ddcc', 0.5, false)}${wash('M206 170L208 150L292 150L294 170z', '#e7ddcc', 0.5, false)}
    ${blot('M77 126h78v3.5h-78zM209 126h78v3.5h-78z', '#6a2b1e', 0.9)}
    ${fen(84, 146, 134, 160, 8, 9)}${fen(216, 278, 134, 160, 8, 9)}
    ${wash('M150 152L154 96H210L214 152z', '#9e2f22', 0.95)}${blot('M153 96h58v4h-58z', '#4a1d14', 0.9)}
    ${wash('M154 118h56v5h-56z', '#f5efe4', 0.9, false)}
    ${fen(160, 202, 104, 110, 7, 7, 2.6, 3.4)}${fen(160, 202, 128, 144, 7, 8, 2.6, 3.6)}
    ${toitOr(166, 90, 10)}${toitOr(182, 88, 12)}${toitOr(198, 90, 10)}
    ${lacets('M62 196L120 174L84 172L132 170')}${lacets('M300 198L244 176L282 173L232 170')}
    ${ink('M70 170L78 126H154M206 126H286L294 170M150 152L154 96H210L214 152', 0.9, INK, 0.75)}
    ${terre('sol', 'M-5 220V196C40 192 80 198 120 194C170 190 220 196 260 192C300 190 330 194 365 192V220z', '#c9b48e')}
    ${[[14, 196], [44, 198], [300, 195], [330, 197]].map(([x, y]) => `${wash(rect(x, y - 10, 22, 12), '#f3ede2', 0.95)}${blot(`M${x} ${y - 11}h22v2h-22z`, '#5a2a1a', 0.85)}${blot(rect(x + 5, y - 6, 3, 3) + rect(x + 13, y - 6, 3, 3), '#2e221b', 0.8)}`).join('')}
    ${[[150, 206], [162, 210], [204, 208], [216, 205]].map(([x, y]) => `${wash(ell(x, y - 14, 5, 13), '#6f8f3a', 0.85)}${ink(`M${x} ${y}v-8`, 0.9, '#4a3a2a')}`).join('')}
    ${vif('drapeaux', drapeaux(-4, 150, 64, 182, 6, 12), { x: [-4, 64] })}${vif('drapeaux', drapeaux(296, 184, 364, 150, 6, 12), { x: [296, 364] })}${vif('fumee', '', { L: [[112, 188], [246, 188]] })}
    ${oiseaux([[214, 42], [226, 36, 0.8]])}
    ${feux([...grille(84, 146, 134, 160, 8, 9, 3, 4), ...grille(216, 278, 134, 160, 8, 9, 3, 4), ...grille(160, 202, 104, 110, 7, 7, 2.6, 3.4), ...grille(160, 202, 128, 144, 7, 8, 2.6, 3.6), [182, 92, 34]])}
  `);
}

/* ---------- Chengdu : les pandas géants dans les bambous, les monts du Sichuan dans la brume ---------- */
function chengdu() {
  // Panda assis, vu de face (origine : entre les pattes arrière)
  const panda = (x, y, s, bambouEnMain = false) => { const T = `<g transform="translate(${x} ${y}) scale(${s})">`; return `${T}
    <ellipse cx="0" cy="-14" rx="14" ry="15" fill="#f7f4ee" stroke="${INK}" stroke-width=".7"/>
    ${blot('M-13 -22C-10 -28 10 -28 13 -22C12 -18 8 -17 6 -18C4 -12 2 -8 -2 -8C-4 -10 -6 -14 -6 -18C-8 -17 -12 -18 -13 -22z', '#2a2624', 0.95)}
    ${blot(`${ell(-9, -3, 6.5, 5)}${ell(9, -3, 6.5, 5)}`, '#2a2624', 0.95)}
    </g>${vif('tete', `${T}<circle cx="0" cy="-34" r="11.5" fill="#f7f4ee" stroke="${INK}" stroke-width=".7"/>
    ${blot(`${circ(-8.5, -43, 4)}${circ(8.5, -43, 4)}`, '#2a2624', 0.95)}
    <ellipse cx="-4.6" cy="-35" rx="2.8" ry="3.8" fill="#2a2624" transform="rotate(30 -4.6 -35)"/><ellipse cx="4.6" cy="-35" rx="2.8" ry="3.8" fill="#2a2624" transform="rotate(-30 4.6 -35)"/>
    <circle cx="-4.2" cy="-35.4" r=".9" fill="#fff"/><circle cx="4.2" cy="-35.4" r=".9" fill="#fff"/>
    <path d="M-1.6 -29.6h3.2l-1.6 1.6z" fill="#2a2624"/>${ink('M-1.6 -27q1.6 1.2 3.2 0', 0.5)}
    ${wash(`${circ(-6.5, -29.5, 1.8)}${circ(6.5, -29.5, 1.8)}`, '#e98fa0', 0.45, false)}</g>`, { x, y: y - 23 * s })}
    ${bambouEnMain ? vif('bras', `${T}${ink('M6 -14L20 -46', 1.6, '#5f8f4a')}<path d="M20 -46q6 -3 12 -1q-6 2 -12 1z" fill="#4f8a44"/><path d="M17 -39q6 -4 12 -3q-6 2 -12 3z" fill="#4f8a44"/>${blot(ell(6, -15, 3.4, 2.6), '#2a2624', 0.95)}</g>`, { x: x + 6 * s, y: y - 14 * s }) : ''}`; };
  const bambou = (x, h, l) => peint('bambou', { x, h, l });
  return svg(22, ['#c8d8cc', '#e3ebe0', '#f1efe2'], `
    ${terre('mont', 'M-5 110C40 80 80 70 130 84C170 60 220 54 260 76C300 62 340 70 365 82V140H-5z', '#93b8a8', { h: 74 })}
    ${brume(112, 18, { v: 2.4, a: 0.7 })}
    ${terre('mont', 'M-5 130C50 110 110 112 160 120C220 106 280 108 365 118V160H-5z', '#6f9d78', { arbres: { n: 1700, t: 2.4, c: '#336048' }, pics: 2, h: 70 })}
    ${terre('pre', 'M-5 150C80 140 160 146 240 140C300 136 340 140 365 138V220H-5z', '#7fae58')}
        <!-- Pavillon de thé aux lampions, derrière les bambous -->
    ${wash(rect(86, 120, 56, 26), '#b8352a', 0.9)}${[...Array(6)].map((_, i) => `<path d="M${90 + i * 10} 124v22" stroke="#7d1f16" stroke-width="1.2" opacity=".7"/>`).join('')}${toit(114, 120, 70, 12, '#3a3a3e')}${lampions([[94, 128], [134, 128]], 2.6)}
    ${wash(ell(196, 206, 54, 7), '#7f9f5c', 0.5, false)}
    ${panda(176, 204, 1.6, true)}${panda(232, 206, 1.05)}
    ${[[6, 200], [20, 158], [44, 178], [300, 160], [322, 196], [346, 170], [358, 206]].map(([x, h], i) => vif('bambou', bambou(x, h, i % 3 ? 3.4 : 4.4), { y: 220 })).join('')}
    ${oiseaux([[150, 50], [162, 44, 0.8]])}${vif('papillons', '', { L: [[210, 168], [268, 184]] })}
    ${feux([[114, 134, 34], ...grille(92, 134, 128, 128, 10, 10, 5, 12)])}
  `);
}

/* ---------- Chongqing : Hongyadong la nuit, maisons sur pilotis accrochées à la falaise, le téléphérique sur le Yangzi ---------- */
function chongqing() {
  const etage = (y, w, x0) => `${wash(rect(x0, y, w, 13), '#6a4a3a', 0.95)}${fenetres(x0 + 3, x0 + w - 6, y + 3, y + 8, 7, 6, 4, 5, '#ffcf6a', 0.95)}${toit(x0 + w / 2, y, w + 8, 6, '#3a2a2a', '#1a1414')}`;
  return svg(23, ['#1f2547', '#3b3f6e', '#6a5a7e'], `
    ${peint('etoiles', { n: 40, h: 90 })}
    ${[[200, 60, 18], [222, 44, 16], [246, 70, 20], [272, 50, 14], [292, 66, 18], [318, 40, 16], [340, 62, 20]].map(([x, top, w]) => tour(x, top, w, 160, '#4a5284', 0.3)).join('')}
    <!-- Hongyadong : étages en gradins sur la falaise -->
    ${terre('roc', 'M-5 60C30 70 60 90 90 104C120 118 150 124 170 130V180H-5z', '#54463a')}
    ${etage(70, 50, -2)}${etage(84, 66, 4)}${etage(98, 80, 10)}${etage(112, 96, 16)}${etage(126, 112, 22)}${etage(140, 128, 28)}
    ${[...Array(9)].map((_, i) => ink(`M${40 + i * 14} 154V178`, 1.4, '#5a4030', 0.9)).join('')}
    ${lampions([[40, 82], [70, 96], [100, 110], [130, 124], [156, 138]], 2)}
    ${eau(160, 220, '#2f3a62', '#ffcf6a', 24)}
    <!-- Le téléphérique -->
    ${ink('M150 40L365 130', 0.8, '#c9c9d6', 0.9)}
    ${vif('benne', `${ink('M258 85v6', 0.8, '#c9c9d6')}${wash(rect(250, 91, 18, 12), '#d6452e', 0.98)}${blot(rect(253, 94, 12, 4), '#ffe2a0', 0.9)}`, { x: 258, y: 85, cable: [150, 40, 365, 130] })}
    ${wash('M140 214C200 204 280 210 365 200V220H140z', '#1c2238', 0.9, false)}
  `);
}

/* ---------- Xi'an : la muraille et sa porte, la grande pagode de l'Oie sauvage, l'armée de terre cuite ---------- */
function xian() {
  const soldat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${wash('M-6 0L-5 -16C-5 -20 5 -20 5 -16L6 0z', '#b88a64', 0.98)}${wash(circ(0, -22, 4.2), '#c79a72', 0.98)}${blot('M-3 -26c1-3 5-3 6 0l-1 1h-4z', '#8a6040', 0.95)}${ink('M-5 -12h10M-5 -6h10', 0.5, '#7a5434', 0.8)}${ink('M-6 -14l-3 8M6 -14l3 8', 1.4, '#a87a54')}${ink('M-6 0h12', 0.6, '#7a5434')}</g>`;
  const pagode = [...Array(7)].map((_, i) => { const w = 30 - i * 3, y = 104 - i * 10; return `${wash(rect(70 - w / 2, y - 9, w, 9), '#c9a47a', 0.96)}${blot(rect(68, y - 7, 4, 5), '#5a3a24', 0.85)}${blot(`M${70 - w / 2 - 3} ${y - 9}h${w + 6}l-2 -2h${-w - 2}z`, '#7a5a3a', 0.9)}`; }).join('');
  return svg(24, ['#d7b98a', '#ecd8b4', '#f4ead6'], `
    ${peint('soleil', { x: 300, y: 40, r: 13, c: '#f2b25a' })}
    ${terre('mont', 'M-5 112C60 104 120 108 180 104C240 100 300 106 365 102V130H-5z', '#c09c74', { pics: 9 })}
    ${pagode}${ink('M70 34v-8', 1.2, '#5a3a24')}
    <!-- La muraille et la tour de la porte -->
    ${mur('M-5 120H365V164H-5z', [-5, 120, 370, 44], '#9a8a74', { as: 5, bl: 9 })}${[...Array(46)].map((_, i) => blot(rect(-4 + i * 8, 115, 5, 5), '#847560', 0.95)).join('')}
    ${wash(rect(170, 78, 92, 38), '#b8352a', 0.96)}${[...Array(10)].map((_, i) => `<path d="M${174 + i * 9.4} 84v32" stroke="#7d1f16" stroke-width="1.3" opacity=".7"/>`).join('')}
    ${toit(216, 92, 108, 10, '#4a5a5a')}${wash(rect(180, 66, 72, 18), '#b8352a', 0.96)}${toit(216, 68, 92, 14, '#4a5a5a')}
    ${blot('M204 164V146Q216 132 228 146V164z', '#2f2b28', 0.9)}
    ${lampions([[186, 102], [204, 102], [228, 102], [246, 102]], 2.6)}
    <!-- Les guerriers de terre cuite -->
    ${terre('sol', 'M-5 164H365V220H-5z', '#b8946a')}
    ${[30, 62, 94, 126, 158, 190, 222, 254, 286, 318, 350].map((x, i) => soldat(x, 212, 1.4 - (i % 2) * 0.06)).join('')}
    ${[46, 78, 110, 142, 174, 206, 238, 270, 302, 334].map(x => soldat(x, 184, 0.95)).join('')}
    ${oiseaux([[120, 48], [134, 42, 0.8], [146, 50, 0.7]])}${vif('poussiere', '', { y: 168, h: 46 })}
    ${feux([[216, 100, 40], [216, 154, 22], ...[...Array(7)].map((_, i) => [68, 97 - i * 10, 4, 5]), [70, 70, 34]])}
  `);
}

/* ---------- Luoyang : les grottes de Longmen et le grand Bouddha, la rivière Yi, les pivoines ---------- */
function luoyang() {
  return svg(25, ['#b7cbd8', '#e2e6e0', '#f3ecdc'], `
    ${nuage(280, 28)}
    ${terre('roc', 'M-5 30C60 24 140 28 220 22C280 18 330 24 365 22V152H-5z', '#b49a7c', { pas: 14 })}
    ${[...Array(40)].map(() => { const x = f1(rnd() * 350), y = f1(36 + rnd() * 100); return (x > 130 && x < 230) ? '' : blot(`M${x} ${y}h6v8h-6z`, '#5a4636', 0.55); }).join('')}
    <!-- La grande niche et Vairocana -->
    ${wash('M128 148V62Q180 40 232 62V148z', '#7d6650', 0.85)}
    ${wash('M164 148L160 100Q160 86 180 84Q200 86 200 100L196 148z', '#c9b394', 0.96)}
    ${wash(ell(180, 74, 12, 14), '#d6c2a4', 0.98)}${wash(ell(180, 74, 22, 24), '#e0cfae', 0.35, false)}
    ${blot('M168 66c4-8 20-8 24 0c-6-3-18-3-24 0z', '#6a5440', 0.8)}${ink('M174 74q2 1 4 0M182 74q2 1 4 0M178 82q2 1 4 0', 0.5, '#6a5440', 0.8)}
    ${ink('M166 110q14 10 28 0M164 124q16 8 32 0', 0.5, '#8a7258', 0.8)}
    ${[[142, 148, 9], [218, 148, 9]].map(([x, b, s]) => `${wash(`M${x - s / 2} ${b}L${x - s / 2 + 1} ${b - 30}Q${x} ${b - 38} ${x + s / 2 - 1} ${b - 30}L${x + s / 2} ${b}z`, '#c3ad8e', 0.96)}${wash(circ(x, b - 40, 5), '#cdb898', 0.96)}`).join('')}
    ${eau(150, 184, '#8fb0b8', '#ffffff', 12)}
    <!-- Pivoines -->
    ${terre('pre', 'M-5 220V180C80 176 160 182 240 178C300 176 340 178 365 176V220z', '#5f8f48')}
    ${[[24, 196, 9], [62, 204, 7], [104, 194, 8], [256, 200, 9], [300, 192, 8], [338, 204, 9], [150, 208, 6], [204, 206, 7]].map((f, i) => vif('tige', peint('fleurs', { L: [f], c: [['#e45d7a', '#f19ab0', '#c2304e'][i % 3]] }), { y: f[1] + f[2] })).join('')}${vif('papillons', '', { L: [[84, 184], [226, 190], [318, 182]] })}
    ${oiseaux([[60, 16], [72, 12, 0.8]])}
    ${feux([[180, 118, 60], [180, 76, 30], [142, 128, 18], [218, 128, 18]])}
  `);
}

/* ---------- Harbin : la cathédrale Sainte-Sophie, les palais de glace, la neige ---------- */
function harbin() {
  const glace = (x, w, h, c) => peint('glace', { d: `M${x} 176V${176 - h}h-2L${x + w / 2} ${176 - h - w * 0.9}L${x + w + 2} ${176 - h}h-2V176z`, z: [x, 176 - h - w * 0.9, w, h + w * 0.9], c });
  return svg(26, ['#1c2a5a', '#34508a', '#6f8ec0'], `
    ${peint('etoiles', { n: 70, h: 160 })}
    <!-- Sainte-Sophie : briques rouges, bulbe vert -->
    ${mur(rect(40, 110, 76, 66), [40, 110, 76, 66], '#a8503a', { as: 2.2, bl: 4.5, patine: 0.1 })}${mur(rect(62, 76, 32, 34), [62, 76, 32, 34], '#a8503a', { as: 2.2, bl: 4.5, patine: 0.1 })}
    ${wash('M58 78C58 56 70 44 78 36C86 44 98 56 98 78z', '#3f8f6e', 0.97)}${ink('M78 36v-14M73 27h10', 1.2, '#d6a93a')}
    ${wash('M36 112C36 100 42 94 46 90C50 94 56 100 56 112zM100 112C100 100 106 94 110 90C114 94 120 100 120 112z', '#3f8f6e', 0.95)}
    ${ink('M46 90v-8M110 90v-8', 0.9, '#d6a93a')}
    ${blot('M70 176V150Q78 140 86 150V176z', '#3a2420', 0.9)}${blot(rect(48, 124, 8, 14) + rect(100, 124, 8, 14) + rect(72, 86, 4, 12) + rect(80, 86, 4, 12), '#f2c27a', 0.85)}
    ${ink('M40 110H116M62 76H94', 0.7, '#6a2a1a', 0.8)}
    ${wash('M56 78C64 74 92 74 100 78M34 112h24M98 112h24', '#ffffff', 0.85, false)}
    <!-- Palais de glace -->
    ${glace(150, 18, 70, '#7fd6e6')}${glace(170, 22, 96, '#a4e4f0')}${glace(194, 16, 60, '#f2a7d4')}${glace(212, 28, 110, '#9fd0f6')}${glace(242, 16, 74, '#b7f0d8')}${glace(260, 22, 90, '#f6e2a0')}${glace(284, 18, 64, '#7fd6e6')}${glace(304, 26, 100, '#c7b6f2')}${glace(332, 16, 70, '#a4e4f0')}
    <!-- Neige -->
    ${terre('neige', 'M-5 220V174C60 168 140 176 220 170C280 166 330 172 365 168V220z')}
    ${pin(20, 194, 1.7, true)}${pin(128, 190, 1.2, true)}${vif('neige', '')}
    ${feux([[48, 124, 8, 14], [100, 124, 8, 14], [72, 86, 4, 12], [80, 86, 4, 12]])}
  `);
}

/* ---------- Le choix de la langue : une carte postale par langue (art/langues/*.webp), le monument au centre ---------- */
const pan = (d, c, o = 0.97) => wash(d, c, o);
const cone = (x, y, w, h, c) => `${blot(`M${x - w / 2} ${y}L${x} ${y - h}L${x + w / 2} ${y}Q${x} ${y + w * 0.12} ${x - w / 2} ${y}z`, c, 0.97)}${blot(`M${x - w * 0.32} ${y}L${x} ${y - h}L${x - w * 0.08} ${y + 0.6}z`, '#ffffff', 0.22)}${ink(`M${x} ${y - h}v-${f1(h * 0.16)}`, 0.7, '#5a4632')}`;
const ronde = (x, y, w, bas, c) => `${mur(rect(x - w / 2, y, w, bas - y), [x - w / 2, y, w, bas - y], c, { as: 3, bl: 6, patine: 0.12 })}${blot(rect(x + w * 0.14, y, w * 0.36, bas - y), '#4a4a66', 0.24)}${blot(rect(x - w * 0.42, y, w * 0.2, bas - y), '#ffffff', 0.3)}`;
const trous = (L, c = '#4a4038') => L.map(([x, y, w = 1.6, h = 3.4]) => blot(`M${x - w / 2} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z`, c, 0.85)).join('');

// Paris : la tour Eiffel au-dessus des toits de zinc, la Seine et son bateau
function paris() {
  const l = y => 3 + 33 * ((y - 24) / 136) ** 2.3, bord = (k, ys) => ys.map(y => `${f1(180 + k * l(y))} ${y}`), ys = [160, 146, 132, 118, 104, 90, 76, 62, 48, 36, 24];
  const fut = `M${bord(-1, ys).join('L')}L${bord(1, [...ys].reverse()).join('L')}H${200}C198 146 192 139 180 139C168 139 162 146 160 160z`;
  let croix = ''; for (let i = 1; i < ys.length; i++) { const [a, b] = [ys[i - 1], ys[i]], n = a > 104 ? 2 : 1; for (const k of [-1, 1]) for (let j = 0; j < n; j++) { const x = (y, u) => f1(180 + k * l(y) * (n > 1 ? 1 - 0.56 * u / n : 1 - 2 * u)); croix += `M${x(a, j)} ${a}L${x(b, j + 1)} ${b}M${x(a, j + 1)} ${a}L${x(b, j)} ${b}`; } }
  const immeuble = (x, y, w, c, e = 3) => `${mur(rect(x, y, w, 162 - y), [x, y, w, 162 - y], c, { as: 5, bl: 12, patine: 0.12 })}${blot(`M${x - 1.5} ${y}l4 -9h${w - 5}l4 9z`, '#70829a', 0.96)}${blot(`M${x + 1} ${y - 3}l1.6 -5h${w - 6}l-1 1.4h${-(w - 9)}z`, '#ffffff', 0.25)}${blot([...Array(Math.floor(w / 9))].map((_, i) => rect(x + 4 + i * 9, y - 6.4, 2.6, 4)).join(''), '#f4e6c8', 0.9)}${blot([...Array(e)].flatMap((_, j) => [...Array(Math.floor(w / 6.4))].map((_, i) => rect(x + 2.6 + i * 6.4, y + 4 + j * 9.5, 2.6, 5.4))).join(''), '#56606e', 0.8)}${ink([...Array(e)].map((_, j) => `M${x} ${y + 10.6 + j * 9.5}h${w}`).join(''), 0.45, '#4a4038', 0.7)}${blot(rect(x + w * 0.7, y - 14, 3, 6) + rect(x + w * 0.2, y - 13, 3, 5), '#b06a4a', 0.95)}`;
  return svg(41, ['#7fa3d6', '#f0c8b8', '#fce9c6'], `
    ${peint('soleil', { x: 268, y: 92, r: 11, c: '#ffc07a' })}${nuage(92, 44, 1.2, '#fff0e4')}${nuage(282, 34, 1.4, '#fff0e4')}
    ${terre('mont', 'M-5 138L40 128L90 134L150 126L230 132L300 124L365 134V165H-5z', '#a9a5bc', { pics: 1 })}
    ${immeuble(8, 122, 38, '#e6d6b8')}${immeuble(48, 114, 44, '#efe0c4', 4)}${immeuble(94, 124, 36, '#e2d0b0')}${immeuble(232, 120, 40, '#ecdcc0')}${immeuble(274, 112, 42, '#e4d2b2', 4)}${immeuble(318, 122, 42, '#efe0c4')}
    ${blot(fut, '#8a6248', 0.98)}${ink(croix, 0.8, '#4c3020', 0.85)}${ink(croix, 0.32, '#e6b88a', 0.7)}
    ${pan(rect(149, 121, 62, 5.4), '#7a543c')}${ink('M149 121.6h62M149 126h62', 0.5, '#e6c09a', 0.8)}${pan(rect(163, 91, 34, 4.4), '#7a543c')}${ink('M163 91.6h34', 0.5, '#e6c09a', 0.8)}${pan(rect(174, 38, 12, 4), '#7a543c')}${pan('M176 38a4 4 0 0 1 8 0z', '#7a543c')}${ink('M180 34V12', 1.1, '#5a3c2a')}
    ${ink('M160 160C162 146 168 139 180 139C192 139 198 146 200 160', 1.6, '#6a4632', 0.9)}
    ${[[22, 1.3], [58, 1.5], [98, 1.4], [132, 1.2], [228, 1.2], [262, 1.4], [300, 1.5], [340, 1.3]].map(([x, z]) => arbre(x, 166, z, '#6f9a4c')).join('')}
    ${mur('M-5 162H365V174H-5z', [-5, 162, 370, 12], '#cdbb98', { as: 4, bl: 6, patine: 0.35 })}
    ${eau(174, 221, '#7d9cba', '#ffe2b8')}
    ${blot('M118 196h104l-9 9h-84z', '#f8f2e6', 0.98)}${blot('M121 199.6h98l-3 2.4h-92z', '#b8352a', 0.95)}${pan('M132 196l5 -9h64l12 9z', '#9cc4d6', 0.9)}${ink('M137 187h64M148 187v9M160 187v9M172 187v9M184 187v9M196 187v9', 0.6, '#4a5a66', 0.8)}
    ${oiseaux([[110, 74], [120, 68, 0.8], [246, 62, 0.9]])}
  `);
}
// Londres : Big Ben et le Parlement, le pont de Westminster et son bus rouge
function londres() {
  const P = '#d8b67c', fleche = (x, y, h) => `${pan(rect(x - 1.6, y, 3.2, h), P)}${cone(x, y, 4.6, 10, '#6a7466')}`;
  return svg(43, ['#6f8fc0', '#c8d4de', '#f6e4c4'], `
    ${nuage(70, 38, 1.6)}${nuage(268, 30, 1.5)}${nuage(320, 66, 1)}
    ${terre('mont', 'M-5 140L60 132L130 138L240 130L365 138V165H-5z', '#9aa8ba', { pics: 1 })}
    ${mur(rect(196, 112, 170, 52), [196, 112, 170, 52], P, { as: 4, bl: 7, patine: 0.25 })}${blot('M196 112l5 -8h165v8z', '#6d7a78', 0.95)}${trous(grille(204, 356, 120, 140, 8, 20, 3.2, 12))}${[200, 224, 248, 272, 296, 320, 344].map(x => fleche(x, 98, 66)).join('')}
    ${mur(rect(306, 74, 30, 90), [306, 74, 30, 90], P, { as: 4, bl: 7, patine: 0.25 })}${[306, 336].map(x => fleche(x, 64, 40)).join('')}${trous([[314, 84, 4, 18], [321, 84, 4, 18], [328, 84, 4, 18], [314, 112, 4, 16], [321, 112, 4, 16], [328, 112, 4, 16]])}${ink('M321 74V48', 0.9, '#5a4632')}${blot('M321 49h12v7h-12z', '#2f4f93', 0.95)}${ink('M321 52.5h12M327 49v7', 1.2, '#d8392b')}
    ${mur(rect(166, 66, 28, 98), [166, 66, 28, 98], P, { as: 4, bl: 7, patine: 0.2 })}${blot(rect(186, 66, 8, 98), '#5a4a5a', 0.26)}${ink('M171 88V160M176 88V160M180 88V160M184 88V160M189 88V160', 0.7, '#7a5a34', 0.75)}${ink('M166 104h28M166 124h28M166 144h28', 0.9, '#8a6a3c')}
    ${pan(rect(163, 42, 34, 28), '#e4c48c')}${wash(circ(180, 56, 11), '#fbf6e8', 1, false)}${ink(circ(180, 56, 11), 1.6, '#3a4a6a')}${ink([...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `M${f1(180 + 8.4 * Math.cos(a))} ${f1(56 + 8.4 * Math.sin(a))}L${f1(180 + 10 * Math.cos(a))} ${f1(56 + 10 * Math.sin(a))}`; }).join(''), 0.7, INK)}${ink('M180 56V48.4M180 56l5 3', 1.1, INK)}
    ${blot('M161 42l6 -12h26l6 12z', '#50605e', 0.98)}${pan(rect(169, 21, 22, 10), '#e4c48c')}${trous([[173, 22.6, 2.6, 7], [177.7, 22.6, 2.6, 7], [182.4, 22.6, 2.6, 7], [187, 22.6, 2.6, 7]])}${cone(180, 21, 25, 17, '#50605e')}${ink('M161 42h38M169 31h22', 1, '#d6a93a')}${[164, 196].map(x => cone(x, 42, 4, 8, '#c49a44')).join('')}
    ${[[20, 1.6], [48, 1.8], [84, 1.7], [118, 1.6], [146, 1.3]].map(([x, z]) => arbre(x, 166, z, '#5f8a4c')).join('')}
    ${eau(164, 221, '#7f93a6', '#fff0d0')}
    ${pan('M-5 176H365V188H352Q330 188 326 214H308Q304 190 276 190Q248 190 244 214H226Q222 190 194 190Q166 190 162 214H144Q140 190 112 190Q84 190 80 214H62Q58 190 30 190Q8 190 2 214H-5z', '#7d9a78')}${ink('M-5 177h370M-5 172h370', 1, '#4a6a50')}${ink([...Array(62)].map((_, i) => `M${i * 6} 172v5`).join(''), 0.6, '#4a6a50', 0.8)}
    ${blot('M88 146q0 -4 4 -4h52q4 0 4 4v26h-60z', '#cf2f24', 0.99)}${blot('M91 146h54v8H91zM91 159h54v7H91z', '#cfe4ee', 0.95)}${ink('M100 146v8M109 146v8M118 146v8M127 146v8M136 146v8M100 159v7M109 159v7M118 159v7M127 159v7M136 159v7', 0.8, '#8a1f18')}${ink('M88 156.6h60', 1, '#f6e2b0')}${[100, 136].map(x => `${wash(circ(x, 172, 4.4), '#2a2a2e', 1, false)}${wash(circ(x, 172, 1.8), '#c8c8c8', 1, false)}`).join('')}
    ${oiseaux([[120, 70], [132, 64, 0.8], [236, 66, 0.9]])}
  `);
}
// La Manche : les moulins blancs sur la colline, les blés et les coquelicots
function moulins() {
  const moulin = (x, b, z, a) => {
    const h = 54 * z, w = 34 * z, y = b - h, ailes = [0, 1, 2, 3].map(i => { const t = a + i * Math.PI / 2, c = Math.cos(t), s = Math.sin(t), p = (u, v) => `${f1(x + (u * c - v * s) * z)} ${f1(y - 4 * z + (u * s + v * c) * z)}`; let g = ''; for (let k = 10; k <= 44; k += 5) g += `M${p(k, 0)}L${p(k, 9)}`; return `${blot(`M${p(9, 0.6)}L${p(45, 0.6)}L${p(45, 9)}L${p(9, 9)}z`, '#fffaf0', 0.72)}${ink(`M${p(0, 0)}L${p(46, 0)}`, 1.5 * z, '#5a3a24')}${ink(`M${p(9, 4.6)}L${p(45, 4.6)}M${p(9, 9)}L${p(45, 9)}${g}`, 0.6 * z, '#6a4630', 0.9)}`; }).join('');
    return `${pan(`M${x - w / 2} ${b}L${x - w * 0.43} ${y}h${w * 0.86}L${x + w / 2} ${b}Q${x} ${b + 5 * z} ${x - w / 2} ${b}z`, '#fbf6ec')}${blot(`M${x + w * 0.1} ${b + 2 * z}L${x + w * 0.12} ${y}h${w * 0.31}L${x + w / 2} ${b}z`, '#7f8fb8', 0.3)}${blot(`M${x - w / 2} ${b}l${1 * z} ${-9 * z}h${w * 0.95}l${1 * z} ${9 * z}Q${x} ${b + 5 * z} ${x - w / 2} ${b}z`, '#4f7fc0', 0.75)}
      ${blot(`M${x - 5 * z} ${b + 2 * z}v${-13 * z}a${5 * z} ${5 * z} 0 0 1 ${10 * z} 0v${13 * z}z`, '#7a4a2a', 0.95)}${blot(rect(x - 9 * z, y + 14 * z, 5 * z, 6 * z) + rect(x + 5 * z, y + 14 * z, 5 * z, 6 * z), '#4a4a5a', 0.85)}${cone(x, y + 2 * z, w * 1.02, 22 * z, '#5a4238')}${ailes}${wash(circ(x, y - 4 * z, 2.6 * z), '#8a5a34', 1, false)}`;
  };
  return svg(47, ['#4f93d4', '#b4dcee', '#fff0cc'], `
    ${peint('soleil', { x: 300, y: 40, r: 12, c: '#ffd070' })}${nuage(70, 40, 1.3)}${nuage(262, 74, 0.9)}
    ${terre('mont', 'M-5 142L50 126L110 138L180 122L250 136L310 120L365 134V170H-5z', '#a9a07c', { pics: 1 })}
    ${terre('pre', 'M-5 168C50 150 110 140 180 139C250 140 310 152 365 164V221H-5z', '#d2b04e')}
    ${moulin(76, 158, 0.72, 0.5)}${moulin(292, 156, 0.78, 0.2)}${terre('sol', 'M150 221C168 190 176 170 176 156H192C196 172 214 196 236 221z', '#e0c898')}${moulin(180, 164, 1.22, 0.34)}
    ${arbre(28, 178, 1.3, '#7f8f4a')}${arbre(334, 178, 1.4, '#7f8f4a')}${arbre(120, 172, 0.9, '#7f8f4a')}${arbre(248, 172, 0.9, '#7f8f4a')}
    ${terre('pre', 'M-5 200C60 188 110 190 150 200C140 208 130 216 126 221H-5zM246 221C240 210 236 204 230 200C280 188 330 190 365 198V221z', '#c39a3a', { fleurs: 90, tons: ['#d8392b', '#e8503a', '#f6d860'] })}
    ${oiseaux([[118, 58], [130, 52, 0.8], [240, 40, 0.9]])}
  `);
}
// La Bavière : le château de Neuschwanstein devant les Alpes, la forêt et le lac
function chateau() {
  const M = '#f6f1e6', T = '#4a6690';
  const sapin = (x, y, z) => `${blot(rect(x - 0.8 * z, y - 4 * z, 1.6 * z, 4 * z), '#5a4030', 0.95)}${[0, 1, 2, 3, 4].map(i => { const w = (9.5 - i * 1.6) * z, b = y - (2.5 + i * 5) * z, h = 9 * z, n = 7 - i; let d = `M${f1(x)} ${f1(b - h)}L${f1(x + w)} ${f1(b)}`; for (let k = 1; k <= n * 2; k++) d += `L${f1(x + w - w * k / n)} ${f1(b + (k % 2 ? 1.5 : -0.2) * z)}`; return `${blot(`${d}z`, ['#234a34', '#2c5a3c', '#356845', '#3f764e', '#4c8558'][i], 0.98)}${blot(`M${f1(x)} ${f1(b - h)}L${f1(x - w * 0.86)} ${f1(b)}L${f1(x - w * 0.3)} ${f1(b)}z`, '#cfe8a8', 0.2)}`; }).join('')}`;
  return svg(53, ['#6f9fd6', '#c8e0ee', '#f8ecd2'], `
    ${nuage(60, 34, 1.4)}${nuage(300, 40, 1.3)}
    ${terre('mont', 'M-5 130L30 84L58 104L96 56L140 100L176 72L214 98L262 46L300 92L332 70L365 104V170H-5z', '#8a9cba', { pics: 5 })}
    ${terre('neige', 'M96 56L112 73L104 78L98 72L88 82L82 74zM262 46L281 69L272 76L264 66L252 80L242 70zM30 84L42 93L32 98L22 95zM332 70L346 84L334 90L322 80zM176 72L188 80L178 86L168 79z', '#ffffff')}
    ${terre('mont', 'M-5 156C40 134 90 128 130 140C190 116 250 126 290 138C320 130 345 136 365 146V200H-5z', '#4f7a52', { arbres: { n: 1500, t: 2.1, c: '#2f5a3c' }, pics: 1 })}
    ${terre('roc', 'M112 190C116 168 124 152 134 146L230 142C244 150 254 170 258 190z', '#a89a88')}
    ${ronde(214, 92, 20, 150, M)}${cone(214, 92, 25, 26, T)}
    ${mur(rect(150, 100, 56, 52), [150, 100, 56, 52], M, { as: 4, bl: 6, patine: 0.12 })}${blot('M146 101l9 -20h42l12 20z', T, 0.97)}${blot('M152 98l6 -14h8l-5 14z', '#ffffff', 0.2)}${trous([[158, 108, 3, 7], [167, 108, 3, 7], [176, 108, 3, 7], [185, 108, 3, 7], [194, 108, 3, 7], [158, 124, 3, 8], [167, 124, 3, 8], [176, 124, 3, 8], [185, 124, 3, 8], [194, 124, 3, 8]])}
    ${ronde(198, 48, 13, 110, M)}${pan(rect(190, 45, 16, 5), M)}${cone(198, 45, 19, 24, T)}${trous([[198, 56], [198, 70], [198, 84]])}${ronde(152, 84, 11, 152, M)}${cone(152, 84, 15, 20, T)}${trous([[152, 92], [152, 108], [152, 126]])}
    ${mur(rect(222, 118, 28, 36), [222, 118, 28, 36], '#e9b79a', { as: 4, bl: 6, patine: 0.2 })}${blot('M219 119l6 -11h22l6 11z', T, 0.97)}${[222, 250].map(x => `${ronde(x, 110, 7, 154, '#e9b79a')}${cone(x, 110, 10, 13, T)}`).join('')}${trous([[230, 126, 3, 6], [236, 126, 3, 6], [242, 126, 3, 6], [236, 138, 7, 16], [214, 104], [214, 120], [214, 136]])}
    ${ronde(130, 116, 12, 154, M)}${cone(130, 116, 16, 18, T)}${trous([[130, 124], [130, 138]])}
    ${sapin(66, 186, 1.2)}${sapin(86, 190, 1.5)}${sapin(108, 192, 1.3)}${sapin(262, 191, 1.2)}${sapin(282, 191, 1.6)}${sapin(306, 187, 1.2)}
    ${eau(190, 221, '#6f96ae', '#fff4dc')}
    ${sapin(14, 222, 2.6)}${sapin(44, 224, 1.9)}${sapin(346, 222, 2.6)}${sapin(318, 224, 1.8)}
    ${oiseaux([[108, 40], [120, 34, 0.8], [246, 32, 0.9]])}
  `);
}
// L'aéroport (Préparer mon voyage : la carte d'embarquement et les phrases « À l'aéroport »)
function aeroport() {
  const R = '#c8372a';
  return svg(61, ['#5f9fdc', '#bfe0f0', '#fdebcb'], `
    ${peint('soleil', { x: 64, y: 44, r: 12, c: '#ffd48a' })}${nuage(140, 46, 1.5)}${nuage(286, 30, 1.3)}
    ${terre('mont', 'M-5 132L46 104L92 122L150 98L206 122L262 102L318 120L365 106V165H-5z', '#8fa6c4', { pics: 3 })}
    ${mur(rect(-5, 122, 172, 36), [-5, 122, 172, 36], '#e8e2d4', { as: 3, bl: 40, patine: 0.1 })}${blot('M-8 124Q40 96 96 108T172 118V126H-8z', '#4a6690', 0.97)}${ink('M-8 125Q40 97 96 109T172 119', 1.2, '#d6a93a')}${blot(rect(-5, 130, 168, 20), '#8fc4dc', 0.95)}${ink([...Array(17)].map((_, i) => `M${4 + i * 10} 130v20`).join('') + 'M-5 140h168', 0.7, '#f4f8fa')}
    ${mur('M322 158L326 86H340L344 158z', [320, 86, 26, 72], '#ece6d8', { as: 6, bl: 14, patine: 0.1 })}${blot('M314 86l5 -20h28l5 20z', '#8fc4dc', 0.97)}${ink('M321 66l-2 20M328 66v20M338 66v20M345 66l2 20', 0.9, '#f4f8fa')}${blot('M310 86h46l-3 6h-40z', '#4a6690', 0.97)}${blot('M317 66q16 -11 32 0z', '#4a6690', 0.97)}${ink('M333 60V44', 1, '#5a4632')}${wash(circ(333, 43, 1.8), R, 1, false)}
    ${terre('sol', 'M-5 156H365V221H-5z', '#a8a69c')}${blot('M-5 196H365V202H-5z', '#f6f2e4', 0.6)}
    ${blot('M70 196Q180 186 300 192Q250 202 180 203Q110 203 70 196z', '#3a3a44', 0.35)}
    ${blot('M262 140l46 -9v5l-34 14z', '#c9ced8', 0.98)}${blot('M256 134L286 84h20l-8 50z', R, 0.99)}${wash(circ(287, 106, 7), '#fbf3dc', 1, false)}${wash(circ(287, 106, 3.4), '#e8b03a', 1, false)}
    ${ink('M104 176v12M196 176v12M206 176v12', 2, '#5a5f6a')}${[[104, 190], [196, 190], [207, 190]].map(([x, y]) => `${wash(circ(x, y, 4.6), '#2a2a2e', 1, false)}${wash(circ(x, y, 1.8), '#c8c8c8', 1, false)}`).join('')}
    ${blot('M52 158Q58 136 100 134H256L304 130Q309 131 304 137L276 168Q264 178 236 178H92Q56 176 52 158z', '#fbfaf5', 0.99)}${blot('M52 160Q60 164 92 164H282L276 168Q264 178 236 178H92Q56 176 52 160z', '#8f9ab0', 0.4)}
    ${blot('M54 160.4Q120 164 290 154L285 160Q160 169 57 166z', R, 0.95)}${blot('M61 150q7 -10 20 -11l1 9z', '#2c4460', 0.95)}${blot([...Array(19)].map((_, i) => rect(98 + i * 8, 145, 3.8, 5.6)).join(''), '#3f5f80', 0.92)}${ink('M88 140v24h8v-24zM258 140v20h7v-20', 0.6, '#8a8f9a', 0.8)}
    ${blot('M150 166L226 194h20L204 163z', '#c4cad6', 0.99)}${ink('M150 166L226 194', 1, '#ffffff', 0.8)}${blot('M150 176q0 -8 10 -8h22q5 7 0 15h-22q-10 0 -10 -7z', '#e8ebf0', 0.99)}${wash(ell(152, 175.6, 3.4, 7), '#2f3644', 1, false)}
    ${oiseaux([[196, 62], [208, 56, 0.8]])}
  `);
}
export const VOYAGE_DESSINS = { aeroport };
export const LANGUES_DESSINS = { fr: paris, en: londres, es: moulins, de: chateau };

// Les unités de la série et leur ville (voir CITIES dans js/views/carte.js)
export const VILLES_DESSINS = {
  tons: pekin, saluer: tianjin, presenter: nankin, compter: suzhou, famille: shanghai, temps: hangzhou,
  manger: hongkong, lieux: canton, verbes: guilin, questions: kunming, decrire: lhassa, corps: chengdu,
  couleurs: chongqing, transports: xian, loisirs: luoyang, travail: harbin,
};
