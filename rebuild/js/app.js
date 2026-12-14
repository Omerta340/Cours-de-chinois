// Routeur : cinq onglets, l'app s'ouvre toujours sur l'accueil. Les clics passent par data-act (délégation).
import { $, hooks, openSheet, closeSheet, settings, saveSettings, esc } from './core.js';
import { tx, lang, LANGS, setLang } from './i18n.js';

export const TABS = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'apprendre', label: 'Apprendre' },
  { id: 'jouer', label: 'Jouer' },
  { id: 'explorer', label: 'Explorer' },
  { id: 'profil', label: 'Profil' },
];

let current = 'accueil';

// shortcut: la feuille des réglages ne contient que le choix de la langue, le reste vient à la tâche 13.1
const settingsHTML = () => `<h2>${esc(tx('Réglages'))}</h2>
  <div class="langs">${LANGS.map(l => `<button data-act="lang" data-lang="${l.id}"${l.id === lang ? ' aria-pressed="true"' : ' aria-pressed="false"'}>${l.name}</button>`).join('')}</div>`;

function render() {
  const tab = TABS.find(t => t.id === current);
  $('#title').textContent = tx(tab.label);
  $('.gear').setAttribute('aria-label', tx('Réglages'));
  $('.tabbar').setAttribute('aria-label', tx('Navigation'));
  $('#view').innerHTML = `<section data-tab="${tab.id}"></section>`; // écran vide : rempli par les vues des phases suivantes
  $('.tabbar').innerHTML = TABS.map(t =>
    `<button data-act="tab" data-tab="${t.id}"${t.id === current ? ' aria-current="page"' : ''}>${esc(tx(t.label))}</button>`).join('');
}

const ACTIONS = {
  tab: el => { current = el.dataset.tab; render(); },
  'sheet-close': closeSheet,
  settings: () => openSheet(settingsHTML()),
  // Changer de langue : dictionnaire chargé, choix gardé dans les réglages, écran et feuille réaffichés sans recharger
  lang: async el => {
    if (!(await setLang(el.dataset.lang))) return;
    settings.lang = lang;
    saveSettings();
    render();
    openSheet(settingsHTML());
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el && ACTIONS[el.dataset.act]) ACTIONS[el.dataset.act](el);
});

hooks.render = render;
render();

// Hors ligne : le service worker garde l'app sur l'appareil
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
