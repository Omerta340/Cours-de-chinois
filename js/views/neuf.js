// « Quoi de neuf » : un bandeau sur l'Accueil après une mise à jour, jusqu'à ce qu'on l'ouvre ou qu'on le ferme.
// Pour annoncer autre chose : N + 1, et les lignes de NEUF remplacées.
import { load, save, art, icon, openSheet, rerender } from '../core.js';
import { tx } from '../i18n.js';

const N = 9;
const NEUF = [
  ['jardin', tx('Le jardin repeint'), tx('Objets en porcelaine, bronze ou bambou, étang aux galets, et une branche qui change avec la saison.'), 'data-act="garden-open"'],
  ['lanternes', tx('Le village au bord du canal'), tx('Neuf boutiques, chacune avec son style. Le soir, les lampions éclairent la rue.'), 'data-act="explore" data-to="village"'],
  ['montagne', tx('La voie du héros'), tx('Vos grades ont de nouveaux noms, de Débutant à Immortel. Votre niveau ne change pas.'), 'data-act="open-grades"'],
  ['valise', tx('Des menus plus beaux'), tx('Langues, réglages et préparation du voyage ont chacun leur décor.'), 'data-act="explore" data-to="voyage"'],
  ['son', tx('Une voix plus naturelle'), tx('Une voix douce et claire dit maintenant tous les mots et toutes les phrases. Touchez pour l’écouter.'), 'data-act="say" data-say="早上，我去公园跑步。"'],
];
const vu = () => save('neuf', N);
// Personne qui débute : tout est nouveau pour elle, rien à annoncer
export function initNeuf(debute) { if (debute) vu(); }
export const neufHTML = () => (load('neuf', 0) < N ? `<div class="banner"><div><strong>${tx('Quoi de neuf ?')}</strong><br>${NEUF.length > 1 ? tx('L’app a changé : {n} choses à découvrir.', { n: NEUF.length }) : NEUF[0][1]}</div>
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
