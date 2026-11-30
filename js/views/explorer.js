// « Explorer » : toute l'app rangée par catégories, pour toujours savoir où aller.
import { WORDS } from '../data.js';
import { esc, hz, load, save, state, rerender, art } from '../core.js';
import { dueWords, nextNewWords } from '../store.js';
import { startReview } from './mots.js';
import { openZodiac } from './zodiaque.js';
import { openGarden } from './jardin.js';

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

export function explorerHTML() {
  return `
    <section class="explorer" id="explorer">
      <h3 class="section-title">Explorer</h3>
      <p class="muted section-sub">Toute l’app, rangée par catégorie.</p>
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

function goTab(tab) { state.tab = tab; save('tab', tab); state.ev = null; state.amis = null; state.voyage = null; }

const ROUTES = {
  lecons() { goTab('accueil'); state.lesson = null; state.fiche = null; state.rp = null; state.homeSec = 'parcours'; save('homeSec', 'parcours'); },
  tons() { goTab('tons'); },
  mots() { goTab('mots'); state.cards = null; state.vocabMode = 'liste'; save('vocabMode', 'liste'); },
  logique() { goTab('logique'); state.logicSec = 'construction'; save('logicSec', 'construction'); },
  revisions() { if (!dueWords().length && !nextNewWords().length) { goTab('mots'); state.vocabMode = 'cartes'; save('vocabMode', 'cartes'); return; } startReview(); },
  quiz() { goTab('quiz'); state.quizSec = 'entrainement'; save('quizSec', 'entrainement'); state.quiz.session = null; },
  brevets() { goTab('quiz'); state.quizSec = 'brevets'; save('quizSec', 'brevets'); state.quiz.session = null; },
  fiches() { goTab('accueil'); state.lesson = null; state.rp = null; state.fiche = null; state.homeSec = 'fiches'; save('homeSec', 'fiches'); },
  jeux() { goTab('quiz'); state.quizSec = 'jeux'; save('quizSec', 'jeux'); state.quiz.session = null; state.game = null; },
  role() { goTab('accueil'); state.lesson = null; state.fiche = null; state.rp = { id: null }; },
  fetes() { goTab('accueil'); state.lesson = null; state.fiche = null; state.rp = null; state.ev = { id: null }; },
  amis() { goTab('accueil'); state.lesson = null; state.fiche = null; state.rp = null; state.amis = true; },
  voyage() { goTab('accueil'); state.lesson = null; state.fiche = null; state.rp = null; state.voyage = { sec: 'prep', sit: null, quiz: null }; },
  phrases() { goTab('accueil'); state.lesson = null; state.fiche = null; state.rp = null; state.voyage = { sec: 'phrases', sit: null, quiz: null }; },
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
