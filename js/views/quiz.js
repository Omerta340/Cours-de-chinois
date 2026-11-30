import { WORDS, DIALOGUES, GRAMMAR } from '../data.js';
import { esc, shuffle, icon, sayBtn, speak, autoSpeak, hz, toast, pinyinHTML, pinyinText, state, rerender, art } from '../core.js';
import { tonesOf, segment } from '../pinyin.js';
import { levelOf, review, logActivity, isSeen } from '../store.js';
import { canPractiseSpeaking, useRecognition, listen, listenErrorMessage } from '../speech.js';
import { resetRec, recordPanelHTML } from './record.js';
import { themePicker, themeWords, wordList } from './mots.js';
import { DIFFICULTIES, difficultyOf, reward, xp, coins, coinIcon, tire } from '../game.js';
import { energyLineHTML } from './extras.js';
import { finishExam, examResultHTML, viewBrevets, brevetsActions } from './brevets.js';
import { viewJeux } from './jeux.js';
import { load, save, closeSheet } from '../core.js';

export const QUIZ_MODES = [
  { id: 'hanzi-fr', title: 'Caractère → Français', desc: 'Lire le chinois' },
  { id: 'fr-hanzi', title: 'Français → Caractère', desc: 'Retrouver le caractère' },
  { id: 'py-hanzi', title: 'Pinyin → Caractère', desc: 'Relier son et écriture' },
  { id: 'audio-hanzi', title: 'Écoute → Caractère', desc: 'Comprendre à l’oral' },
  { id: 'hanzi-py', title: 'Caractère → Pinyin', desc: 'Retrouver les bons tons' },
  { id: 'ordre', title: 'Phrase en désordre', desc: 'Remettre les mots en ordre' },
  { id: 'parler', title: 'Prononcer', desc: 'Parler dans le micro', needsMic: true },
];

const KEYS = {
  'hanzi-fr': w => w.fr,
  'fr-hanzi': w => w.fr,
  'py-hanzi': w => pinyinText(w.py),
  'audio-hanzi': w => pinyinText(w.py),
};

/* ---------- Construction des questions ---------- */

// Mêmes syllabes, autres tons : pour s'entraîner à les distinguer
function toneVariants(py, n = 3) {
  const tones = tonesOf(py);
  const idxs = tones.map((t, i) => (t !== 5 ? i : -1)).filter(i => i >= 0);
  const seen = new Set([pinyinText(py)]);
  const out = [];
  for (let guard = 0; out.length < n && guard < 80; guard++) {
    const t = [...tones];
    const k = idxs.length === 1 ? 1 : 1 + Math.floor(Math.random() * 2);
    shuffle(idxs).slice(0, k).forEach(i => {
      let v;
      do { v = 1 + Math.floor(Math.random() * 4); } while (v === tones[i]);
      t[i] = v;
    });
    let j = 0;
    const variant = py.replace(/[1-5]/g, () => String(t[j++]));
    const txt = pinyinText(variant);
    if (!seen.has(txt)) { seen.add(txt); out.push({ py: variant, fake: true }); }
  }
  return out;
}

function pickTargets(pool, count) {
  const seen = shuffle(pool.filter(isSeen)).sort((a, b) => levelOf(a) - levelOf(b));
  const ordered = [...seen, ...shuffle(pool.filter(w => !isSeen(w)))];
  return shuffle(ordered.slice(0, Math.min(count, pool.length)));
}

export function buildQuestions(pool, mode, count = 10, nOpts = 4, opts = {}) {
  if (mode === 'hanzi-py') {
    let p = pool.filter(w => tonesOf(w.py).some(t => t !== 5));
    if (p.length < 4) p = WORDS.filter(w => tonesOf(w.py).some(t => t !== 5));
    return pickTargets(p, count).map(word => ({ word, options: shuffle([word, ...toneVariants(word.py, nOpts - 1)]), picked: null }));
  }
  if (mode === 'parler') {
    let p = pool.filter(w => [...w.hanzi].length <= 3);
    if (p.length < 4) p = WORDS.filter(w => [...w.hanzi].length <= 3);
    return pickTargets(p, count).map(word => ({ word, ok: null, heard: '', tries: 0 }));
  }
  if (pool.length < 4) pool = WORDS;
  return pickTargets(pool, count).map(word => ({ ...makeChoice(word, pool, mode, nOpts, opts), fresh: !isSeen(word) }));
}

