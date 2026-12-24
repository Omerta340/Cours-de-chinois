// La marionnette des mascottes : chaque mascotte (Bao, 12 animaux, 12 légendaires) tient dans une planche art/mascotte/<nom>.webp,
// peinte par tools/hd/pantin.js. Ici : le cadre de chaque pièce, sa place dans la planche, et l'assemblage des 17 poses.
// Tout est mesuré dans le carré de 96 × 96 des dessins de Bao et de ses accessoires (js/tresors-encre.js).

// Pièce : [x, y, largeur, hauteur, finesse] (finesse 1 par défaut)
const bouche = [41, 42.6, 14, 14], sourcils = [33, 28, 30, 10];
export const PIECES = {
  ombre: [12, 86, 72, 9, 0.5], aura: [0, 0, 96, 96, 0.5], etincelles: [0, 0, 96, 96, 0.5],
  baton: [-3, -2, 6, 94], queue: [58, 50, 36, 42], 'robe-debout': [20, 45, 56, 40], 'robe-assise': [15, 45, 66, 43], 'jambes-ecart': [27, 77, 42, 16], 'jambes-serre': [32, 77, 32, 16], pans: [53, 66, 13, 17], coussin: [14, 78, 68, 16],
  'bras-salut': [22, 48, 52, 27], 'bras-the': [22, 48, 52, 27], 'bras-livre': [22, 48, 52, 32], page: [47, 59, 22, 18], 'bras-ventre': [22, 48, 52, 27], 'bras-joints': [22, 45, 52, 26],
  'pendant-g': [19, 48, 20, 31], 'leve-d': [57, 20, 32, 42], 'haut-g': [9, 19, 32, 42], 'haut-d': [55, 19, 32, 42], 'garde-g': [21, 48, 20, 27], 'poing-d': [57, 45, 35, 18], 'baton-d': [56, 47, 24, 23], 'oeil-g': [21, 34, 24, 36],
  'mou-g': [20, 50, 20, 31], 'mou-d': [56, 50, 20, 31], croise: [24, 52, 46, 26], 'menton-d': [48, 49, 26, 20], 'accoude-g': [17, 47, 23, 29], 'ventre-d': [48, 48, 27, 27], 'vent-d': [57, 37, 28, 24],
  collier: [31, 49, 34, 20], gland: [44.5, 63, 7, 12],
  'oreille-g': [10, 0, 32, 48], 'oreille-d': [54, 0, 32, 48], tete: [16, 0, 64, 64],
  yeux: [32.6, 31.6, 31, 13], iris: [33.6, 33, 10, 11], etoile: [33.6, 33, 10, 11], paupiere: [33, 31, 11.2, 13.4], cils: [32, 30.6, 32, 9], rieurs: [33, 32.6, 30, 10], clos: [33, 34, 30, 9], spirale: [33.6, 33, 10, 10],
  sourire: bouche, neutre: bouche, baille: bouche, ondule: bouche, rire: bouche, joie: bouche, rond: bouche, coin: bouche, dodo: bouche,
  haut: sourcils, plat: sourcils, inquiet: sourcils, fache: sourcils, calme: sourcils,
  eventail: [-18, -27, 36, 34], pensee: [66, 2, 30, 30], vapeur: [42, 51, 12, 11], ronflement: [48, 41.6, 13, 12], ame: [66, 0, 28, 40], goutte: [-4, -1, 8, 10], zz: [-1, -1, 8, 8], etoile4: [-4, -4, 8, 8], coeur: [-5, -4, 10, 10], elan: [83, 14, 13, 20], choc: [89, 47, 8, 16],
  'conf-1': [-3, -2, 6, 4], 'conf-2': [-3, -2, 6, 4], 'conf-3': [-3, -2, 6, 4], 'conf-4': [-3, -2, 6, 4],
};
// Rangement dans la planche : par hauteur, en lignes (le même calcul sert à peindre et à afficher)
export const PLANCHE = (() => {
  const L = 184, M = 1, place = {}; let x = M, y = M, h = 0;
  for (const [n, [, , l, H, k = 1]] of Object.entries(PIECES).sort((a, b) => b[1][3] * (b[1][4] || 1) - a[1][3] * (a[1][4] || 1))) {
    if (x + l * k + M > L) { x = M; y += h + M; h = 0; }
    place[n] = [x, y]; x += l * k + M; h = Math.max(h, H * k);
  }
  return { L, H: Math.ceil(y + h + M), place };
})();
// Les deux jambes sont peintes en une seule pièce : pour marcher, on la coupe en deux
const COUPES = { 'jambe-g': [27, 77, 21, 16, 0], 'jambe-d': [48, 77, 21, 16, 21] };

