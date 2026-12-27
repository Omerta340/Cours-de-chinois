import { baoFin } from '../bao-fin.js';
import { WORDS, CORE, DIALOGUES, GRAMMAR, TONES } from '../data.js';
import { $, esc, shuffle, icon, sayBtn, speak, autoSpeak, hz, toast, pinyinHTML, pinyinText, contourSVG, state, rerender, art, load, save, closeSheet } from '../core.js';
import { tonesOf, segment } from '../pinyin.js';
import { levelOf, review, logActivity, logTone, countTone, isSeen } from '../store.js';
import { noteError, clearError, errorKey, saveRun } from '../serie.js';
import { onSerieEnd, erreursCardHTML } from './serie.js';
import { reviewCard } from './accueil.js';
import { toneCardHTML } from './tons.js';
import { writerHTML, mountWriter, traceQuiz, animate, hintStroke, writerState, traceStars, starsHTML } from '../writer.js';
import { speechMethod, setSpeechMethod, checkWord, recognitionUnavailable, speakErrorMessage, stopVoice, canListen, canAnalyse } from '../speech.js';
import { speakResultHTML, toneGuideHTML, micLevel } from './record.js';
import { wordList } from './mots.js';
import { difficultyOf, reward, xp, coins, coinIcon, tire } from '../game.js';
import { energyLineHTML } from './extras.js';
import { finishExam, examResultHTML, viewBrevets, brevetsActions } from './brevets.js';
import { viewJeux } from './jeux.js';
import { onDuelEnd, duelSessionOpts } from './duels.js';
import { rollTrouvaille } from '../tresors.js';
import { flushReveals } from './tresors.js';
import { GRAM_OPTS } from './cours.js';
import { tx, isFr } from '../i18n.js';
import { lieuHTML } from './explorer.js';
import { OU } from '../theatre.js';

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
    if (p.length < 4) p = CORE.filter(w => tonesOf(w.py).some(t => t !== 5));
    return pickTargets(p, count).map(word => ({ word, options: shuffle([word, ...toneVariants(word.py, nOpts - 1)]), picked: null }));
  }
  if (mode === 'parler') {
    let p = pool.filter(w => [...w.hanzi].length <= 3);
    if (p.length < 4) p = CORE.filter(w => [...w.hanzi].length <= 3);
    return pickTargets(p, count).map(word => ({ word, ok: null, heard: '', tries: 0 }));
  }
  if (pool.length < 4) pool = CORE;
  return pickTargets(pool, count).map(word => ({ ...makeChoice(word, pool, mode, nOpts, opts), fresh: !isSeen(word) }));
}

