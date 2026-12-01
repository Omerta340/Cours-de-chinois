// « Explorer » : la Bibliothèque (pour relire), le voyage et la culture chinoise.
import { CHENGYU } from '../data.js';
import { esc, hz, state, rerender, art, icon, sayBtn, pinyinHTML, openSheet } from '../core.js';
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
];

/* ---------- Proverbe du jour (成语) : bandeau sur l'Accueil, rouleau complet en feuille ---------- */

const proverbOfDay = () => CHENGYU[today() % CHENGYU.length];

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

function proverbCard() {
  const [h, py, sens, litt, histoire] = proverbOfDay();
  return `
    <div class="scroll" aria-label="Proverbe du jour">
      <div class="scroll-rod"></div>
      <div class="scroll-paper">
        <p class="eyebrow">成语 · Proverbe du jour</p>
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

const go = tab => { state.tab = tab; state.rp = null; state.ev = null; };
// Jeu de rôle et fêtes s'ouvrent ici même, dans l'onglet Explorer
const page = (key, value) => { state.rp = null; state.ev = null; state[key] = value; state.pageTab = 'explorer'; };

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
};
const SHEETS = {
  zodiaque: openZodiac,
  jardin: openGarden,
};

export const explorerActions = {
  'proverbe-open'() { openSheet(`<div class="sheet-body">${proverbCard()}</div>`); },
  explore(el) {
    const to = el.dataset.to;
    if (SHEETS[to]) { SHEETS[to](); return; }
    ROUTES[to]?.();
    rerender(false);
    window.scrollTo(0, 0);
  },
};