/* ---------- Les 17 poses ----------
   'nom' : une pièce · '@nom' : la place d'un accessoire · [classe, x, y, réglage, ...contenu] : un groupe qui bouge autour du point (x, y) ;
   réglage : 0, ou [dx, dy, angle, étirement en hauteur, échelle] */
const baton = (x, y, a, k = 1) => ['p-baton', 0, 0, [x, y, a, k], 'baton'];
// Yeux ouverts : l'iris suit le regard, la paupière descend plus ou moins (ferme : 0 à 1) ; quand il cligne, « clos » les remplace un instant
const ouverts = (ferme = 0, dx = 0, dy = 0, iris = 'iris') => [['p-yeux', 48, 40, 0, 'yeux', ...[0, 18.8].map(x => ['oeil', x, 0, 0, ['p-iris', 38.7, 38.3, [dx, dy], iris], ['p-paup', 38.6, 38, [0, (ferme - 1) * 11], 'paupiere']]), 'cils'], ['p-cligne', 48, 38, 0, 'clos']];
const fermes = n => [n], spirales = [0, 18.8].map((x, i) => [`p-spirale s${i}`, 38.6 + x, 38, 0, ['p-decal', 0, 0, [x, 0], 'spirale']]);
const tete = (yeux, sourcils, bouche, tr = 0, ...plus) => ['p-tete', 48, 53, tr, ['p-oreille og', 33, 27, 0, 'oreille-g'], ['p-oreille od', 63, 27, 0, 'oreille-d'], 'tete', ...yeux, ['p-sourcils', 48, 33, 0, sourcils], ['p-bouche', 48, 47, 0, bouche], '@dessus', ...plus];
const fx = (n, x, y, cls, k = 1, a = 0) => [`p-fx ${cls}`, 0, 0, [x, y, a, 1, k], n];
const etoiles = (...L) => L.map(([x, y, k], i) => fx('etoile4', x, y, `brille b${i % 3}`, k));
const zz = (...L) => L.map(([x, y, k], i) => fx('zz', x, y, `dort z${i % 3}`, k));
const queue = ['p-queue', 62, 80, 0, 'queue'], queueG = ['p-miroir', 48, 0, [0, 0, 0, -1, -1], queue];
const debout = o => [['p-sol', 0, 0, 0, 'ombre'], '@dessous', ...(o.fond || []), o.avance ? queueG : queue, ...(o.jambes || [o.serre ? 'jambes-serre' : 'jambes-ecart']),
  ['p-buste', 48, 82, 0, 'robe-debout', ['p-pans', 59.4, 68, 0, 'pans'], ...(o.civil ? ['@tablier'] : ['collier', ['p-gland', 48, 64, 0, 'gland']]), ...(o.bras || []), o.tete, ...(o.devant || []), '@cou'], ...(o.fx || []), '@cote'];
