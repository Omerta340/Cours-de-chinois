// Le grand ménage : les mini-jeux et le village s'ouvrent au fil des unités, au lieu d'être tous là dès le premier jour.
// Qui utilisait déjà l'app garde tout ouvert ; le test de placement ouvre d'un coup ce qui va avec les unités validées.
import { load, save, art } from './core.js';
import { unitsDone } from './serie.js';
import { isNewUser } from './views/onboarding.js';
import { GAMES, MORE } from './views/jeux.js';
import { tx } from './i18n.js';

// Nombre d'unités terminées pour ouvrir ; ce qui n'est pas dans la liste est ouvert dès le début (paires, course de tons…)
const SEUILS = { ecouter: 1, sons: 1, pluie: 1, role: 2, duels: 2, village: 3, jumeaux: 3, mesure: 4, prix: 4, assembleur: 5, dictee: 6, menu: 7, commande: 7, regions: 8, clavier: 9, saveurs: 10 };
if (load('toutOuvert', null) === null) save('toutOuvert', !isNewUser());
const nomDe = id => (id === 'village' ? tx('Mon village') : [...GAMES, ...MORE].find(g => g.id === id).title);

export const seuilDe = id => SEUILS[id] || 0;
export const ouvert = id => load('toutOuvert', true) || unitsDone() >= seuilDe(id);
// Ce que l'unité qu'on vient de finir ouvre, sur l'écran de fin
export function nouveautesHTML() {
  const L = load('toutOuvert', true) ? [] : Object.keys(SEUILS).filter(id => SEUILS[id] === unitsDone());
  return [[tx('S’exercer'), L.filter(id => id !== 'village')], [tx('Profil'), L.filter(id => id === 'village')]].filter(([, l]) => l.length)
    .map(([onglet, l]) => `<p class="pass">${art('lanterne')} ${tx('Nouveau dans l’onglet {onglet} : {noms}', { onglet, noms: l.map(nomDe).join(', ') })}</p>`).join('');
}
// Sous la liste des jeux : le prochain à s'ouvrir (le village et le jeu de rôle le disent sur leur tuile)
export function prochainHTML() {
  const L = Object.keys(SEUILS).filter(id => !['village', 'role'].includes(id) && !ouvert(id));
  return L.length ? `<p class="small muted center">${tx('Bientôt : {nom}, après l’unité {n}.', { nom: nomDe(L[0]), n: SEUILS[L[0]] })}</p>` : '';
}
