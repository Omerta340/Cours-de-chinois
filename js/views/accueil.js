import { LESSONS, DIALOGUES, SPEAKERS, WORDS } from '../data.js';
import { fichesSectionHTML, viewFiche } from './fiches.js';
import { registerCardHTML } from './profil.js';
import { reportLink } from './report.js';
import { mascotHTML, chestHTML } from './extras.js';
import { feteCardHTML } from './evenements.js';
import { viewVoyage } from './voyage.js';
import { mapHTML } from './carte.js';
import { esc, icon, sayBtn, speakAll, hz, pinyinHTML, state, rerender, load, save, art } from '../core.js';
import { isSeen, dueWords, nextNewWords, isLessonDone, completeLesson, today } from '../store.js';
import { themeWords, wordList } from './mots.js';
import { newSession, sessionHTML } from './quiz.js';
import { installBanner, toneCardsHTML, drillHTML } from './tons.js';
import { xp, dailyChallenges, reward, profile } from '../game.js';

/* ---------- Accueil ---------- */

export function viewAccueil() {
  if (state.lesson) return viewLesson();
  if (state.fiche) return viewFiche();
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

  const secs = [['jour', 'Aujourd’hui'], ['parcours', 'Parcours'], ['voyage', 'Voyage'], ['fiches', 'Fiches']];
  if (!state.homeSec) state.homeSec = load('homeSec', 'jour');
  if (!secs.some(([id]) => id === state.homeSec)) state.homeSec = 'jour';
  const seg = `<div class="subnav"><div class="seg">${secs.map(([id, label]) =>
    `<button class="${state.homeSec === id ? 'on' : ''}" data-act="home-sec" data-id="${id}">${label}</button>`).join('')}</div></div>`;

  // Raccourci vers la leçon suivante
  const nextCard = nextLesson ? `
    <button class="card next-lesson" data-act="lesson-open" data-id="${nextLesson.id}">
      <span class="lesson-seal next-seal"><span class="hz">${hz(nextLesson.zh[0])}</span></span>
      <span class="lesson-meta"><small>Leçon suivante · ${LESSONS.indexOf(nextLesson) + 1} / ${LESSONS.length}</small><b>${nextLesson.title}</b></span>
      <span class="go">${icon('play')}</span>
    </button>` : '';

  let body;
  if (state.homeSec === 'parcours') {
    const view = state.parcoursView || load('parcoursView', 'carte');
    body = `
      <div class="parcours-head">
        <p class="muted section-sub">${LESSONS.filter(l => isLessonDone(l.id)).length} / ${LESSONS.length} étapes du voyage</p>
        <div class="seg compact mini-seg">
          <button class="${view === 'carte' ? 'on' : ''}" data-act="parcours-view" data-id="carte">Carte</button>
          <button class="${view === 'liste' ? 'on' : ''}" data-act="parcours-view" data-id="liste">Liste</button>
        </div>
      </div>
      ${view === 'carte' ? mapHTML() : `<div class="lesson-path">${lessons}</div>`}`;
  } else if (state.homeSec === 'fiches') {
    body = fichesSectionHTML();
  } else if (state.homeSec === 'voyage') {
    body = viewVoyage();
  } else {
    // L'essentiel du jour. Pour un débutant : la leçon d'abord, le reste apparaît au fil des progrès.
    // (Profil et progrès : onglet Profil ; jardin, proverbe et catégories : onglet Explorer.)
    const started = LESSONS.some(l => isLessonDone(l.id));
    const seen = WORDS.some(isSeen);
    const register = profile() ? '' : registerCardHTML();
    body = started
      ? `${installBanner()}${mascotHTML()}${feteCardHTML()}${backupReminder()}${chestHTML()}${register}${review}${nextCard}${challengesCard()}`
      : `${installBanner()}${mascotHTML()}${feteCardHTML()}${nextCard.replace('Leçon suivante', 'Commencez ici')}${register}${seen ? review : ''}`;
  }
  return seg + body;
}

/* ---------- Rappel de sauvegarde ---------- */

