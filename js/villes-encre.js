// Les 16 villes de la route de la série, à l'encre et à l'aquarelle (source des images de art/villes/).
// Chaque dessin montre ce qui fait reconnaître la ville : son monument, son paysage, sa lumière.
// Cadre 360 × 220 ; les clés sont celles des unités (js/villes.js, js/views/carte.js). Images : node tools/build-villes.js
import { DEFS, PAL, circ, ell, wash, ink, blot } from './art-encre.js';

const { INK } = PAL;
const f1 = n => +n.toFixed(1);
let s0 = 1;
const rnd = () => (s0 = (s0 * 9301 + 49297) % 233280) / 233280;
const rect = (x, y, w, h) => `M${f1(x)} ${f1(y)}h${f1(w)}v${f1(h)}h${f1(-w)}z`;

// Dégradés du ciel et de l'eau : [haut, milieu, bas]
function svg(seed, ciel, body) {
  s0 = seed;
  const g = (id, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map((x, i) => `<stop offset="${(i / (c.length - 1)).toFixed(2)}" stop-color="${x}"/>`).join('')}</linearGradient>`;
  return `<svg viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">${DEFS}${g('ciel', ciel)}
<rect width="360" height="220" fill="url(#ciel)"/>${body}</svg>`;
}
const nuage = (x, y, s = 1, c = '#ffffff', o = 0.72) => wash(`M${x} ${y}c${8 * s} ${-6 * s} ${22 * s} ${-5 * s} ${28 * s} ${1 * s}c${8 * s} ${-3 * s} ${18 * s} 0 ${20 * s} ${6 * s}c${-14 * s} ${4 * s} ${-40 * s} ${3 * s} ${-48 * s} ${-7 * s}z`, c, o, false);
const oiseaux = (pts, c = '#3a3430') => pts.map(([x, y, s = 1]) => ink(`M${x - 3 * s} ${y - 1.4 * s}q${1.6 * s} ${-0.6 * s} ${3 * s} ${1.4 * s}q${1.4 * s} ${-2 * s} ${3 * s} ${-1.4 * s}`, 0.6, c, 0.8)).join('');
// Fenêtres en grille (éclairées ou non)
function fenetres(x0, x1, y0, y1, dx, dy, w, h, c, o = 0.85) {
  let d = '';
  for (let y = y0; y <= y1; y += dy) for (let x = x0; x <= x1; x += dx) if (rnd() > 0.12) d += rect(x, y, w, h);
  return `<path d="${d}" fill="${c}" opacity="${o}"/>`;
}
// Toit chinois aux bords relevés : avant-toit en bas (y), faîte en haut
function toit(cx, y, w, h, c, faite = INK) {
  const l = cx - w / 2, r = cx + w / 2;
  const d = `M${f1(l - 5)} ${f1(y - 4)}Q${f1(l)} ${f1(y + 1)} ${f1(l + 7)} ${f1(y)}H${f1(r - 7)}Q${f1(r)} ${f1(y + 1)} ${f1(r + 5)} ${f1(y - 4)}L${f1(cx + w * 0.3)} ${f1(y - h)}H${f1(cx - w * 0.3)}z`;
  return `${blot(d, c, 0.95)}${ink(`M${f1(l - 5)} ${f1(y - 4)}Q${f1(l)} ${f1(y + 1)} ${f1(l + 7)} ${f1(y)}H${f1(r - 7)}Q${f1(r)} ${f1(y + 1)} ${f1(r + 5)} ${f1(y - 4)}`, 0.7, faite, 0.85)}${ink(`M${f1(cx - w * 0.32)} ${f1(y - h)}H${f1(cx + w * 0.32)}`, 1, faite, 0.9)}`;
}
// Arbres : boule de feuillage, pin à étages, saule pleureur, platane
const arbre = (x, y, s, c = '#5d8a45') => `${ink(`M${x} ${y}v${-6 * s}`, 1.1 * s, '#4a3626')}${wash(ell(x, y - 11 * s, 7 * s, 7.5 * s), c, 0.85)}${wash(ell(x + 2 * s, y - 13 * s, 4 * s, 4 * s), '#ffffff', 0.12, false)}`;
const pin = (x, y, s, c = '#3f6b4a') => `${ink(`M${x} ${y}v${-14 * s}`, 1.2 * s, '#4a3626')}${[0, 1, 2].map(i => wash(ell(x + (i % 2 ? 3 : -3) * s, y - (6 + i * 5) * s, (9 - i * 2) * s, 2.6 * s), c, 0.88)).join('')}`;
const saule = (x, y, s = 1) => `${ink(`M${x} ${y}c${-2 * s} ${-14 * s} ${2 * s} ${-26 * s} ${-4 * s} ${-40 * s}`, 2 * s, '#4a3626', 0.9)}${[...Array(9)].map((_, i) => ink(`M${f1(x - 4 * s + (i - 4) * 4 * s)} ${f1(y - 38 * s + Math.abs(i - 4) * 2 * s)}q${f1(2 * s)} ${f1(12 * s)} ${f1((i - 4) * 1.5 * s)} ${f1(26 * s)}`, 0.8, '#7aa35a', 0.85)).join('')}`;
// Eau : un aplat, puis des reflets horizontaux
function eau(y0, y1, c, reflet = '#ffffff', n = 12) {
  let s = wash(`M-5 ${y0}H365V${y1}H-5z`, c, 0.85);
  for (let i = 0; i < n; i++) s += `<path d="M${f1(rnd() * 330)} ${f1(y0 + 3 + rnd() * (y1 - y0 - 6))}h${f1(8 + rnd() * 18)}" stroke="${reflet}" stroke-width=".9" stroke-linecap="round" opacity=".55"/>`;
  return s;
}
// Lampions rouges sur un fil
const lampions = (pts, r = 2.6) => pts.map(([x, y]) => `${wash(ell(x, y, r, r * 1.15), '#d8392b', 0.95, false)}<path d="M${x} ${f1(y - r * 1.15)}v-2M${x} ${f1(y + r * 1.15)}v2" stroke="#e8b04a" stroke-width=".7"/><circle cx="${x}" cy="${y}" r="${f1(r * 0.45)}" fill="#ffd27a" opacity=".6"/>`).join('');

/* ---------- Pékin : le temple du Ciel, la Grande Muraille sur les collines ---------- */
function pekin() {
  const tambour = (cx, y0, y1, w) => `${wash(rect(cx - w / 2, y1, w, y0 - y1), '#b8352a', 0.95)}${[...Array(Math.round(w / 6))].map((_, i) => `<path d="M${f1(cx - w / 2 + 3 + i * 6)} ${y1 + 1}v${y0 - y1 - 2}" stroke="#7d1f16" stroke-width=".8" opacity=".6"/>`).join('')}${blot(rect(cx - w / 2, y1, w, 3), '#2f7a6a', 0.85)}`;
  const toitRond = (cx, y, w, h) => `${blot(`M${cx - w / 2} ${y}Q${cx} ${y + 6} ${cx + w / 2} ${y}L${cx + w * 0.27} ${y - h}Q${cx} ${y - h - 3} ${cx - w * 0.27} ${y - h}z`, '#2d4f93', 0.96)}${ink(`M${cx - w / 2} ${y}Q${cx} ${y + 6} ${cx + w / 2} ${y}`, 0.8, '#c9962e', 0.95)}${[...Array(7)].map((_, i) => ink(`M${f1(cx - w * 0.27 + i * w * 0.09)} ${y - h + 1}L${f1(cx - w / 2 + 3 + i * (w - 6) / 6)} ${y + 2}`, 0.35, '#1d3466', 0.6)).join('')}`;
  return svg(11, ['#8fb6d9', '#cfe0ea', '#f3ead8'], `
    ${nuage(40, 34, 1.1)}${nuage(250, 26, 1.3)}
    ${wash('M-5 128L30 104L62 116L96 92L130 112L170 98L210 116L250 94L290 110L330 96L365 108V150H-5z', '#a9b9a2', 0.7)}
    ${ink('M-5 120L18 108L30 104L44 110L62 116L80 102L96 92L112 104L130 112', 1.6, '#8a5a34', 0.8)}${ink('M250 94L270 104L290 110L310 100L330 96L350 104L365 108', 1.6, '#8a5a34', 0.8)}
    ${[18, 62, 96, 290, 330].map(x => blot(rect(x - 2, x === 96 ? 86 : x === 330 ? 90 : 100, 5, 6), '#8a5a34', 0.85)).join('')}
    ${wash('M-5 150C60 136 120 142 180 138C240 134 300 140 365 134V220H-5z', '#cdbf9c', 0.6, false)}
    ${pin(28, 176, 1.6)}${pin(330, 178, 1.7)}${pin(58, 182, 1.1)}${pin(304, 184, 1.2)}
    <!-- Terrasses de marbre blanc -->
    ${[[150, 196, 188], [124, 188, 180], [100, 180, 172]].map(([w, y0, y1]) => `${wash(rect(180 - w / 2, y1, w, y0 - y1), '#f3efe6', 0.97)}${ink(`M${180 - w / 2} ${y1}H${180 + w / 2}`, 0.6, '#9a8f80', 0.8)}${[...Array(Math.round(w / 8))].map((_, i) => `<path d="M${f1(180 - w / 2 + 4 + i * 8)} ${y1}v-3" stroke="#bdb3a3" stroke-width=".7"/>`).join('')}`).join('')}
    ${tambour(180, 172, 150, 66)}${toitRond(180, 150, 100, 18)}
    ${tambour(180, 132, 120, 54)}${toitRond(180, 120, 80, 15)}
    ${tambour(180, 105, 95, 42)}${toitRond(180, 95, 62, 22)}
    ${wash(circ(180, 69, 3.4), '#d6a93a', 0.98, false)}<path d="M180 72v-1" stroke="#a87a1a"/>
    ${ink('M168 172v-8h24v8', 0.6, '#7d1f16', 0.7)}
    ${wash('M-5 220V200C80 196 140 202 200 199C260 196 320 200 365 198V220z', '#b9ab8a', 0.8)}
    ${oiseaux([[110, 60], [122, 54, 0.8], [250, 70, 0.9]])}
  `);
}

/* ---------- Tianjin : l'« Œil de Tianjin » sur le pont, la rivière Hai, les villas des Cinq Avenues ---------- */
function tianjin() {
  const cx = 196, cy = 92, R = 62;
  let roue = ink(circ(cx, cy, R), 1.6, '#6c7a96') + ink(circ(cx, cy, R - 5), 0.6, '#8a97b0', 0.8);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    roue += `<path d="M${cx} ${cy}L${f1(x)} ${f1(y)}" stroke="#8a97b0" stroke-width=".45" opacity=".8"/>`;
    roue += wash(ell(f1(x), f1(y + 2.6), 2.6, 3), ['#e86a5a', '#f2b84b', '#5aa6c8', '#8fc06a'][i % 4], 0.95, false);
  }
  return svg(12, ['#7d9fd0', '#c5d6ea', '#f6e3c8'], `
    ${nuage(30, 40)}${nuage(280, 30, 1.2)}
    ${[[6, 130, 34, 30], [44, 120, 30, 40], [300, 126, 30, 34], [334, 116, 30, 44]].map(([x, y, w, h]) => `${wash(rect(x, y, w, h), '#efe0c8', 0.95)}${blot(`M${x - 3} ${y}L${x + w / 2} ${y - 14}L${x + w + 3} ${y}z`, '#9b4a36', 0.9)}${fenetres(x + 4, x + w - 7, y + 6, y + h - 9, 8, 10, 3.4, 5, '#5a6a80')}`).join('')}
    ${wash('M-5 150H365V160H-5z', '#d8cbb0', 0.9)}
    ${roue}
    ${ink(`M${cx} ${cy}L${cx - 34} 152M${cx} ${cy}L${cx + 34} 152`, 2.2, '#5a6680')}${wash(circ(cx, cy, 5), '#f2e8d8', 1)}
    <!-- Le pont Yongle -->
    ${wash('M70 152H322V160H70z', '#e9e1d2', 0.98)}${ink('M70 152H322', 0.9, INK, 0.7)}
    ${[110, 160, 232, 282].map(x => ink(`M${x - 18} 160Q${x} 140 ${x + 18} 160`, 1, '#7a7a86', 0.8)).join('')}
    ${eau(160, 220, '#6f93b2', '#f6e3c8', 16)}
    ${wash(`M${cx - 30} 170H${cx + 30}L${cx + 34} 178H${cx - 34}z`, '#c7d3e0', 0.35, false)}
    ${ink('M40 196l26 0l-4 5h-20z', 1, '#3a3a46', 0.85)}${wash(rect(46, 190, 12, 6), '#f3ecdf', 0.95)}
    ${oiseaux([[90, 52], [104, 46, 0.8], [300, 70]])}
  `);
}

/* ---------- Nankin : la muraille des Ming, la montagne Pourpre et le mausolée de Sun Yat-sen, les platanes ---------- */
function nankin() {
  return svg(13, ['#9cb4d4', '#d9dfe6', '#f1e8d6'], `
    ${nuage(60, 30, 1.2)}${nuage(260, 40)}
    ${wash('M-5 120C40 96 80 70 140 58C190 50 240 64 290 86C320 98 345 108 365 116V150H-5z', '#8f7ba8', 0.75)}
    ${wash('M60 120C110 96 160 84 210 86C250 90 290 104 330 122z', '#a993b8', 0.5, false)}
    <!-- Mausolée : escalier blanc, salle aux tuiles bleues -->
    ${wash('M178 112L186 78H194L202 112z', '#f4f1ea', 0.95)}${[...Array(8)].map((_, i) => `<path d="M${f1(180 + i * 0.6)} ${f1(108 - i * 4)}h${f1(20 - i * 1.2)}" stroke="#c9c1b3" stroke-width=".6"/>`).join('')}
    ${wash(rect(176, 66, 28, 12), '#f4f1ea', 0.98)}${toit(190, 66, 36, 8, '#2f5d8f')}
    ${blot(rect(186, 70, 8, 8), '#2f3a46', 0.8)}
    <!-- La muraille et sa porte -->
    ${wash('M-5 120H365V170H-5z', '#a39e94', 0.95)}
    ${[...Array(46)].map((_, i) => blot(rect(-4 + i * 8, 114, 5, 6), '#8d877c', 0.95)).join('')}
    ${ink('M-5 120H365', 0.8, INK, 0.6)}
    ${[...Array(9)].map((_, k) => `<path d="M-5 ${128 + k * 5}H365" stroke="#8d877c" stroke-width=".4" opacity=".5"/>`).join('')}
    ${blot('M156 170V146Q180 118 204 146V170z', '#2f2b28', 0.9)}${ink('M152 170V145Q180 112 208 145V170', 1, '#5a544c', 0.8)}
    ${blot('M80 170V156Q92 142 104 156V170zM256 170V156Q268 142 280 156V170z', '#2f2b28', 0.85)}
    ${wash('M-5 170H365V220H-5z', '#cbbf9f', 0.7)}
    ${ink('M-5 196H365', 4, '#9d9585', 0.5)}
    ${[16, 70, 120, 240, 292, 346].map((x, i) => `${ink(`M${x} 214c1-10-1-22 1-34`, 2.2, '#8b7b62')}${wash(ell(x, 168 - (i % 2) * 4, 22, 16), '#6f9a4a', 0.82)}${wash(ell(x + 6, 162 - (i % 2) * 4, 12, 9), '#9cc066', 0.6, false)}`).join('')}
    ${oiseaux([[100, 50], [114, 44, 0.8]])}
  `);
}

/* ---------- Suzhou : canal, maisons blanches aux tuiles noires, pont en dos d'âne, porte de lune ---------- */
function suzhou() {
  const maison = (x, y, w, h, flip = false) => `${wash(rect(x, y, w, h), '#f7f3ea', 0.98)}${blot(`M${x - 4} ${y + 1}Q${x + w / 2} ${y - 4} ${x + w + 4} ${y + 1}L${x + w - 3} ${y - 8}H${x + 3}z`, '#3a3a3e', 0.92)}
    ${ink(`M${x - 4} ${y + 1}Q${x + w / 2} ${y - 4} ${x + w + 4} ${y + 1}`, 0.6, INK, 0.8)}${blot(rect(x + w * 0.25, y + h * 0.35, w * 0.16, h * 0.3) + rect(x + w * (flip ? 0.6 : 0.62), y + h * 0.35, w * 0.16, h * 0.3), '#3a3a3e', 0.85)}
    ${blot(`M${x + w - 6} ${y - 6}l5 -6l3 2l-4 6z`, '#3a3a3e', 0.9)}`;
  return svg(14, ['#a8c6dc', '#dbe7e6', '#f3ecdb'], `
    ${nuage(270, 30, 1.2)}${nuage(30, 26)}
    ${wash('M-5 110C40 100 90 104 140 96C200 88 260 98 365 92V130H-5z', '#b7c9b2', 0.5)}
    ${maison(-2, 98, 52, 36)}${maison(54, 104, 40, 30, true)}${maison(266, 100, 48, 34)}${maison(318, 94, 46, 40, true)}
    <!-- Mur et porte de lune -->
    ${wash(rect(96, 106, 60, 30), '#f7f3ea', 0.98)}${blot('M92 107Q126 103 160 107L156 100H96z', '#3a3a3e', 0.9)}
    ${wash(circ(126, 122, 12), '#7fae6a', 0.9)}${ink(circ(126, 122, 12), 1, '#6a6a6e', 0.8)}${wash(ell(126, 118, 6, 7), '#e98fa0', 0.6, false)}
    <!-- Le pont -->
    ${wash('M150 138C180 104 230 104 262 138H252C230 116 184 116 160 138z', '#cfc8b8', 0.98)}${ink('M150 138C180 104 230 104 262 138M160 138C184 116 230 116 252 138', 0.9, '#6e675c', 0.85)}
    ${eau(138, 220, '#7fa7a8', '#f3ecdb', 14)}
    ${wash('M160 138C184 160 230 160 252 138z', '#6c8f90', 0.45, false)}
    ${wash('M-2 134h52l-2 14h-48zM266 134h48l-2 12h-44z', '#9fb9b6', 0.35, false)}
    <!-- Barque à toit noir -->
    ${blot('M110 186Q140 196 176 186L172 192Q140 200 114 192z', '#5a4636', 0.92)}${blot('M126 186Q140 176 158 186z', '#2f2f34', 0.9)}${ink('M174 186l18 -22', 1, '#5a4636')}
    ${saule(338, 176, 1.1)}${saule(22, 180, 0.9)}
    ${oiseaux([[200, 56], [212, 50, 0.8]])}
  `);
}

/* ---------- Shanghai : le Bund au premier plan, Pudong et ses tours au coucher du soleil ---------- */
function shanghai() {
  const perle = (x, b) => `${ink(`M${x - 7} ${b}L${x - 2} ${b - 70}M${x + 7} ${b}L${x + 2} ${b - 70}M${x} ${b}V${b - 128}`, 1.6, '#6b4a5a', 0.9)}
    ${wash(circ(x, b - 52, 9), '#d1547a', 0.95)}${wash(circ(x, b - 98, 6.5), '#d1547a', 0.95)}${wash(circ(x, b - 116, 2.6), '#d1547a', 0.95)}
    ${blot(`M${x - 2} ${b - 61}h4v-31h-4z`, '#7d6a7a', 0.8)}${ink(`M${x} ${b - 128}v-16`, 0.8, '#6b4a5a')}`;
  return svg(15, ['#7c6fa8', '#e9a58f', '#f7d7a6', '#f3e6cf'], `
    ${wash(circ(296, 92, 16), '#f6c27a', 0.75, false)}
    ${wash('M150 150L152 40Q156 24 160 16Q166 26 168 40L171 150z', '#7f8fae', 0.9)}
    ${ink('M152 140Q160 90 156 40M168 140Q160 90 165 40', 0.5, '#e8eef6', 0.6)}
    ${wash('M182 150L184 46H200L203 150z', '#8b98b4', 0.9)}${blot('M187 52h10l-2 9h-6z', '#f0c9a5', 0.95)}
    ${wash('M118 150L121 66L126 62L128 50L131 62L136 66L139 150z', '#93859e', 0.9)}
    ${ink('M121 84h18M121 100h18M120 116h20M119 132h21', 0.5, '#d9cfe0', 0.7)}${ink('M128 50v-12', 0.8, '#5a4a62')}
    ${perle(232, 152)}
    ${[[90, 110, 14], [106, 120, 10], [206, 116, 14], [250, 104, 16], [270, 122, 12], [290, 112, 14], [312, 126, 18], [338, 118, 14], [70, 124, 14]].map(([x, top, w]) => `${wash(rect(x, top, w, 152 - top), '#9aa3bb', 0.75)}${ink(`M${x + 3} ${top + 8}v${140 - top - 10}M${x + w - 3} ${top + 8}v${140 - top - 10}`, 0.4, '#f6e2c8', 0.6)}`).join('')}
    ${eau(150, 186, '#7189a9', '#f7d7a6', 16)}
    ${blot('M196 176h40l-5 6h-31z', '#3a3040', 0.9)}${wash(rect(204, 168, 20, 8), '#f3e6cf', 0.95)}${blot('M206 170h3v3h-3zM212 170h3v3h-3zM218 170h3v3h-3z', '#e0a040', 0.9)}
    ${wash('M-5 220V170H24V160H44V168H60V150H74V138L80 132L86 138V150H100V164H122V172H150V220z', '#d8c3a0', 0.95)}
    ${wash('M100 164L111 146L122 164z', '#3f8f6e', 0.95)}
    ${wash(circ(80, 144, 3.4), '#f8f2e6', 1, false)}${ink(`${circ(80, 144, 3.4)}M80 144v-2.2M80 144h1.8`, 0.45, INK)}
    ${fenetres(4, 140, 178, 206, 9, 10, 3, 5, '#5a4a3c')}
    ${ink('M-5 170H24V160H44V168H60V150H74V138L80 132L86 138V150H100V164H122V172H150', 0.9, INK, 0.7)}
    ${[[160, 214], [178, 212], [196, 215]].map(([x, y]) => `${wash(ell(x, y - 12, 8, 9), '#4f7a3a', 0.85)}${ink(`M${x} ${y}v-6`, 0.9, '#3a2a1a')}`).join('')}
    ${wash('M150 220V196H365V220z', '#c9b28c', 0.75)}
    ${[...Array(8)].map((_, i) => `<circle cx="${160 + i * 26}" cy="196" r="2.4" fill="#f4c66a" opacity=".9"/>${ink(`M${160 + i * 26} 198v14`, 0.7, '#3a3040')}`).join('')}
  `);
}

/* ---------- Hangzhou : le lac de l'Ouest, la pagode Leifeng, le pont brisé, les lotus ---------- */
function hangzhou() {
  const etages = [[0, 30], [1, 27], [2, 24], [3, 21], [4, 18]];
  const pagode = etages.map(([i, w]) => `${wash(rect(250 - w / 2 + 3, 106 - i * 13 - 9, w - 6, 9), '#c8913a', 0.95)}${blot(rect(250 - 2, 106 - i * 13 - 7, 4, 5), '#6b3a1a', 0.85)}${toit(250, 106 - i * 13 - 9, w + 2, 4, '#7a3a22')}`).join('');
  return svg(16, ['#b9cfe0', '#e4ecec', '#f6efe0'], `
    ${nuage(60, 34)}${nuage(170, 24, 0.9)}
    ${wash('M-5 104C30 84 70 78 110 90C140 80 170 76 200 86C230 70 270 66 300 80C325 74 345 80 365 88V120H-5z', '#9fb8a8', 0.6)}
    ${wash('M-5 112C40 100 90 104 130 108C180 98 210 96 230 104C260 90 290 94 320 104L365 100V126H-5z', '#7f9f86', 0.7)}
    ${ink('M88 84v-14', 0.7, '#5a6a5e', 0.8)}
    ${wash('M222 110C232 98 268 96 280 110z', '#6f8f70', 0.9)}
    ${pagode}${ink('M250 40v-8', 1, '#7a3a22')}
    ${eau(116, 220, '#9fc0c4', '#ffffff', 16)}
    ${wash(rect(246, 120, 8, 26), '#c8913a', 0.2, false)}
    <!-- Le pont brisé -->
    ${wash('M20 124C46 112 80 112 104 124H96C80 118 46 118 28 124z', '#e9e3d6', 0.98)}${ink('M20 124C46 112 80 112 104 124', 0.8, '#7a7468', 0.8)}
    ${wash('M28 124C46 132 80 132 96 124z', '#7fa0a6', 0.4, false)}
    <!-- Barque -->
    ${blot('M168 150Q186 156 206 150L202 154Q186 158 172 154z', '#5a4636', 0.9)}${ink('M196 150l10 -14', 0.8, '#5a4636')}
    <!-- Lotus au premier plan -->
    ${[[30, 196, 16], [70, 206, 12], [120, 200, 14], [290, 202, 15], [334, 192, 17], [250, 210, 11]].map(([x, y, r]) => `${wash(ell(x, y, r, r * 0.42), '#5f9a54', 0.88)}${ink(`M${x} ${y}l${r * 0.6} ${-r * 0.1}`, 0.5, '#3f6a3a', 0.7)}`).join('')}
    ${[[52, 184], [306, 182], [146, 190]].map(([x, y]) => `${ink(`M${x} ${y + 16}V${y}`, 0.9, '#4f7a3a')}${wash(`M${x} ${y - 9}c-6 3-7 8-4 11c2 2 6 2 8 0c3-3 2-8-4-11z`, '#ef9db0', 0.9)}${wash(`M${x} ${y - 6}c-2 2-2 5 0 7c2-2 2-5 0-7z`, '#f8d3dc', 0.9, false)}`).join('')}
    ${saule(346, 150, 1.2)}
    ${oiseaux([[130, 60], [142, 54, 0.8]])}
  `);
}

/* ---------- Hong Kong : la baie Victoria, les tours de Central, le pic, une jonque aux voiles rouges ---------- */
function hongkong() {
  const tours = [[20, 102, 16], [38, 92, 14], [56, 110, 18], [104, 76, 14], [122, 96, 14], [182, 98, 16], [200, 84, 12], [218, 104, 18], [256, 96, 14], [274, 110, 16], [300, 100, 14], [322, 112, 18], [344, 104, 16]];
  return svg(17, ['#33406e', '#6d6fa0', '#e7a29a', '#f2cfa6'], `
    ${wash('M-5 120C30 80 70 62 110 66C150 70 170 50 210 46C260 42 300 70 365 84V140H-5z', '#3e5a5a', 0.85)}
    ${wash('M-5 128C50 104 120 96 180 98C240 100 300 108 365 104V140H-5z', '#4f6f68', 0.7, false)}
    ${tours.map(([x, top, w]) => `${wash(rect(x, top, w, 150 - top), '#59658c', 0.9)}${fenetres(x + 2, x + w - 4, top + 4, 144, 4, 5, 2, 2.2, '#ffd98a', 0.75)}`).join('')}
    <!-- Two IFC -->
    ${wash('M76 150V44L80 36H92L96 44V150z', '#6f7ca6', 0.95)}${blot('M78 40l2 -10h12l2 10z', '#8d9ac0', 0.95)}${fenetres(78, 92, 48, 144, 4, 6, 2, 2.4, '#ffe2a0', 0.7)}
    <!-- Bank of China : facettes en triangle -->
    ${wash('M146 150V60L158 30L162 22L166 30V150z', '#7a8ab0', 0.95)}${ink('M146 60L166 90M166 60L146 90M146 90L166 120M166 90L146 120M146 120L166 150M166 120L146 150M158 30L166 60', 0.7, '#e8eef8', 0.85)}${ink('M162 22v-12M159 18v-6', 0.7, '#cfd6e6')}
    ${wash('M234 150V70L240 60H248L252 70V150z', '#6a75a0', 0.95)}${ink('M244 60v-16', 0.8, '#cfd6e6')}
    ${eau(150, 220, '#3f5f86', '#ffd98a', 22)}
    ${tours.slice(0, 6).map(([x, top, w]) => wash(rect(x, 152, w, (150 - top) * 0.35), '#ffd98a', 0.12, false)).join('')}
    <!-- Jonque aux voiles rouges -->
    ${blot('M60 196Q90 204 122 196L118 202Q90 208 64 202z', '#3a2a22', 0.95)}
    ${[[74, 30], [94, 38], [112, 26]].map(([x, h]) => `${ink(`M${x} 196V${196 - h}`, 0.9, '#3a2a22')}${wash(`M${x} ${196 - h + 2}C${x + 12} ${196 - h + 6} ${x + 14} ${190 - h / 2} ${x + 12} 192H${x}z`, '#d6452e', 0.95)}${[1, 2, 3].map(k => `<path d="M${x} ${f1(196 - h + k * h / 4)}h${f1(12 + k)}" stroke="#8a2a1a" stroke-width=".5"/>`).join('')}`).join('')}
    <!-- Le Star Ferry -->
    ${blot('M250 184h50l-4 6h-42z', '#2f6a4a', 0.95)}${wash(rect(256, 176, 38, 8), '#f3ecdf', 0.98)}${blot(rect(260, 178, 30, 3), '#2f6a4a', 0.8)}
  `);
}

/* ---------- Canton : la tour de Canton, la rivière des Perles, les maisons à arcades, le kapokier rouge ---------- */
function canton() {
  let tour = '';
  for (let i = 0; i <= 14; i++) {
    const y = 150 - i * 8, w = 14 - 8 * Math.sin((i / 14) * Math.PI) * 0.9 + (i > 10 ? -1 : 0);
    tour += `<path d="M${f1(196 - w)} ${y}L${f1(196 + w)} ${y - 8}M${f1(196 + w)} ${y}L${f1(196 - w)} ${y - 8}" stroke="#d2709a" stroke-width=".8" opacity=".9"/>`;
  }
  return svg(18, ['#5a6aa6', '#c98fb2', '#f4c7a2', '#f5e2c4'], `
    ${wash('M-5 140C40 128 90 132 140 128C200 124 260 132 365 126V150H-5z', '#8a86a8', 0.6)}
    ${[[110, 96, 16], [128, 108, 12], [240, 92, 18], [262, 104, 14], [290, 112, 16], [320, 100, 14], [76, 114, 16]].map(([x, top, w]) => `${wash(rect(x, top, w, 150 - top), '#8e8eb4', 0.85)}${fenetres(x + 2, x + w - 4, top + 4, 144, 4, 6, 2, 2.4, '#ffe2a0', 0.65)}`).join('')}
    ${wash('M181 150Q188 100 184 38H208Q204 100 211 150z', '#e7a0bf', 0.35, false)}${tour}
    ${ink('M181 150Q188 100 184 38M211 150Q204 100 208 38', 1.1, '#b24f7d', 0.9)}${ink('M196 38V6', 1.2, '#b24f7d')}${wash(ell(196, 38, 12, 3), '#e7a0bf', 0.9)}
    ${eau(150, 176, '#6c7ea8', '#ffd2a6', 14)}
    <!-- Maisons à arcades (骑楼) -->
    ${wash('M-5 220V170H365V220z', '#e6c7a0', 0.95)}
    ${[...Array(10)].map((_, i) => `${blot(`M${f1(4 + i * 36)} 220V200Q${f1(16 + i * 36)} 186 ${f1(28 + i * 36)} 200V220z`, '#7a4a32', 0.85)}${blot(rect(8 + i * 36, 176, 8, 10) + rect(20 + i * 36, 176, 8, 10), '#6a8aa6', 0.8)}`).join('')}
    ${ink('M-5 170H365M-5 190H365', 1, '#9a6a4a', 0.7)}
    ${blot('M-5 166H365V171H-5z', '#b8553a', 0.85)}
    <!-- Kapokier en fleurs -->
    ${ink('M332 170c-2-16 2-30-4-46M330 140c8-6 14-8 22-8M328 130c-8-4-14-10-18-18', 2.2, '#4a3626')}
    ${[[322, 112], [312, 116], [352, 130], [344, 124], [338, 112], [326, 102], [316, 106]].map(([x, y]) => wash(circ(x, y, 3.2), '#e2402c', 0.95, false)).join('')}
    ${oiseaux([[60, 60], [72, 54, 0.8]])}
  `);
}

/* ---------- Guilin : la colline en trompe d'éléphant, les pics de la rivière Li, le pêcheur aux cormorans ---------- */
function guilin() {
  const pic = (x, w, h, c, o = 0.85) => wash(`M${x - w} 160C${x - w * 0.8} ${160 - h * 0.6} ${x - w * 0.5} ${160 - h} ${x} ${160 - h}C${x + w * 0.5} ${160 - h} ${x + w * 0.8} ${160 - h * 0.6} ${x + w} 160z`, c, o);
  return svg(19, ['#c7d6dc', '#e6ece6', '#eef0e4'], `
    ${[[40, 26, 92], [110, 22, 104], [180, 28, 86], [250, 24, 100], [320, 30, 90]].map(([x, w, h]) => pic(x, w, h, '#a9bfb8', 0.6)).join('')}
    ${[[10, 26, 70], [80, 22, 80], [150, 30, 66], [214, 24, 78], [290, 28, 74], [350, 22, 60]].map(([x, w, h]) => pic(x, w, h, '#6f9a82', 0.8)).join('')}
    ${wash('M-5 140C60 132 120 138 180 134C240 130 300 136 365 132V160H-5z', '#eef0e4', 0.55, false)}
    <!-- Colline en trompe d'éléphant -->
    ${wash('M200 162C200 130 214 112 240 108C266 104 290 112 300 130C306 142 306 152 304 162H290C290 150 284 140 276 138C266 136 262 146 262 162z', '#5f7f5c', 0.95)}
    ${wash('M262 162C262 146 266 136 276 138C284 140 290 150 290 162z', '#9fc0c4', 0.9, false)}
    ${ink('M200 162C200 130 214 112 240 108C266 104 290 112 300 130C306 142 306 152 304 162M262 162C262 146 266 136 276 138C284 140 290 150 290 162', 0.9, '#3a4a3a', 0.8)}
    ${eau(160, 220, '#8fb4b0', '#ffffff', 16)}
    ${wash('M200 162C204 178 220 186 240 186C262 186 296 180 304 162z', '#5f7f5c', 0.25, false)}
    <!-- Radeau de bambou, pêcheur au chapeau conique, cormorans -->
    ${blot('M70 192H150L146 198H74z', '#a88a54', 0.95)}${[...Array(7)].map((_, i) => `<path d="M${74 + i * 11} 192v6" stroke="#7a6034" stroke-width=".6"/>`).join('')}
    ${ink('M108 192v-14', 2.4, '#3a4a5a')}${wash(circ(108, 175, 3), '#e9c9a6', 0.95)}${blot('M98 174L108 166L118 174z', '#c9a25a', 0.95)}
    ${ink('M110 182l26 -16', 0.9, '#5a4630')}
    ${[[84, 190], [132, 190]].map(([x, y]) => blot(`M${x} ${y}c2-5 5-6 6-9c1 0 2 1 1 2c-1 3-2 5 1 7z`, '#2a2a2a', 0.9)).join('')}
    ${oiseaux([[170, 70], [182, 64, 0.8], [60, 80, 0.9]])}
  `);
}

/* ---------- Kunming : le lac Dian et ses mouettes, les monts de l'Ouest, l'arche du Cheval d'or, les fleurs ---------- */
function kunming() {
  return svg(20, ['#4f8fd0', '#9ec8ea', '#eaf2f2'], `
    ${nuage(40, 34, 1.3)}${nuage(220, 26, 1.1)}${nuage(300, 50)}
    ${wash('M120 120C150 90 180 70 220 64C260 60 300 80 330 100L365 110V130H120z', '#6f8f7a', 0.85)}
    ${ink('M232 66C236 84 236 100 230 116M250 64C254 80 256 96 252 112', 0.6, '#4a6450', 0.7)}
    ${eau(120, 172, '#5f9fca', '#ffffff', 16)}
    <!-- L'arche du Cheval d'or et du Coq de jade -->
    ${[34, 62, 90].map(x => blot(rect(x - 3, 106, 6, 60), '#b8352a', 0.95)).join('')}
    ${wash(rect(30, 112, 64, 10), '#2f7a6a', 0.9)}${wash(rect(40, 115, 44, 4), '#d6a93a', 0.95, false)}
    ${toit(48, 106, 34, 8, '#c9962e', '#7a5512')}${toit(76, 106, 34, 8, '#c9962e', '#7a5512')}${toit(62, 96, 30, 8, '#c9962e', '#7a5512')}
    ${wash(rect(52, 100, 20, 6), '#b8352a', 0.95)}
    <!-- Mouettes rieuses -->
    ${[[150, 96], [170, 88], [190, 102], [214, 92], [240, 106], [268, 96], [296, 110], [130, 110], [320, 94]].map(([x, y], i) => `${ink(`M${x - 6} ${y - 2}q3 -3 6 1q3 -4 6 -1`, 1.4, '#ffffff', 0.95)}${ink(`M${x - 1} ${y - 1}h2`, 1.2, '#2a2a2a', 0.8)}${i % 3 ? '' : ink(`M${x - 6} ${y - 2}l-1 1M${x + 6} ${y - 2}l1 1`, 0.6, '#2a2a2a', 0.8)}`).join('')}
    <!-- Champ de fleurs (la « ville du printemps éternel ») -->
    ${wash('M-5 220V168C60 160 140 170 200 164C260 158 320 166 365 162V220z', '#7faf5a', 0.9)}
    ${[...Array(60)].map(() => { const x = f1(rnd() * 360), y = f1(172 + rnd() * 46); return wash(circ(x, y, f1(1.6 + rnd() * 1.6)), ['#e2402c', '#f2b84b', '#e98fa0', '#c25ab0', '#ffffff'][Math.floor(rnd() * 5)], 0.95, false); }).join('')}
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
    ${wash('M-5 120L30 86L52 100L84 64L110 92L140 74L176 98L206 70L236 94L268 60L300 90L330 76L365 96V140H-5z', '#8aa3bf', 0.75)}
    ${wash('M84 64L96 77L90 76L84 82L78 76zM268 60L282 76L274 74L268 80L262 74zM206 70L216 81L210 80L204 84L198 79zM30 86L39 96L33 95L28 99z', '#ffffff', 0.95, false)}
    ${wash('M-5 132L40 110L80 122L130 104L180 118L230 102L280 120L330 106L365 116V150H-5z', '#a9b7a0', 0.6)}
    ${wash('M28 200C60 170 92 150 130 128C160 112 200 110 232 126C270 146 306 170 336 200z', '#a5835a', 0.88)}
    ${wash('M60 194C100 168 140 150 180 146C220 150 260 170 300 196z', '#8c6a45', 0.4, false)}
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
    ${wash('M-5 220V196C40 192 80 198 120 194C170 190 220 196 260 192C300 190 330 194 365 192V220z', '#c9b48e', 0.9)}
    ${[[14, 196], [44, 198], [300, 195], [330, 197]].map(([x, y]) => `${wash(rect(x, y - 10, 22, 12), '#f3ede2', 0.95)}${blot(`M${x} ${y - 11}h22v2h-22z`, '#5a2a1a', 0.85)}${blot(rect(x + 5, y - 6, 3, 3) + rect(x + 13, y - 6, 3, 3), '#2e221b', 0.8)}`).join('')}
    ${[[150, 206], [162, 210], [204, 208], [216, 205]].map(([x, y]) => `${wash(ell(x, y - 14, 5, 13), '#6f8f3a', 0.85)}${ink(`M${x} ${y}v-8`, 0.9, '#4a3a2a')}`).join('')}
    ${drapeaux(-4, 150, 64, 182, 6, 12)}${drapeaux(296, 184, 364, 150, 6, 12)}
  `);
}

/* ---------- Chengdu : les pandas géants dans les bambous, les monts du Sichuan dans la brume ---------- */
function chengdu() {
  // Panda assis, vu de face (origine : entre les pattes arrière)
  const panda = (x, y, s, bambouEnMain = false) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="-14" rx="14" ry="15" fill="#f7f4ee" stroke="${INK}" stroke-width=".7"/>
    ${blot('M-13 -22C-10 -28 10 -28 13 -22C12 -18 8 -17 6 -18C4 -12 2 -8 -2 -8C-4 -10 -6 -14 -6 -18C-8 -17 -12 -18 -13 -22z', '#2a2624', 0.95)}
    ${blot(`${ell(-9, -3, 6.5, 5)}${ell(9, -3, 6.5, 5)}`, '#2a2624', 0.95)}
    <circle cx="0" cy="-34" r="11.5" fill="#f7f4ee" stroke="${INK}" stroke-width=".7"/>
    ${blot(`${circ(-8.5, -43, 4)}${circ(8.5, -43, 4)}`, '#2a2624', 0.95)}
    <ellipse cx="-4.6" cy="-35" rx="2.8" ry="3.8" fill="#2a2624" transform="rotate(30 -4.6 -35)"/><ellipse cx="4.6" cy="-35" rx="2.8" ry="3.8" fill="#2a2624" transform="rotate(-30 4.6 -35)"/>
    <circle cx="-4.2" cy="-35.4" r=".9" fill="#fff"/><circle cx="4.2" cy="-35.4" r=".9" fill="#fff"/>
    <path d="M-1.6 -29.6h3.2l-1.6 1.6z" fill="#2a2624"/>${ink('M-1.6 -27q1.6 1.2 3.2 0', 0.5)}
    ${wash(`${circ(-6.5, -29.5, 1.8)}${circ(6.5, -29.5, 1.8)}`, '#e98fa0', 0.45, false)}
    ${bambouEnMain ? `${ink('M6 -14L20 -46', 1.6, '#5f8f4a')}<path d="M20 -46q6 -3 12 -1q-6 2 -12 1z" fill="#4f8a44"/><path d="M17 -39q6 -4 12 -3q-6 2 -12 3z" fill="#4f8a44"/>${blot(ell(6, -15, 3.4, 2.6), '#2a2624', 0.95)}` : ''}
  </g>`;
  const bambou = (x, h, c = '#5f8f4a') => `${ink(`M${x} 220V${220 - h}`, 3, c, 0.95)}${[...Array(Math.floor(h / 22))].map((_, i) => `<path d="M${x - 2} ${220 - 22 * (i + 1)}h4" stroke="#3f6a34" stroke-width="1"/>${ink(`M${x} ${220 - 22 * (i + 1)}q${i % 2 ? 10 : -10} -4 ${i % 2 ? 18 : -18} -2`, 0.8, '#5f8f4a', 0.9)}`).join('')}`;
  const feuilles = (x, y, n) => [...Array(n)].map((_, i) => { const a = (i / n) * 140 - 160 + rnd() * 20; return `<path d="M${x} ${y}q4 -1.6 10 0q-6 1.2 -10 0z" fill="#4f8a44" opacity=".85" transform="rotate(${Math.round(a)} ${x} ${y})" filter="url(#en)"/>`; }).join('');
  return svg(22, ['#c8d8cc', '#e3ebe0', '#f1efe2'], `
    ${wash('M-5 110C40 80 80 70 130 84C170 60 220 54 260 76C300 62 340 70 365 82V140H-5z', '#a9c2ad', 0.6)}
    ${wash('M-5 130C50 110 110 112 160 120C220 106 280 108 365 118V150H-5z', '#86a88a', 0.6)}
    ${wash('M-5 150C80 140 160 146 240 140C300 136 340 140 365 138V220H-5z', '#a6c486', 0.9)}
    ${[20, 44, 300, 322, 346].map((x, i) => bambou(x, 150 + (i % 3) * 20)).join('')}
    ${[[20, 80], [44, 60], [300, 70], [322, 50], [346, 74]].map(([x, y]) => feuilles(x, y, 7)).join('')}
    <!-- Une branche couchée et deux pandas -->
    <!-- Pavillon de thé aux lampions, derrière les bambous -->
    ${wash(rect(86, 120, 56, 26), '#b8352a', 0.9)}${[...Array(6)].map((_, i) => `<path d="M${90 + i * 10} 124v22" stroke="#7d1f16" stroke-width="1.2" opacity=".7"/>`).join('')}${toit(114, 120, 70, 12, '#3a3a3e')}${lampions([[94, 128], [134, 128]], 2.6)}
    ${wash(ell(196, 206, 54, 7), '#7f9f5c', 0.5, false)}
    ${panda(176, 204, 1.6, true)}${panda(232, 206, 1.05)}
    ${feuilles(150, 206, 6)}${feuilles(262, 208, 5)}
    ${oiseaux([[150, 50], [162, 44, 0.8]])}
  `);
}

