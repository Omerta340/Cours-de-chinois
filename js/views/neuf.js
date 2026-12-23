// « Quoi de neuf » : un bandeau sur l'Accueil après une mise à jour, jusqu'à ce qu'on l'ouvre ou qu'on le ferme.
// Pour annoncer autre chose : N + 1, et les lignes de NEUF remplacées.
import { load, save, art, icon, openSheet, rerender } from '../core.js';
import { tx } from '../i18n.js';

const N = 1;
const NEUF = [
  ['ecrire', tx('Vos propres listes'), tx('Vos mots, la liste du professeur collée d’un coup, ou celle d’un ami.'), 'data-act="liste-nouvelle"'],
  ['casque', tx('Les tons que vous confondez'), tx('La séance fait travailler les deux que vous mélangez le plus.'), 'data-act="sheet-close"'],
  ['envoyer', tx('Confidentialité'), tx('Ce que l’app garde, et le bouton pour tout effacer en ligne.'), 'data-act="settings" data-cat="confidentialite"'],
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
