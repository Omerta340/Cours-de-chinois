// « Quoi de neuf » : un bandeau sur l'Accueil après une mise à jour, jusqu'à ce qu'on l'ouvre ou qu'on le ferme.
// Pour annoncer autre chose : N + 1, et les lignes de NEUF remplacées.
import { load, save, art, icon, openSheet, rerender } from '../core.js';
import { anneeCardHTML } from '../annee.js';
import { tx } from '../i18n.js';

const N = 10;
const explore = to => `data-act="explore" data-to="${to}"`;
const annee = anneeCardHTML(false) || anneeCardHTML(true); // seulement du 15 décembre au 20 janvier, dès trois jours d'étude
const NEUF = [
  ['palette', tx('De nouveaux dessins'), tx('Villes, plats, trésors, légendes, mascottes, jardin et village : des couleurs plus vives et plus de détails'), explore('carte')],
  ['hongbao', tx('Le grand Nouvel An'), tx('Une porte à ouvrir chaque jour de la fête : 22 traditions, des mots et des cadeaux'), 'data-act="na-open"'],
  ...(annee ? [['prunier', tx('Votre année en chinois'), tx('Vos jours d’étude en fleurs de prunier, sur une image à partager'), 'data-act="annee-open"']] : []),
  ['pinceau', tx('Mon nom chinois'), tx('Un vrai nom, gravé sur votre sceau rouge'), 'data-act="nom-open"'],
  ['montagne', tx('Poèmes'), tx('Dix poèmes à écouter et à réciter'), explore('poemes')],
  ['musique', tx('Karaoké'), tx('Quatre chansons au guzheng, à chanter soi-même'), explore('karaoke')],
  ['opera', tx('Le théâtre d’ombres'), tx('Composez une pièce, les marionnettes la jouent'), explore('ombres')],
  ['coller', tx('Lire un texte ou une photo'), tx('Photographiez un menu ou un panneau : l’app lit les caractères'), explore('texte')],
  ['lune', tx('Le mode du soir'), tx('Pluie douce et trois mots avant de dormir'), explore('soir')],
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
