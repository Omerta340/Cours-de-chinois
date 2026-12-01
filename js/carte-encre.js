// Fond de la carte de la série, à l'encre et à l'aquarelle (source de art/carte/fond.webp).
// Carte stylisée de la Chine, sans frontières : déserts, montagnes, fleuve Jaune, Yangzi, rivière des Perles, mers,
// et trois grands lieux d'histoire : la Grande Muraille, la route de la soie et le Grand Canal.
// Cadre de 400 × 500 ; les positions des villes (en %) sont dans js/views/carte.js.
import { DEFS, PAL, circ, ell, wash, ink, blot } from './art-encre.js';

const { INK, OCHRE, OCHRE2, INDIGO, INDIGO2, JADE, JADE2, PAPER, BROWN } = PAL;
const SEA = '#9fbccb', RIVER = '#6f9fb8', WALL = '#8a5a34';
// Les points sont donnés en % (x sur 100, y sur 100), comme les villes
const P = (x, y) => `${(x * 4).toFixed(1)} ${(y * 5).toFixed(1)}`;
const path = pts => pts.map(([c, ...v]) => c + v.map(([x, y]) => P(x, y)).join(' ')).join('');
const washS = (d, c, w, o = 0.85) => `<g filter="url(#aq)"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/></g>`;
const GRAIN = `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="5"/>
  <feColorMatrix values="0 0 0 0 .32 0 0 0 0 .22 0 0 0 0 .12 0 0 0 .55 -.2"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;

// Un massif de montagnes au lavis : pics en triangles doux, crêtes à l'encre
function range(x0, y0, x1, n, h, c = INDIGO2, o = 0.55, seed = 1) {
  let s = '', ridge = '';
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const x = x0 + (x1 - x0) * t, y = y0 + ((i * 7 + seed * 3) % 5) * 0.4;
    const hh = h * (0.75 + ((i * 13 + seed) % 7) / 14), w = h * 0.9;
    const d = `M${P(x - w, y)}L${P(x - w * 0.25, y - hh * 0.9)}L${P(x, y - hh)}L${P(x + w * 0.4, y - hh * 0.75)}L${P(x + w, y)}Z`;
    s += wash(d, c, o);
    ridge += `M${P(x - w * 0.7, y - hh * 0.3)}L${P(x - w * 0.25, y - hh * 0.9)}L${P(x, y - hh)}L${P(x + w * 0.4, y - hh * 0.75)}`;
  }
  return s + ink(ridge, 0.8, INK, 0.45);
}
// Pics de calcaire de Guilin : hauts et arrondis
const karst = pts => pts.map(([x, y, h]) => wash(`M${P(x - 1.6, y)}C${P(x - 1.6, y - h)} ${P(x + 1.6, y - h)} ${P(x + 1.6, y)}Z`, JADE, 0.6)
  + ink(`M${P(x - 1.6, y)}C${P(x - 1.6, y - h)} ${P(x + 1.6, y - h)} ${P(x + 1.6, y)}`, 0.7, INK, 0.4)).join('');
// Nuage porte-bonheur, au trait
const cloud = (x, y, k = 1) => `<g transform="translate(${(x * 4).toFixed(1)} ${(y * 5).toFixed(1)}) scale(${k})">${ink('M8 18.6c-3.6 0-5.4-4.2-2.8-6.6c2.4-2.1 6.2-.6 6 2.4c-.1 1.7-1.9 2.3-3 1.4M11.2 11.6c-.5-4.8 4-8 8.4-6.7c2.8.8 4 4 2.8 6.3c-1.2 1.9-3.8 1.9-4.6 0c-.5-1.4.9-2.5 2.1-1.9M22.6 10.6c2.5-3.6 8.4-3.6 10.3.4c1.7 3.6-1.3 7.1-4.6 6.5c-2.1-.4-2.7-2.9-1.2-4.2c1.2-.7 2.5.2 2.3 1.4M8 18.6h28.4c4.2 0 6.8 1.5 8.6 3.8', 1.1, '#b0473a', 0.45)}</g>`;

// La mer : du golfe de Bohai jusqu'à la mer de Chine du Sud
const SEA_PATH = path([
  ['M', [100, 12]], ['L', [96, 14]], ['C', [92, 18], [88, 22], [84, 26]], ['C', [81, 29], [81, 32], [84, 33]],
  ['C', [88, 34], [93, 32], [97, 36]], ['C', [99, 39], [94, 41], [90, 42]], ['C', [88, 44], [91, 47], [94, 50]],
  ['C', [97, 53], [97, 58], [95, 61]], ['C', [92, 66], [90, 70], [87, 74]], ['C', [83, 80], [79, 86], [74, 90]],
  ['C', [70, 93], [64, 94], [58, 95]], ['C', [52, 96], [46, 97], [40, 100]], ['L', [100, 100]], ['Z'],
]);
const COAST = path([
  ['M', [96, 14]], ['C', [92, 18], [88, 22], [84, 26]], ['C', [81, 29], [81, 32], [84, 33]],
  ['C', [88, 34], [93, 32], [97, 36]], ['C', [99, 39], [94, 41], [90, 42]], ['C', [88, 44], [91, 47], [94, 50]],
  ['C', [97, 53], [97, 58], [95, 61]], ['C', [92, 66], [90, 70], [87, 74]], ['C', [83, 80], [79, 86], [74, 90]],
  ['C', [70, 93], [64, 94], [58, 95]], ['C', [52, 96], [46, 97], [40, 100]],
]);
// Îles (sans nom ni frontière)
const ISLANDS = `${wash(`M${P(97.5, 70)}C${P(100, 72)} ${P(100, 78)} ${P(98, 81)}C${P(96, 79)} ${P(96, 73)} ${P(97.5, 70)}Z`, '#efe1c2', 0.95)}
  ${wash(`M${P(48, 98)}C${P(52, 96.6)} ${P(56, 97.4)} ${P(55, 100.5)}L${P(47, 100.5)}Z`, '#efe1c2', 0.95)}`;

const YELLOW_RIVER = path([['M', [14, 42]], ['C', [22, 38], [28, 40], [33, 37]], ['C', [38, 33], [38, 22], [44, 19]], ['C', [50, 17], [54, 20], [54, 26]],
  ['C', [54, 32], [56, 37], [62, 38]], ['C', [70, 39], [76, 35], [83, 32.6]]]);
const WEI = path([['M', [34, 43]], ['C', [40, 42], [48, 40], [54, 37.6]]]);
const YANGTZE = path([['M', [8, 44]], ['C', [12, 52], [18, 62], [26, 64]], ['C', [32, 65], [36, 61], [40, 62]], ['C', [48, 63], [56, 61], [62, 58]],
  ['C', [66, 56], [68, 51], [72, 50]], ['C', [78, 49], [86, 48], [94, 51.6]]]);
const PEARL = path([['M', [38, 80]], ['C', [44, 82], [50, 80], [55, 83]], ['C', [58, 85], [60, 88], [64, 90]], ['L', [68, 92.6]]]);
const LI_RIVER = path([['M', [50, 73]], ['C', [51, 77], [53, 80], [55, 83]]]);
const GREAT_WALL = [[22, 31], [27, 27.6], [32, 26], [37, 22], [42, 18.6], [47, 16.4], [52, 17], [57, 18.4], [62, 18.6], [66, 19.6], [71, 20.4], [75, 22.4], [79, 25], [82, 27.4]];
const SILK_ROAD = path([['M', [44, 42]], ['C', [40, 41.6], [36, 40], [32, 38]], ['C', [28, 36], [24, 33], [20, 31]], ['C', [16, 29], [12, 27], [6, 25]], ['L', [0, 24]]]);
const GRAND_CANAL = path([['M', [68, 24]], ['C', [72, 25], [76, 26], [77, 28]], ['C', [78, 32], [77, 36], [75, 40]], ['C', [73, 44], [72, 47], [73, 50]],
  ['C', [76, 51], [80, 50], [82, 50]], ['C', [83, 53], [82, 56], [80, 58]]]);

function greatWall() {
  const d = GREAT_WALL.map(([x, y], i) => `${i ? 'L' : 'M'}${P(x, y)}`).join('');
  let crenels = '';
  for (let i = 0; i + 1 < GREAT_WALL.length; i++) {
    const [x0, y0] = GREAT_WALL[i], [x1, y1] = GREAT_WALL[i + 1];
    for (let t = 0.2; t < 1; t += 0.4) {
      const x = (x0 + (x1 - x0) * t) * 4, y = (y0 + (y1 - y0) * t) * 5;
      crenels += `M${(x - 1.4).toFixed(1)} ${(y - 1).toFixed(1)}v-3h2.8v3`;
    }
  }
  // Tours de guet aux deux bouts : Jiayuguan à l'ouest, Shanhaiguan au bord de la mer
  const tower = (x, y) => `${wash(`M${(x * 4 - 4).toFixed(1)} ${(y * 5).toFixed(1)}v-8h8v8z`, '#b98a5c', 0.95)}${blot(`M${(x * 4 - 5.4).toFixed(1)} ${(y * 5 - 8).toFixed(1)}l5.4-4l5.4 4z`, '#5a3a24', 0.85)}`;
  return `${washS(d, '#c9a06a', 4.4, 0.7)}${ink(d, 1.4, WALL, 0.9)}${ink(crenels, 1.1, WALL, 0.85)}${tower(22, 31)}${tower(82, 27.4)}`;
}

export const CARTE_FOND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">${DEFS}<defs>${GRAIN}
  <radialGradient id="papier" cx="45%" cy="40%" r="80%"><stop offset="0" stop-color="#f8eed6"/><stop offset="1" stop-color="#e9d5a8"/></radialGradient></defs>
  <rect width="400" height="500" fill="url(#papier)"/>
  ${wash(`M${P(30, 8)}C${P(40, 5)} ${P(56, 6)} ${P(62, 10)}C${P(64, 14)} ${P(52, 17)} ${P(40, 16)}C${P(32, 15)} ${P(26, 12)} ${P(30, 8)}Z`, OCHRE2, 0.75)}
  ${wash(`M${P(2, 22)}C${P(8, 19)} ${P(18, 20)} ${P(21, 24)}C${P(22, 28)} ${P(12, 30)} ${P(5, 29)}C${P(1, 28)} ${P(0, 24)} ${P(2, 22)}Z`, OCHRE2, 0.75)}
  ${ink(`M${P(36, 11)}q2-1 4 0t4 0M${P(46, 13)}q2-1 4 0t4 0M${P(6, 25)}q2-1 4 0t4 0`, 0.7, OCHRE, 0.7)}
  ${wash(`M${P(0, 40)}C${P(10, 36)} ${P(24, 38)} ${P(30, 44)}C${P(32, 52)} ${P(28, 64)} ${P(20, 68)}C${P(10, 70)} ${P(0, 68)} ${P(0, 60)}Z`, '#d9c7a4', 0.45, false)}
  ${wash(SEA_PATH, SEA, 0.8)}${ISLANDS}
  ${ink(COAST, 1.1, '#4d6f80', 0.6)}
  ${ink(`M${P(90, 62)}q1.6-1.6 3.2 0q-1.4 1.2-2.6 0M${P(84, 78)}q1.6-1.6 3.2 0q-1.4 1.2-2.6 0M${P(66, 97)}q1.6-1.6 3.2 0q-1.4 1.2-2.6 0M${P(92, 22)}q1.6-1.6 3.2 0q-1.4 1.2-2.6 0`, 0.9, '#4d6f80', 0.7)}
  ${range(3, 19, 19, 5, 3, INDIGO2, 0.5, 1)}
  ${range(4, 42, 26, 7, 3.6, INDIGO2, 0.55, 2)}
  ${range(22, 33, 30, 3, 3, INDIGO2, 0.5, 3)}
  ${range(2, 66, 24, 8, 4.6, '#8fa4b8', 0.6, 4)}
  ${range(35, 49, 51, 5, 3, JADE2, 0.7, 5)}
  ${range(57, 31, 61, 3, 3.4, JADE2, 0.65, 6)}
  ${range(17, 74, 25, 3, 3, JADE2, 0.65, 7)}
  ${range(73, 57, 76, 2, 2.4, JADE2, 0.7, 8)}
  ${karst([[46, 76, 5], [48.6, 77.4, 6], [51.6, 75.6, 5.4], [54, 77, 4.6], [47, 79, 4]])}
  ${wash(`M${P(30, 52)}C${P(34, 50)} ${P(38, 52)} ${P(36, 57)}C${P(32, 60)} ${P(26, 58)} ${P(30, 52)}Z`, JADE2, 0.35, false)}
  ${washS(YELLOW_RIVER, '#c9a35e', 4.6, 0.75)}${washS(YELLOW_RIVER, '#e3c78a', 1.6, 0.8)}
  ${washS(WEI, '#c9a35e', 2.2, 0.7)}
  ${washS(YANGTZE, RIVER, 5, 0.8)}${washS(YANGTZE, '#bcd6e2', 1.8, 0.8)}
  ${washS(PEARL, RIVER, 3.4, 0.75)}${washS(LI_RIVER, RIVER, 2, 0.75)}
  ${greatWall()}
  ${ink(SILK_ROAD, 1.6, '#a86b2a', 0.85).replace('<path ', '<path stroke-dasharray="5 4" ')}
  ${washS(GRAND_CANAL, RIVER, 2.6, 0.85)}${ink(GRAND_CANAL, 0.7, '#3f6a80', 0.7)}
  ${cloud(4, 3, 0.9)}${cloud(46, 2, 0.75)}${cloud(70, 4.4, 0.6)}
  <rect width="400" height="500" fill="#000" filter="url(#grain)" opacity=".5"/></svg>`;
