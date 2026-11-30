import { LESSONS, DIALOGUES, SPEAKERS } from '../data.js';
import { esc, icon, sayBtn, speakAll, hz, pinyinHTML, state, rerender } from '../core.js';
import { dueWords, nextNewWords, isLessonDone, completeLesson } from '../store.js';
import { themeWords, wordList, startReview } from './mots.js';
import { newSession, sessionHTML } from './quiz.js';
import { installBanner, toneCardsHTML, drillHTML } from './tons.js';

/* ---------- Accueil ---------- */

export function viewAccueil() {
  if (state.lesson) return viewLesson();
  const due = dueWords().length;
  const fresh = nextNewWords().length;
  const total = due + fresh;
  const nextLesson = LESSONS.find(l => !isLessonDone(l.id));

  const review = `
    <div class="card review-card">
      <div class="review-info">
        <p class="eyebrow">Révisions du jour</p>
        <h3>${total ? `${total} carte${total > 1 ? 's' : ''} à travailler` : 'Tout est à jour !'}</h3>
        <p class="muted small">${due} à revoir · ${fresh} nouveau${fresh > 1 ? 'x' : ''} mot${fresh > 1 ? 's' : ''}</p>
      </div>
      <button class="btn" data-act="review-start" ${total ? '' : 'disabled'}>${icon('play')} ${total ? 'Réviser' : 'Fait'}</button>
    </div>`;

  const lessons = LESSONS.map((l, i) => {
    const done = isLessonDone(l.id);
    const isNext = nextLesson && l.id === nextLesson.id;
    return `
      <button class="lesson-row ${done ? 'done' : ''} ${isNext ? 'next' : ''}" data-act="lesson-open" data-id="${l.id}">
        <span class="lesson-seal">${done ? icon('check') : `<span class="hz">${hz(l.zh[0])}</span>`}</span>
        <span class="lesson-meta">
          <small>Leçon ${i + 1}${isNext ? ' · <b>à suivre</b>' : ''}</small>
          <b>${l.title}</b>
        </span>
        <span class="hz-inline">${hz(l.zh)}</span>
      </button>`;
  }).join('');

  return `
    ${installBanner()}
    <div id="home-stats"></div>
    ${review}
    <section>
      <h3 class="section-title">Mon parcours</h3>
      <p class="muted section-sub">${LESSONS.filter(l => isLessonDone(l.id)).length} / ${LESSONS.length} leçons terminées</p>
      <div class="lesson-path">${lessons}</div>
    </section>`;
}

/* ---------- Leçon ---------- */

const STEPS = { tones: ['intro', 'pratique'], normal: ['intro', 'mots', 'dialogue', 'quiz'] };
const STEP_NAMES = { intro: 'Intro', mots: 'Mots', dialogue: 'Dialogue', quiz: 'Quiz', pratique: 'Pratique' };

const lessonOf = id => LESSONS.find(l => l.id === id);
const stepsOf = l => (l.kind === 'tones' ? STEPS.tones : STEPS.normal);

export function dialogueHTML(d) {
  return `
    <div class="dialogue">
      <div class="dialogue-head">
        <h3>${d.title}</h3>
        <button class="btn small" data-act="dialogue-play">${icon('play')} Tout écouter</button>
      </div>
      ${d.lines.map(([who, h, py, fr], i) => `
        <div class="bubble-row ${who === 'A' ? 'left' : 'right'}" data-line="${i}">
          <span class="avatar ${who}">${hz(SPEAKERS[who].hz[0])}</span>
          <div class="bubble">
            <div class="bubble-zh"><span class="hz">${hz(h, py)}</span>${sayBtn(h)}</div>
            <div class="small">${pinyinHTML(py)}</div>
            <div class="bubble-fr muted small">${esc(fr)}</div>
          </div>
        </div>`).join('')}
    </div>`;
}