const assis = o => [['p-sol', 0, 0, [0, -4.5], 'ombre'], '@dessous', ...(o.fond || []), ['p-queue', 62, 80, [2, -1], 'queue'],
  ['p-buste', 48, 86, o.bas || 0, 'robe-assise', ['p-pans', 59.4, 68, 0, 'pans'], 'collier', ['p-gland', 48, 64, 0, 'gland'], ...(o.bras || []), o.tete, ...(o.devant || []), '@cou'], ...(o.fx || []), '@cote'];
const mous = [['p-mou', 31, 54, 0, 'mou-g'], ['p-mou m2', 65, 54, 0, 'mou-d']], hauts = [['p-haut hg', 33, 55, 0, 'haut-g'], ['p-haut hd', 63, 55, 0, 'haut-d']];
export const POSES = {
  forme: debout({ fond: [baton(78, 20, 40)], bras: [['p-mains', 48, 60, 0, 'bras-salut']], tete: tete(ouverts(), 'haut', 'sourire'), fx: [...etoiles([13, 33, 0.9], [84, 42, 0.7], [18, 13, 0.6]), fx('coeur', 86, 30, 'coeur', 0.8)] }),
  las: assis({ fond: [baton(86, 30, 9.8, 0.654)], bras: [['p-mains', 48, 60, 0, 'bras-the', ['p-vapeur', 48, 61, 0, 'vapeur']]], tete: tete(ouverts(0.42, 0, 1), 'plat', 'neutre') }),
  fatigue: debout({ serre: 1, fond: [baton(73.5, 22, 0, 0.755)], bras: [['p-mains', 64, 55, 0, 'baton-d']], tete: tete(fermes('clos'), 'inquiet', 'baille'), devant: [['p-frotte', 32, 60, 0, 'oeil-g']], fx: [fx('goutte', 17, 17, 'goutte')] }),
  epuise: assis({ fond: [baton(10, 88, -93, 0.845)], bas: [0, 2], bras: mous, tete: tete(spirales, 'inquiet', 'ondule', [0, 1.5, 9]), fx: [fx('goutte', 75, 13, 'goutte'), fx('goutte', 81, 24, 'goutte g2')] }),
  dort: assis({ fond: ['coussin'], bas: [0, -3], bras: [['p-mains', 48, 60, 0, 'bras-joints']], tete: tete(fermes('clos'), 'calme', 'dodo', [0, 1, -7]), fx: zz([77, 24, 0.9], [84, 14, 0.7], [89, 6, 0.55]) }),
  salut: debout({ fond: [baton(15, 24, 1.7, 0.733)], bras: [['p-pend', 31, 53, 0, 'pendant-g']], tete: tete(fermes('rieurs'), 'haut', 'rire'), devant: [['p-coucou', 63, 55, 0, 'leve-d']], fx: [fx('elan', 0, 0, 'elan'), ...etoiles([10, 21, 0.75])] }),
  fete: debout({ bras: hauts, tete: tete(ouverts(0, 0, 0, 'etoile'), 'haut', 'joie'), fx: [...[[10, 14, 1, 20], [30, 7, 2, -30], [66, 5, 3, 40], [86, 16, 4, -20], [48, 4, 1, 10], [91, 42, 3, 30], [5, 44, 2, -40], [78, 10, 1, 70], [20, 20, 4, 50]].map(([x, y, n, a], i) => fx(`conf-${n}`, x, y, `conf c${i % 5}`, 0.8, a)), ...etoiles([83, 26, 0.7], [12, 7, 0.6])] }),
  etude: debout({ bras: [['p-mains', 48, 66, 0, 'bras-livre', ['p-page', 48, 68, 0, 'page']]], tete: tete(ouverts(0.36, 0, 1.4), 'plat', 'neutre') }),
  kungfu: debout({ fond: [baton(84, 22, 5, 0.758)], bras: [['p-garde', 31, 54, 0, 'garde-g'], ['p-poing', 62, 53, 0, 'poing-d', fx('choc', 0, 0, 'choc')]], tete: tete(ouverts(0.16), 'fache', 'coin') }),
  pense: debout({ fond: [baton(78, 20, 40)], bras: ['croise'], tete: tete(ouverts(0, 1.1, -1.7), 'haut', 'rond', [0, 0, 5]), devant: [['p-menton', 66, 60, 0, 'menton-d']], fx: [['p-pensee', 74, 26, 0, 'pensee']] }),
  bailleur: debout({ serre: 1, bras: hauts, tete: tete(fermes('clos'), 'inquiet', 'baille'), fx: [fx('goutte', 88, 38, 'goutte', 0.8), ...zz([9, 11, 0.8], [17, 4, 0.6])] }),
  somnole: debout({ serre: 1, fond: [baton(73.5, 26, 0, 0.71)], bras: [['p-pend', 31, 53, 0, 'pendant-g']], tete: tete(ouverts(0.66, 0, 1), 'calme', 'neutre', [1, 1, 9]), devant: [['p-mains', 64, 55, 0, 'baton-d']], fx: zz([11, 21, 0.8], [18, 12, 0.6]) }),
  ronfle: assis({ fond: [baton(86, 34, 8.4, 0.606)], bras: [['p-mains', 48, 60, 0, 'bras-ventre']], tete: tete(fermes('clos'), 'calme', 'dodo', [0, 1.4, -4], ['p-bulle', 50, 46, 0, 'ronflement']), fx: zz([70, 21, 1], [79, 11, 0.75], [87, 4, 0.55]) }),
  accoude: assis({ bras: [['p-mains', 48, 60, 0, 'ventre-d']], tete: tete(fermes('clos'), 'calme', 'dodo', [-3, 2, -12]), devant: ['accoude-g'], fx: zz([74, 19, 0.85], [82, 10, 0.65]) }),
  affale: assis({ fond: [baton(10, 88, -93, 0.845)], bas: [0, 2], bras: mous, tete: tete(spirales, 'inquiet', 'ondule', [1, 5, 15]), fx: [fx('goutte', 77, 22, 'goutte'), fx('goutte', 83, 32, 'goutte g2'), ...zz([12, 29, 0.8], [20, 20, 0.6])] }),
  eventail: assis({ fond: [baton(10, 88, -92.3, 0.556)], bas: [0, 2], bras: [mous[0]], tete: tete(ouverts(0.45), 'inquiet', 'rond', [0, 1, 5]), devant: [['p-vent', 80, 42, 0, fx('eventail', 80, 38, '', 0.95, -14)], 'vent-d'], fx: [fx('goutte', 15, 26, 'goutte'), fx('goutte', 21, 36, 'goutte g2')] }),
  ame: assis({ fond: [baton(10, 88, -93, 0.845)], bas: [0, 2], bras: mous, tete: tete(spirales, 'inquiet', 'baille', [0, 1.5, 9]), fx: [['p-ame', 70, 40, 0, 'ame'], fx('goutte', 18, 24, 'goutte')] }),
};
// La pose qui présente le mieux chaque accessoire (sinon : forme)
export const POSE_ACCESSOIRE = { denglong: 'fete', douli: 'salut', guapimao: 'fete', hudie: 'salut', hutoumao: 'fete', jinguang: 'fete', lingdang: 'salut', pijian: 'kungfu', rujin: 'etude', taiji: 'kungfu', tianxue: 'pense', toujin: 'kungfu', weijin: 'salut', wushamao: 'etude', yanjing: 'pense', yun: 'salut', yupei: 'pense', zhulin: 'salut', zhusun: 'pense' };
// Au jardin seulement : il marche, il pêche (la canne est dessinée par js/jardin-dessins.js), et la nuit il s'endort sur sa canne
const bras2 = [['p-balance', 31, 53, 0, 'pendant-g'], ['p-miroir', 48, 0, [0, 0, 0, -1, -1], ['p-balance', 31, 53, 0, 'pendant-g']]];
const peche = (yeux, ...t) => assis({ bras: [mous[0]], tete: tete(yeux, ...t), devant: [['p-canne', 64, 55, 0, '@canne', 'baton-d']] });
const pas = [['p-pas', 37, 80, 0, 'jambe-g'], ['p-pas m2', 59, 80, 0, 'jambe-d']];
const JARDIN = {
  marche: debout({ jambes: pas, bras: bras2, tete: tete(ouverts(0, -1.2, 0), 'haut', 'joie') }),
  averse: debout({ jambes: pas, bras: [bras2[0]], tete: tete(ouverts(0, 1.4, 0), 'haut', 'sourire'), devant: [['p-mains', 64, 55, 0, '@parapluie', 'baton-d']] }), // au village, un jour de pluie
  abri: debout({ bras: [['p-pend', 31, 53, 0, 'pendant-g']], tete: tete(fermes('rieurs'), 'haut', 'rire'), devant: [['p-mains', 64, 55, 0, '@parapluie', 'baton-d']] }),
  peche: peche(ouverts(0, 1.3, 0.8), 'haut', 'sourire', [0, 0, 3]),
  nuit: [...peche(fermes('clos'), 'calme', 'dodo', [0, 1.4, 8]), ...zz([79, 17, 1], [87, 7, 0.75], [93, -1, 0.55])],
};
// Au village : les marchands (avec leur tablier) et les passants ; chacun a son geste
const civil = o => debout({ ...o, civil: 1 }), coucou = [['p-coucou', 63, 55, 0, 'leve-d']], pend = [['p-pend', 31, 53, 0, 'pendant-g']];
export const VILLAGE = {
  accueil: civil({ bras: pend, tete: tete(fermes('rieurs'), 'haut', 'rire'), devant: coucou }),
  appelle: civil({ bras: pend, tete: tete(ouverts(0, 0, 0.4), 'haut', 'joie'), devant: coucou }),
  bol: civil({ bras: [['p-mains', 48, 60, 0, 'bras-the', ['p-vapeur', 48, 61, 0, 'vapeur']]], tete: tete(ouverts(0, 0, 0.8), 'haut', 'sourire') }),
  livre: civil({ bras: [['p-mains', 48, 66, 0, 'bras-livre', ['p-page', 48, 68, 0, 'page']]], tete: tete(ouverts(0.3, 0, 1.4), 'plat', 'neutre') }),
  salue: civil({ bras: [['p-mains', 48, 60, 0, 'bras-salut']], tete: tete(ouverts(), 'haut', 'sourire') }),
  prie: civil({ bras: [['p-mains', 48, 60, 0, 'bras-joints']], tete: tete(fermes('clos'), 'calme', 'sourire') }),
  balade: civil({ avance: 1, jambes: pas, bras: bras2, tete: tete(ouverts(0, 1.4, 0), 'haut', 'sourire') }),
  pluie: civil({ avance: 1, jambes: pas, bras: [bras2[0]], tete: tete(ouverts(0, 1.4, 0), 'haut', 'sourire'), devant: [['p-mains', 64, 55, 0, '@parapluie', 'baton-d']] }),
  tire: civil({ avance: 1, jambes: pas, bras: mous, tete: tete(ouverts(0, 1.4, 0.3), 'haut', 'rire') }),
  velo: civil({ avance: 1, jambes: pas, bras: pend, tete: tete(ouverts(0, 1.4, 0.2), 'haut', 'joie'), devant: [['p-mains', 64, 55, 0, 'baton-d']] }),
  passager: assis({ bras: [['p-mains', 48, 60, 0, 'bras-ventre']], tete: tete(fermes('rieurs'), 'haut', 'sourire') }),
  // le chat des rues, à quatre pattes : la tête et la queue du chat, plus petites, sur son corps
  minou: [['p-decal', 48, 80, [-15, -21, 0, 1, 0.7], queueG], ...[[-17, ''], [15, ' m2']].map(([x, c]) => [`p-pas${c}`, 48, 72, [x, -1], '@patte']), '@corps', ...[[-12, ' m2'], [20, '']].map(([x, c]) => [`p-pas${c}`, 48, 72, [x, 0], '@patte']), ['p-decal', 48, 54, [25, -2, 0, 1, 0.62], tete(ouverts(0, 1.4, 0), 'haut', 'coin')]],
};
// Au théâtre des dialogues (js/theatre.js) : il regarde l'autre (dx), écoute mains jointes, parle en ouvrant la bouche et une main (classe .parle), se trouble (.gene)
const acteur = dx => civil({ bras: [['p-mains s-tait', 48, 60, 0, 'bras-salut'], ['p-pend s-dit', 31, 53, 0, 'pendant-g']],
  tete: tete(ouverts(0, dx, 0.3), 'haut', 'sourire', 0, ['p-sourcils s-gene', 48, 33, 0, 'inquiet'], ['p-bouche s-gene', 48, 47, 0, 'ondule'], ['p-bouche s-b1', 48, 47, 0, 'joie'], ['p-bouche s-b2', 48, 47, 0, 'rond']), devant: [['p-geste s-dit', 63, 55, 0, 'leve-d']] });
