// « Quoi de neuf » : un bandeau sur l'Accueil après une mise à jour, jusqu'à ce qu'on l'ouvre ou qu'on le ferme.
// Pour annoncer autre chose : N + 1, et les lignes de NEUF remplacées.
import { load, save, art, icon, openSheet, rerender } from '../core.js';
import { tx } from '../i18n.js';

const N = 3;
const NEUF = [
  ['maison', tx('Des lieux à toucher'), tx('Une cour d’école, un marché et la maison de Bao remplacent les listes.'), 'data-act="tab" data-tab="quiz"'],
  ['opera', tx('Des dialogues vivants'), tx('Chaque personnage a sa voix, dans un décor peint qui s’entend.'), 'data-act="scene-voir" data-id="metro"'],
  ['rouleau', tx('Le grand rouleau'), tx('Vos leçons sont un paysage : Bao le traverse, il prend ses couleurs.'), 'data-act="tab" data-tab="apprendre"'],
  ['musique', tx('De vrais instruments'), tx('Guzheng, erhu, flûte de bambou : les 17 musiques ont été rejouées.'), 'data-act="shop-open" data-rayon="musiques"'],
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