// Une question à choix multiples pour un mot donné
// opts.distinct : réponses bien différentes (aucun caractère en commun ; en Facile, d'autres thèmes)
export function makeChoice(word, pool, mode, nOpts = 4, opts = {}) {
  if (mode === 'hanzi-py') return { word, options: shuffle([word, ...toneVariants(word.py, nOpts - 1)]), picked: null };
  const key = KEYS[mode];
  const chars = new Set([...word.hanzi]);
  let others = shuffle(pool.filter(o => o !== word && key(o) !== key(word) && o.hanzi !== word.hanzi));
  if (opts.distinct) {
    const far = shuffle(WORDS.filter(o => o !== word && key(o) !== key(word) && ![...o.hanzi].some(c => chars.has(c))
      && (opts.distinct !== 'theme' || o.theme !== word.theme)));
    const near = others.filter(o => ![...o.hanzi].some(c => chars.has(c)));
    others = opts.distinct === 'theme' ? [...far, ...near] : [...near, ...far];
  }
  const distractors = [];
  for (const o of others) {
    if (distractors.length === nOpts - 1) break;
    if (!distractors.some(d => key(d) === key(o))) distractors.push(o);
  }
  return { word, options: shuffle([word, ...distractors]), picked: null };
}

// Phrases des dialogues et de la grammaire, découpées en mots
function sentencePool() {
  const all = [
    ...Object.values(DIALOGUES).flatMap(d => d.lines.map(([, h, py, fr]) => ({ h, py, fr }))),
    ...GRAMMAR.flatMap(g => g.ex.map(([h, py, fr]) => ({ h, py, fr }))),
  ];
  return all
    .map(s => ({ ...s, words: segment(s.h, s.py) }))
    .filter(s => s.words.length >= 3 && s.words.length <= 7);
}

export function buildOrder(count = 8) {
  return shuffle(sentencePool()).slice(0, count).map(s => {
    const ids = s.words.map((_, i) => i);
    let order = shuffle(ids);
    for (let k = 0; k < 5 && order.join() === ids.join(); k++) order = shuffle(ids);
    return { ...s, order, picked: [], ok: null };
  });
}

// Réponses bien distinctes en Facile (autres thèmes) et en Normal (aucun caractère en commun)
const distinctFor = diff => (diff === 'facile' ? 'theme' : diff === 'normal' ? true : false);

export function newSession(pool, mode, extra = {}) {
  const diff = extra.diff || 'normal';
  const questions = mode === 'ordre' ? buildOrder() : buildQuestions(pool, mode, 10, diff === 'facile' ? 3 : 4, { distinct: distinctFor(diff) });
  if (mode === 'audio-hanzi') setTimeout(() => speak(questions[0].word.hanzi), 250);
  return {
    mode, diff, questions, pool, base: questions.length, pos: 0, score: 0, errors: [], combo: 0,
    lives: diff === 'expert' ? 3 : null, over: false, ended: false, xp0: xp(), coins0: coins(), ...extra,
  };
}

const noPinyin = s => s.diff === 'difficile' || s.diff === 'expert';
// Le pinyin s'affiche en Facile et Normal, pour un mot jamais vu, ou après un indice
const showPy = (s, item) => !noPinyin(s) || !!item?.fresh || !!item?.showPy;
// Indices : partout sauf en Expert et aux examens impériaux
const hintsOn = s => s.diff !== 'expert' && s.exam?.kind !== 'exam';
// Une erreur : le mot revient une fois en fin de série (sauf Difficile, Expert et examens)
const retryOn = s => !s.exam && (s.diff === 'facile' || s.diff === 'normal');

