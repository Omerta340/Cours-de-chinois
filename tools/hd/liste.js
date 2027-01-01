// Les images à fabriquer : nom → [peindre() → toile, qualité WebP]
import { gongbi } from './gongbi.js';
import { LOIN, CRETE, POND, BASSIN, RUISSEAU, SOL, PAS, ROCHERS, CHEMINS } from '../../js/jardin-dessins.js';
import * as F from './fonds.js';
import * as N from './nature.js';
import * as A from './arbres.js';
import { BATIS, bati } from './batis.js';
import * as V from './village.js';
import { porte, porteOuverte, toitFete, etalFete, JOURS_PEINTS } from './nouvelan.js';
import { OBJETS, avant, prunierNu, fleursPrunier, pierreSceau } from './objets-jardin.js';
import { BOUTIQUES, boutique } from './boutiques.js';
import { shopSize } from '../../js/village-dessins.js';

export const IMAGES = {
  ...OBJETS,
  'annee-arbre': [prunierNu, 0.8], 'annee-fleurs': [fleursPrunier, 0.8], 'nom-pierre': [pierreSceau, 0.85],
  ...Object.fromEntries(Object.entries(JOURS_PEINTS).map(([n, f]) => [`na-j-${n}`, [f, 0.84]])),
  'na-porte': [porte, 0.82], 'na-ouverte': [porteOuverte, 0.82], 'na-toit': [toitFete, 0.82], 'na-etal': [etalFete, 0.84],
  lune: [F.lune, 0.86],
  cascade: [() => F.cascade(false), 0.82],
  'cascade-hiver': [() => F.cascade(true), 0.82],
  'nuage-1': [() => F.nuage([[-13, 0, 10], [-3, -6, 12], [9, -4, 11], [18, 1, 8], [2, 2, 12]], 3), 0.86],
  'nuage-2': [() => F.nuage([[-16, 1, 8], [-7, -2, 10], [4, -8, 12], [13, -1, 11], [22, 2, 7]], 8), 0.86],
  'nuage-3': [() => F.nuage([[-18, 2, 7], [-8, 0, 9], [3, -3, 9], [14, 0, 9], [25, 2, 6]], 15), 0.86],
};
for (const [i, x] of [0, 800].entries()) {
  IMAGES.etal = [V.etal, 0.82];
for (const n of ['', '-neige']) {
    IMAGES[`loin${n}-${i}`] = [() => F.monts(LOIN, x, 801, !!n, 'loin'), 0.82];
    IMAGES[`monts${n}-${i}`] = [() => F.monts(LOIN, x, 801, !!n, 'pres'), 0.82];
  }
  for (const s of F.SAISONS) IMAGES[`sol-${s}-${i}`] = [() => N.sol(s, x, 801, { POND, BASSIN, RUISSEAU, SOL, PAS, ROCHERS, CHEMINS }), 0.74];
  for (const s of F.SAISONS) IMAGES[`collines-${s}-${i}`] = [() => F.collines(CRETE, x, 801, s), 0.8];
}
for (const s of F.SAISONS) {
  for (const w of [64, 96]) IMAGES[`haie${w}-${s}`] = [() => N.haie(w, s, w), 0.8];
  IMAGES[`avant-${s}`] = [() => avant(s), 0.74];
  IMAGES[`azalee-${s}`] = [() => N.azalee(s), 0.82];
  IMAGES[`roseaux-${s}`] = [() => N.roseaux(s), 0.82];
  IMAGES[`touffe-${s}`] = [() => N.touffe(s), 0.8];
  for (const id of ['pecher', 'cerisier', 'ginkgo', 'erable', 'osmanthe', 'voeux', 'rue']) IMAGES[`${id}-${s}`] = [() => A.arbre(id, s), 0.82];
  IMAGES[`pin-${s}`] = [() => A.pin(s), 0.8];
  IMAGES[`prunier-${s}`] = [() => A.prunier(s), 0.82];
  for (const p of ['fond', 'devant']) IMAGES[`bambou-${p}-${s}`] = [() => A.bambou(s, p), 0.8];
  for (const p of ['tronc', 'fond', 'devant']) IMAGES[`saule-${p}-${s}`] = [() => A.saule(s, p), 0.8];
}
for (const id in BATIS) for (const n of ['pont', 'zigzag'].includes(id) ? [''] : ['', '-neige']) IMAGES[`bati-${id}${n}`] = [() => bati(id, !!n), 0.84];
IMAGES.rides = [() => V.rides(), 0.7]; IMAGES.barque = [() => V.barque(), 0.84]; IMAGES['barque-fruits'] = [() => V.barque(true), 0.84];
for (const n of ['', '-neige']) {
  for (const [i, x] of [0, 866].entries()) IMAGES[`rue-sol${n}-${i}`] = [() => V.rue(x, 867, !!n), 0.76];
  IMAGES[`toits${n}`] = [() => V.toits(!!n), 0.76];
  for (const id in BOUTIQUES) IMAGES[`maison-${id}${n}`] = [() => boutique(id, shopSize(id).w, shopSize(id).h, !!n), 0.82];
  for (const id of ['yinhang', 'jiudian', 'huochezhan', 'simiao']) IMAGES[`maison-${id}${n}`] = [() => V.propre(id, shopSize(id).w, shopSize(id).h, !!n), 0.82];
}
// La finition (gongbi.js), sauf les ronds dans l'eau
for (const n in IMAGES) if (n !== 'rides') { const [f, q] = IMAGES[n]; IMAGES[n] = [async () => gongbi(await f(), { bord: 0.6 }), q]; }
