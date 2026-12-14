// Illustrations de l'app, peintes à l'encre et à l'aquarelle (les 12 animaux du zodiaque en papier découpé).
// Les dessins sont décrits dans js/art-encre.js, puis préparés une fois pour toutes en images (art/<nom>.webp) :
// l'app n'a ainsi aucun filtre à recalculer, même avec beaucoup de dessins à l'écran.
const IDS = new Set(['ami', 'pharmacienne', 'vendeuse', 'pharmacie', 'vetements', 'amis', 'ampoule', 'avion', 'baguettes', 'bambou', 'bateau', 'boeuf', 'bol', 'bonhomme', 'boulier', 'boussole', 'bubbletea', 'cadeau', 'calendrier', 'caractere', 'carpe', 'carte', 'casque', 'cerfvolant', 'chauffeur', 'cheval', 'chevre', 'chien', 'chrono', 'chrysantheme', 'cible', 'cochon', 'coeur', 'coffre', 'coller', 'coq', 'course', 'diplome', 'doigt', 'dragon', 'dragonor', 'ecrire', 'encens', 'envoyer', 'epees', 'epingle', 'etincelles', 'etoile', 'eventail', 'fete', 'feuxartifice', 'fiches', 'flamme', 'flocon', 'force', 'fudai', 'gateau', 'gens', 'guichetiere', 'histoires', 'hongbao', 'hotel', 'jardin', 'labazhou', 'lanterne', 'lanternes', 'lapin', 'lettre', 'lion', 'livre', 'livres', 'lotus', 'lune', 'mahjong', 'maison', 'mamie', 'marchand', 'medaille1', 'medaille2', 'medaille3', 'montagne', 'musique', 'nouilles', 'ombrelle', 'opera', 'palais', 'palette', 'panda', 'panier', 'paon', 'peche', 'petards', 'photo', 'piece', 'pinceau', 'pleinelune', 'pluie', 'pousse', 'prunier', 'puzzle', 'question', 'rat', 'raviolis', 'receptionniste', 'reflexion', 'revision', 'rouleau', 'salut', 'saule', 'serpent', 'serveur', 'singe', 'soleil', 'son', 'sourire', 'tangyuan', 'taxi', 'tetedragon', 'the', 'theiere', 'tigre', 'tons', 'tortue', 'train', 'trophee', 'valise', 'voielactee']);
// Vignettes de l'histoire, de la mythologie et des superstitions (art/recits/, voir js/recits-encre.js)
const RECITS = new Set(['origines', 'xia', 'shang', 'zhou', 'qin', 'han', 'troisroyaumes', 'sui', 'tang', 'song', 'yuan', 'ming', 'qing', 'republique', 'rpc',
  'muraille', 'pangu', 'nuwa', 'houyi', 'change', 'yu', 'jingwei', 'kuafu', 'qixi', 'wukong', 'serpentblanc', 'nian', 'baxian',
  'quatre', 'huit', 'neuf', 'rouge', 'blanc', 'horloge', 'poire', 'chapeauvert', 'baguettesriz', 'poisson', 'nouilleslongues',
  'fuenvers', 'nouvelan', 'benming', 'miroir', 'fantomes', 'pie', 'paupiere']);
// Bao le panda en entier, selon son énergie (art/bao/, voir js/bao-encre.js)
const BAO = new Set(['bao-forme', 'bao-las', 'bao-fatigue', 'bao-epuise', 'bao-dort', 'bao-salut', 'bao-fete', 'bao-etude', 'bao-kungfu', 'bao-pense', 'bao-bailleur', 'bao-somnole', 'bao-ronfle', 'bao-accoude', 'bao-affale', 'bao-eventail', 'bao-ame']);
// La mascotte choisie (js/tresors.js) : Bao, ou l'un des 12 animaux du zodiaque dans les mêmes poses (art/mascotte/)
let mascotteDe = () => 'bao';
export const fournisseurMascotte = f => { mascotteDe = f; };
const baoSrc = (id, m) => (m && m !== 'bao' ? `art/mascotte/${m}-${id.slice(4)}.webp` : `art/bao/${id}.webp`);
const src = (id, m) => (IDS.has(id) ? `art/${id}.webp` : RECITS.has(id) ? `art/recits/${id}.webp` : BAO.has(id) ? baoSrc(id, m || mascotteDe()) : 'art/lanterne.webp');

// SVG prêt à insérer, à la taille du texte (1em)
export function art(id, cls = '', label = '', m) {
  const s = src(id, m);
  return `<svg class="art ${cls}" viewBox="0 0 48 48" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><image href="${s}" xlink:href="${s}" width="48" height="48"/></svg>`;
}

// Adresse de l'image (dessins sur canvas, décor en CSS)
export const artURL = id => new URL(src(id), document.baseURI).href;
