// Illustrations de l'app, peintes à l'encre et à l'aquarelle (les 12 animaux du zodiaque en papier découpé).
// Les dessins sont décrits dans js/art-encre.js, puis préparés une fois pour toutes en images (art/<nom>.webp) :
// l'app n'a ainsi aucun filtre à recalculer, même avec beaucoup de dessins à l'écran.
const IDS = new Set(['amis', 'ampoule', 'avion', 'baguettes', 'bambou', 'bao-dort', 'bao-epuise', 'bao-fatigue', 'bao-las', 'bateau', 'boeuf', 'bol', 'bonhomme', 'boulier', 'boussole', 'bubbletea', 'cadeau', 'calendrier', 'caractere', 'carpe', 'carte', 'casque', 'cerfvolant', 'chauffeur', 'cheval', 'chevre', 'chien', 'chrono', 'chrysantheme', 'cible', 'cochon', 'coeur', 'coffre', 'coller', 'coq', 'course', 'diplome', 'doigt', 'dragon', 'dragonor', 'ecrire', 'encens', 'envoyer', 'epees', 'epingle', 'etincelles', 'etoile', 'eventail', 'fete', 'feuxartifice', 'fiches', 'flamme', 'flocon', 'force', 'fudai', 'gateau', 'gens', 'guichetiere', 'histoires', 'hongbao', 'hotel', 'jardin', 'labazhou', 'lanterne', 'lanternes', 'lapin', 'lettre', 'lion', 'livre', 'livres', 'lotus', 'lune', 'mahjong', 'maison', 'mamie', 'marchand', 'medaille1', 'medaille2', 'medaille3', 'montagne', 'musique', 'nouilles', 'ombrelle', 'opera', 'palais', 'palette', 'panda', 'panier', 'paon', 'peche', 'petards', 'photo', 'piece', 'pinceau', 'pleinelune', 'pluie', 'pousse', 'prunier', 'puzzle', 'question', 'rat', 'raviolis', 'receptionniste', 'reflexion', 'revision', 'rouleau', 'salut', 'saule', 'serpent', 'serveur', 'singe', 'soleil', 'son', 'sourire', 'tangyuan', 'taxi', 'tetedragon', 'the', 'theiere', 'tigre', 'tons', 'tortue', 'train', 'trophee', 'valise', 'voielactee']);
const src = id => `art/${IDS.has(id) ? id : 'lanterne'}.webp`;

// SVG prêt à insérer, à la taille du texte (1em)
export function art(id, cls = '', label = '') {
  const s = src(id);
  return `<svg class="art ${cls}" viewBox="0 0 48 48" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><image href="${s}" xlink:href="${s}" width="48" height="48"/></svg>`;
}

// Adresse de l'image (dessins sur canvas, décor en CSS)
export const artURL = id => new URL(src(id), document.baseURI).href;
