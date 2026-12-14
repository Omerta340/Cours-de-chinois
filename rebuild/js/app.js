// Routeur : cinq onglets, l'app s'ouvre toujours sur l'accueil. Les clics passent par data-act (délégation).
import { $, hooks, closeSheet } from './core.js';

export const TABS = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'apprendre', label: 'Apprendre' },
  { id: 'jouer', label: 'Jouer' },
  { id: 'explorer', label: 'Explorer' },
  { id: 'profil', label: 'Profil' },
];

let current = 'accueil';

function render() {
  const tab = TABS.find(t => t.id === current);
  $('#title').textContent = tab.label;
  $('#view').innerHTML = `<section data-tab="${tab.id}"></section>`; // écran vide : rempli par les vues des phases suivantes
  $('.tabbar').innerHTML = TABS.map(t =>
    `<button data-act="tab" data-tab="${t.id}"${t.id === current ? ' aria-current="page"' : ''}>${t.label}</button>`).join('');
}

const ACTIONS = {
  tab: el => { current = el.dataset.tab; render(); },
  'sheet-close': closeSheet,
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el && ACTIONS[el.dataset.act]) ACTIONS[el.dataset.act](el);
});

hooks.render = render;
render();

// Hors ligne : le service worker garde l'app sur l'appareil
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