// Une question à choix multiples pour un mot donné
// opts.distinct : réponses bien différentes (aucun caractère en commun ; en Facile, d'autres thèmes)
// opts.distinct = 'pool' : réponses prises uniquement dans la liste donnée (les mots déjà appris)
export function makeChoice(word, pool, mode, nOpts = 4, opts = {}) {
  if (mode === 'hanzi-py') return { word, options: shuffle([word, ...toneVariants(word.py, nOpts - 1)]), picked: null };
  const key = KEYS[mode];
  const chars = new Set([...word.hanzi]);
  let others = shuffle(pool.filter(o => o !== word && key(o) !== key(word) && o.hanzi !== word.hanzi));
  if (opts.distinct === 'pool') {
    const near = others.filter(o => ![...o.hanzi].some(c => chars.has(c)));
    others = [...near, ...others.filter(o => !near.includes(o))];
  } else if (opts.distinct) {
    const far = shuffle(CORE.filter(o => o !== word && key(o) !== key(word) && ![...o.hanzi].some(c => chars.has(c))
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
export function sentencePool() {
  const all = [
    ...Object.values(DIALOGUES).filter(d => !d.hsk).flatMap(d => d.lines.map(([, h, py, fr]) => ({ h, py, fr }))),
    ...GRAMMAR.flatMap(g => g.ex.map(([h, py, fr]) => ({ h, py, fr }))),
  ];
  return all
    .map(s => ({ ...s, words: segment(s.h, s.py) }))
    .filter(s => s.words.length >= 3 && s.words.length <= 7);
}

export const orderable = s => { const words = segment(s.h, s.py); return words.length >= 3 && words.length <= 7 ? { ...s, words } : null; };
export function orderQuestion(s) {
  const ids = s.words.map((_, i) => i);
  let order = shuffle(ids);
  for (let k = 0; k < 5 && order.join() === ids.join(); k++) order = shuffle(ids);
  return { ...s, order, picked: [], ok: null, mode: 'ordre' };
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

// Les mots ratés de la dernière partie, que Bao propose de revoir (une question par mot)
let fautes = [];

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
// Hanzi avec leurs caractères affichés (simplifiés ou traditionnels) dans un texte français
export const hzText = str => esc(str).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${hz(run)}</span>`);
// Le pinyin s'affiche en Facile et Normal, pour un mot jamais vu, ou après un indice
const showPy = (s, item) => !noPinyin(s) || !!item?.fresh || !!item?.showPy;
// Indices : dans tous les exercices, sauf en Expert et aux examens impériaux
const hintsOn = s => s.diff !== 'expert' && s.exam?.kind !== 'exam' && !s.noHints;
// Chaque indice réduit l'XP de la question : −40 % pour le premier, −65 % pour deux, −80 % au plus
const HINT_KEEP = [1, 0.6, 0.35, 0.2];
export const hintFactor = n => HINT_KEEP[Math.min(n || 0, HINT_KEEP.length - 1)];
const hintCost = n => Math.round((1 - hintFactor(n)) * 100);
// La barre d'indice : le bouton annonce ce qu'il coûtera ; une fois utilisé, la baisse reste affichée
function hintBarHTML(s, q, canMore, { act = 'quiz-hint', fresh = false } = {}) {
  const used = q.hint || 0;
  const more = canMore && hintsOn(s);
  if (!more && !used && !fresh) return '';
  return `
    <div class="hint-bar">
      ${fresh ? `<span class="tag new-word">${tx('Nouveau mot')}</span>` : '<span></span>'}
      <span class="hint-side">
        ${used ? `<small class="hint-cost" title="${tx('XP réduite par les indices')}">${art('ampoule')} ${tx('XP −{n} %', { n: hintCost(used) })}</small>` : ''}
        ${more ? `<button class="link hint-btn" data-act="${act}" aria-label="${used ? tx('Encore un indice') : tx('Indice')}, ${tx('l’XP de la question baissera de {n} %', { n: hintCost(used + 1) })}">${used ? tx('Encore un') : `${art('ampoule')} ${tx('Indice')}`} <small>· ${tx('XP −{n} %', { n: hintCost(used + 1) })}</small></button>` : ''}
      </span>
    </div>`;
}
// Sous la correction : rappel de l'XP réduite par les indices
const hintNote = q => (q.hint ? `<p class="center small muted hint-note">${tx('{n} indice : XP −{c} % sur cette question.|{n} indices : XP −{c} % sur cette question.', { n: q.hint, c: hintCost(q.hint) })}</p>` : '');
// Une erreur : le mot revient une fois en fin de série (sauf Difficile, Expert et examens)
const retryOn = s => !s.exam && !s.noRetry && (s.diff === 'facile' || s.diff === 'normal');
// Les cartes « découverte », « à savoir » et le tracé ne sont pas notés
const scoredCount = s => s.questions.filter(q => !q.info).length;
// La série enregistre la partie après chaque réponse
const keep = s => { if (s?.serie) saveRun(s); };
// Mes erreurs : une erreur est notée, une bonne réponse l'efface
function trackError(q, ok) { const k = errorKey(q); if (k) (ok ? clearError : noteError)(k); }

// Bonne ou mauvaise réponse : score, combo, vies, expérience
function answer(s, ok, kind, item = null) {
  const mult = difficultyOf(s.diff).mult * hintFactor(item?.hint);
  if (ok) {
    s.score++;
    s.combo++;
    reward(`${kind}-ok`, { mult, combo: s.combo, duel: !!s.duel });
  } else {
    s.combo = 0;
    if (s.lives !== null) { s.lives--; if (s.lives <= 0) s.over = true; }
    reward(`${kind}-ko`, { mult, duel: !!s.duel });
  }
}

export function finish(s) {
  if (s.ended) return;
  s.ended = true;
  const rates = new Set(s.errors.map(w => w?.id));
  fautes = s.duel ? [] : WORDS.filter(w => rates.has(w.id));
  baoFin(s.score / (scoredCount(s) || 1), false, fautes.length > 0);
  // Grammaire : le meilleur résultat de chaque niveau est gardé
  if (s.gram) { const g = load('gram', {}); save('gram', { ...g, [s.gram]: Math.max(g[s.gram] || 0, Math.round((s.score / scoredCount(s)) * 100)) }); }
  const kind = s.serie?.kind;
  // Apprendre ne fatigue pas Bao : seul un duel entre amis lui coûte de l'énergie
  if (s.exam) { finishExam(s); if (kind) onSerieEnd(s); return; }
  if (kind === 'placement') { onSerieEnd(s); return; }
  const perfect = !s.over && s.score >= scoredCount(s);
  reward('quiz-end', { mult: difficultyOf(s.diff).mult, perfect, expert: s.diff === 'expert', over: s.over, ratio: s.score / (scoredCount(s) || 1), duel: !!s.duel });
  if (kind) onSerieEnd(s);
  if (s.duel) { onDuelEnd(s); tire('duel'); }
  // Une partie sans faute peut faire découvrir un trésor ; les exploits accomplis s'affichent aussi
  if (perfect && !s.duel) rollTrouvaille('parfait');
  setTimeout(flushReveals, 1600);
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
      <button class="ghost-x" data-act="${onQuit}" aria-label="${tx('Quitter')}">${icon('close')}</button>
      <div class="bar"><i style="width:${(s.pos / s.questions.length) * 100}%"></i></div>
      <span class="small">${s.pos + 1}/${s.questions.length}</span>
    </div>
    <div class="quiz-status">
      ${s.serie ? `<span class="small muted run-label">${esc([s.serie.label, s.questions[s.pos]?.etape].filter(Boolean).join(' · '))}</span>` : `<span class="diff-tag d-${d.id}"><span class="hz">${d.zh}</span> ${d.name}</span>`}
      ${s.combo >= 2 ? `<span class="combo">连击 ×${s.combo}</span>` : '<span></span>'}
      ${lives}
    </div>
    ${timed ? '<div class="timer"><i></i></div>' : ''}`;
}

const nextBtn = (s, label = tx('Question suivante'), cl = '') => `<button class="btn wide ${cl}" data-act="quiz-next">${s.pos + 1 < s.questions.length && !s.over ? label : tx('Voir le résultat')}</button>`;

/* ---------- Exercices de la série ---------- */

// Découvrir un nouveau mot
function decouvrirHTML(s, q, onQuit) {
  const w = q.word;
  return `${topBar(s, onQuit)}
    <p class="eyebrow center">${tx('Nouveau mot')}</p>
    <div class="card prompt discover">
      <span class="hz huge">${hz(w.hanzi, w.py)}</span>
      <span class="py-big">${pinyinHTML(w.py)}</span>
      <span class="fr-big">${esc(w.fr)}</span>
      ${w.note ? `<span class="note">${esc(w.note)}</span>` : ''}
      <div class="row-center">${sayBtn(w.hanzi, tx('Écouter'), 'mid')}<button class="btn small ghost" data-act="word" data-id="${esc(w.id)}">${icon('brush')} ${tx('Comment il s’écrit')}</button></div>
    </div>
    ${nextBtn(s, tx('Continuer'))}`;
}

// Un point à retenir
function savoirHTML(s, q, onQuit) {
  return `${topBar(s, onQuit)}
    <div class="card savoir">
      <p class="eyebrow">${art('ampoule')} ${tx('À savoir')}</p>
      ${q.title ? `<h3>${hzText(q.title)}</h3>` : ''}
      <p>${hzText(q.text)}</p>
      ${q.ex ? `<div class="sentence"><div><span class="hz">${hz(q.ex[0], q.ex[1])}</span><br>${pinyinHTML(q.ex[1])}${q.ex[2] ? `<br><span class="muted small">${esc(q.ex[2])}</span>` : ''}</div>${sayBtn(q.ex[0])}</div>` : ''}
    </div>
    ${nextBtn(s, tx('Continuer'))}`;
}

// Un dialogue à la fin de la séance du jour : l'exercice s'ouvre par-dessus, on revient ici ensuite. notes : les scores enregistrés, sur 3
export const SCENES = {
  ecouter: { act: 'ecoute-lance', notes: 'ecoutes', img: 'casque', titre: tx('Écouter sans lire'), texte: tx('Un dialogue joué sans texte, puis trois questions. Le texte n’apparaît qu’à la fin.') },
  ensemble: { act: 'ens-lance', notes: 'ensemble', img: 'son', titre: tx('Parler en même temps'), texte: tx('La voix dit une phrase, vous la dites par-dessus : lentement, normalement, puis vite.') },
};
function sceneHTML(s, { outil, id }, onQuit) {
  const { act, notes, img, titre, texte } = SCENES[outil], note = load(notes, {})[id];
  return `${topBar(s, onQuit)}
    <div class="card savoir">
      <p class="eyebrow">${art(img)} ${titre}</p>
      <p>${texte}</p>
      <button class="th-affiche seance-scene" data-act="${act}" data-id="${id}" style="background-image:url(art/decors/${OU[id]}.webp)">
        <span class="part-ic">${icon('play')}</span><span><b>${esc(DIALOGUES[id].title)}</b><small>${note === undefined ? tx('Commencer') : `${note} / 3`}</small></span></button>
    </div>
    ${nextBtn(s, tx('Continuer'), note === undefined ? 'ghost' : '')}`;
}

// Découvrir un ton
function tonIntroHTML(s, q, onQuit) {
  return `${topBar(s, onQuit)}
    <p class="eyebrow center">${tx('Écoutez ce ton')}</p>
    <div class="tone-solo">${toneCardHTML(TONES[q.tone - 1])}</div>
    ${nextBtn(s, tx('Continuer'))}`;
}

// Reconnaître un ton à l'oreille
function drillItemHTML(s, q, onQuit) {
  const answered = q.picked !== null;
  const ok = q.picked === q.tone;
  const removed = q.removed || [];
  const buttons = [1, 2, 3, 4].map(n => {
    const cls = answered && n === q.tone ? 'right' : answered && n === q.picked ? 'wrong' : removed.includes(n) ? 'gone' : '';
    return `<button class="drill-opt t${n} ${cls}" data-act="drill-pick" data-n="${n}" ${answered || removed.includes(n) ? 'disabled' : ''}>
      ${contourSVG(TONES[n - 1].contour, n)}<span>${isFr ? `${n}<sup>${n === 1 ? 'er' : 'e'}</sup>` : tx(n === 1 ? '1er' : `${n}e`)}</span></button>`;
  }).join('');
  return `${topBar(s, onQuit)}
    <div class="card prompt">
      <button class="play-big" data-act="say" data-say="${esc(q.word.hanzi)}" aria-label="${tx('Écouter')}">${icon('sound')}</button>
      <span class="muted">${tx('Quel ton entendez-vous ?')}</span>
    </div>
    ${answered ? '' : hintBarHTML(s, q, 4 - removed.length > 2, { act: 'drill-hint' })}
    <div class="drill-opts">${buttons}</div>
    ${answered ? `
      <div class="quiz-fb ${ok ? 'ok' : 'ko'}">
        <span class="hz big">${hz(q.word.hanzi, q.word.py)}</span>
        <span>${pinyinHTML(q.word.py)} — ${ok ? tx('Bravo !') : tx('c’était le {n}<sup>er</sup> ton|c’était le {n}<sup>e</sup> ton', { n: q.tone })}</span>
        ${sayBtn(q.word.hanzi)}
      </div>
      ${hintNote(q)}
      ${nextBtn(s)}` : ''}`;
}

// Les mots d'une phrase pas encore appris, traduits dessous
const glossHTML = q => (q.gloss?.length
  ? `<p class="gloss small"><b>${tx('Mot pas encore vu|Mots pas encore vus', { n: q.gloss.length })}</b><br>${q.gloss.map(g => `<span class="hz">${hz(g.h)}</span> ${pinyinHTML(g.py)} = ${esc(g.fr)}`).join('<br>')}</p>` : '');

// Indice d'une phrase : le sens de chaque mot, dans l'ordre
const WORD_OF = new Map();
for (const w of WORDS) if (!WORD_OF.has(w.hanzi)) WORD_OF.set(w.hanzi, w);
function wordByWordHTML(q) {
  const parts = segment(q.h, q.py).filter(x => x.hz).map(x => {
    const w = WORD_OF.get(x.hz) || q.gloss?.find(g => g.h === x.hz);
    return `<span class="wbw"><span class="hz">${hz(x.hz)}</span><small>${w ? esc(w.fr) : '…'}</small></span>`;
  });
  return `<div class="wbw-row" aria-label="${tx('Mot à mot')}">${parts.join('')}</div>`;
}

// Comprendre une phrase du dialogue
function phraseHTML(s, q, onQuit) {
  const answered = q.picked !== null;
  const removed = q.removed || [];
  const opts = q.options.map((fr, i) => {
    const cls = answered && fr === q.fr ? 'right' : answered && i === q.picked ? 'wrong' : removed.includes(i) ? 'gone' : '';
    return `<button class="opt ${cls}" data-act="phrase-pick" data-i="${i}" ${answered || removed.includes(i) ? 'disabled' : ''}><span>${esc(fr)}</span></button>`;
  }).join('');
  const canHint = !answered && (!showPy(s, q) || !q.glossAll || q.options.length - removed.length > 2);
  return `${topBar(s, onQuit)}
    <p class="eyebrow center">${tx('Que veut dire cette phrase ?')}</p>
    <div class="card prompt small-prompt">
      <span class="hz big">${hz(q.h, q.py)}</span>
      ${showPy(s, q) || answered ? `<span>${pinyinHTML(q.py)}</span>` : ''}
      ${sayBtn(q.h)}
      ${glossHTML(q)}
      ${q.glossAll && !answered ? wordByWordHTML(q) : ''}
    </div>
    ${answered ? '' : hintBarHTML(s, q, canHint, { act: 'phrase-hint' })}
    <div class="opts text">${opts}</div>
    ${answered ? `${hintNote(q)}${nextBtn(s)}` : ''}`;
}

// Grammaire : compléter la phrase, ou reconnaître la phrase juste ; la règle s'affiche après la réponse
function choixHTML(s, q, onQuit) {
  const answered = q.picked !== null;
  const opts = q.options.map(([h, py], i) => `<button class="opt ${answered && h === q.good ? 'right' : answered && i === q.picked ? 'wrong' : ''}" data-act="phrase-pick" data-i="${i}" ${answered ? 'disabled' : ''}>
    <span class="hz">${hz(h)}</span>${py && !noPinyin(s) ? `<small class="opt-py">${pinyinHTML(py)}</small>` : ''}</button>`).join('');
  return `${topBar(s, onQuit)}
    <p class="eyebrow center">${q.trou ? tx('Complétez la phrase') : tx('Quelle phrase est juste ?')}</p>
    <div class="card prompt small-prompt">
      ${q.trou ? `<span class="hz big">${hz(answered ? q.h : q.trou)}</span>` : ''}
      ${answered ? `<span>${pinyinHTML(q.py)}</span>` : ''}
      <span class="${q.trou ? 'muted' : 'fr-big'}">${esc(q.fr)}</span>
      ${answered ? sayBtn(q.h) : ''}
    </div>
    <div class="opts ${q.trou ? '' : 'gram-phrases'}">${opts}</div>
    ${answered ? `<div class="quiz-fb ${q.options[q.picked][0] === q.good ? 'ok' : 'ko'} column gram-regle"><b>${hzText(q.regle.title)}</b><small>${hzText(q.regle.f)}</small><p>${hzText(q.regle.text)}</p></div>${nextBtn(s)}` : ''}`;
}

// Tracer un caractère au doigt, en trois temps (comme les écoliers chinois) :
// 1. regarder l'ordre des traits, avec le nom de chaque trait ; 2. tracer sur le modèle gris ; 3. en bonus, de mémoire
function tracerHTML(s, q, onQuit) {
  setTimeout(() => mountTracer(s, q), 0);
  const step = !q.watched ? 0 : !q.done ? 1 : 2;
  const steps = [tx('Regarder'), tx('Tracer'), tx('De mémoire')].map((t, i) =>
    `<li class="${i < step || (i === 2 && q.memDone) ? 'done' : i === step ? 'on' : ''}"><i>${i + 1}</i>${t}</li>`).join('');
  return `${topBar(s, onQuit)}
    <p class="eyebrow center">${tx('Tracez ce caractère')}</p>
    <div class="card prompt small-prompt trace-prompt">
      <span class="fr-big">${esc(q.word.fr)}</span>
      <span>${pinyinHTML(q.word.py)} ${sayBtn(q.word.hanzi)}</span>
    </div>
    <ol class="trace-steps" aria-label="${tx('Étapes')}">${steps}</ol>
    <div class="trace-ex">${writerHTML('trace-ex')}</div>
    <div id="tracer-tools" class="tracer-tools">${tracerTools(s, q)}</div>
    <div id="tracer-fb">${tracerFb(s, q)}</div>`;
}

// Revoir l'ordre et indice (seulement pendant qu'on trace)
function tracerTools(s, q) {
  const tracing = q.watched && (!q.done || (q.memory && !q.memDone));
  if (!tracing) return '';
  const used = q.memory ? q.memHint || 0 : q.hint || 0;
  return `
    <button class="link" data-act="tracer-replay">${icon('play')} ${tx('Revoir l’ordre')}</button>
    ${hintsOn(s) ? `<span class="hint-side">
      ${used ? `<small class="hint-cost">${art('ampoule')} ${tx('XP −{n} %', { n: hintCost(used) })}</small>` : ''}
      <button class="link hint-btn" data-act="tracer-hint">${used ? tx('Encore un') : `${art('ampoule')} ${tx('Indice')}`} <small>· ${tx('XP −{n} %', { n: hintCost(used + 1) })}</small></button>
    </span>` : ''}`;
}

function tracerFb(s, q) {
  if (!q.watched) return `<p class="center small muted">${tx('Regardez bien : chaque trait a un nom et un sens.')}</p><button class="link center-link" data-act="tracer-skip">${tx('Passer l’animation')}</button>`;
  if (q.memory && !q.memDone) return `<p class="center small muted">${tx('Sans le modèle gris : retrouvez les traits de mémoire.')}</p>`;
  if (!q.done) return `<p class="center small muted">${tx('Tracez chaque trait dans l’ordre, avec le doigt.')}</p><button class="btn ghost wide" data-act="quiz-next">${tx('Passer')}</button>`;
  const n = q.strokes || 1;
  const res = (label, m, h) => `
    <div class="trace-result">
      ${starsHTML(traceStars(m, h, n))}
      <span><b>${label}</b> · ${m ? tx('{n} erreur|{n} erreurs', { n: m }) : tx('sans erreur')}${h ? ` · ${tx('{n} indice|{n} indices', { n: h })} (${tx('XP −{n} %', { n: hintCost(h) })})` : ''}</span>
    </div>`;
  return `
    ${res(tx('Avec le modèle'), q.mistakes, q.hint || 0)}
    ${q.memDone ? res(tx('De mémoire'), q.memMistakes, q.memHint || 0) : ''}
    ${!q.memory ? `<button class="btn ghost wide" data-act="tracer-memory">${icon('brush')} ${tx('Le tracer de mémoire')} <small>${tx('(+XP)')}</small></button>` : ''}
    ${nextBtn(s, tx('Continuer'))}`;
}

// Met à jour les outils et le résultat sans redessiner l'écran (le tracé en cours resterait sinon coupé)
function tracerRefresh(s, q) {
  const tools = $('#tracer-tools'), fb = $('#tracer-fb');
  if (tools) tools.innerHTML = tracerTools(s, q);
  if (fb) fb.innerHTML = tracerFb(s, q);
  const step = !q.watched ? 0 : !q.done ? 1 : 2;
  document.querySelectorAll('.trace-steps li').forEach((li, i) => {
    li.className = i < step || (i === 2 && q.memDone) ? 'done' : i === step ? 'on' : '';
  });
}

async function mountTracer(s, q) {
  const box = document.querySelector('#trace-ex .writer-target');
  if (!box || box.childElementCount || activeSession() !== s || s.questions[s.pos] !== q) return;
  const w = await mountWriter('trace-ex', q.ch);
  if (!w) return;
  q.strokes = writerState()?.names.length || q.strokes;
  if (q.done && (!q.memory || q.memDone)) { w.showCharacter(); return; }
  if (!q.watched) {
    const finished = await animate();
    if (!finished || activeSession() !== s || s.questions[s.pos] !== q) return;
    q.watched = true;
    keep(s);
  }
  startTracing(s, q);
}

function startTracing(s, q) {
  tracerRefresh(s, q);
  const memory = q.done && q.memory;
  traceQuiz({
    outline: !memory,
    onDone: ({ mistakes }) => {
      if (memory) {
        if (q.memDone) return;
        q.memDone = true;
        q.memMistakes = mistakes;
        reward('trace', { memory: true, perfect: mistakes === 0 && !q.memHint, factor: hintFactor(q.memHint) });
      } else {
        if (q.done) return;
        q.done = true;
        q.mistakes = mistakes + (q.mistakesBefore || 0);
        reward('trace', { perfect: q.mistakes === 0 && !q.hint, factor: hintFactor(q.hint) });
      }
      keep(s);
      tracerRefresh(s, q);
    },
  });
}

// Lecture automatique quand un exercice s'affiche
export function speakCurrent(s) {
  const q = s?.questions[s.pos];
  if (!q || s.pos >= s.questions.length) return;
  const m = q.mode || s.mode;
  // Une syllabe de l'unité des tons : on ne peut trouver son pinyin qu'en l'entendant
  if (m === 'audio-hanzi' || m === 'paire' || m === 'drill' || (m === 'hanzi-py' && q.word?.id.startsWith('drill|'))) speak(q.word.hanzi);
  else if (m === 'decouvrir') autoSpeak(q.word.hanzi);
  else if (m === 'tonintro') autoSpeak(TONES[q.tone - 1].say);
}

// Ordre des mots : combien de mots sont déjà bien placés depuis le début
function goodPrefix(q) {
  let k = 0;
  while (k < q.picked.length && q.words[q.picked[k]].hz === q.words[k].hz) k++;
  return k;
}

function orderHTML(s, onQuit) {
  const q = s.questions[s.pos];
  const checked = q.ok !== null;
  const chip = i => `<span class="hz">${hz(q.words[i].hz)}</span>${noPinyin(s) ? '' : `<small>${esc(q.words[i].py)}</small>`}`;
  const answer = q.picked.length
    ? q.picked.map((i, k) => `<button class="word-chip" data-act="ordre-unpick" data-k="${k}" ${checked ? 'disabled' : ''}>${chip(i)}</button>`).join('')
    : `<span class="muted small">${tx('Touchez les mots dans le bon ordre')}</span>`;
  const rest = q.order.filter(i => !q.picked.includes(i))
    .map(i => `<button class="word-chip" data-act="ordre-pick" data-i="${i}">${chip(i)}</button>`).join('');
  const fb = checked ? `
    <div class="quiz-fb ${q.ok ? 'ok' : 'ko'} column">
      <b>${q.ok ? tx('Bravo !') : tx('La bonne phrase :')}</b>
      <span class="hz big">${hz(q.h, q.py)}</span>
      <span>${pinyinHTML(q.py)}</span>
      ${sayBtn(q.h)}
    </div>
    ${hintNote(q)}
    ${nextBtn(s)}` : (q.picked.length === q.words.length ? `<button class="btn wide" data-act="ordre-check">${tx('Vérifier')}</button>` : '');
  return `${topBar(s, onQuit)}
    <div class="card prompt small-prompt"><span class="fr-big">${esc(q.fr)}</span>${glossHTML(q)}</div>
    ${checked ? '' : hintBarHTML(s, q, goodPrefix(q) < q.words.length - 1, { act: 'ordre-hint' })}
    <div class="answer-zone ${checked ? (q.ok ? 'ok' : 'ko') : ''}">${answer}</div>
    <div class="chip-pool">${rest}</div>
    ${fb}`;
}

// Prononcer un mot : noté automatiquement (reconnaissance vocale, ou analyse des tons de la voix)
function parlerHTML(s, onQuit) {
  const q = s.questions[s.pos];
  const w = q.word;
  if (!q.method || q.method === 'record') q.method = speechMethod();
  // Sans pinyin (Difficile, Expert), il apparaît après un essai ou avec un indice
  const hidePy = noPinyin(s) && q.ok === null && !q.hint;
  const prompt = `${topBar(s, onQuit)}
    <div class="card prompt">
      ${q.phrase ? `<p class="eyebrow">${tx('Écouter et répéter')}</p>` : ''}
      <span class="hz ${q.phrase ? 'big' : 'huge'}">${hidePy ? hz(w.hanzi) : hz(w.hanzi, w.py)}</span>
      ${hidePy ? '' : `<span class="py-big">${pinyinHTML(w.py)}</span>`}
      <span class="muted">${esc(w.fr)}</span>
    </div>
    ${q.ok === true || q.listening ? '' : hintBarHTML(s, q, (q.hint || 0) < 2, { act: 'parler-hint' })}
    ${q.hint && q.ok !== true ? toneGuideHTML(w, { tips: q.hint > 1 }) : ''}`;
  const next = q.ok !== null || q.tries >= 1
    ? `<button class="btn wide ${q.ok ? '' : 'ghost'}" data-act="quiz-next">${q.ok ? tx('Suivant') : tx('Passer')}</button>` : '';
  const tons = q.method === 'tons';
  const status = q.listening
    ? `<p class="center muted">${tons ? (q.phrase ? tx('J’écoute… dites la phrase (je m’arrête tout seul).') : tx('J’écoute… dites le mot (je m’arrête tout seul).')) : tx('J’écoute… parlez maintenant.')}</p>`
    : q.res ? speakResultHTML(q.res, w)
    : `<p class="center muted">${q.phrase ? tx('Écoutez le modèle, puis touchez le micro et répétez la phrase.') : tx('Écoutez le modèle, puis touchez le micro et prononcez le mot.')}${tons ? `<br><span class="small">${tx('L’app écoute la mélodie de votre voix et vérifie vos tons.')}</span>` : ''}</p>`;
  // Changer de méthode d'écoute
  const other = q.listening ? '' : !tons && canAnalyse
    ? `<p class="center"><button class="link" data-act="parler-method" data-m="tons">${tx('La reconnaissance ne marche pas ? Faire vérifier mes tons à la place')}</button></p>`
    : tons && canListen ? `<p class="center"><button class="link" data-act="parler-method" data-m="auto">${tx('Essayer la reconnaissance vocale')}</button></p>` : '';
  return `${prompt}
    <div class="mic-row">
      ${sayBtn(w.hanzi, tx('Écouter le modèle'), 'mid')}
      <button class="mic-btn ${q.listening ? 'on' : ''}" data-act="parler-listen" aria-label="${q.listening && tons ? tx('Arrêter') : tx('Parler')}">${icon(q.listening && tons ? 'stop' : 'mic')}</button>
    </div>
    ${status}
    ${q.ok === true ? hintNote(q) : ''}
    ${other}
    ${next}`;
}

export function sessionHTML(s, { onQuit = 'quiz-quit', onRestart = 'quiz-start', restartLabel = tx('Rejouer'), restartIcon = 'redo', extraResult = '' } = {}) {
  if (s.pos >= s.questions.length) {
    finish(s);
    const total = scoredCount(s) || 1;
    const pct = Math.round((Math.min(s.score, total) / total) * 100);
    const msg = s.over ? tx('Plus de lanternes… Réessayez !') : pct === 100 ? `${tx('Parfait !')} ${hz('太好了')}！` : pct >= 70 ? tx('Très bien, continuez !') : pct >= 40 ? tx('Pas mal, encore un effort.') : tx('Courage, la répétition paie !');
    return `
      <div class="card done">
        <div class="ring" style="--p:${pct}"><span>${Math.min(s.score, total)}/${total}</span></div>
        <h3>${msg}</h3>
        ${s.exam ? `<p class="eyebrow">${esc(s.exam.title)}</p>` : `<p class="gains"><b>+${xp() - s.xp0} XP</b> <span>${coinIcon()} +${coins() - s.coins0}</span> <span class="muted small">· ${difficultyOf(s.diff).name} ×${difficultyOf(s.diff).mult}</span></p>`}
        ${s.exam ? examResultHTML(s) : extraResult}
        ${s.errors.length ? `<h4 class="left">${tx('À revoir')}</h4>${wordList([...new Set(s.errors)], true)}` : ''}
        <div class="row-center">
          <button class="btn" data-act="${onRestart}">${icon(restartIcon)} ${restartLabel}</button>
          <button class="btn ghost" data-act="${onQuit}">${tx('Terminer')}</button>
        </div>
      </div>`;
  }
  const item = s.questions[s.pos];
  const mode = item.mode || s.mode;
  if (mode === 'ordre') return orderHTML(s, onQuit);
  if (mode === 'parler') return parlerHTML(s, onQuit);
  if (mode === 'decouvrir') return decouvrirHTML(s, item, onQuit);
  if (mode === 'savoir') return savoirHTML(s, item, onQuit);
  if (mode === 'scene') return sceneHTML(s, item, onQuit);
  if (mode === 'tonintro') return tonIntroHTML(s, item, onQuit);
  if (mode === 'drill') return drillItemHTML(s, item, onQuit);
  if (mode === 'phrase') return phraseHTML(s, item, onQuit);
  if (mode === 'choix') return choixHTML(s, item, onQuit);
  if (mode === 'tracer') return tracerHTML(s, item, onQuit);

  const w = item.word;
  const answered = item.picked !== null;
  let prompt;
  if (mode === 'hanzi-fr') prompt = `<span class="hz huge">${hz(w.hanzi)}</span>${showPy(s, item) ? `<span class="py-big">${pinyinHTML(w.py)}</span>` : ''}`;
  else if (mode === 'hanzi-py') prompt = `<span class="hz huge">${hz(w.hanzi)}</span><span class="muted">${esc(w.fr)}</span>${sayBtn(w.hanzi, tx('Écouter'), 'mid')}`;
  else if (mode === 'fr-hanzi') prompt = `<span class="fr-big">${esc(w.fr)}</span>`;
  else if (mode === 'py-hanzi') prompt = `<span class="py-huge">${pinyinHTML(w.py)}</span>`;
  // Paire de tons : même son, ton différent ; on écoute et on choisit le mot entendu
  else if (mode === 'paire') prompt = `<p class="eyebrow">${tx('Même son, autre ton')}</p><button class="play-big" data-act="say" data-say="${esc(w.hanzi)}" aria-label="${tx('Écouter')}">${icon('sound')}</button><span class="muted small">${tx('Lequel entendez-vous ?')}</span>`;
  else prompt = `<button class="play-big" data-act="say" data-say="${esc(w.hanzi)}" aria-label="${tx('Écouter')}">${icon('sound')}</button>`;

  const removed = item.removed || [];
  const opts = item.options.map((o, i) => {
    let cls = '';
    if (answered && o === w) cls = 'right';
    else if (answered && i === item.picked) cls = 'wrong';
    else if (removed.includes(i)) cls = 'gone';
    let label;
    if (mode === 'hanzi-fr') label = `<span>${esc(o.fr)}</span>`;
    else if (mode === 'hanzi-py') label = `<span class="py-opt">${pinyinHTML(o.py)}</span>`;
    else if (mode === 'paire') label = `<span class="hz">${hz(o.hanzi)}</span><span class="py-opt">${pinyinHTML(o.py)}</span><small class="opt-fr">${esc(o.fr)}</small>`;
    else label = `<span class="hz">${hz(o.hanzi)}</span>${showPy(s, item) && mode !== 'py-hanzi' ? `<small class="opt-py">${pinyinHTML(o.py)}</small>` : ''}`;
    return `<button class="opt ${cls}" data-act="quiz-answer" data-i="${i}" ${answered || removed.includes(i) ? 'disabled' : ''}>${label}</button>`;
  }).join('');
  const pyHidden = !showPy(s, item) && mode !== 'py-hanzi' && mode !== 'hanzi-py' && mode !== 'paire';
  const canHint = !answered && (pyHidden || item.options.length - removed.length > 2);
  const hintBar = answered ? '' : hintBarHTML(s, item, canHint, { fresh: item.fresh });

  const fb = answered ? `
    ${item.timeout ? `<p class="center ko-text"><b>${tx('Temps écoulé !')}</b></p>` : ''}
    <div class="quiz-fb ${item.options[item.picked] === w ? 'ok' : 'ko'}">
      <span class="hz big">${hz(w.hanzi, w.py)}</span>
      <span>${pinyinHTML(w.py)} — ${esc(w.fr)}</span>
      ${sayBtn(w.hanzi)}
    </div>
    ${mode === 'paire' ? `<div class="paire-autres">${item.options.filter(o => o !== w).map(o => `<span>${tx('Et l’autre :')} <span class="hz">${hz(o.hanzi)}</span> ${pinyinHTML(o.py)} — ${esc(o.fr)}</span>${sayBtn(o.hanzi)}`).join('')}</div>` : ''}
    ${item.requeued ? `<p class="center small muted">${tx('Pas de souci : ce mot reviendra à la fin de la série pour vous entraîner.')}</p>` : ''}
    ${hintNote(item)}
    ${nextBtn(s)}` : '';

  return `${topBar(s, onQuit, s.diff === 'expert' && !answered)}
    <div class="card prompt">${prompt}</div>
    ${hintBar}
    <div class="opts ${mode === 'hanzi-fr' || mode === 'hanzi-py' ? 'text' : mode === 'paire' ? 'paire' : ''}">${opts}</div>
    ${fb}`;
}

// Session en cours : une partie de la série (onglet Apprendre) ou un entraînement (onglet S'exercer)
const activeSession = () => (state.tab === 'apprendre' && state.run) || state.quiz.session;

export function viewQuiz() {
  const q = state.quiz;
  q.diff = load('diff', 'facile');
  if (!state.quizSec || state.quizSec === 'brevets') state.quizSec = load('quizSec', 'entrainement');
  if (!['entrainement', 'jeux', 'examens'].includes(state.quizSec)) state.quizSec = 'entrainement';
  if (q.session) return sessionHTML(q.session, q.session.duel ? duelSessionOpts(q.session) : q.session.exam ? { restartLabel: tx('Repasser') } : q.session.gram ? GRAM_OPTS : {});
  if (state.game && state.quizSec === 'jeux') return viewJeux();
  const sub = `<div class="subnav"><div class="seg">${[['entrainement', tx('Entraînement')], ['jeux', tx('Mini-jeux')], ['examens', tx('Examens')]].map(([id, label]) =>
    `<button class="${state.quizSec === id ? 'on' : ''}" data-act="quiz-sec" data-id="${id}">${label}</button>`).join('')}</div></div>`;
  // La jauge d'énergie de Bao, seulement là où elle sert : les mini-jeux, le jeu de rôle et les duels
  if (state.quizSec === 'jeux') return sub + energyLineHTML(true) + viewJeux();
  if (state.quizSec === 'examens') return sub + viewBrevets();
  return `${sub}${reviewCard()}${erreursCardHTML()}${quickHTML(q)}${lieuHTML('cour', 'exercer')}`;
}

/* ---------- Entraînement rapide : 10 questions mélangées sur les mots déjà vus ---------- */

const QUICK_MODES = ['hanzi-fr', 'audio-hanzi', 'fr-hanzi', 'py-hanzi', 'hanzi-py'];

export function quickSession(diff) {
  let pool = WORDS.filter(isSeen);
  if (pool.length < 8) pool = WORDS.filter(w => ['salut', 'gens'].includes(w.theme));
  const nOpts = diff === 'facile' ? 3 : 4;
  const qs = pickTargets(pool, 8).map((w, i) => {
    let mode = QUICK_MODES[i % QUICK_MODES.length];
    if (mode === 'hanzi-py' && !/[1-4]/.test(w.py)) mode = 'hanzi-fr';
    return { ...makeChoice(w, pool.length >= 4 ? pool : CORE, mode, nOpts, { distinct: distinctFor(diff) }), mode, fresh: !isSeen(w) };
  });
  const ord = buildOrder(2).map(q => ({ ...q, mode: 'ordre' }));
  const questions = [...qs.slice(0, 4), ord[0], ...qs.slice(4), ord[1]].filter(Boolean);
  return {
    mode: 'mix', diff, questions, pool, base: questions.length, pos: 0, score: 0, errors: [], combo: 0,
    lives: diff === 'expert' ? 3 : null, over: false, ended: false, xp0: xp(), coins0: coins(),
  };
}

function quickHTML(q) {
  const d = difficultyOf(q.diff);
  const seen = WORDS.filter(isSeen).length;
  return `
    <section class="hero compact quick">
      <p class="eyebrow">${tx('练习 · Entraînement')}</p>
      <h2>${tx('10 questions, tout mélangé')}</h2>
      <p>${tx('Sens, écoute, caractères, tons et phrases, sur {mots}. Chaque bonne réponse fait progresser le mot dans vos révisions.', { mots: seen >= 8 ? tx('les {n} mots que vous avez déjà vus', { n: seen }) : tx('les premiers mots de la série') })}</p>
      <button class="btn wide" data-act="quiz-start">${icon('play')} ${tx('Entraînement rapide')}</button>
      <p class="small muted quick-diff">${tx('Difficulté :')} <span class="diff-tag d-${d.id}"><span class="hz">${d.zh}</span> ${d.name}</span> · <button class="link" data-act="settings" data-cat="apprentissage">${tx('changer dans les Réglages')}</button></p>
    </section>`;
}

export const quizActions = {
  'quiz-start'() {
    const prev = state.quiz.session;
    if (prev?.exam) { brevetsActions['exam-start']({ dataset: { id: prev.exam.id } }); return; }
    state.quiz.session = quickSession(load('diff', 'facile'));
    rerender(false);
    armTimer();
    setTimeout(() => speakCurrent(state.quiz.session), 250);
  },
  'quiz-fautes'() {
    if (!fautes.length) return;
    const s = newSession(fautes, 'hanzi-fr', { diff: 'facile' });
    s.questions = shuffle(fautes).map(word => ({ ...makeChoice(word, CORE, 'hanzi-fr', 3, { distinct: 'theme' }), fresh: false }));
    s.base = s.questions.length;
    state.quiz.session = s;
    state.tab = 'quiz';
    closeSheet();
    rerender(false);
    window.scrollTo(0, 0);
  },
  'quiz-quit'() { clearTimeout(timerId); state.quiz.session = null; rerender(false); },
  'quiz-answer'(el) {
    const s = activeSession();
    const item = s.questions[s.pos];
    if (item.picked !== null) return;
    clearTimeout(timerId);
    item.picked = Number(el.dataset.i);
    const ok = item.options[item.picked] === item.word;
    // Les syllabes de l'exercice des tons ne sont pas des mots du vocabulaire : pas de révision pour elles
    const real = !item.word.id.startsWith('drill|');
    if (!ok && real) s.errors.push(item.word);
    if (real) review(item.word, ok); else logActivity(ok);
    if (item.mode === 'paire') {
      const [dit, choisi, x, y] = [item.word, item.options[item.picked], ...item.options].map(o => tonesOf(o.py)), ecarts = x.map((t, i) => i).filter(i => x[i] !== y[i]);
      if (ecarts.length === 1) countTone(dit[ecarts[0]], choisi[ecarts[0]]);
    }
    trackError(item, ok);
    answer(s, ok, 'quiz', item);
    // Test de placement : la première erreur arrête le test
    if (!ok && s.serie?.kind === 'placement') { s.stopAt = item.unit; s.questions.length = s.pos + 1; }
    if (!ok && retryOn(s) && !item.retry && !s.over) {
      const mode = item.mode || s.mode;
      // Dans la série, les mauvaises réponses restent des mots déjà appris
      const distinct = s.serie ? 'pool' : distinctFor(s.diff);
      if (mode === 'paire') s.questions.push({ ...item, options: shuffle(item.options), picked: null, removed: [], hint: 0, requeued: false, retry: true });
      else s.questions.push({ ...makeChoice(item.word, s.pool?.length >= 4 ? s.pool : CORE, mode, item.options.length, { distinct }), mode: item.mode, retry: true, showPy: true });
      item.requeued = true;
    }
    keep(s);
    rerender();
    if (!['audio-hanzi', 'paire'].includes(item.mode || s.mode)) autoSpeak(item.word.hanzi);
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
    keep(s);
    rerender();
  },
  // Indice pour une phrase : le pinyin s'il est caché, puis le mot à mot, puis une mauvaise réponse en moins
  'phrase-hint'() {
    const s = activeSession();
    const q = s?.questions[s.pos];
    if (!q || q.picked !== null || !hintsOn(s)) return;
    q.removed ||= [];
    if (!showPy(s, q)) q.showPy = true;
    else if (!q.glossAll) q.glossAll = true;
    else {
      const wrongs = q.options.map((o, i) => i).filter(i => q.options[i] !== q.fr && !q.removed.includes(i));
      if (q.options.length - q.removed.length <= 2 || !wrongs.length) return;
      q.removed.push(wrongs[Math.floor(Math.random() * wrongs.length)]);
    }
    q.hint = (q.hint || 0) + 1;
    keep(s);
    rerender();
  },
  // Indice pour un ton : un mauvais ton en moins (il en reste au moins deux), et le son rejoué
  'drill-hint'() {
    const s = activeSession();
    const q = s?.questions[s.pos];
    if (!q || q.picked !== null || !hintsOn(s)) return;
    q.removed ||= [];
    const wrongs = [1, 2, 3, 4].filter(n => n !== q.tone && !q.removed.includes(n));
    if (4 - q.removed.length <= 2 || !wrongs.length) return;
    q.removed.push(wrongs[Math.floor(Math.random() * wrongs.length)]);
    q.hint = (q.hint || 0) + 1;
    keep(s);
    rerender();
    speak(q.word.hanzi, 0.5);
  },
  // Indice pour l'ordre des mots : le mot suivant se place tout seul (une erreur déjà posée est retirée)
  'ordre-hint'() {
    const s = activeSession();
    const q = s?.questions[s.pos];
    if (!q || q.ok !== null || !hintsOn(s)) return;
    const k = goodPrefix(q);
    if (k >= q.words.length - 1) return;
    const kept = q.picked.slice(0, k);
    // Le prochain mot : un exemplaire pas encore utilisé du bon mot
    const next = q.words.findIndex((w, i) => w.hz === q.words[k].hz && !kept.includes(i));
    q.picked = [...kept, next];
    q.hint = (q.hint || 0) + 1;
    keep(s);
    rerender();
  },
  // Tracé : passer l'animation, la revoir, un indice, le tracé de mémoire
  async 'tracer-skip'() {
    const s = activeSession();
    const q = s?.questions[s.pos];
    if (!q || q.watched) return;
    q.watched = true;
    keep(s);
    startTracing(s, q);
  },
  async 'tracer-replay'() {
    const s = activeSession();
    const q = s?.questions[s.pos];
    if (!q) return;
    // On garde les erreurs déjà faites : revoir l'ordre n'efface pas le compte
    if (!q.done) q.mistakesBefore = (q.mistakesBefore || 0) + (writerState()?.mistakes || 0);
    const t = $('#tracer-tools');
    if (t) t.innerHTML = '';
    const finished = await animate();
    if (finished && activeSession() === s && s.questions[s.pos] === q) startTracing(s, q);
  },
  'tracer-hint'() {
    const s = activeSession();
    const q = s?.questions[s.pos];
    if (!q || !hintsOn(s)) return;
    if (!hintStroke()) return;
    if (q.memory) q.memHint = (q.memHint || 0) + 1; else q.hint = (q.hint || 0) + 1;
    keep(s);
    const t = $('#tracer-tools');
    if (t) t.innerHTML = tracerTools(s, q);
  },
  'tracer-memory'() {
    const s = activeSession();
    const q = s?.questions[s.pos];
    if (!q || !q.done || q.memory) return;
    q.memory = true;
    keep(s);
    startTracing(s, q);
  },
  'quiz-next'() {
    const s = activeSession();
    if (!s) return;
    const q = s.questions[s.pos];
    // Une phrase à répéter n'est pas notée : la passer ne compte pas comme une erreur
    if ((q.mode || s.mode) === 'parler' && q.ok !== true && !q.phrase) { s.errors.push(q.word); if (q.ok === null) logActivity(false); }
    s.pos = s.over ? s.questions.length : s.pos + 1;
    keep(s);
    rerender(false);
    armTimer();
    speakCurrent(s);
  },
  // Série : reconnaître un ton
  'drill-pick'(el) {
    const s = activeSession();
    const q = s?.questions[s.pos];
    if (!q || q.picked !== null) return;
    q.picked = Number(el.dataset.n);
    const ok = q.picked === q.tone;
    logTone(q.tone, q.picked);
    answer(s, ok, 'tone', q);
    if (!ok && s.serie?.kind === 'placement') { s.stopAt = q.unit; s.questions.length = s.pos + 1; }
    keep(s);
    rerender();
    speak(q.word.hanzi);
  },
  // Série : comprendre une phrase
  'phrase-pick'(el) {
    const s = activeSession();
    const q = s?.questions[s.pos];
    if (!q || q.picked !== null) return;
    q.picked = Number(el.dataset.i);
    const ok = q.mode === 'choix' ? q.options[q.picked][0] === q.good : q.options[q.picked] === q.fr;
    logActivity(ok);
    trackError(q, ok);
    answer(s, ok, 'quiz', q);
    keep(s);
    rerender();
    speak(q.h);
  },
  'ordre-pick'(el) {
    const s = activeSession();
    const q = s.questions[s.pos];
    q.picked.push(Number(el.dataset.i));
    keep(s);
    rerender();
  },
  'ordre-unpick'(el) {
    const s = activeSession();
    const q = s.questions[s.pos];
    q.picked.splice(Number(el.dataset.k), 1);
    keep(s);
    rerender();
  },
  'ordre-check'() {
    const s = activeSession();
    const q = s.questions[s.pos];
    q.ok = q.picked.map(i => q.words[i].hz).join('') === q.words.map(w => w.hz).join('');
    logActivity(q.ok);
    trackError(q, q.ok);
    answer(s, q.ok, 'ordre', q);
    keep(s);
    rerender();
    speak(q.h);
  },
  async 'parler-listen'() {
    const s = activeSession();
    const q = s.questions[s.pos];
    // Un second appui arrête l'écoute des tons
    if (q.listening) { if (q.method === 'tons') stopVoice(); return; }
    q.listening = true;
    q.res = null;
    rerender();
    try {
      // Pendant l'écoute des tons, le bouton du micro suit le volume de la voix
      const onLevel = q.method === 'tons' ? micLevel($('.mic-btn.on')) : null;
      const res = await checkWord(q.word, q.method, { onLevel, phrase: !!q.phrase });
      q.tries++;
      // Une phrase est réussie avec au moins 2 syllabes justes sur 3 : sur une phrase entière,
      // l'analyse des tons est moins sûre que sur un mot (les syllabes à reprendre restent en rouge)
      let ok = res.ok, partial = false;
      const scored = (res.sylls || []).filter(x => x.expected !== 5);
      if (q.phrase && !ok && res.method === 'tons' && scored.length) ok = partial = scored.filter(x => x.ok).length * 3 >= scored.length * 2;
      q.res = { method: res.method, ok, partial, heard: res.heard || '', reason: res.reason || '', sylls: res.sylls || null, plot: res.plot || null };
      if (ok && q.ok !== true) {
        if (q.phrase) { logActivity(true); reward('speak-ok', { mult: difficultyOf(s.diff).mult * hintFactor(q.hint), combo: s.combo }); }
        else { review(q.word, true); answer(s, true, 'speak', q); }
      }
      q.ok = ok || q.ok === true;
    } catch (err) {
      // Reconnaissance indisponible (app installée sur l'iPhone…) : on passe à l'analyse des tons
      if (q.method === 'auto' && recognitionUnavailable(err) && canAnalyse) {
        q.method = 'tons';
        setSpeechMethod('tons');
        toast(tx('La reconnaissance vocale n’est pas disponible ici. Touchez à nouveau le micro : l’app vérifiera vos tons.'));
      } else toast(speakErrorMessage(err));
    }
    q.listening = false;
    keep(s);
    rerender();
  },
  // Indice 1 : le pinyin et la mélodie de chaque ton ; indice 2 : le modèle lent et comment placer sa voix
  'parler-hint'() {
    const s = activeSession();
    const q = s.questions[s.pos];
    if (!hintsOn(s) || q.ok === true || q.listening || (q.hint || 0) >= 2) return;
    q.hint = (q.hint || 0) + 1;
    keep(s);
    rerender();
    speak(q.word.hanzi, q.hint > 1 ? 0.5 : undefined);
  },
  'parler-method'(el) {
    const s = activeSession();
    const q = s.questions[s.pos];
    q.method = el.dataset.m;
    q.res = null;
    setSpeechMethod(q.method);
    keep(s);
    rerender();
  },
};
