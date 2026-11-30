// « Explorer » : toute l'app rangée par catégories, pour toujours savoir où aller.
import { WORDS, CHENGYU } from '../data.js';
import { esc, hz, load, save, state, rerender, art, sayBtn, pinyinHTML } from '../core.js';
import { dueWords, nextNewWords, today } from '../store.js';
import { startReview } from './mots.js';
import { openZodiac } from './zodiaque.js';
import { openGarden, gardenCardHTML } from './jardin.js';
import { reportLink } from './report.js';

const CATS = [
  { zh: '旅', title: 'Voyager en Chine', sub: 'Préparer son séjour', items: [
    ['voyage', 'valise', 'Préparer mon voyage', 'Liste, adresse, départ', true],
    ['phrases', 'avion', 'Phrases de survie', 'À dire ou à montrer', true],
  ] },
  { zh: '学', title: 'Apprendre', sub: 'Les bases, pas à pas', items: [
    ['lecons', 'carte', 'Leçons', 'Le parcours guidé'],
    ['tons', 'tons', 'Les tons', 'Écouter, reconnaître'],
    ['mots', 'livre', 'Vocabulaire', `${WORDS.length} mots par thème`],
    ['logique', 'caractere', 'Les caractères', 'Comment ils se construisent'],
  ] },
  { zh: '练', title: 'S’entraîner', sub: 'Pour retenir durablement', items: [
    ['revisions', 'revision', 'Révisions du jour', 'Les mots à revoir'],
    ['quiz', 'question', 'Quiz', 'Tous les exercices'],
    ['brevets', 'diplome', 'Brevets', 'Diplômes et examens'],
    ['fiches', 'fiches', 'Fiches', 'Résumés des leçons'],
  ] },
  { zh: '玩', title: 'Jouer', sub: 'S’amuser, seul ou entre amis', items: [
    ['jeux', 'mahjong', 'Mini-jeux', 'Quatre jeux rapides'],
    ['role', 'opera', 'Jeu de rôle', 'Une journée en Chine', true],
    ['amis', 'amis', 'Mes amis', 'Codes d’ami et classement', true],
  ] },
  { zh: '文', title: 'Culture et création', sub: 'La Chine autrement', items: [
    ['pinceau', 'pinceau', 'Calligraphie', 'Le pinceau et le maître', true],
    ['zodiaque', 'dragon', 'Mon signe chinois', 'Le zodiaque', true],
    ['jardin', 'jardin', 'Mon jardin', 'Il grandit avec vous', true],
    ['fetes', 'lanterne', 'Fêtes chinoises', 'Les événements de l’année', true],
    ['histoires', 'histoires', 'Histoires', 'Lire en chinois'],
  ] },
];

const seen = load('explored', {});

/* ---------- Proverbe du jour (成语) ---------- */

function proverbCard() {
  const [h, py, sens, litt, histoire] = CHENGYU[today() % CHENGYU.length];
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
    <p class="muted section-sub explorer-intro">Toute l’app, rangée par catégorie.</p>
    ${explorerHTML()}
    ${gardenCardHTML()}
    ${proverbCard()}`;
}

function explorerHTML() {
  return `
    <section class="explorer" id="explorer">
      ${CATS.map(c => `
        <div class="ex-cat">
          <div class="ex-cat-head"><span class="theme-seal mini">${hz(c.zh)}</span><b>${c.title}</b><span class="small muted">${c.sub}</span></div>
          <div class="ex-grid">${c.items.map(([to, e, title, desc, isNew]) => `
            <button class="ex-tile" data-act="explore" data-to="${to}">
              <span class="ex-e" aria-hidden="true">${art(e)}</span>
              <span class="ex-txt"><b>${esc(title)}</b><small>${esc(desc)}</small></span>
              ${isNew && !seen[to] ? '<span class="ex-new">Nouveau</span>' : ''}
            </button>`).join('')}
          </div>
        </div>`).join('')}
    </section>`;
}

function goTab(tab) { state.tab = tab; save('tab', tab); state.rp = null; state.ev = null; }
const home = sec => { goTab('accueil'); state.lesson = null; state.fiche = null; state.homeSec = sec; save('homeSec', sec); };
// Jeu de rôle et fêtes s'ouvrent ici même, dans l'onglet Explorer
const page = (key, value) => { state.rp = null; state.ev = null; state[key] = value; state.pageTab = 'explorer'; };

const ROUTES = {
  lecons() { home('parcours'); },
  tons() { goTab('tons'); },
  mots() { goTab('mots'); state.cards = null; state.vocabMode = 'liste'; save('vocabMode', 'liste'); },
  logique() { goTab('logique'); state.logicSec = 'construction'; save('logicSec', 'construction'); },
  revisions() { if (!dueWords().length && !nextNewWords().length) { goTab('mots'); state.vocabMode = 'cartes'; save('vocabMode', 'cartes'); return; } startReview(); },
  quiz() { goTab('quiz'); state.quizSec = 'entrainement'; save('quizSec', 'entrainement'); state.quiz.session = null; },
  brevets() { goTab('quiz'); state.quizSec = 'brevets'; save('quizSec', 'brevets'); state.quiz.session = null; },
  fiches() { home('fiches'); },
  jeux() { goTab('quiz'); state.quizSec = 'jeux'; save('quizSec', 'jeux'); state.quiz.session = null; state.game = null; },
  role() { page('rp', { id: null }); },
  fetes() { page('ev', { id: null }); },
  amis() { goTab('profil'); state.profSec = 'amis'; save('profSec', 'amis'); },
  voyage() { home('voyage'); state.voyage = { sec: 'prep', sit: null, quiz: null }; },
  phrases() { home('voyage'); state.voyage = { sec: 'phrases', sit: null, quiz: null }; },
  pinceau() { goTab('logique'); state.logicSec = 'pinceau'; save('logicSec', 'pinceau'); },
  histoires() { goTab('mots'); state.cards = null; state.vocabMode = 'lecture'; save('vocabMode', 'lecture'); },
};
const SHEETS = { zodiaque: openZodiac, jardin: openGarden };

export const explorerActions = {
  explore(el) {
    const to = el.dataset.to;
    if (!seen[to]) { seen[to] = true; save('explored', seen); el.querySelector('.ex-new')?.remove(); }
    if (SHEETS[to]) { SHEETS[to](); return; }
    ROUTES[to]?.();
    rerender(false);
    window.scrollTo(0, 0);
  },
};
