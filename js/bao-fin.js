// Bao en fin de niveau : il surgit en bas de l'écran, commente le résultat (pose et mot selon le score), puis repart.
// Il fête aussi les séries et les paliers de mots ; ses bulles passent l'une après l'autre.
// Chaque catégorie de récompense a son Bao : une pose, un geste (css : .cel-…) et quelques objets de scène.
import { hz, pinyinHTML, art } from './core.js';
import { tx } from './i18n.js';

// Du meilleur au moins bon ; les phrases sont traduites à l'affichage (la langue a pu changer)
const NIVEAUX = [
  { pose: 'fete', zh: '太棒了！', py: 'tai4 bang4 le', dits: () => [tx('Sans faute ! Tu es un vrai lettré.'), tx('Parfait ! Même le dragon est jaloux.'), tx('Incroyable, tout est juste !'), tx('Un sans-faute : je danse de joie !')] },
  { pose: 'kungfu', zh: '很好！', py: 'hen3 hao3', dits: () => [tx('Très bien ! Encore un petit effort pour le sans-faute.'), tx('Bravo, tu progresses vite !'), tx('Superbe, presque parfait !'), tx('Tes efforts paient, continue !')] },
  { pose: 'salut', zh: '不错！', py: 'bu2 cuo4', dits: () => [tx('Pas mal du tout ! On continue ?'), tx('C’est bien, quelques mots à revoir.'), tx('Bon travail, la pratique fera le reste.'), tx('Tu avances, pas à pas.')] },
  { pose: 'etude', zh: '加油！', py: 'jia1 you2', dits: () => [tx('Courage ! On révise ensemble et on recommence.'), tx('Ce n’est qu’un début : chaque erreur t’apprend quelque chose.'), tx('Pas grave ! Reprends doucement, tu vas y arriver.'), tx('Respire, relis tes mots, et retente ta chance.')] },
];

// ratio : part de bonnes réponses (0 à 1), ou null si le jeu n'en a pas ; record : nouveau meilleur score
export const niveauDe = (ratio, record = false) => (ratio == null ? (record ? 0 : 2) : ratio >= 1 ? 0 : ratio >= 0.8 ? 1 : ratio >= 0.5 ? 2 : 3);

// Les gestes de Bao, un par catégorie ; p : objet de scène (contenu, position en % de Bao, délai)
const P = (contenu, x, y, d = 0, cls = '') => `<i class="cel-p ${cls}" style="left:${x}%;top:${y}%;--d:${d}s">${contenu}</i>`;
const CEL = {
  serie: { pose: 'kungfu', p: () => [12, 50, 88].map((x, i) => P(art('flamme'), x, 92, i * 0.12)).join('') },      // la danse du feu : trois bonds
  mots: { pose: 'etude', p: () => ['学', '字', '词'].map((c, i) => P(c, 28 + i * 22, 38, 0.3 + i * 0.4, 'hz')).join('') }, // les caractères s'envolent du livre
  niveau: { pose: 'salut', p: () => P('升', 50, 4, 1.1, 'hz or') },                                                   // il salue (鞠躬), « monter » s'élève
  trophee: { pose: 'fete', p: () => [[6, 16], [90, 26], [72, -4]].map(([x, y], i) => P(art('etoile'), x, y, 0.7 + i * 0.2)).join('') }, // il brandit la coupe
  badge: { pose: 'kungfu', p: () => '' },                                                                           // un coup de poing : le sceau du badge tombe (css)
  tresor: { pose: 'pense', p: () => P('!', 74, 0, 0.9, 'exclam') + P(art('etincelles'), 18, 8, 1) },                  // il s'approche, curieux, et sursaute
  creature: { pose: 'eventail', p: () => P('哇', 80, 2, 0.2, 'hz') },                                                 // il recule, surpris, et s'évente
  accessoire: { pose: 'forme', p: () => P(art('etoile'), 80, 18, 1.5) },                                              // il tourne sur lui-même, l'accessoire lui tombe dessus
  skin: { pose: 'fete', p: () => P(art('palette'), 88, 62, 0.4) },                                                    // il tourne et change de couleurs
  mascotte: { pose: 'salut', p: () => P(art('coeur'), 82, 4, 0.6) },                                                  // il fait signe à la nouvelle venue
};
// La dernière fête : Bao la rejoue sur l'Accueil (une fois), quand plus rien ne la cache
let aFeter = null;
export function prendreFete() {
  if (!aFeter || document.querySelector('#reward.open, .tr-reveal.open')) return null;
  const c = aFeter;
  aFeter = null;
  return { cat: c, pose: CEL[c].pose };
}
// Remplit el avec Bao qui fête la catégorie cat ; tenue : ce qu'il porte, neuf : l'accessoire qui lui tombe dessus
export function baoCel(el, cat, tenue, neuf) {
  const c = CEL[cat];
  if (!el || !c) return;
  aFeter = cat;
  el.classList.add('bao-cel', `cel-${cat}`);
  import('./views/tresors.js').then(({ baoFigure }) => {
    el.innerHTML = `<span class="panda">${baoFigure(`bao-${c.pose}`, c.pose, tenue)}</span>${c.p()}`;
    if (neuf) el.querySelector(`.bao-layer.t-${neuf}`)?.classList.add('cel-neuf');
  });
}

// Les bulles attendent leur tour : aucune ne chasse la précédente
const file = [];
let actif = false;
function suivant() {
  const b = file.shift();
  actif = !!b;
  if (!b) return;
  const el = document.createElement('div');
  el.className = `bao-fin ${b.cls}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="bao-fin-fig" aria-hidden="true"></div><div class="bao-fin-bulle">${b.html}</div>`;
  // Chargé à la demande : views/tresors.js importe game.js, qui importe ce module
  if (b.cat) baoCel(el.firstElementChild, b.cat);
  else import('./views/tresors.js').then(({ baoFigure }) => { el.firstElementChild.innerHTML = baoFigure(`bao-${b.pose}`, b.pose); });
  let parti = false;
  const partir = () => { if (parti) return; parti = true; el.classList.add('part'); setTimeout(() => { el.remove(); suivant(); }, 400); };
  el.addEventListener('click', partir);
  // Après la musique et les confettis de fin ; il repart seul (ou dès qu'on le touche)
  setTimeout(() => document.body.appendChild(el), 700);
  setTimeout(partir, b.duree);
}
function montre(b) { file.push(b); if (!actif) suivant(); }
const titre = (zh, py) => `<span class="hz">${hz(zh, py)}</span> ${pinyinHTML(py)}<br>`;

// revoir : un bouton relance les mots ratés (quiz, séries, brevets)
export function baoFin(ratio, record = false, revoir = false) {
  const n = niveauDe(ratio, record), t = NIVEAUX[n], dits = t.dits();
  const bouton = revoir && n ? `<br><button class="btn small" data-act="quiz-fautes">${tx('Revoir mes fautes')}</button>` : '';
  montre({ pose: t.pose, cls: `n${n}`, duree: bouton ? 9000 : 7000,
    html: `${titre(t.zh, t.py)}${record ? `<b>${tx('Nouveau record !')}</b> ` : ''}${dits[Math.floor(Math.random() * dits.length)]}${bouton}` });
}

// Une fête : série de jours, record (cat 'serie'), palier de mots (cat 'mots')
export const baoFete = (zh, py, texte, cat) => montre({ pose: 'fete', cat, cls: 'n0', duree: 7000, html: `${titre(zh, py)}<b>${texte}</b>` });
