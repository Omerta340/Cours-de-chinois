// « Quoi de neuf » : un bandeau sur l'Accueil après une mise à jour, jusqu'à ce qu'on l'ouvre ou qu'on le ferme.
// Pour annoncer autre chose : N + 1, et les lignes de NEUF remplacées.
import { load, save, art, icon, openSheet, rerender } from '../core.js';
import { tx } from '../i18n.js';

const N = 7;
const NEUF = [
  ['panda', tx('Bao face à vous'), tx('Il vous parle dans un décor peint. Vous répondez avec vos mots, à la voix ou au clavier.'), 'data-act="explore" data-to="causer"'],
  ['histoires', tx('La maison du conteur'), tx('Chaque histoire est un rouleau sur l’étagère. Touchez-le : il s’ouvre.'), 'data-act="explore" data-to="histoires"'],
  ['lanterne', tx('La roue des fêtes'), tx('Elle tourne jusqu’à la prochaine fête, posée sur sa saison.'), 'data-act="explore" data-to="fetes"'],
  ['bol', tx('La table des régions'), tx('Touchez une région de la carte : ses trois plats arrivent sur la table.'), 'data-act="explore" data-to="cuisine"'],
  ['valise', tx('Votre valise pour la Chine'), tx('Billet, hôtel, santé, argent, phrases : chaque objet ouvre sa partie.'), 'data-act="explore" data-to="voyage"'],
  ['casque', tx('Un dialogue pour finir'), tx('La séance du jour finit souvent par un dialogue, à écouter ou à dire.'), 'data-act="tab" data-tab="accueil"'],
  ['son', tx('Réécoutez votre voix'), tx('Dans « Parler en même temps » : le modèle, puis vous.'), 'data-act="explore" data-to="ensemble"'],
];
const vu = () => save('neuf', N);
// Personne qui débute : tout est nouveau pour elle, rien à annoncer
export function initNeuf(debute) { if (debute) vu(); }
export const neufHTML = () => (load('neuf', 0) < N ? `<div class="banner"><div><strong>${tx('Quoi de neuf ?')}</strong><br>${tx('L’app a changé : {n} choses à découvrir.', { n: NEUF.length })}</div>
    <button class="btn small" data-act="neuf-voir">${tx('Voir')}</button><button class="ghost-x" data-act="neuf-fermer" aria-label="${tx('Fermer')}">${icon('close')}</button></div>` : '');

export const neufActions = {
  'neuf-voir'() {
    vu();
    rerender();
    openSheet(`<div class="sheet-list neuf"><h2>${tx('Quoi de neuf ?')}</h2>${NEUF.map(([img, titre, texte, act]) => `
      <button class="ex-res" ${act}><span class="ex-res-img ex-res-art">${art(img)}</span><span class="ex-res-txt"><b>${titre}</b><small>${texte}</small></span></button>`).join('')}</div>`);
  },
  'neuf-fermer'() { vu(); rerender(); },
};