function backupReminder() {
  const last = load('lastBackup', 0);
  if (xp() < 300 || today() - last < 14) return '';
  return `
    <div class="banner">
      <div><strong>Pensez à sauvegarder</strong><br>${last ? 'Dernière sauvegarde il y a plus de 2 semaines.' : 'Votre progression n’est enregistrée que sur cet iPhone.'}</div>
      <button class="btn small" data-act="backup-export">Sauvegarder</button>
    </div>`;
}

/* ---------- Défis du jour ---------- */

function challengesCard() {
  const list = dailyChallenges();
  return `
    <div class="card challenges">
      <div class="challenges-head"><p class="eyebrow">Défis du jour</p><span class="small muted">+40 XP chacun</span></div>
      ${list.map(c => `
        <div class="challenge ${c.done ? 'done' : ''}">
          <span class="challenge-check">${c.done ? icon('check') : ''}</span>
          <div class="challenge-body">
            <span class="small">${c.label}</span>
            <div class="bar"><i style="width:${Math.round((c.prog / c.target) * 100)}%"></i></div>
          </div>
          <span class="small muted num">${c.prog}/${c.target}</span>
        </div>`).join('')}
    </div>`;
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
            <div class="bubble-fr muted small">${esc(fr)} ${reportLink(`dialogue:${i}`, h, true)}</div>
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
    if (ok && completeLesson(l.id)) reward('lesson');
    body = `
      ${toneCardsHTML()}
      <section>
        <h3 class="section-title">Reconnaître les tons</h3>
        <p class="muted section-sub">Objectif : 10 bonnes réponses.</p>
        <div id="drill">${drillHTML()}</div>
      </section>
      ${ok ? `<div class="card done"><div class="done-emoji">${art('lanterne')}</div><h3>Leçon validée !</h3>
        <button class="btn" data-act="lesson-close">Retour au parcours</button></div>` : ''}`;
  } else if (L.step === 'mots') {
    body = `
      <p class="muted">Écoutez chaque mot, touchez-le pour voir comment il s’écrit.</p>
      ${wordList(themeWords(l.theme))}
      ${next('Passer au dialogue')}`;
  } else if (L.step === 'dialogue') {
    body = `${dialogueHTML(DIALOGUES[l.dialogue])}${next('Passer au quiz')}`;
  } else if (L.step === 'quiz') {
    if (!L.quiz) L.quiz = newSession(themeWords(l.theme), 'hanzi-fr', { diff: 'facile' });
    const s = L.quiz;
    const finished = s.pos >= s.questions.length;
    const passed = finished && s.score >= Math.ceil((s.base || s.questions.length) * 0.7);
    if (passed && completeLesson(l.id)) setTimeout(() => reward('lesson'), 400);
    body = sessionHTML(s, {
      onQuit: 'lesson-close',
      onRestart: 'lesson-quiz-retry',
      restartLabel: 'Recommencer',
      extraResult: finished
        ? (passed ? `<p class="pass">${art('lanterne')} Leçon validée ! Sa fiche de révision est débloquée.</p><button class="btn ghost small" data-act="lesson-fiche">Voir la fiche</button>` : '<p class="muted">Il faut 7 bonnes réponses pour valider la leçon. Les mots ratés reviennent en fin de série : ils comptent aussi !</p>')
        : '',
    });
  }
  return head + body;
}

export const accueilActions = {
  'open-games'() { state.tab = 'quiz'; state.quizSec = 'jeux'; state.quiz.session = null; save('quizSec', 'jeux'); save('tab', 'quiz'); rerender(false); },
  'parcours-view'(el) { state.parcoursView = el.dataset.id; save('parcoursView', el.dataset.id); rerender(); },
  'home-sec'(el) { state.homeSec = el.dataset.id; save('homeSec', state.homeSec); rerender(false); },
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
  'lesson-fiche'() { state.fiche = state.lesson.id; state.lesson = null; rerender(false); },
  'lesson-quiz-retry'() { state.lesson.quiz = null; rerender(false); },
  'dialogue-play'() {
    const d = DIALOGUES[lessonOf(state.lesson.id).dialogue];
    speakAll(d.lines.map(l => l[1]), i => {
      document.querySelectorAll('.bubble-row').forEach(r => r.classList.toggle('speaking', Number(r.dataset.line) === i));
    });
  },
};

