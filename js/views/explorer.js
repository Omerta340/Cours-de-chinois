// « Explorer » : la Bibliothèque (pour relire), le voyage et la culture chinoise.
import { CHENGYU } from '../data.js';
import { esc, hz, state, rerender, art, icon, sayBtn, pinyinHTML, openSheet, closeSheet, load, save } from '../core.js';
import { startGame } from './jeux.js';
import { today } from '../store.js';
import { openZodiac } from './zodiaque.js';
import { openGarden } from './jardin.js';
import { reportLink } from './report.js';

const CATS = [
  { zh: '书', title: 'Bibliothèque', sub: 'Pour relire et approfondir', items: [
    ['tons', 'tons', 'Les tons', 'Règles et sons'],
    ['mots', 'livre', 'Vocabulaire', 'Tous les mots'],
    ['caracteres', 'caractere', 'Caractères', 'Construction et clés'],
    ['grammaire', 'ecrire', 'Grammaire', 'L’ordre des mots'],
    ['pinceau', 'pinceau', 'Calligraphie', 'Le pinceau et le maître'],
    ['histoires', 'histoires', 'Histoires', 'Lire en chinois'],
    ['fiches', 'fiches', 'Fiches', 'Résumés des unités'],
  ] },
  { zh: '旅', title: 'Voyage', sub: 'Préparer son séjour', items: [
    ['voyage', 'valise', 'Préparer mon voyage', 'Liste, adresse, départ'],
    ['phrases', 'avion', 'Phrases de survie', 'À dire ou à montrer'],
    ['role', 'opera', 'Une journée en Chine', 'Le jeu de rôle'],
  ] },
  { zh: '文', title: 'Culture', sub: 'La Chine autrement', items: [
    ['fetes', 'lanterne', 'Fêtes chinoises', 'Les événements'],
    ['zodiaque', 'dragon', 'Mon signe chinois', 'Le zodiaque'],
    ['jardin', 'jardin', 'Mon jardin', 'Il grandit avec vous'],
  ] },
  { zh: '史', title: 'Histoire et légendes', sub: 'Cinq mille ans de récits', items: [
    ['histoire', 'qin', 'Histoire de la Chine', 'Des origines à aujourd’hui'],
    ['mythes', 'change', 'Mythologie', 'Dieux, héros et légendes'],
    ['superstitions', 'fuenvers', 'Superstitions chinoises', 'Porte-bonheur et tabous'],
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
    <button class="proverb-row" data-act="proverbe-open" aria-label="Proverbe du jour : ${esc(sens)}">
      <span class="proverb-txt">
        <small class="eyebrow">成语 · Proverbe du jour</small>
        <span class="proverb-zh"><span class="hz">${hz(h, py)}</span>${pinyinHTML(py)}</span>
        <span class="proverb-sens">${esc(sens)}</span>
      </span>
      ${icon('play')}
    </button>`;
}

function proverbCard(i = todayIndex()) {
  const [h, py, sens, litt, histoire] = CHENGYU[i];
  const label = i === todayIndex() ? 'Proverbe du jour' : 'Mon recueil';
  return `
    <div class="scroll" aria-label="${label}">
      <div class="scroll-rod"></div>
      <div class="scroll-paper">
        <p class="eyebrow">成语 · ${label}</p>
        <div class="scroll-zh hz">${hz(h, py)}</div>
        <div class="small">${pinyinHTML(py)} ${sayBtn(h)}</div>
        <p class="scroll-sens"><b>${esc(sens)}</b> ${reportLink(`proverbe:${h}`, h, true)}</p>
        <details>
          <summary class="small">Mot à mot et histoire</summary>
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
            <button class="ex-tile" data-act="explore" data-to="${to}">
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
};
const SHEETS = {
  zodiaque: openZodiac,
  jardin: openGarden,
};

// Sous le rouleau : le recueil, et le jeu dès 4 proverbes
function recueilButtons() {
  const n = proverbsCollected().length;
  return `
    <button class="btn ghost wide" data-act="proverbe-recueil">${art('rouleau')} Mon recueil · ${n} proverbe${n > 1 ? 's' : ''} sur ${CHENGYU.length}</button>
    ${n >= 4 ? '<button class="link" data-act="proverbe-jeu">Jouer à « Quel est le sens ? »</button>' : `<p class="small muted center">Encore ${4 - n} proverbe${4 - n > 1 ? 's' : ''} à découvrir pour ouvrir le jeu « Quel est le sens ? ».</p>`}`;
}

function recueilHTML() {
  const list = [...proverbsCollected()].reverse();
  return `
    <div class="sheet-list recueil">
      <h2>Mon recueil <span class="hz-inline">${hz('成语')}</span></h2>
      <p class="small muted">${list.length} proverbe${list.length > 1 ? 's' : ''} sur ${CHENGYU.length}. Un nouveau chaque jour : ouvrez le proverbe du jour sur l’Accueil.</p>
      ${list.map(i => {
        const [h, py, sens] = CHENGYU[i];
        return `<button class="slim-row prov-row" data-act="proverbe-voir" data-i="${i}"><span class="hz">${hz(h, py)}</span>
          <span>${pinyinHTML(py)}<br><small>${esc(sens)}</small></span>${icon('play')}</button>`;
      }).join('')}
      ${list.length >= 4 ? '<button class="btn wide" data-act="proverbe-jeu">Jouer à « Quel est le sens ? »</button>' : ''}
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
    openSheet(`<div class="sheet-body">${proverbCard(i)}<button class="btn ghost wide" data-act="proverbe-recueil">${art('rouleau')} Retour au recueil</button></div>`);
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