/* ---------- Chongqing : Hongyadong la nuit, maisons sur pilotis accrochées à la falaise, le téléphérique sur le Yangzi ---------- */
function chongqing() {
  const etage = (y, w, x0) => `${wash(rect(x0, y, w, 13), '#6a4a3a', 0.95)}${fenetres(x0 + 3, x0 + w - 6, y + 3, y + 8, 7, 6, 4, 5, '#ffcf6a', 0.95)}${toit(x0 + w / 2, y, w + 8, 6, '#3a2a2a', '#1a1414')}`;
  return svg(23, ['#1f2547', '#3b3f6e', '#6a5a7e'], `
    ${[...Array(30)].map(() => `<circle cx="${f1(rnd() * 360)}" cy="${f1(rnd() * 60)}" r="${f1(0.4 + rnd() * 0.6)}" fill="#fff" opacity=".7"/>`).join('')}
    ${[[200, 60, 18], [222, 44, 16], [246, 70, 20], [272, 50, 14], [292, 66, 18], [318, 40, 16], [340, 62, 20]].map(([x, top, w]) => `${wash(rect(x, top, w, 120 - top), '#3f4672', 0.95)}${fenetres(x + 2, x + w - 4, top + 4, 116, 4, 5, 2, 2.2, '#ffd98a', 0.7)}`).join('')}
    <!-- Hongyadong : étages en gradins sur la falaise -->
    ${wash('M-5 60C30 70 60 90 90 104C120 118 150 124 170 130V180H-5z', '#3a3026', 0.95)}
    ${etage(70, 50, -2)}${etage(84, 66, 4)}${etage(98, 80, 10)}${etage(112, 96, 16)}${etage(126, 112, 22)}${etage(140, 128, 28)}
    ${[...Array(9)].map((_, i) => ink(`M${40 + i * 14} 154V178`, 1.4, '#5a4030', 0.9)).join('')}
    ${lampions([[40, 82], [70, 96], [100, 110], [130, 124], [156, 138]], 2)}
    ${eau(160, 220, '#2f3a62', '#ffcf6a', 24)}
    ${wash('M20 166H150L140 196H30z', '#ffcf6a', 0.18, false)}
    <!-- Le téléphérique -->
    ${ink('M150 40L365 130', 0.8, '#c9c9d6', 0.9)}
    ${ink('M258 85v6', 0.8, '#c9c9d6')}${wash(rect(250, 91, 18, 12), '#d6452e', 0.98)}${blot(rect(253, 94, 12, 4), '#ffe2a0', 0.9)}
    ${wash('M140 214C200 204 280 210 365 200V220H140z', '#1c2238', 0.9, false)}
  `);
}