Object.assign(VILLAGE, { 'scene-g': acteur(1.7), 'scene-d': acteur(-1.7) });
// Leurs objets peints (art/village/<nom>.webp) : le cadre de chacun dans le carré de 96 × 96
export const OBJETS = { tablier: [24, 48, 48, 38], toque: [22, -20, 52, 40], casquette: [22, -8, 52, 32], groom: [28, -4, 40, 26], parapluie: [14, -46, 104, 114], corps: [14, 48, 70, 32], patte: [40, 64, 16, 30], carapace: [6, 38, 84, 52] };
// La silhouette de chaque animal : largeur et hauteur (pieds fixes au sol), pour les reconnaître même en ombre
export const FORMES = { rat: [0.86, 0.88], boeuf: [1.06, 0.95], tigre: [1.05, 0.98], lapin: [0.9, 1], dragon: [0.94, 1], serpent: [0.86, 0.98], cheval: [0.88, 1], chevre: [0.9, 0.99], singe: [0.92, 0.9], coq: [0.88, 0.92], chien: [1, 0.94], cochon: [1.08, 0.9], chat: [0.92, 0.94], canard: [0.88, 0.88], hibou: [1, 0.92], pigeon: [0.9, 0.88], ours: [1.1, 1], tortue: [0.94, 0.9] };
export const OEIL = [34.4, 33.2, 8.4, 9.6];
// Tout l'arbre d'une mascotte dans une pose (aura et étincelles : seulement les légendaires)
export const arbre = (pose, m) => { const l = m.endsWith('-legende'), a = m.replace('-legende', ''), T = POSES[pose] || JARDIN[pose] || VILLAGE[pose] || POSES.forme, [sx, sy] = FORMES[a] || [1, 1]; return [...(l ? [['p-aura', 48, 48, 0, 'aura']] : []), sx === 1 && sy === 1 ? ['p-corps', 48, 90, 0, ...T] : ['p-corps', 48, 90, [0, 0, 0, sy / sx, sx], ...T], ...(l ? [['p-etincelles', 48, 48, 0, 'etincelles']] : [])]; };

