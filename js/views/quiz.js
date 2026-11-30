import { WORDS } from '../data.js';
import { esc, shuffle, icon, sayBtn, speak, hz, pinyinHTML, pinyinText, state, rerender } from '../core.js';
import { levelOf, review } from '../store.js';
import { themeChips, themeWords, wordList } from './mots.js';

export const QUIZ_MODES = [
  { id: 'hanzi-fr', title: 'Caractère → Français', desc: 'Lire le chinois' },
  { id: 'fr-hanzi', title: 'Français → Caractère', desc: 'Retrouver le caractère' },
  { id: 'py-hanzi', title: 'Pinyin → Caractère', desc: 'Relier son et écriture' },
  { id: 'audio-hanzi', title: 'Écoute → Caractère', desc: 'Comprendre à l’oral' },
];

const KEYS = {
  'hanzi-fr': w => w.fr,
  'fr-hanzi': w => w.fr,
  'py-hanzi': w => pinyinText(w.py),
  'audio-hanzi': w => pinyinText(w.py),
};

// Construit une série de questions à choix multiples
export function buildQuestions(pool, mode, count = 10) {
  if (pool.length < 4) pool = WORDS;
  const key = KEYS[mode];
  const ordered = shuffle(pool).sort((a, b) => levelOf(a) - levelOf(b));
  const targets = shuffle(ordered.slice(0, Math.min(count, pool.length)));
  return targets.map(word => {
    const others = shuffle(pool.filter(o => o !== word && key(o) !== key(word) && o.hanzi !== word.hanzi));
    const distractors = [];
    for (const o of others) {
      if (distractors.length === 3) break;
      if (!distractors.some(d => key(d) === key(o))) distractors.push(o);
    }
    return { word, options: shuffle([word, ...distractors]), picked: null };
  });
}

export function newSession(pool, mode, extra = {}) {
  const questions = buildQuestions(pool, mode);
  if (mode === 'audio-hanzi') setTimeout(() => speak(questions[0].word.hanzi), 250);
  return { mode, questions, pos: 0, score: 0, errors: [], ...extra };
}

// Affiche une question ou le résultat d'une session
export function sessionHTML(s, { onQuit = 'quiz-quit', onRestart = 'quiz-start', restartLabel = 'Rejouer', extraResult = '' } = {}) {
  if (s.pos >= s.questions.length) {
    const pct = Math.round((s.score / s.questions.length) * 100);
    const msg = pct === 100 ? `Parfait ! ${hz('太好了')}！` : pct >= 70 ? 'Très bien, continuez !' : pct >= 40 ? 'Pas mal, encore un effort.' : 'Courage, la répétition paie !';
    return `
      <div class="card done">
        <div class="ring" style="--p:${pct}"><span>${s.score}/${s.questions.length}</span></div>
        <h3>${msg}</h3>
        ${extraResult}
        ${s.errors.length ? `<h4 class="left">À revoir</h4>${wordList(s.errors, true)}` : ''}
        <div class="row-center">
          <button class="btn" data-act="${onRestart}">${icon('redo')} ${restartLabel}</button>
          <button class="btn ghost" data-act="${onQuit}">Terminer</button>
        </div>
      </div>`;
  }
  const item = s.questions[s.pos];
  const w = item.word;
  const answered = item.picked !== null;
  const mode = s.mode;
  let prompt;
  if (mode === 'hanzi-fr') prompt = `<span class="hz huge">${hz(w.hanzi)}</span>`;
  else if (mode === 'fr-hanzi') prompt = `<span class="fr-big">${esc(w.fr)}</span>`;
  else if (mode === 'py-hanzi') prompt = `<span class="py-huge">${pinyinHTML(w.py)}</span>`;
  else prompt = `<button class="play-big" data-act="say" data-say="${esc(w.hanzi)}" aria-label="Écouter">${icon('sound')}</button>`;

  const opts = item.options.map((o, i) => {
    let cls = '';
    if (answered && o === w) cls = 'right';
    else if (answered && i === item.picked) cls = 'wrong';
    const label = mode === 'hanzi-fr' ? `<span>${esc(o.fr)}</span>` : `<span class="hz">${hz(o.hanzi)}</span>`;
    return `<button class="opt ${cls}" data-act="quiz-answer" data-i="${i}" ${answered ? 'disabled' : ''}>${label}</button>`;
  }).join('');

  const fb = answered ? `
    <div class="quiz-fb ${item.options[item.picked] === w ? 'ok' : 'ko'}">
      <span class="hz big">${hz(w.hanzi, w.py)}</span>
      <span>${pinyinHTML(w.py)} — ${esc(w.fr)}</span>
      ${sayBtn(w.hanzi)}
    </div>
    <button class="btn wide" data-act="quiz-next">${s.pos + 1 < s.questions.length ? 'Question suivante' : 'Voir le résultat'}</button>` : '';

  return `
    <div class="quiz-top">
      <button class="ghost-x" data-act="${onQuit}" aria-label="Quitter">${icon('close')}</button>
      <div class="bar"><i style="width:${(s.pos / s.questions.length) * 100}%"></i></div>
      <span class="small">${s.pos + 1}/${s.questions.length}</span>
    </div>
    <div class="card prompt">${prompt}</div>
    <div class="opts ${mode === 'hanzi-fr' ? 'text' : ''}">${opts}</div>
    ${fb}`;
}

// Session de quiz en cours (onglet Quiz ou leçon)
const activeSession = () => state.lesson?.quiz || state.quiz.session;

export function viewQuiz() {
  const q = state.quiz;
  if (!q.session) {
    return `
      <section class="hero">
        <p class="eyebrow">Quiz</p>
        <h2>Testez-vous</h2>
        <p>10 questions. Vos réponses font progresser votre niveau sur chaque mot.</p>
      </section>
      <h3 class="section-title">Type d’exercice</h3>
      <div class="mode-grid">${QUIZ_MODES.map(m => `
        <button class="mode ${q.mode === m.id ? 'on' : ''}" data-act="quiz-mode" data-id="${m.id}">
          <b>${m.title}</b><small>${m.desc}</small></button>`).join('')}
      </div>
      <h3 class="section-title">Thème</h3>
      ${themeChips(q.theme, 'quiz-theme')}
      <button class="btn wide" data-act="quiz-start">Commencer</button>`;
  }
  return sessionHTML(q.session);
}

export const quizActions = {
  'quiz-mode'(el) { state.quiz.mode = el.dataset.id; rerender(); },
  'quiz-theme'(el) { state.quiz.theme = el.dataset.id; rerender(); },
  'quiz-start'() { state.quiz.session = newSession(themeWords(state.quiz.theme), state.quiz.mode); rerender(false); },
  'quiz-quit'() { state.quiz.session = null; rerender(false); },
  'quiz-answer'(el) {
    const s = activeSession();
    const item = s.questions[s.pos];
    if (item.picked !== null) return;
    item.picked = Number(el.dataset.i);
    const ok = item.options[item.picked] === item.word;
    if (ok) s.score++; else s.errors.push(item.word);
    review(item.word, ok);
    rerender();
    if (s.mode !== 'audio-hanzi') speak(item.word.hanzi);
  },
  'quiz-next'() {
    const s = activeSession();
    s.pos++;
    rerender(false);
    if (s.mode === 'audio-hanzi' && s.pos < s.questions.length) speak(s.questions[s.pos].word.hanzi);
  },
};