/* ---------- Xi'an : la muraille et sa porte, la grande pagode de l'Oie sauvage, l'armée de terre cuite ---------- */
function xian() {
  const soldat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${wash('M-6 0L-5 -16C-5 -20 5 -20 5 -16L6 0z', '#b88a64', 0.98)}${wash(circ(0, -22, 4.2), '#c79a72', 0.98)}${blot('M-3 -26c1-3 5-3 6 0l-1 1h-4z', '#8a6040', 0.95)}${ink('M-5 -12h10M-5 -6h10', 0.5, '#7a5434', 0.8)}${ink('M-6 -14l-3 8M6 -14l3 8', 1.4, '#a87a54')}${ink('M-6 0h12', 0.6, '#7a5434')}</g>`;
  const pagode = [...Array(7)].map((_, i) => { const w = 30 - i * 3, y = 104 - i * 10; return `${wash(rect(70 - w / 2, y - 9, w, 9), '#c9a47a', 0.96)}${blot(rect(68, y - 7, 4, 5), '#5a3a24', 0.85)}${blot(`M${70 - w / 2 - 3} ${y - 9}h${w + 6}l-2 -2h${-w - 2}z`, '#7a5a3a', 0.9)}`; }).join('');
  return svg(24, ['#d7b98a', '#ecd8b4', '#f4ead6'], `
    ${wash(circ(300, 40, 14), '#f2c27a', 0.7, false)}
    ${wash('M-5 112C60 104 120 108 180 104C240 100 300 106 365 102V130H-5z', '#cdb08a', 0.6)}
    ${pagode}${ink('M70 34v-8', 1.2, '#5a3a24')}
    <!-- La muraille et la tour de la porte -->
    ${wash('M-5 120H365V164H-5z', '#9a8a74', 0.95)}${[...Array(46)].map((_, i) => blot(rect(-4 + i * 8, 115, 5, 5), '#847560', 0.95)).join('')}
    ${[...Array(8)].map((_, k) => `<path d="M-5 ${126 + k * 5}H365" stroke="#847560" stroke-width=".4" opacity=".5"/>`).join('')}
    ${wash(rect(170, 78, 92, 38), '#b8352a', 0.96)}${[...Array(10)].map((_, i) => `<path d="M${174 + i * 9.4} 84v32" stroke="#7d1f16" stroke-width="1.3" opacity=".7"/>`).join('')}
    ${toit(216, 92, 108, 10, '#4a5a5a')}${wash(rect(180, 66, 72, 18), '#b8352a', 0.96)}${toit(216, 68, 92, 14, '#4a5a5a')}
    ${blot('M204 164V146Q216 132 228 146V164z', '#2f2b28', 0.9)}
    ${lampions([[186, 102], [204, 102], [228, 102], [246, 102]], 2.6)}
    <!-- Les guerriers de terre cuite -->
    ${wash('M-5 164H365V220H-5z', '#c9a882', 0.9)}${ink('M-5 182H365', 3, '#a8885e', 0.5)}
    ${[30, 62, 94, 126, 158, 190, 222, 254, 286, 318, 350].map((x, i) => soldat(x, 212, 1.4 - (i % 2) * 0.06)).join('')}
    ${[46, 78, 110, 142, 174, 206, 238, 270, 302, 334].map(x => soldat(x, 184, 0.95)).join('')}
  `);
}

/* ---------- Luoyang : les grottes de Longmen et le grand Bouddha, la rivière Yi, les pivoines ---------- */
function luoyang() {
  return svg(25, ['#b7cbd8', '#e2e6e0', '#f3ecdc'], `
    ${nuage(280, 28)}
    ${wash('M-5 30C60 24 140 28 220 22C280 18 330 24 365 22V150H-5z', '#b49a7c', 0.92)}
    ${ink('M-5 60C60 56 140 62 220 54C280 50 330 56 365 54M-5 104C80 100 160 106 240 100C300 98 340 102 365 100', 0.6, '#8a7258', 0.6)}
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
    ${wash('M-5 220V180C80 176 160 182 240 178C300 176 340 178 365 176V220z', '#6f9a54', 0.9)}
    ${[[24, 196, 9], [62, 204, 7], [104, 194, 8], [256, 200, 9], [300, 192, 8], [338, 204, 9], [150, 208, 6], [204, 206, 7]].map(([x, y, r], i) => `${wash(circ(x, y, r), ['#e45d7a', '#f19ab0', '#c2304e'][i % 3], 0.95)}${wash(circ(x, y, r * 0.6), '#fbd3dc', 0.55, false)}${wash(circ(x, y, r * 0.25), '#f2c94c', 0.9, false)}`).join('')}
    ${oiseaux([[60, 16], [72, 12, 0.8]])}
  `);
}

/* ---------- Harbin : la cathédrale Sainte-Sophie, les palais de glace, la neige ---------- */
function harbin() {
  const glace = (x, w, h, c) => `${wash(`M${x} 176V${176 - h}h${w}V176z`, c, 0.75)}${wash(`M${x - 2} ${176 - h}L${x + w / 2} ${176 - h - w * 0.9}L${x + w + 2} ${176 - h}z`, c, 0.85)}${ink(`M${x + 2} ${176 - h + 4}V172M${x + w - 2} ${176 - h + 4}V172`, 0.5, '#ffffff', 0.8)}`;
  return svg(26, ['#1c2a5a', '#34508a', '#6f8ec0'], `
    ${[...Array(40)].map(() => `<circle cx="${f1(rnd() * 360)}" cy="${f1(rnd() * 200)}" r="${f1(0.6 + rnd() * 1.2)}" fill="#fff" opacity="${(0.5 + rnd() * 0.5).toFixed(2)}"/>`).join('')}
    <!-- Sainte-Sophie : briques rouges, bulbe vert -->
    ${wash(rect(40, 110, 76, 66), '#a8503a', 0.97)}${wash(rect(62, 76, 32, 34), '#a8503a', 0.97)}
    ${wash('M58 78C58 56 70 44 78 36C86 44 98 56 98 78z', '#3f8f6e', 0.97)}${ink('M78 36v-14M73 27h10', 1.2, '#d6a93a')}
    ${wash('M36 112C36 100 42 94 46 90C50 94 56 100 56 112zM100 112C100 100 106 94 110 90C114 94 120 100 120 112z', '#3f8f6e', 0.95)}
    ${ink('M46 90v-8M110 90v-8', 0.9, '#d6a93a')}
    ${blot('M70 176V150Q78 140 86 150V176z', '#3a2420', 0.9)}${blot(rect(48, 124, 8, 14) + rect(100, 124, 8, 14) + rect(72, 86, 4, 12) + rect(80, 86, 4, 12), '#f2c27a', 0.85)}
    ${ink('M40 110H116M62 76H94', 0.7, '#6a2a1a', 0.8)}
    ${wash('M56 78C64 74 92 74 100 78M34 112h24M98 112h24', '#ffffff', 0.85, false)}
    <!-- Palais de glace -->
    ${glace(150, 18, 70, '#7fd6e6')}${glace(170, 22, 96, '#a4e4f0')}${glace(194, 16, 60, '#f2a7d4')}${glace(212, 28, 110, '#9fd0f6')}${glace(242, 16, 74, '#b7f0d8')}${glace(260, 22, 90, '#f6e2a0')}${glace(284, 18, 64, '#7fd6e6')}${glace(304, 26, 100, '#c7b6f2')}${glace(332, 16, 70, '#a4e4f0')}
    ${wash('M140 176H365V150H140z', '#bfe8f2', 0.3, false)}
    <!-- Neige -->
    ${wash('M-5 220V174C60 168 140 176 220 170C280 166 330 172 365 168V220z', '#eef4fb', 0.98)}
    ${wash('M-5 196C80 190 160 198 240 192C300 188 340 192 365 190V220H-5z', '#d6e2f2', 0.6, false)}
    ${pin(22, 190, 1.4, '#2f5a4a')}${wash('M8 170C14 166 30 166 36 170C30 168 14 168 8 170z', '#ffffff', 0.9, false)}
  `);
}

// Les unités de la série et leur ville (voir CITIES dans js/views/carte.js)
export const VILLES_DESSINS = {
  tons: pekin, saluer: tianjin, presenter: nankin, compter: suzhou, famille: shanghai, temps: hangzhou,
  manger: hongkong, lieux: canton, verbes: guilin, questions: kunming, decrire: lhassa, corps: chengdu,
  couleurs: chongqing, transports: xian, loisirs: luoyang, travail: harbin,
};