// Bonne ou mauvaise réponse : score, combo, vies, expérience
function answer(s, ok, kind, item = null) {
  const mult = difficultyOf(s.diff).mult * (item?.hint ? 0.5 : 1);
  if (ok) {
    s.score++;
    s.combo++;
    reward(`${kind}-ok`, { mult, combo: s.combo });
  } else {
    s.combo = 0;
    if (s.lives !== null) { s.lives--; if (s.lives <= 0) s.over = true; }
    reward(`${kind}-ko`, { mult });
  }
}

function finish(s) {
  if (s.ended) return;
  s.ended = true;
  // Une série terminée fatigue Bao : brevet 15, examen 20, quiz 10, quiz de leçon 5
  if (s.exam) { finishExam(s); tire(s.exam.kind === 'exam' ? 'exam' : 'brevet'); return; }
  const perfect = !s.over && s.score === s.questions.length;
  reward('quiz-end', { mult: difficultyOf(s.diff).mult, perfect, hard: noPinyin(s) && !s.over, expert: s.diff === 'expert' });
  tire(state.lesson?.quiz === s ? 'lecon' : 'quiz');
}

/* ---------- Chronomètre (Expert) ---------- */

let timerId = null;
function armTimer() {
  clearTimeout(timerId);
  const s = activeSession();
  if (!s || s.diff !== 'expert' || s.over || s.pos >= s.questions.length) return;
  const q = s.questions[s.pos];
  if (!('picked' in q) || q.picked !== null || s.mode === 'ordre') return;
  const pos = s.pos;
  timerId = setTimeout(() => {
    if (activeSession() !== s || s.pos !== pos || q.picked !== null) return;
    q.picked = -1;
    q.timeout = true;
    s.errors.push(q.word);
    review(q.word, false);
    answer(s, false, 'quiz');
    rerender();
  }, 10000);
}

/* ---------- Affichage ---------- */

function topBar(s, onQuit, timed = false) {
  const d = difficultyOf(s.diff);
  const lives = s.lives !== null
    ? `<span class="lives" aria-label="${s.lives} vies">${[0, 1, 2].map(i => `<i class="${i < s.lives ? '' : 'lost'}">${art('lanterne')}</i>`).join('')}</span>` : '';
  return `
    <div class="quiz-top">
      <button class="ghost-x" data-act="${onQuit}" aria-label="Quitter">${icon('close')}</button>
      <div class="bar"><i style="width:${(s.pos / s.questions.length) * 100}%"></i></div>
      <span class="small">${s.pos + 1}/${s.questions.length}</span>
    </div>
    <div class="quiz-status">
      <span class="diff-tag d-${d.id}"><span class="hz">${d.zh}</span> ${d.name}</span>
      ${s.combo >= 2 ? `<span class="combo">连击 ×${s.combo}</span>` : '<span></span>'}
      ${lives}
    </div>
    ${timed ? '<div class="timer"><i></i></div>' : ''}`;
}

const nextBtn = s => `<button class="btn wide" data-act="quiz-next">${s.pos + 1 < s.questions.length && !s.over ? 'Question suivante' : 'Voir le résultat'}</button>`;

function orderHTML(s, onQuit) {
  const q = s.questions[s.pos];
  const checked = q.ok !== null;
  const chip = i => `<span class="hz">${hz(q.words[i].hz)}</span>${noPinyin(s) ? '' : `<small>${esc(q.words[i].py)}</small>`}`;
  const answer = q.picked.length
    ? q.picked.map((i, k) => `<button class="word-chip" data-act="ordre-unpick" data-k="${k}" ${checked ? 'disabled' : ''}>${chip(i)}</button>`).join('')
    : '<span class="muted small">Touchez les mots dans le bon ordre</span>';
  const rest = q.order.filter(i => !q.picked.includes(i))
    .map(i => `<button class="word-chip" data-act="ordre-pick" data-i="${i}">${chip(i)}</button>`).join('');
  const fb = checked ? `
    <div class="quiz-fb ${q.ok ? 'ok' : 'ko'} column">
      <b>${q.ok ? 'Bravo !' : 'La bonne phrase :'}</b>
      <span class="hz big">${hz(q.h, q.py)}</span>
      <span>${pinyinHTML(q.py)}</span>
      ${sayBtn(q.h)}
    </div>
    ${nextBtn(s)}` : (q.picked.length === q.words.length ? '<button class="btn wide" data-act="ordre-check">Vérifier</button>' : '');
  return `${topBar(s, onQuit)}
    <div class="card prompt small-prompt"><span class="fr-big">${esc(q.fr)}</span></div>
    <div class="answer-zone ${checked ? (q.ok ? 'ok' : 'ko') : ''}">${answer}</div>
    <div class="chip-pool">${rest}</div>
    ${fb}`;
}

