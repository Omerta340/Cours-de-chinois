// Mes listes : des mots rangés sous un nom choisi (« Mon voyage », « Mon cours du mardi »), à réviser à part.
// Chaque liste est un thème de plus dans la page Mots (views/mots.js) : liste, cartes et exercices marchent comme pour les autres.
import { WORDS } from '../data.js';
import { $, esc, load, save, icon, hz, pinyinHTML, state, rerender, openSheet, closeSheet, themeSeal } from '../core.js';
import { motsTrouves } from './explorer.js';
import { tx } from '../i18n.js';

const listes = load('listes', []); // { id: 'liste-…', nom, mots: [id de mot] }
const listeDe = id => listes.find(l => l.id === id);
export const listeThemes = () => listes.map(l => ({ id: l.id, name: esc(l.nom) }));
export const listeWords = id => (listeDe(id)?.mots || []).map(m => WORDS.find(w => w.id === m)).filter(Boolean);
// La page Mots, si elle montre cette liste
const redessine = id => { if (state.tab !== 'mots' || state.vocabTheme !== id) return; if (state.cards?.source === 'theme') state.cards = null; rerender(false); };

const champ = (nom, texte, plus = '') => `<label class="ex-search"><input data-input="${nom}" placeholder="${texte}" aria-label="${texte}" autocomplete="off" ${plus}></label>`;
const creerHTML = (mot = '') => `<div class="liste-creer">${champ('liste-nouveau', tx('Mon voyage, Mon cours du mardi…'), 'maxlength="30" enterkeyhint="done"')}<button class="btn small" data-act="liste-creer" data-mot="${esc(mot)}">${tx('Créer')}</button></div>`;

// Fiche d'un mot : les listes où le ranger, dépliées par un bouton
export const listeBtn = mot => `<button class="btn small ghost" data-act="liste-choix" data-mot="${esc(mot)}" aria-expanded="false">${tx('Mettre dans une liste')}</button>`;
const choixHTML = mot => `${listes.length ? `<div class="liste-puces">${listes.map(l => {
  const on = l.mots.includes(mot);
  return `<button class="chip ${on ? 'on' : ''}" data-act="liste-mot" data-id="${l.id}" data-mot="${esc(mot)}" aria-pressed="${on}">${on ? icon('check') : '+'} ${esc(l.nom)}</button>`;
}).join('')}</div>` : ''}${creerHTML(mot)}`;

// En haut d'une liste : son nom (à toucher pour le changer), ajouter, s'entraîner, supprimer
export function listeHTML(id, words) {
  return `<div class="card hard-card">
      ${champ('liste-nom', tx('Nom de la liste'), `maxlength="30" enterkeyhint="done" data-id="${id}" value="${esc(listeDe(id).nom)}"`)}
      ${words.length ? '' : `<p class="small muted">${tx('Cette liste est vide. Cherchez vos mots en chinois, en pinyin ou en français.')}</p>`}
      ${words.length >= 4 ? `<button class="btn wide" data-act="hard-quiz" data-t="${id}">${icon('play')} ${tx('S’entraîner sur ces {n} mots', { n: words.length })}</button>` : words.length ? `<p class="small muted">${tx('Encore {n} mot(s) et l’entraînement s’ouvre.', { n: 4 - words.length })}</p>` : ''}
      <div class="row-center"><button class="btn small ${words.length ? 'ghost' : ''}" data-act="liste-ajouter" data-id="${id}">${tx('Ajouter des mots')}</button><button class="btn small ghost" data-act="liste-supprimer" data-id="${id}">${tx('Supprimer la liste')}</button></div>
    </div>`;
}

const rangee = (l, w) => {
  const on = l.mots.includes(w.id);
  return `<button class="ex-res" data-act="liste-mot" data-id="${l.id}" data-mot="${esc(w.id)}" aria-pressed="${on}"><span class="ex-res-img ex-res-hz hz">${hz(w.hanzi)}</span><span class="ex-res-txt"><b>${pinyinHTML(w.py)}</b><small>${esc(w.fr)}</small></span><span class="liste-etat">${on ? icon('check') : '+'}</span></button>`;
};
export function onListeInput(el) {
  const l = listeDe(el.dataset.id), q = el.value.trim();
  if (el.dataset.input === 'liste-nom') { if (l && q) { l.nom = q; save('listes', listes); } else if (l) el.value = l.nom; redessine(l?.id); return; }
  const mots = motsTrouves(q);
  $('#liste-res').innerHTML = mots.length ? mots.slice(0, 12).map(w => rangee(l, w)).join('') : q.length > 1 ? `<p class="muted small center">${tx('Aucun résultat pour « {q} ».', { q: esc(q) })}</p>` : '';
}

export const listesActions = {
  'liste-choix'(el) {
    const box = $('#liste-choix'), ouvre = !box.innerHTML;
    box.innerHTML = ouvre ? choixHTML(el.dataset.mot) : '';
    el.setAttribute('aria-expanded', ouvre);
  },
  'liste-nouvelle'() {
    openSheet(`<div class="sheet-list"><h2>${tx('Nouvelle liste')}</h2>${creerHTML()}</div>`);
    $('[data-input="liste-nouveau"]').focus();
  },
  'liste-creer'(el) {
    const input = $('[data-input="liste-nouveau"]'), nom = input.value.trim(), mot = el.dataset.mot;
    if (!nom) { input.focus(); return; }
    const l = { id: `liste-${Date.now().toString(36)}`, nom, mots: mot ? [mot] : [] };
    listes.push(l);
    save('listes', listes);
    if (mot) { $('#liste-choix').innerHTML = choixHTML(mot); return; }
    state.vocabTheme = l.id; state.vocabMode = 'liste'; state.vocabMore = 0;
    closeSheet();
    rerender(false);
  },
  // Ajoute le mot à la liste, ou l'enlève (fiche d'un mot, recherche)
  'liste-mot'(el) {
    const l = listeDe(el.dataset.id), { mot } = el.dataset, on = !l.mots.includes(mot);
    l.mots = on ? [...l.mots, mot] : l.mots.filter(m => m !== mot);
    save('listes', listes);
    el.outerHTML = el.closest('#liste-res') ? rangee(l, WORDS.find(w => w.id === mot)) : '';
    if ($('#liste-choix')?.innerHTML) $('#liste-choix').innerHTML = choixHTML(mot);
    redessine(l.id);
  },
  'liste-ajouter'(el) {
    openSheet(`<div class="gsearch">${champ('liste-cherche', tx('Chinois, pinyin ou français'), `type="search" autocapitalize="off" spellcheck="false" enterkeyhint="search" data-id="${el.dataset.id}"`)}<div id="liste-res"></div></div>`);
    $('[data-input="liste-cherche"]').focus();
  },
  'liste-supprimer'(el) {
    const l = listeDe(el.dataset.id);
    if (!confirm(tx('Supprimer la liste « {nom} » ? Les mots restent dans l’app.', { nom: l.nom }))) return;
    listes.splice(listes.indexOf(l), 1);
    save('listes', listes);
    state.vocabTheme = 'mesmots'; state.cards = null;
    rerender(false);
  },
};
export const nouvelleListeTile = () => `<button class="theme-tile" data-act="liste-nouvelle">${themeSeal('liste-', 'tt-icon')}<b>+ ${tx('Nouvelle liste')}</b><small>${tx('Vos mots, sous le nom de votre choix')}</small></button>`;
