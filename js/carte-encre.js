// Fond de la carte de la série, à l'encre et à l'aquarelle (source de art/carte/fond.webp : node tools/build-hd.js --encre carte ; les morceaux « peint » viennent de tools/hd/villes.js).
// Carte stylisée de la Chine, sans frontières : déserts, montagnes, fleuve Jaune, Yangzi, rivière des Perles, mers,
// et trois grands lieux d'histoire : la Grande Muraille, la route de la soie et le Grand Canal.
// Cadre de 400 × 500 ; les positions des villes (en %) sont dans js/views/carte.js.
import { DEFS, wash, ink, blot } from './art-encre.js';

const WALL = '#8a5a34';
// Les points sont donnés en % (x sur 100, y sur 100), comme les villes
const P = (x, y) => `${(x * 4).toFixed(1)} ${(y * 5).toFixed(1)}`;
const path = pts => pts.map(([c, ...v]) => c + v.map(([x, y]) => P(x, y)).join(' ')).join('');
const washS = (d, c, w, o = 0.85) => `<g filter="url(#aq)"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/></g>`;
const peint = (quoi, o = {}) => `<g data-peint="${quoi}" data-o='${JSON.stringify(o)}'/>`;
const fleuve = (d, c, l) => peint('fleuve', { d, c, l });

// Un massif : n sommets de x0 à x1, de hauteur h
function range(x0, y0, x1, n, h, c = '#8d9cc0', neige = 0, seed = 1) {
  return peint('massif', { c, neige, L: Array.from({ length: n }, (_, i) => {
    const x = x0 + (x1 - x0) * (n === 1 ? 0.5 : i / (n - 1)), y = y0 + ((i * 7 + seed * 3) % 5) * 0.4;
    return [x * 4, y * 5, h * 5 * (0.85 + ((i * 13 + seed) % 7) / 14), h * 4];
  }) });
}
// Pics de calcaire de Guilin : hauts et étroits
const karst = pts => peint('massif', { c: '#6f9f7c', L: pts.map(([x, y, h]) => [x * 4, y * 5, h * 5, 7]) });
// Nuage porte-bonheur, au trait
const cloud = (x, y, k = 1) => `<g transform="translate(${(x * 4).toFixed(1)} ${(y * 5).toFixed(1)}) scale(${k})">${ink('M8 18.6c-3.6 0-5.4-4.2-2.8-6.6c2.4-2.1 6.2-.6 6 2.4c-.1 1.7-1.9 2.3-3 1.4M11.2 11.6c-.5-4.8 4-8 8.4-6.7c2.8.8 4 4 2.8 6.3c-1.2 1.9-3.8 1.9-4.6 0c-.5-1.4.9-2.5 2.1-1.9M22.6 10.6c2.5-3.6 8.4-3.6 10.3.4c1.7 3.6-1.3 7.1-4.6 6.5c-2.1-.4-2.7-2.9-1.2-4.2c1.2-.7 2.5.2 2.3 1.4M8 18.6h28.4c4.2 0 6.8 1.5 8.6 3.8', 1.1, '#b0473a', 0.45)}</g>`;

// La mer : du golfe de Bohai jusqu'à la mer de Chine du Sud
const SEA_PATH = path([
  ['M', [100, 12]], ['L', [96, 14]], ['C', [92, 18], [88, 22], [84, 26]], ['C', [81, 29], [81, 32], [84, 33]],
  ['C', [88, 34], [93, 32], [97, 36]], ['C', [99, 39], [94, 41], [90, 42]], ['C', [88, 44], [91, 47], [94, 50]],
  ['C', [97, 53], [97, 58], [95, 61]], ['C', [92, 66], [90, 70], [87, 74]], ['C', [83, 80], [79, 86], [74, 90]],
  ['C', [70, 93], [64, 94], [58, 95]], ['C', [52, 96], [46, 97], [40, 100]], ['L', [100, 100]], ['Z'],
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

export const CARTE_FOND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">${DEFS}
  ${peint('parchemin')}
  ${peint('dunes', { d: `M${P(30, 8)}C${P(40, 5)} ${P(56, 6)} ${P(62, 10)}C${P(64, 14)} ${P(52, 17)} ${P(40, 16)}C${P(32, 15)} ${P(26, 12)} ${P(30, 8)}Z` })}
  ${peint('dunes', { d: `M${P(2, 22)}C${P(8, 19)} ${P(18, 20)} ${P(21, 24)}C${P(22, 28)} ${P(12, 30)} ${P(5, 29)}C${P(1, 28)} ${P(0, 24)} ${P(2, 22)}Z` })}
  ${peint('mer', { d: SEA_PATH })}${ISLANDS}
  ${ink(`M${P(90, 62)}q1.6-1.6 3.2 0q-1.4 1.2-2.6 0M${P(84, 78)}q1.6-1.6 3.2 0q-1.4 1.2-2.6 0M${P(66, 97)}q1.6-1.6 3.2 0q-1.4 1.2-2.6 0M${P(92, 22)}q1.6-1.6 3.2 0q-1.4 1.2-2.6 0`, 0.9, '#e9f5f4', 0.7)}
  ${fleuve(YELLOW_RIVER, '#cf9f4c', 4)}${fleuve(WEI, '#cf9f4c', 2.2)}
  ${fleuve(YANGTZE, '#4f93b8', 4.4)}${fleuve(PEARL, '#4f93b8', 3)}${fleuve(LI_RIVER, '#4f93b8', 1.9)}${fleuve(GRAND_CANAL, '#4a86ac', 2)}
  ${range(3, 19, 19, 5, 3, '#8d9cc0', 1, 1)}
  ${range(22, 33, 30, 3, 3, '#a39a8c', 0, 3)}
  ${range(4, 42, 26, 7, 3.6, '#8d9cc0', 1.05, 2)}
  ${range(2, 66, 24, 8, 4.6, '#7f95bd', 1.15, 4)}
  ${range(57, 31, 61, 3, 3.4, '#7da27a', 0, 6)}
  ${range(35, 49, 51, 5, 3, '#7da27a', 0, 5)}
  ${range(73, 57, 76, 2, 2.4, '#7da27a', 0, 8)}
  ${range(17, 74, 25, 3, 3, '#6f9c74', 0, 7)}
  ${karst([[48.6, 77.4, 6], [46, 76, 5], [51.6, 75.6, 5.4], [54, 77, 4.6], [47, 79, 4]])}
  ${peint('bois', { c: '#5f8f48', L: [[120, 268, 0.5], [128, 272, 0.6], [138, 266, 0.5], [146, 273, 0.55], [226, 330, 0.5], [234, 334, 0.6], [264, 352, 0.55], [272, 348, 0.5], [292, 92, 0.5], [300, 96, 0.6], [310, 90, 0.5], [318, 97, 0.5], [92, 398, 0.6], [102, 402, 0.55], [112, 397, 0.6], [186, 432, 0.5], [196, 436, 0.55]] })}
  ${greatWall()}
  ${ink(SILK_ROAD, 1.6, '#a86b2a', 0.85).replace('<path ', '<path stroke-dasharray="5 4" ')}
  ${cloud(4, 3, 0.9)}${cloud(46, 2, 0.75)}${cloud(70, 4.4, 0.6)}</svg>`;
