// Éléments de jardin supplémentaires (dessinés en couleurs vives, comme ceux de jardin-dessins.js).
// Chaque dessin est centré sur son point d'ancrage : le pied de l'élément, au sol.
import { piece, neige, bete, bouge, teteBete } from './hd.js';

const ombre = (rx = 10) => `<ellipse cx="0" cy="1" rx="${rx}" ry="2" fill="url(#gv-ombre)"/>`;

const tambour = () => ombre(15) + piece('obj-tambour');
const gong = () => ombre(18) + piece('obj-gong');
const ombrelle = () => ombre(9) + piece('obj-ombrelle');
const jarre = () => ombre(12) + piece('obj-jarre');
const cloche = ({ season }) => ombre(17) + piece('obj-cloche', neige(season));
const bocal = () => `${ombre(9)}${piece('obj-bocal')}<g transform="translate(-1 -16.4) scale(.72)">${bete('poisson-corps')}</g>${piece('obj-bocal-reflet')}`;
const singe = () => `${ombre(9)}${bouge('gd-tete', 'singe-queue', -3, -2)}${bete('singe-corps')}${teteBete('singe', 0, -11.6, { d: 2.2 })}`;
function hirondelles() {
  const o = (x, y, k, r) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${r})"><g class="gd-flutter" style="animation-duration:.6s;animation-delay:${x / 60}s">${bete('hirondelle-ailes')}</g>${bete('hirondelle-corps')}</g>`;
  return `<g class="gd-bob">${o(0, 0, 0.9, -38)}${o(24, 14, 0.72, -24)}${o(-22, 18, 0.64, -46)}</g>`;
}
const cerisier = ({ season }) => `${ombre(18)}${piece('cerisier', `-${season}`)}`;
const narcisses = () => ombre(12) + piece('obj-narcisses');
const epouvantail = () => ombre(6) + piece('obj-epouvantail');
const puits = ({ season }) => ombre(17) + piece('obj-puits', neige(season));
const paifang = ({ season }) => `${piece('bati-paifang', neige(season))}<text y="-40" text-anchor="middle" font-size="6" fill="#ffe07a" font-family="serif">福</text>`;
const crapaud = () => ombre(20) + bete('crapaud-corps');
const guqin = () => ombre(20) + piece('obj-guqin');
const buffle = () => ombre(24) + bete('buffle-corps') + teteBete('buffle', 18, -4, { d: 3.4 });
const camelia = () => ombre(12) + piece('obj-camelia');

export const PLUS = {
  tambour: { x: 1054, y: 232, k: 1.51, draw: tambour, box: [-14, -36, 40, 38] },
  gong: { x: 394, y: 236, k: 1.37, draw: gong, box: [-18, -42, 36, 44] },
  ombrelle: { x: 210, y: 236, k: 1.05, draw: ombrelle, box: [-17, -38, 36, 40] },
  jarre: { x: 343, y: 236, k: 0.88, draw: jarre, box: [-14, -52, 28, 56] },
  cloche: { x: 111, y: 168, k: 1.16, draw: cloche, box: [-18, -48, 36, 50] },
  bocal: { x: 916, y: 236, k: 0.95, draw: bocal, box: [-13, -30, 26, 32] },
  singe: { x: 1178, y: 236, k: 1.2, draw: singe, box: [-17, -28, 34, 30] },
  hirondelles: { x: 600, y: 70, k: 1.2, draw: hirondelles, box: [-38, -10, 76, 50], sky: true },
  cerisier: { x: 706, y: 144, k: 1.16, draw: cerisier, box: [-30, -64, 60, 68] },
  narcisses: { x: 540, y: 238, k: 0.76, draw: narcisses, box: [-16, -32, 32, 36] },
  epouvantail: { x: 1404, y: 152, k: 1.01, draw: epouvantail, box: [-17, -48, 34, 50] },
  puits: { x: 752, y: 142, k: 0.84, draw: puits, box: [-18, -46, 36, 48] },
  paifang: { x: 1180, y: 214, k: 1.6, draw: paifang, box: [-28, -50, 56, 52] },
  crapaud: { x: 884, y: 238, k: 0.86, draw: crapaud, box: [-24, -26, 48, 30] },
  guqin: { x: 404, y: 170, k: 1.1, draw: guqin, box: [-20, -20, 40, 22] },
  buffle: { x: 1404, y: 180, k: 1.12, draw: buffle, box: [-22, -24, 56, 28] },
  camelia: { x: 246, y: 204, k: 1.6, draw: camelia, box: [-14, -30, 28, 32] },
};
export const PLUS_ORDER = ['hirondelles', 'cerisier', 'paifang', 'cloche', 'buffle', 'guqin', 'camelia', 'gong', 'puits', 'epouvantail', 'jarre', 'tambour', 'ombrelle', 'singe', 'bocal', 'narcisses', 'crapaud'];