function parlerHTML(s, onQuit) {
  const q = s.questions[s.pos];
  const w = q.word;
  if (!q.method) q.method = useRecognition() ? 'auto' : 'record';
  const prompt = `${topBar(s, onQuit)}
    <div class="card prompt">
      <span class="hz huge">${noPinyin(s) && q.ok === null ? hz(w.hanzi) : hz(w.hanzi, w.py)}</span>
      ${noPinyin(s) && q.ok === null ? '' : `<span class="py-big">${pinyinHTML(w.py)}</span>`}
      <span class="muted">${esc(w.fr)}</span>
    </div>`;
  const next = q.ok !== null || q.tries >= 1
    ? `<button class="btn wide ${q.ok ? '' : 'ghost'}" data-act="quiz-next">${q.ok ? 'Suivant' : 'Passer'}</button>` : '';

  // Mode « S'enregistrer » : on compare à l'oreille et on juge soi-même
  if (q.method === 'record') {
    resetRec(w, 'quiz');
    return `${prompt}
      <div class="mic-row">${sayBtn(w.hanzi, 'Écouter le modèle', 'mid')}</div>
      ${recordPanelHTML({ selfEval: true, answered: q.ok })}
      ${q.ok !== null ? `<button class="btn wide" data-act="quiz-next">Suivant</button>` : ''}`;
  }

  const status = q.listening
    ? '<p class="center muted">J’écoute… parlez maintenant.</p>'
    : q.ok === true ? `<div class="quiz-fb ok">Parfait, c’est bien prononcé !</div>`
    : q.ok === false ? `<div class="quiz-fb ko column"><span>Pas tout à fait${q.heard ? ` : j’ai entendu <b class="hz">${hz(q.heard)}</b>` : ''}.</span><span class="small muted">Écoutez le modèle, puis réessayez.</span></div>`
    : '<p class="center muted">Écoutez le modèle, puis touchez le micro et prononcez le mot.</p>';
  return `${prompt}
    <div class="mic-row">
      ${sayBtn(w.hanzi, 'Écouter le modèle', 'mid')}
      <button class="mic-btn ${q.listening ? 'on' : ''}" data-act="parler-listen" aria-label="Parler">${icon('mic')}</button>
    </div>
    ${status}
    <p class="center"><button class="link" data-act="parler-record-mode">La reconnaissance ne marche pas ? S’enregistrer à la place</button></p>
    ${next}`;
}

