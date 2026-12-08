// « Explorer » : la Bibliothèque (pour relire), mon monde (jardin, village, signe), le voyage, la culture et l'histoire.
import { CHENGYU, newTag } from '../data.js';
import { newStories } from './lecture.js';
import { esc, hz, state, rerender, art, icon, sayBtn, pinyinHTML, openSheet, closeSheet, load, save } from '../core.js';
import { startGame } from './jeux.js';
import { today } from '../store.js';
import { openZodiac } from './zodiaque.js';
import { openGarden } from './jardin.js';
import { openVillage } from './village.js';
import { openMap } from './carte.js';
import { reportLink } from './report.js';
import { tx } from '../i18n.js';

const CATS = [
  { zh: '书', title: tx('Bibliothèque'), sub: tx('Pour relire et approfondir'), items: [
    ['tons', 'tons', tx('Les tons'), tx('Règles et sons')],
    ['mots', 'livre', tx('Vocabulaire'), tx('Tous les mots')],
    ['caracteres', 'caractere', tx('Caractères'), tx('Construction et clés')],
    ['grammaire', 'ecrire', tx('Grammaire'), tx('L’ordre des mots')],
    ['pinceau', 'pinceau', tx('Calligraphie'), tx('Le pinceau et le maître')],
    ['histoires', 'histoires', tx('Histoires'), tx('Lire en chinois')],
    ['fiches', 'fiches', tx('Fiches'), tx('Résumés des unités')],
  ] },
  { zh: '我', title: tx('Mon monde'), sub: tx('Ce qui grandit avec vous'), items: [
    ['jardin', 'jardin', tx('Mon jardin'), tx('Il grandit avec vous')],
    ['village', 'maison', tx('Mon village'), tx('Des boutiques à construire')],
    ['zodiaque', 'dragon', tx('Mon signe chinois'), tx('Le zodiaque')],
  ] },
  { zh: '旅', title: tx('Voyage'), sub: tx('Préparer son séjour'), items: [
    ['voyage', 'valise', tx('Préparer mon voyage'), tx('Liste, adresse, départ')],
    ['phrases', 'avion', tx('Phrases de survie'), tx('À dire ou à montrer')],
    ['carte', 'carte', tx('Carte de Chine'), tx('Villes, lieux et plats')],
  ] },
  { zh: '文', title: tx('Culture'), sub: tx('La Chine autrement'), items: [
    ['fetes', 'lanterne', tx('Fêtes chinoises'), tx('Les événements')],
    ['cuisine', 'bol', tx('Cuisine chinoise'), tx('Les plats des régions')],
    ['superstitions', 'fuenvers', tx('Superstitions chinoises'), tx('Porte-bonheur et tabous')],
  ] },
  { zh: '史', title: tx('Histoire et légendes'), sub: tx('Cinq mille ans de récits'), items: [
    ['histoire', 'qin', tx('Histoire de la Chine'), tx('Des origines à aujourd’hui')],
    ['mythes', 'change', tx('Mythologie'), tx('Dieux, héros et légendes')],
  ] },
];

/* ---------- Proverbe du jour (成语) : bandeau sur l'Accueil, rouleau complet en feuille ---------- */

const todayIndex = () => today() % CHENGYU.length;
const proverbOfDay = () => CHENGYU[todayIndex()];

// Mon recueil : les proverbes du jour déjà ouverts (indices dans CHENGYU, du plus ancien au plus récent)
export const proverbsCollected = () => load('proverbes', []);
function collect(i) {
  const c = proverbsCollected();
  if (!c.includes(i)) { c.push(i); save('proverbes', c); }
}

export function proverbRowHTML() {
  const [h, py, sens] = proverbOfDay();
  return `
    <button class="proverb-row line" data-act="proverbe-open" aria-label="${tx('Proverbe du jour : {sens}', { sens: esc(sens) })}">
      <small class="eyebrow">成语</small>
      <span class="hz">${hz(h, py)}</span>
      <span class="proverb-sens">${esc(sens)}</span>
      ${icon('play')}
    </button>`;
}

function proverbCard(i = todayIndex()) {
  const [h, py, sens, litt, histoire] = CHENGYU[i];
  const label = i === todayIndex() ? tx('Proverbe du jour') : tx('Mon recueil');
  return `
    <div class="scroll" aria-label="${label}">
      <div class="scroll-rod"></div>
      <div class="scroll-paper">
        <p class="eyebrow">成语 · ${label}</p>
        <div class="scroll-zh hz">${hz(h, py)}</div>
        <div class="small">${pinyinHTML(py)} ${sayBtn(h)}</div>
        <p class="scroll-sens"><b>${esc(sens)}</b> ${reportLink(`proverbe:${h}`, h, true)}</p>
        <details>
          <summary class="small">${tx('Mot à mot et histoire')}</summary>
          <p class="small muted">« ${esc(litt)} »</p>
          <p class="small">${esc(histoire)}</p>
        </details>
      </div>
      <div class="scroll-rod"></div>
    </div>`;
}

/* ---------- Onglet Explorer ---------- */