const n3 = v => +v.toFixed(3), TOUT = [0, 0, 96, 96];
// S : l'adresse de la planche, pour la version SVG (au jardin) ; sinon, des éléments HTML
function balise(n, B, places, S) {
  if (typeof n === 'string') {
    if (n[0] === '@') return places[n.slice(1)] || '';
    const c = COUPES[n], [x, y, l, h, k = 1] = c ? c.slice(0, 4) : PIECES[n], [bx, ay] = PLANCHE.place[c ? 'jambes-ecart' : n], ax = bx + (c ? c[4] : 0), W = PLANCHE.L / k, H = PLANCHE.H / k;
    if (S) return `<svg x="${n3(x - B[0])}" y="${n3(y - B[1])}" width="${l}" height="${h}" viewBox="${n3(ax)} ${n3(ay)} ${l * k} ${h * k}"><image href="${S}" width="${PLANCHE.L}" height="${PLANCHE.H}"/></svg>`;
    return `<pt-i style="left:${n3((x - B[0]) / B[2] * 100)}%;top:${n3((y - B[1]) / B[3] * 100)}%;width:${n3(l / B[2] * 100)}%;height:${n3(h / B[3] * 100)}%;background-size:${n3(W / l * 100)}% ${n3(H / h * 100)}%;background-position:${n3(ax / k / (W - l) * 100)}% ${n3(ay / k / (H - h) * 100)}%"></pt-i>`;
  }
  const [cls, x, y, r, ...dedans] = n;
  if (cls === 'oeil' && S) return `<svg x="${n3(OEIL[0] + x)}" y="${OEIL[1]}" width="${OEIL[2]}" height="${OEIL[3]}" viewBox="0 0 ${OEIL[2]} ${OEIL[3]}"><g clip-path="url(#pt-oeil)">${dedans.map(e => balise(e, OEIL, places, S)).join('')}</g></svg>`;
  if (cls === 'oeil') return `<pt-g class="p-oeil" style="left:${n3((OEIL[0] + x) / 0.96)}%;top:${n3(OEIL[1] / 0.96)}%;width:${n3(OEIL[2] / 0.96)}%;height:${n3(OEIL[3] / 0.96)}%">${dedans.map(e => balise(e, OEIL, places)).join('')}</pt-g>`;
  const [dx = 0, dy = 0, a = 0, ky = 1, k = 1] = r || [];
  const g = S ? 'g' : 'pt-g';
  return `<${g} class="${S ? 'pg ' : ''}${cls}" style="transform-origin:${n3((x - B[0]) / B[2] * 100)}% ${n3((y - B[1]) / B[3] * 100)}%;--p:translate(${n3(dx / B[2] * 100)}%,${n3(dy / B[3] * 100)}%)${a ? ` rotate(${a}deg)` : ''}${ky !== 1 || k !== 1 ? ` scale(${n3(k)},${n3(k * ky)})` : ''}">${dedans.map(e => balise(e, B, places, S)).join('')}</${g}>`;
}
const planche = (m, mini) => new URL(`art/mascotte/${m}${mini ? '-mini' : ''}.webp`, document.baseURI).href;
// La mascotte m dans une pose, prête à insérer, à la taille du texte (1em) ; places : les accessoires { dessous, cou, dessus, cote } ; mini : la petite planche, pour les vignettes
export const pantin = (pose, m, places = {}, mini) => `<span class="art pantin po-${pose}" style="--planche:url('${planche(m, mini)}')" aria-hidden="true">${arbre(pose, m).map(n => balise(n, TOUT, places)).join('')}</span>`;
// La même en SVG, pour les scènes dessinées (Safari place mal du HTML dans un SVG) : (x, y) le coin, t la taille
export const pantinSVG = (pose, m, x, y, t, places = {}) => `<svg class="pantin-svg po-${pose}" x="${x}" y="${y}" width="${t}" height="${t}" viewBox="0 0 96 96" overflow="visible" pointer-events="none" aria-hidden="true"><clipPath id="pt-oeil"><ellipse cx="${OEIL[2] / 2}" cy="${OEIL[3] / 2}" rx="${OEIL[2] / 2}" ry="${OEIL[3] / 2}"/></clipPath><g class="bao-3d">${arbre(pose, m).map(n => balise(n, TOUT, places, planche(m, true))).join('')}</g></svg>`;