export function sessionHTML(s, { onQuit = 'quiz-quit', onRestart = 'quiz-start', restartLabel = 'Rejouer', extraResult = '' } = {}) {
  if (s.pos >= s.questions.length) {
    finish(s);
    const pct = Math.round((s.score / s.questions.length) * 100);
    const msg = s.over ? 'Plus de lanternes… Réessayez !' : pct === 100 ? `Parfait ! ${hz('太好了')}！` : pct >= 70 ? 'Très bien, continuez !' : pct >= 40 ? 'Pas mal, encore un effort.' : 'Courage, la répétition paie !';
    return `
      <div class="card done">
        <div class="ring" style="--p:${pct}"><span>${s.score}/${s.questions.length}</span></div>
        <h3>${msg}</h3>
        ${s.exam ? `<p class="eyebrow">${esc(s.exam.title)}</p>` : `<p class="gains"><b>+${xp() - s.xp0} XP</b> <span>${coinIcon()} +${coins() - s.coins0}</span> <span class="muted small">· ${difficultyOf(s.diff).name} ×${difficultyOf(s.diff).mult}</span></p>`}
        ${s.exam ? examResultHTML(s) : extraResult}
        ${s.errors.length ? `<h4 class="left">À revoir</h4>${wordList(s.errors, true)}` : ''}
        <div class="row-center">
          <button class="btn" data-act="${onRestart}">${icon('redo')} ${restartLabel}</button>
          <button class="btn ghost" data-act="${onQuit}">Terminer</button>
        </div>
      </div>`;
  }
  const item = s.questions[s.pos];
  const mode = item.mode || s.mode;
  if (mode === 'ordre') return orderHTML(s, onQuit);
  if (mode === 'parler') return parlerHTML(s, onQuit);

  const w = item.word;
  const answered = item.picked !== null;
  let prompt;
  if (mode === 'hanzi-fr') prompt = `<span class="hz huge">${hz(w.hanzi)}</span>${showPy(s, item) ? `<span class="py-big">${pinyinHTML(w.py)}</span>` : ''}`;
  else if (mode === 'hanzi-py') prompt = `<span class="hz huge">${hz(w.hanzi)}</span><span class="muted">${esc(w.fr)}</span>`;
  else if (mode === 'fr-hanzi') prompt = `<span class="fr-big">${esc(w.fr)}</span>`;
  else if (mode === 'py-hanzi') prompt = `<span class="py-huge">${pinyinHTML(w.py)}</span>`;
  else prompt = `<button class="play-big" data-act="say" data-say="${esc(w.hanzi)}" aria-label="Écouter">${icon('sound')}</button>`;

  const removed = item.removed || [];
  const opts = item.options.map((o, i) => {
    let cls = '';
    if (answered && o === w) cls = 'right';
    else if (answered && i === item.picked) cls = 'wrong';
    else if (removed.includes(i)) cls = 'gone';
    let label;
    if (mode === 'hanzi-fr') label = `<span>${esc(o.fr)}</span>`;
    else if (mode === 'hanzi-py') label = `<span class="py-opt">${pinyinHTML(o.py)}</span>`;
    else label = `<span class="hz">${hz(o.hanzi)}</span>${showPy(s, item) && mode !== 'py-hanzi' ? `<small class="opt-py">${pinyinHTML(o.py)}</small>` : ''}`;
    return `<button class="opt ${cls}" data-act="quiz-answer" data-i="${i}" ${answered || removed.includes(i) ? 'disabled' : ''}>${label}</button>`;
  }).join('');
  const canHint = !answered && hintsOn(s) && item.options.length - removed.length > 2;
  const hintBar = !answered && (item.fresh || canHint) ? `
    <div class="hint-bar">
      ${item.fresh ? '<span class="tag new-word">Nouveau mot</span>' : '<span></span>'}
      ${canHint ? `<button class="link hint-btn" data-act="quiz-hint">${art('ampoule')} Indice${item.hint ? ` (${item.hint})` : ''}</button>` : ''}
    </div>` : '';

  const fb = answered ? `
    ${item.timeout ? '<p class="center ko-text"><b>Temps écoulé !</b></p>' : ''}
    <div class="quiz-fb ${item.options[item.picked] === w ? 'ok' : 'ko'}">
      <span class="hz big">${hz(w.hanzi, w.py)}</span>
      <span>${pinyinHTML(w.py)} — ${esc(w.fr)}</span>
      ${sayBtn(w.hanzi)}
    </div>
    ${item.requeued ? '<p class="center small muted">Pas de souci : ce mot reviendra à la fin de la série pour vous entraîner.</p>' : ''}
    ${nextBtn(s)}` : '';

  return `${topBar(s, onQuit, s.diff === 'expert' && !answered)}
    <div class="card prompt">${prompt}</div>
    ${hintBar}
    <div class="opts ${mode === 'hanzi-fr' || mode === 'hanzi-py' ? 'text' : ''}">${opts}</div>
    ${fb}`;
}

// Session de quiz en cours (onglet Quiz ou leçon)
const activeSession = () => state.lesson?.quiz || state.quiz.session;