export function viewExplorer() {
  return `
    <section class="explorer" id="explorer">
      ${CATS.map(c => `
        <div class="ex-cat">
          <div class="ex-cat-head"><span class="theme-seal mini">${hz(c.zh)}</span><b>${c.title}</b><span class="small muted">${c.sub}</span></div>
          <div class="ex-grid">${c.items.map(([to, e, title, desc]) => `
            <button class="ex-tile" data-act="explore" data-to="${to}">${to === 'histoires' && newStories() ? newTag() : ''}
              <span class="ex-e" aria-hidden="true">${art(e)}</span>
              <span class="ex-txt"><b>${esc(title)}</b><small>${hzDesc(desc)}</small></span>
            </button>`).join('')}
          </div>
        </div>`).join('')}
    </section>`;
}
const hzDesc = d => esc(d).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${hz(run)}</span>`);

const go = tab => { state.tab = tab; state.rp = null; state.ev = null; state.hist = null; };
// Jeu de rôle, fêtes, histoire et mythologie s'ouvrent ici même, dans l'onglet Explorer
const page = (key, value) => { state.rp = null; state.ev = null; state.hist = null; state[key] = value; state.pageTab = 'explorer'; };

const ROUTES = {
  tons() { go('tons'); },
  mots() { go('mots'); state.cards = null; state.vocabMode = 'liste'; },
  caracteres() { go('logique'); state.logicSec = 'construction'; },
  grammaire() { go('logique'); state.logicSec = 'grammaire'; },
  pinceau() { go('logique'); state.logicSec = 'pinceau'; },
  histoires() { go('histoires'); state.story = null; },
  fiches() { go('fiches'); state.fiche = null; },
  voyage() { go('voyage'); state.voyage = { sec: 'prep', sit: null, quiz: null }; },
  phrases() { go('voyage'); state.voyage = { sec: 'phrases', sit: null, quiz: null }; },
  role() { page('rp', { id: null }); },
  fetes() { page('ev', { id: null }); },
  histoire() { page('hist', { sec: 'histoire', id: null }); },
  mythes() { page('hist', { sec: 'mythes', id: null }); },
  superstitions() { page('hist', { sec: 'superstitions', id: null }); },
  cuisine() { page('hist', { sec: 'cuisine', id: null }); },
};
const SHEETS = {
  zodiaque: openZodiac,
  jardin: openGarden,
  village: openVillage,
  carte: openMap,
};

// Sous le rouleau : le recueil, et le jeu dès 4 proverbes
function recueilButtons() {
  const n = proverbsCollected().length;
  return `
    <button class="btn ghost wide" data-act="proverbe-recueil">${art('rouleau')} ${tx('Mon recueil · {n} proverbe sur {total}|Mon recueil · {n} proverbes sur {total}', { n, total: CHENGYU.length })}</button>
    ${n >= 4 ? `<button class="link" data-act="proverbe-jeu">${tx('Jouer à « Quel est le sens ? »')}</button>` : `<p class="small muted center">${tx('Encore {n} proverbe à découvrir pour ouvrir le jeu « Quel est le sens ? ».|Encore {n} proverbes à découvrir pour ouvrir le jeu « Quel est le sens ? ».', { n: 4 - n })}</p>`}`;
}

function recueilHTML() {
  const list = [...proverbsCollected()].reverse();
  return `
    <div class="sheet-list recueil">
      <h2>${tx('Mon recueil')} <span class="hz-inline">${hz('成语')}</span></h2>
      <p class="small muted">${tx('{n} proverbe sur {total}. Un nouveau chaque jour : ouvrez le proverbe du jour sur l’Accueil.|{n} proverbes sur {total}. Un nouveau chaque jour : ouvrez le proverbe du jour sur l’Accueil.', { n: list.length, total: CHENGYU.length })}</p>
      ${list.map(i => {
        const [h, py, sens] = CHENGYU[i];
        return `<button class="slim-row prov-row" data-act="proverbe-voir" data-i="${i}"><span class="hz">${hz(h, py)}</span>
          <span>${pinyinHTML(py)}<br><small>${esc(sens)}</small></span>${icon('play')}</button>`;
      }).join('')}
      ${list.length >= 4 ? `<button class="btn wide" data-act="proverbe-jeu">${tx('Jouer à « Quel est le sens ? »')}</button>` : ''}
    </div>`;
}

export const explorerActions = {
  'proverbe-open'() {
    collect(todayIndex());
    openSheet(`<div class="sheet-body">${proverbCard()}${recueilButtons()}</div>`);
  },
  'proverbe-recueil'() { openSheet(recueilHTML()); },
  'proverbe-voir'(el) {
    const i = Number(el.dataset.i);
    openSheet(`<div class="sheet-body">${proverbCard(i)}<button class="btn ghost wide" data-act="proverbe-recueil">${art('rouleau')} ${tx('Retour au recueil')}</button></div>`);
  },
  'proverbe-jeu'() {
    closeSheet();
    state.tab = 'quiz';
    state.quizSec = 'jeux';
    save('quizSec', 'jeux');
    state.quiz.session = null;
    startGame('proverbes');
    rerender(false);
    window.scrollTo(0, 0);
  },
  explore(el) {
    const to = el.dataset.to;
    if (SHEETS[to]) { SHEETS[to](); return; }
    ROUTES[to]?.();
    rerender(false);
    window.scrollTo(0, 0);
  },
};
