// Illustrations de l'app, peintes à l'encre et à l'aquarelle (les 12 animaux du zodiaque en papier découpé).
// Les dessins sont décrits dans tools/hd/icones.js, puis préparés une fois pour toutes en images (art/<nom>.webp) :
// l'app n'a ainsi aucun filtre à recalculer, même avec beaucoup de dessins à l'écran.
import { pantin, pantinSVG } from './pantin.js';
const IDS = new Set(['ami', 'pharmacienne', 'vendeuse', 'pharmacie', 'vetements', 'amis', 'ampoule', 'avion', 'baguettes', 'bambou', 'bateau', 'boeuf', 'bol', 'bonhomme', 'boulier', 'boussole', 'bubbletea', 'cadeau', 'calendrier', 'caractere', 'carpe', 'carte', 'casque', 'cerfvolant', 'chauffeur', 'cheval', 'chevre', 'chien', 'chrono', 'chrysantheme', 'cible', 'cochon', 'coeur', 'coffre', 'coller', 'coq', 'course', 'diplome', 'doigt', 'dragon', 'dragonor', 'ecrire', 'encens', 'envoyer', 'epees', 'epingle', 'etincelles', 'etoile', 'eventail', 'fete', 'feuxartifice', 'fiches', 'flamme', 'flocon', 'force', 'fudai', 'gateau', 'gens', 'guichetiere', 'histoires', 'hongbao', 'hotel', 'jardin', 'labazhou', 'lanterne', 'lanternes', 'lapin', 'lettre', 'lion', 'livre', 'livres', 'lotus', 'lune', 'mahjong', 'maison', 'mamie', 'marchand', 'medaille1', 'medaille2', 'medaille3', 'montagne', 'musique', 'nouilles', 'ombrelle', 'opera', 'palais', 'palette', 'panda', 'panier', 'paon', 'peche', 'petards', 'photo', 'piece', 'pinceau', 'pleinelune', 'pluie', 'pousse', 'prunier', 'puzzle', 'question', 'rat', 'raviolis', 'receptionniste', 'reflexion', 'revision', 'rouleau', 'salut', 'saule', 'serpent', 'serveur', 'singe', 'soleil', 'son', 'sourire', 'tangyuan', 'taxi', 'tetedragon', 'the', 'theiere', 'tigre', 'tons', 'tortue', 'train', 'trophee', 'valise', 'voielactee']);
// Vignettes de l'histoire, de la mythologie et des superstitions (art/recits/, peintes par tools/hd/recits.js)
const RECITS = new Set(['origines', 'xia', 'shang', 'zhou', 'qin', 'han', 'troisroyaumes', 'sui', 'tang', 'song', 'yuan', 'ming', 'qing', 'republique', 'rpc',
  'muraille', 'pangu', 'nuwa', 'houyi', 'change', 'yu', 'jingwei', 'kuafu', 'qixi', 'wukong', 'serpentblanc', 'nian', 'baxian',
  'quatre', 'huit', 'neuf', 'rouge', 'blanc', 'horloge', 'poire', 'chapeauvert', 'baguettesriz', 'poisson', 'nouilleslongues',
  'fuenvers', 'nouvelan', 'benming', 'miroir', 'fantomes', 'pie', 'paupiere']);
// La vignette d'un récit, d'une légende ou d'un plat, en mouvement (js/recits-vifs.js, chargé à la première) ; cls : sa taille et sa place
let vifs;
export const recitVif = (id, cls) => { vifs ||= typeof customElements === 'undefined' || import('./recits-vifs.js').catch(() => (vifs = 0)); return `<span class="recit-boite ${cls}"><img src="art/recits/${id}.webp" alt="" decoding="async"><recit-vif data-id="${id}"></recit-vif></span>`; };
// La mascotte choisie (js/tresors.js) : Bao, ou l'un des 12 animaux du zodiaque dans les mêmes poses (art/mascotte/, peintes par tools/hd/pantin.js)
let mascotteDe = () => 'bao';
export const fournisseurMascotte = f => { mascotteDe = f; };
const src = id => (IDS.has(id) ? `art/${id}.webp` : RECITS.has(id) ? `art/recits/${id}.webp` : 'art/lanterne.webp');

// La mascotte m (sinon celle choisie) dans une pose, en pièces animées ; places : ses accessoires ; mini : pour une vignette
export const mascotte = (pose, places, m, mini) => pantin(pose, m || mascotteDe(), places, mini);
export const mascotteSVG = (pose, x, y, t, places, m) => pantinSVG(pose, m || mascotteDe(), x, y, t, places);

// SVG prêt à insérer, à la taille du texte (1em)
export function art(id, cls = '', label = '') {
  const s = src(id);
  return `<svg class="art ${cls}" viewBox="0 0 48 48" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><image href="${s}" xlink:href="${s}" width="48" height="48"/></svg>`;
}

// Adresse de l'image (dessins sur canvas, décor en CSS)
export const artURL = id => new URL(src(id), document.baseURI).href;