export function viewQuiz() {
  const q = state.quiz;
  if (!q.diff) q.diff = load('diff', 'facile');
  if (!state.quizSec) state.quizSec = load('quizSec', 'entrainement');
  if (q.session) return sessionHTML(q.session, q.session.exam ? { restartLabel: 'Repasser' } : {});
  const sub = `<div class="subnav"><div class="seg">
    <button class="${state.quizSec === 'entrainement' ? 'on' : ''}" data-act="quiz-sec" data-id="entrainement">Quiz</button>
    <button class="${state.quizSec === 'jeux' ? 'on' : ''}" data-act="quiz-sec" data-id="jeux">Mini-jeux</button>
    <button class="${state.quizSec === 'brevets' ? 'on' : ''}" data-act="quiz-sec" data-id="brevets">Brevets</button>
  </div></div>`;
  // La jauge d'énergie de Bao, au-dessus des quiz, mini-jeux et brevets
  const top = sub + energyLineHTML(true);
  if (state.quizSec === 'brevets') return top + viewBrevets();
  if (state.quizSec === 'jeux') return (state.game ? '' : top) + viewJeux();
  if (!q.session) {
    return top + quizSetupHTML(q);
  }
}

function quizSetupHTML(q) {
  {
    const isOrder = q.mode === 'ordre';
    return `
      <section class="hero">
        <p class="eyebrow">Quiz</p>
        <h2>Testez-vous</h2>
        <p>Chaque bonne réponse fait progresser le mot dans vos révisions.</p>
      </section>
      <h3 class="section-title">Type d’exercice</h3>
      <div class="mode-grid">${QUIZ_MODES.map(m => {
        const off = m.needsMic && !canPractiseSpeaking;
        return `<button class="mode ${q.mode === m.id ? 'on' : ''} ${off ? 'off' : ''}" data-act="quiz-mode" data-id="${m.id}">
          <b>${m.title}</b><small>${off ? 'Indisponible ici' : m.desc}</small></button>`;
      }).join('')}
      </div>
      <h3 class="section-title">Difficulté</h3>
      <div class="diff-grid">${DIFFICULTIES.map(d => `
        <button class="diff ${q.diff === d.id ? 'on' : ''} d-${d.id}" data-act="quiz-diff" data-id="${d.id}">
          <span class="hz">${d.zh}</span><b>${d.name}</b><small>${d.desc}</small><em>×${d.mult} XP</em>
        </button>`).join('')}
      </div>
      ${isOrder ? '<p class="muted small">Les phrases viennent des dialogues et de la grammaire.</p>' : `<h3 class="section-title">Thème</h3>${themePicker(q.theme, 'quiz-theme')}`}
      <div class="start-bar"><button class="btn wide" data-act="quiz-start">${icon('play')} Commencer · ${QUIZ_MODES.find(m => m.id === q.mode).title}</button></div>`;
  }
}

