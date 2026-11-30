import { WORDS, DIALOGUES, GRAMMAR } from '../data.js';
import { esc, shuffle, icon, sayBtn, speak, hz, toast, pinyinHTML, pinyinText, state, rerender } from '../core.js';
import { tonesOf, segment } from '../pinyin.js';
import { levelOf, review, logActivity } from '../store.js';
import { canPractiseSpeaking, useRecognition, listen, listenErrorMessage } from '../speech.js';
import { resetRec, recordPanelHTML } from './record.js';
import { themeChips, themeWords, wordList } from './mots.js';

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
  const ordered = shuffle(pool).sort((a, b) => levelOf(a) - levelOf(b));
  return shuffle(ordered.slice(0, Math.min(count, pool.length)));
}

export function buildQuestions(pool, mode, count = 10) {
  if (mode === 'hanzi-py') {
    let p = pool.filter(w => tonesOf(w.py).some(t => t !== 5));
    if (p.length < 4) p = WORDS.filter(w => tonesOf(w.py).some(t => t !== 5));
    return pickTargets(p, count).map(word => ({ word, options: shuffle([word, ...toneVariants(word.py)]), picked: null }));
  }
  if (mode === 'parler') {
    let p = pool.filter(w => [...w.hanzi].length <= 3);
    if (p.length < 4) p = WORDS.filter(w => [...w.hanzi].length <= 3);
    return pickTargets(p, count).map(word => ({ word, ok: null, heard: '', tries: 0 }));
  }
  if (pool.length < 4) pool = WORDS;
  const key = KEYS[mode];
  return pickTargets(pool, count).map(word => {
    const others = shuffle(pool.filter(o => o !== word && key(o) !== key(word) && o.hanzi !== word.hanzi));
    const distractors = [];
    for (const o of others) {
      if (distractors.length === 3) break;
      if (!distractors.some(d => key(d) === key(o))) distractors.push(o);
    }
    return { word, options: shuffle([word, ...distractors]), picked: null };
  });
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

function buildOrder(count = 8) {
  return shuffle(sentencePool()).slice(0, count).map(s => {
    const ids = s.words.map((_, i) => i);
    let order = shuffle(ids);
    for (let k = 0; k < 5 && order.join() === ids.join(); k++) order = shuffle(ids);
    return { ...s, order, picked: [], ok: null };
  });
}

export function newSession(pool, mode, extra = {}) {
  const questions = mode === 'ordre' ? buildOrder() : buildQuestions(pool, mode);
  if (mode === 'audio-hanzi') setTimeout(() => speak(questions[0].word.hanzi), 250);
  return { mode, questions, pos: 0, score: 0, errors: [], ...extra };
}

/* ---------- Affichage ---------- */

function topBar(s, onQuit) {
  return `
    <div class="quiz-top">
      <button class="ghost-x" data-act="${onQuit}" aria-label="Quitter">${icon('close')}</button>
      <div class="bar"><i style="width:${(s.pos / s.questions.length) * 100}%"></i></div>
      <span class="small">${s.pos + 1}/${s.questions.length}</span>
    </div>`;
}

const nextBtn = s => `<button class="btn wide" data-act="quiz-next">${s.pos + 1 < s.questions.length ? 'Question suivante' : 'Voir le résultat'}</button>`;

function orderHTML(s, onQuit) {
  const q = s.questions[s.pos];
  const checked = q.ok !== null;
  const chip = i => `<span class="hz">${hz(q.words[i].hz)}</span><small>${esc(q.words[i].py)}</small>`;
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
      <span class="hz huge">${hz(w.hanzi, w.py)}</span>
      <span class="py-big">${pinyinHTML(w.py)}</span>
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
  if (s.mode === 'ordre') return orderHTML(s, onQuit);
  if (s.mode === 'parler') return parlerHTML(s, onQuit);

  const item = s.questions[s.pos];
  const w = item.word;
  const answered = item.picked !== null;
  const mode = s.mode;
  let prompt;
  if (mode === 'hanzi-fr') prompt = `<span class="hz huge">${hz(w.hanzi)}</span>`;
  else if (mode === 'hanzi-py') prompt = `<span class="hz huge">${hz(w.hanzi)}</span><span class="muted">${esc(w.fr)}</span>`;
  else if (mode === 'fr-hanzi') prompt = `<span class="fr-big">${esc(w.fr)}</span>`;
  else if (mode === 'py-hanzi') prompt = `<span class="py-huge">${pinyinHTML(w.py)}</span>`;
  else prompt = `<button class="play-big" data-act="say" data-say="${esc(w.hanzi)}" aria-label="Écouter">${icon('sound')}</button>`;

  const opts = item.options.map((o, i) => {
    let cls = '';
    if (answered && o === w) cls = 'right';
    else if (answered && i === item.picked) cls = 'wrong';
    let label;
    if (mode === 'hanzi-fr') label = `<span>${esc(o.fr)}</span>`;
    else if (mode === 'hanzi-py') label = `<span class="py-opt">${pinyinHTML(o.py)}</span>`;
    else label = `<span class="hz">${hz(o.hanzi)}</span>`;
    return `<button class="opt ${cls}" data-act="quiz-answer" data-i="${i}" ${answered ? 'disabled' : ''}>${label}</button>`;
  }).join('');

  const fb = answered ? `
    <div class="quiz-fb ${item.options[item.picked] === w ? 'ok' : 'ko'}">
      <span class="hz big">${hz(w.hanzi, w.py)}</span>
      <span>${pinyinHTML(w.py)} — ${esc(w.fr)}</span>
      ${sayBtn(w.hanzi)}
    </div>
    ${nextBtn(s)}` : '';

  return `${topBar(s, onQuit)}
    <div class="card prompt">${prompt}</div>
    <div class="opts ${mode === 'hanzi-fr' || mode === 'hanzi-py' ? 'text' : ''}">${opts}</div>
    ${fb}`;
}

// Session de quiz en cours (onglet Quiz ou leçon)
const activeSession = () => state.lesson?.quiz || state.quiz.session;

export function viewQuiz() {
  const q = state.quiz;
  if (!q.session) {
    const isOrder = q.mode === 'ordre';
    return `
      <section class="hero">
        <p class="eyebrow">Quiz</p>
        <h2>Testez-vous</h2>
        <p>Vos réponses font progresser votre niveau sur chaque mot.</p>
      </section>
      <h3 class="section-title">Type d’exercice</h3>
      <div class="mode-grid">${QUIZ_MODES.map(m => {
        const off = m.needsMic && !canPractiseSpeaking;
        return `<button class="mode ${q.mode === m.id ? 'on' : ''} ${off ? 'off' : ''}" data-act="quiz-mode" data-id="${m.id}">
          <b>${m.title}</b><small>${off ? 'Indisponible ici' : m.desc}</small></button>`;
      }).join('')}
      </div>
      ${isOrder ? '<p class="muted small">Les phrases viennent des dialogues et de la grammaire.</p>' : `<h3 class="section-title">Thème</h3>${themeChips(q.theme, 'quiz-theme')}`}
      <button class="btn wide" data-act="quiz-start">Commencer</button>`;
  }
  return sessionHTML(q.session);
}

export const quizActions = {
  'quiz-mode'(el) {
    const m = QUIZ_MODES.find(x => x.id === el.dataset.id);
    if (m.needsMic && !canPractiseSpeaking) { toast('Le micro n’est pas disponible sur cet appareil.'); return; }
    state.quiz.mode = m.id;
    rerender();
  },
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
    const q = s.questions[s.pos];
    if (s.mode === 'parler' && q.ok !== true) { s.errors.push(q.word); if (q.ok === null) logActivity(false); }
    s.pos++;
    rerender(false);
    if (s.mode === 'audio-hanzi' && s.pos < s.questions.length) speak(s.questions[s.pos].word.hanzi);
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
    if (q.ok) s.score++;
    logActivity(q.ok);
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
      if (ok && q.ok !== true) { s.score++; review(q.word, true); }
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
    if (q.ok === null) { s.score++; review(q.word, true); } else { s.score++; }
    q.ok = true;
    rerender();
  },
  'rec-bad'() {
    const s = activeSession();
    const q = s.questions[s.pos];
    if (q.ok === false) return;
    if (q.ok === true) s.score--;
    if (q.ok === null) review(q.word, false);
    q.ok = false;
    rerender();
  },
};

