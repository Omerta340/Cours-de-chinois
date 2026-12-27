// « Quoi de neuf » : un bandeau sur l'Accueil après une mise à jour, jusqu'à ce qu'on l'ouvre ou qu'on le ferme.
// Pour annoncer autre chose : N + 1, et les lignes de NEUF remplacées.
import { load, save, art, icon, openSheet, rerender } from '../core.js';
import { tx } from '../i18n.js';

const N = 6;
const NEUF = [
  ['casque', tx('Écouter sans lire'), tx('Un dialogue joué sans texte, puis trois questions.'), 'data-act="explore" data-to="ecouter"'],
  ['son', tx('Parler en même temps'), tx('Dites la phrase par-dessus la voix, de plus en plus vite. Avec des écouteurs, c’est mieux.'), 'data-act="explore" data-to="ensemble"'],
  ['puzzle', tx('La fête foraine'), tx('Les mini-jeux ont chacun leur étal, devant le temple.'), 'data-act="explore" data-to="minijeux"'],
  ['palais', tx('La route du palais'), tx('Chaque examen réussi ouvre une porte, jusqu’au palais impérial.'), 'data-act="explore" data-to="examens"'],
  ['trophee', tx('Le meuble aux trophées'), tx('Seize vases et bronzes à gagner, chacun en trois matières.'), 'data-act="open-carte" data-sec="trophees"'],
  ['lanterne', tx('La boutique et son marchand'), tx('Il vous attend derrière son comptoir. Touchez un rayon pour voir ce qu’il vend.'), 'data-act="shop-open"'],
  ['panda', tx('Bao vous guide'), tx('À votre première visite d’un lieu peint, il montre quoi toucher.'), 'data-act="tab" data-tab="explorer"'],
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