export const quizActions = {
  'quiz-mode'(el) {
    const m = QUIZ_MODES.find(x => x.id === el.dataset.id);
    if (m.needsMic && !canPractiseSpeaking) { toast('Le micro n’est pas disponible sur cet appareil.'); return; }
    state.quiz.mode = m.id;
    rerender();
  },
  'quiz-theme'(el) { state.quiz.theme = el.dataset.id; closeSheet(); rerender(); },
  'quiz-diff'(el) { state.quiz.diff = el.dataset.id; save('diff', el.dataset.id); rerender(); },
  'quiz-start'() {
    const prev = state.quiz.session;
    if (prev?.exam) { brevetsActions['exam-start']({ dataset: { id: prev.exam.id } }); return; }
    state.quiz.session = newSession(themeWords(state.quiz.theme), state.quiz.mode, { diff: state.quiz.diff });
    rerender(false);
    armTimer();
  },
  'quiz-quit'() { clearTimeout(timerId); state.quiz.session = null; rerender(false); },
  'quiz-answer'(el) {
    const s = activeSession();
    const item = s.questions[s.pos];
    if (item.picked !== null) return;
    clearTimeout(timerId);
    item.picked = Number(el.dataset.i);
    const ok = item.options[item.picked] === item.word;
    if (!ok) s.errors.push(item.word);
    review(item.word, ok);
    answer(s, ok, 'quiz', item);
    if (!ok && retryOn(s) && !item.retry && !s.over) {
      const mode = item.mode || s.mode;
      s.questions.push({ ...makeChoice(item.word, s.pool?.length >= 4 ? s.pool : WORDS, mode, item.options.length, { distinct: distinctFor(s.diff) }), mode: item.mode, retry: true, showPy: true });
      item.requeued = true;
    }
    rerender();
    if ((item.mode || s.mode) !== 'audio-hanzi') autoSpeak(item.word.hanzi);
  },
  'quiz-hint'() {
    const s = activeSession();
    const item = s?.questions[s.pos];
    if (!item || item.picked !== null || !hintsOn(s)) return;
    item.removed = item.removed || [];
    const mode = item.mode || s.mode;
    // 1er indice : le pinyin s'il est caché ; sinon on retire une mauvaise réponse
    if (!showPy(s, item) && mode !== 'py-hanzi' && mode !== 'hanzi-py') item.showPy = true;
    else {
      const wrongs = item.options.map((o, i) => i).filter(i => item.options[i] !== item.word && !item.removed.includes(i));
      if (wrongs.length <= 1) return;
      item.removed.push(wrongs[Math.floor(Math.random() * wrongs.length)]);
    }
    item.hint = (item.hint || 0) + 1;
    rerender();
  },
  'quiz-next'() {
    const s = activeSession();
    const q = s.questions[s.pos];
    if (s.mode === 'parler' && q.ok !== true) { s.errors.push(q.word); if (q.ok === null) logActivity(false); }
    s.pos = s.over ? s.questions.length : s.pos + 1;
    rerender(false);
    armTimer();
    const nq = s.questions[s.pos];
    if (nq && (nq.mode || s.mode) === 'audio-hanzi') speak(nq.word.hanzi);
  },
  'ordre-pick'(el) {
    const q = activeSession().questions[activeSession().pos];
    q.picked.push(Number(el.dataset.i));
    rerender();
  },
  'ordre-unpick'(el) {
    const q = activeSession().questions[activeSession().pos];
    q.picked.splice(Number(el.dataset.k), 1);
    rerender();
  },
  'ordre-check'() {
    const s = activeSession();
    const q = s.questions[s.pos];
    q.ok = q.picked.map(i => q.words[i].hz).join('') === q.words.map(w => w.hz).join('');
    logActivity(q.ok);
    answer(s, q.ok, 'ordre');
    rerender();
    speak(q.h);
  },
  async 'parler-listen'() {
    const s = activeSession();
    const q = s.questions[s.pos];
    if (q.listening) return;
    q.listening = true;
    rerender();
    try {
      const { ok, heard } = await listen(q.word.hanzi, q.word.py);
      q.tries++;
      q.heard = heard;
      if (ok && q.ok !== true) { review(q.word, true); answer(s, true, 'speak'); }
      q.ok = ok || q.ok === true;
    } catch (err) {
      // Reconnaissance indisponible : on bascule sur l'enregistrement
      if (['unsupported', 'service-not-allowed', 'network', 'language-not-supported'].includes(err?.message)) {
        q.method = 'record';
        toast('Reconnaissance vocale indisponible : enregistrez-vous et comparez à l’oreille.');
      } else toast(listenErrorMessage(err));
    }
    q.listening = false;
    rerender();
  },
  'parler-record-mode'() {
    const s = activeSession();
    s.questions[s.pos].method = 'record';
    rerender();
  },
  'rec-good'() {
    const s = activeSession();
    const q = s.questions[s.pos];
    if (q.ok === true) return;
    if (q.ok === null) review(q.word, true);
    answer(s, true, 'speak');
    q.ok = true;
    rerender();
  },
  'rec-bad'() {
    const s = activeSession();
    const q = s.questions[s.pos];
    if (q.ok === false) return;
    if (q.ok === true) s.score--;
    if (q.ok === null) { review(q.word, false); answer(s, false, 'speak'); }
    q.ok = false;
    rerender();
  },
};