function viewLesson() {
  const L = state.lesson;
  const l = lessonOf(L.id);
  const steps = stepsOf(l);
  const idx = LESSONS.indexOf(l);
  const stepper = `<div class="stepper">${steps.map((s, i) =>
    `<span class="${i < steps.indexOf(L.step) ? 'past' : ''} ${s === L.step ? 'on' : ''}">${STEP_NAMES[s]}</span>`).join('')}</div>`;
  const head = `
    <div class="lesson-head">
      <button class="ghost-x" data-act="lesson-close" aria-label="Retour">${icon('back')}</button>
      <div><small class="muted">Leçon ${idx + 1}</small><h2>${l.title} <span class="hz-inline">${hz(l.zh)}</span></h2></div>
    </div>
    ${stepper}`;
  const next = label => `<button class="btn wide" data-act="lesson-next">${label}</button>`;

  let body = '';
  if (L.step === 'intro') {
    const words = l.theme ? themeWords(l.theme) : [];
    body = `
      <div class="card lesson-intro">
        <div class="lesson-big hz">${hz(l.zh)}</div>
        <p>${l.intro}</p>
        ${l.theme ? `<p class="muted small">Au programme : ${words.length} mots, un dialogue et un quiz.</p>` : ''}
      </div>
      ${next('Commencer')}`;
  } else if (L.step === 'pratique') {
    const ok = (state.drill?.score || 0) >= 10;
    if (ok && !isLessonDone(l.id)) completeLesson(l.id);
    body = `
      ${toneCardsHTML()}
      <section>
        <h3 class="section-title">Reconnaître les tons</h3>
        <p class="muted section-sub">Objectif : 10 bonnes réponses.</p>
        <div id="drill">${drillHTML()}</div>
      </section>
      ${ok ? `<div class="card done"><div class="done-emoji">🏮</div><h3>Leçon validée !</h3>
        <button class="btn" data-act="lesson-close">Retour au parcours</button></div>` : ''}`;
  } else if (L.step === 'mots') {
    body = `
      <p class="muted">Écoutez chaque mot, touchez-le pour voir comment il s’écrit.</p>
      ${wordList(themeWords(l.theme))}
      ${next('Passer au dialogue')}`;
  } else if (L.step === 'dialogue') {
    body = `${dialogueHTML(DIALOGUES[l.dialogue])}${next('Passer au quiz')}`;
  } else if (L.step === 'quiz') {
    if (!L.quiz) L.quiz = newSession(themeWords(l.theme), 'hanzi-fr');
    const s = L.quiz;
    const finished = s.pos >= s.questions.length;
    const passed = finished && s.score / s.questions.length >= 0.7;
    if (passed && !isLessonDone(l.id)) completeLesson(l.id);
    body = sessionHTML(s, {
      onQuit: 'lesson-close',
      onRestart: 'lesson-quiz-retry',
      restartLabel: 'Recommencer',
      extraResult: finished
        ? (passed ? '<p class="pass">🏮 Leçon validée !</p>' : '<p class="muted">Il faut 7/10 pour valider la leçon.</p>')
        : '',
    });
  }
  return head + body;
}

export const accueilActions = {
  'lesson-open'(el) {
    state.lesson = { id: el.dataset.id, step: 'intro', quiz: null };
    if (el.dataset.id === 'tons') state.drill = null;
    rerender(false);
  },
  'lesson-next'() {
    const L = state.lesson;
    const steps = stepsOf(lessonOf(L.id));
    L.step = steps[Math.min(steps.indexOf(L.step) + 1, steps.length - 1)];
    rerender(false);
  },
  'lesson-close'() { state.lesson = null; rerender(false); },
  'lesson-quiz-retry'() { state.lesson.quiz = null; rerender(false); },
  'dialogue-play'() {
    const d = DIALOGUES[lessonOf(state.lesson.id).dialogue];
    speakAll(d.lines.map(l => l[1]), i => {
      document.querySelectorAll('.bubble-row').forEach(r => r.classList.toggle('speaking', Number(r.dataset.line) === i));
    });
  },
};

