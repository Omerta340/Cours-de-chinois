// Lecture : mini-histoires écrites avec les mots déjà appris. On touche un mot pour voir son sens.
import { afficheHTML } from '../theatre.js';
import { baoFin } from '../bao-fin.js';
import { STORIES, FEUILLETON, LESSONS, WORDS, NAMES, SPEAKERS, isNew, newTag } from '../data.js';
import { esc, icon, sayBtn, hz, showHz, speakAll, toast, load, save, openSheet, pinyinHTML, state, rerender, art } from '../core.js';
import { segment } from '../pinyin.js';
import { isLessonDone, today } from '../store.js';
import { reward, countAnswer, progressChallenge } from '../game.js';
import { openWord } from './mots.js';
import { reportLink } from './report.js';
import { dialogueById, viewDialogues } from './cours.js';
import { recitVif } from '../art.js';
import { sfx, reduced } from '../fx.js';
import { baoFigure } from './tresors.js';
import { tx } from '../i18n.js';

const done = load('stories', {});
// Aides de lecture ; « ear » : écoute seule, le texte est caché
const OPT_KEYS = { py: 'storyPy', fr: 'storyFr', ear: 'storyEar' };
export const opts = Object.fromEntries(Object.entries(OPT_KEYS).map(([k, key]) => [k, load(key, false)]));

const byHanzi = h => WORDS.find(w => w.hanzi === h);
const ALL = [...STORIES, ...FEUILLETON];
const storyById = id => ALL.find(s => s.id === id) || dialogueById(id);
const unitsDone = () => LESSONS.filter(l => isLessonDone(l.id)).length;
// Un chapitre du feuilleton s'ouvre à chaque unité terminée ; une histoire, après son unité
// Les dialogues par niveau HSK sont tous ouverts
const unlocked = st => !!st.hsk || (st.chap ? unitsDone() >= st.chap : isLessonDone(st.lesson));
// Une histoire récente, débloquée et pas encore lue (étiquette « Nouveau » sur la tuile Histoires)
export const newStories = () => STORIES.some(st => isNew(st.id) && unlocked(st) && !done[st.id]);

// Histoire du jour (Accueil) : une histoire débloquée, pas encore lue si possible ; la même toute la journée
export function storyOfDay() {
  const open = STORIES.filter(unlocked);
  if (!open.length) return null;
  const kept = load('storyDay', {});
  if (kept.d === today() && open.some(s => s.id === kept.id)) return STORIES.find(s => s.id === kept.id);
  const fresh = open.filter(s => !done[s.id]);
  const pool = fresh.length ? fresh : open;
  const st = pool[today() % pool.length];
  save('storyDay', { d: today(), id: st.id });
  return st;
}
export function storyRowHTML() {
  const st = storyOfDay();
  if (!st) return '';
  return `<button class="slim-row" data-act="story-today" data-id="${st.id}">${art('histoires')}
    <span><b>${tx('Histoire du jour')}</b> · ${esc(st.title)}${done[st.id] ? ` · ${tx('lue ✓')}` : ''}</span>${icon('play')}</button>`;
}

/* ---------- Liste des histoires ---------- */

function listHTML() {
  const open = STORIES.filter(unlocked).length;
  const dial = state.lectSec === 'dialogues';
  const seg = `<div class="subnav"><div class="seg">${[['', tx('Histoires')], ['dialogues', tx('Dialogues')]].map(([id, l]) =>
    `<button class="${dial === !!id ? 'on' : ''}" data-act="lect-sec" data-id="${id}">${l}</button>`).join('')}</div></div>`;
  if (dial) return `${seg}
    <section class="hero">
      <p class="eyebrow">${tx('对话 · Dialogues')}</p>
      <h2>${tx('Léa et Wang Ming discutent')}</h2>
      <p>${tx('Deux dialogues par niveau HSK, lus à deux voix. Touchez un mot pour voir son sens.')}</p>
    </section>
    <button class="btn ghost wide" data-act="explore" data-to="ecouter">${art('casque')} ${tx('Écouter sans lire')}</button>
    <button class="btn ghost wide" data-act="explore" data-to="ensemble">${icon('mic')} ${tx('Parler en même temps')}</button>
    ${viewDialogues(done)}`;
  return `${seg}
    <p class="muted">${tx('Des textes courts écrits avec les mots de la série. Touchez un mot pour voir son sens.')}</p>
    <div class="lieu-conteur" aria-hidden="true"><span class="lieu-bao">${baoFigure('appelle')}</span><img src="art/lieux/v-pupitre.webp" alt=""></div>
    <div class="po-liste po-portes">${[['poemes', 'poemes/p-tour', tx('Poèmes')], ['karaoke', 'poemes/p-jasmin', tx('Karaoké')], ['ombres', 'ombres/p-d-the', tx('Théâtre d’ombres')]].map(([to, img, nom]) => `<button class="po-carte" data-act="explore" data-to="${to}"><img src="art/${img}.webp" alt="" width="429" height="330"><span class="po-nom"><b>${nom}</b></span></button>`).join('')}</div>
    <h3 class="cr-titre">${tx('Feuilleton : le voyage de Xiaoming')}<small>${tx('Un chapitre de plus à chaque unité terminée')}</small></h3>
    <div class="cr-rayons">${FEUILLETON.map((st, i) => rouleauHTML(st, i, `${st.chap}. `, tx('Après {n} unités terminées ({k} / {n})', { n: st.chap, k: unitsDone() }))).join('')}</div>
    <h3 class="cr-titre">${tx('Histoires')}<small>${tx('{k} / {n} histoires débloquées', { k: open, n: STORIES.length })}</small></h3>
    <div class="cr-rayons">${STORIES.map((st, i) => rouleauHTML(st, i, '', tx('Après l’unité « {titre} »', { titre: LESSONS.find(l => l.id === st.lesson).title }))).join('')}</div>`;
}

// Un rouleau sur l'étagère du conteur ; quand : ce qui l'ouvrira
function rouleauHTML(st, i, num, quand) {
  const ok = unlocked(st);
  return `<button class="cr-rouleau ${ok ? '' : 'ferme'}" data-act="story-open" data-id="${st.id}" ${ok ? '' : `title="${esc(quand)}"`}>
    <img src="art/lieux/v-rouleau${(i + (i >> 2)) % 4 + 1}.webp" alt=""><b>${ok ? '' : icon('lock')}${num}${st.title}</b>${done[st.id] ? `<i class="cr-lu" role="img" aria-label="${tx('lu ✓')}">✓</i>` : ok && isNew(st.id) ? newTag() : ''}</button>`;
}

// Le rouleau touché s'ouvre sur tout l'écran et montre son titre, puis laisse la place à l'histoire
function deroule(rouleau, st, apres) {
  if (!rouleau || reduced()) { apres(); return; }
  const r = rouleau.getBoundingClientRect(), bout = rouleau.outerHTML;
  document.body.insertAdjacentHTML('beforeend', `<div class="cr-ouvert" aria-hidden="true">${bout}<div><span class="hz">${hz(st.zh)}</span><b>${st.title}</b></div>${bout}</div>`);
  const o = document.body.lastElementChild;
  sfx('flip');
  o.animate([{ left: `${r.left}px`, right: `${innerWidth - r.right}px`, top: `${r.top}px`, bottom: `${innerHeight - r.bottom}px` }, { left: 0, right: 0, top: '-12px', bottom: '-12px' }], { duration: 620, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' })
    .finished.then(() => { apres(); return o.animate({ opacity: [1, 0] }, { duration: 300, delay: 260, fill: 'forwards' }).finished; }).finally(() => o.remove());
}

/* ---------- Lecture d'une histoire ---------- */

// Découpe une phrase en mots (boutons) et ponctuation, dans l'ordre
function tokens(h, py) {
  const segs = segment(h, py);
  const chars = [...h];
  const out = [];
  let k = 0;
  for (let i = 0; i < chars.length;) {
    if (!/\p{Script=Han}/u.test(chars[i])) { out.push({ p: chars[i] }); i++; continue; }
    const w = segs[k++];
    out.push({ w });
    i += [...w.hz].length;
  }
  return out;
}

// Regroupe chaque mot avec la ponctuation qui le touche (pour qu'elle ne passe jamais seule à la ligne)
function groups(h, py) {
  const out = [];
  let pending = '';
  for (const t of tokens(h, py)) {
    if (t.w) { out.push({ w: t.w, before: pending, after: '' }); pending = ''; }
    else if (out.length && !/[“‘（《]/.test(t.p)) out[out.length - 1].after += t.p;
    else pending += t.p;
  }
  return out;
}

function readerHTML(st) {
  const quiz = state.storyQuiz || (state.storyQuiz = { id: st.id, answers: {} });
  const lines = st.lines.map(([h, py, fr, qui], i) => (opts.ear ? `
    <div class="story-line" data-line="${i}">
      <button class="story-ear" data-act="say" data-say="${esc(h)}">${icon('sound')} ${tx('Phrase {n}', { n: i + 1 })}</button>
    </div>` : `
    <div class="story-line" data-line="${i}">
      ${qui ? `<small class="story-qui qui-${qui}">${SPEAKERS[qui].name}</small>` : ''}
      <p class="story-zh">${groups(h, py).map((g, j, a) => `<span class="story-mot">${g.before ? `<span class="hz story-punct">${esc(g.before)}</span>` : ''}<button class="story-word" data-act="story-word" data-hz="${esc(g.w.hz)}" data-py="${esc(g.w.py)}" data-prev="${esc(a[j - 1]?.w.hz || '')}">${opts.py ? `<small>${esc(g.w.py)}</small>` : ''}<span class="hz">${hz(g.w.hz)}</span></button>${g.after ? `<span class="hz story-punct">${esc(g.after)}</span>` : ''}</span>`).join('')}</p>
      <div class="story-tools">${sayBtn(h)}${reportLink(`histoire:${st.id}:${i}`, h, true)}</div>
      ${opts.fr ? `<p class="story-fr">${esc(fr)}</p>` : ''}
    </div>`)).join('');

  const questions = st.quiz.map(([q, good, bad], qi) => {
    const choices = [good, ...bad].sort((a, b) => ((a.length * 7 + qi) % 5) - ((b.length * 7 + qi) % 5));
    const picked = quiz.answers[qi];
    return `
      <div class="story-q">
        <b>${qi + 1}. ${esc(q)}</b>
        <div class="story-choices">${choices.map(c => {
          let cls = '';
          if (picked !== undefined && c === good) cls = 'right';
          else if (picked === c) cls = 'wrong';
          return `<button class="opt small-opt ${cls}" data-act="story-answer" data-q="${qi}" data-c="${esc(c)}" ${picked !== undefined ? 'disabled' : ''}>${esc(c)}</button>`;
        }).join('')}</div>
      </div>`;
  }).join('');

  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="story-close" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div><small class="muted">${st.hsk ? `HSK ${st.hsk} · ${tx('Dialogue')}` : st.chap ? tx('Le voyage de Xiaoming · chapitre {n}', { n: st.chap }) : tx('Lecture')}</small><h2>${st.title} <span class="hz-inline">${hz(st.zh)}</span></h2></div>
    </div>
    <div class="story-bar">
      ${opts.ear ? '' : `<button class="chip ${opts.py ? 'on' : ''}" data-act="story-opt" data-k="py">${tx('Pinyin')}</button>
      <button class="chip ${opts.fr ? 'on' : ''}" data-act="story-opt" data-k="fr">${tx('Traduction')}</button>`}
      <button class="chip ${opts.ear ? 'on' : ''}" data-act="story-opt" data-k="ear" aria-pressed="${opts.ear}">${tx('Écoute seule')}</button>
      <button class="chip" data-act="story-play">${icon('play')} ${tx('Tout écouter')}</button>
    </div>
    ${opts.ear ? `<p class="muted small">${st.hsk ? tx('Le texte est caché : écoutez le dialogue, puis répondez aux questions.') : tx('Le texte est caché : écoutez l’histoire, puis répondez aux questions.')}</p>` : ''}
    ${st.img ? recitVif(st.img, 'feuil-img') : ''}
    ${afficheHTML(st.id)}
    <div class="story-paper">${lines}</div>
    <h3 class="section-title">${tx('Avez-vous compris ?')}</h3>
    <div class="story-quiz">${questions}</div>
    ${st.quiz.every((_, i) => quiz.answers[i] !== undefined) ? (st.quiz.every(([, g], i) => quiz.answers[i] === g)
      ? `<p class="pass center">${art('lanterne')} ${st.hsk ? tx('Bravo, dialogue compris !') : opts.ear ? tx('Bravo, histoire comprise à l’oreille !') : tx('Bravo, histoire comprise !')}</p>`
      : `<div class="row-center"><button class="btn small" data-act="story-retry">${tx('Réessayer')}</button></div>`) : ''}`;
}

export function viewLecture() {
  const st = storyById(state.story);
  return st ? readerHTML(st) : listHTML();
}

/* ---------- Fiche d'un mot touché ---------- */

// Même caractère, autre sens dans la phrase que sur sa fiche : 一只猫, 一把伞 (mots de mesure), 过春节 (guò)
const MESURES = { 只: tx('mot de mesure des animaux'), 把: tx('mot de mesure des objets à poignée (parapluie, chaise…)') };
const LECTURES = { 过: ['guò', tx('passer ; fêter (une fête)')] };
export function otherSense(h, py, prev) {
  if (MESURES[h] && /[一二两三四五六七八九十几这那每]$/.test(prev)) return MESURES[h];
  if (LECTURES[h]?.[0] === py.toLowerCase()) return LECTURES[h][1];
  return '';
}

// fr : le sens, pour un mot absent du dictionnaire (un plat, un panneau)
export function openPiece(h, py, prev = '', fr = '') {
  const sens = otherSense(h, py, prev);
  const w = !sens && byHanzi(h);
  if (w) { openWord(w); return; }
  const parts = sens ? [] : [...h].map(c => byHanzi(c)).filter(Boolean);
  openSheet(`
    <div class="sheet-body">
      <div class="hz giant">${hz(h, py)}</div>
      <div class="py-big">${pinyinHTML(py.replace(/\s+/g, ' '))}</div>
      ${sens || NAMES[h] || fr ? `<div class="fr-big">${esc(sens || NAMES[h] || fr)}</div>` : ''}
      ${parts.length ? `<div class="card"><h4>${tx('Mot à mot')}</h4><ul class="explain">${parts.map(p => `
        <li><button class="link-row" data-act="word" data-id="${esc(p.id)}"><span class="hz">${showHz(p.hanzi)}</span> <span>${esc(p.fr)}</span></button></li>`).join('')}</ul></div>` : ''}
      <div class="row-center"><button class="btn" data-act="say" data-say="${esc(h)}">${icon('sound')} ${tx('Écouter')}</button></div>
    </div>`);
}

export const lectureActions = {
  'story-open'(el) {
    const st = storyById(el.dataset.id);
    if (st.chap && !unlocked(st)) { toast(tx('Terminez {n} unités de la série pour lire ce chapitre.', { n: st.chap })); return; }
    if (!unlocked(st)) { toast(tx('Terminez l’unité « {titre} » de la série pour lire cette histoire.', { titre: LESSONS.find(l => l.id === st.lesson).title })); return; }
    deroule(el.querySelector?.(':scope > img'), st, () => { state.story = st.id; state.storyQuiz = null; rerender(false); });
  },
  'story-today'(el) {
    state.tab = 'histoires';
    state.story = el.dataset.id;
    state.storyQuiz = null;
    rerender(false);
    window.scrollTo(0, 0);
  },
  'lect-sec'(el) { state.lectSec = el.dataset.id; rerender(false); },
  'story-retry'() { state.storyQuiz = null; rerender(); },
  'story-close'() { state.story = null; rerender(false); },
  'story-opt'(el) {
    const k = el.dataset.k;
    opts[k] = !opts[k];
    save(OPT_KEYS[k], opts[k]);
    rerender();
  },
  'story-word'(el) { openPiece(el.dataset.hz, el.dataset.py, el.dataset.prev); },
  'story-play'() {
    const st = storyById(state.story);
    speakAll(st.lines.map(l => l[0]), i => {
      document.querySelectorAll('.story-line').forEach(r => r.classList.toggle('speaking', Number(r.dataset.line) === i));
    });
  },
  'story-answer'(el) {
    const st = storyById(state.story);
    const q = state.storyQuiz;
    const qi = Number(el.dataset.q);
    if (q.answers[qi] !== undefined) return;
    q.answers[qi] = el.dataset.c;
    countAnswer(el.dataset.c === st.quiz[qi][1]);
    const all = st.quiz.every((_, i) => q.answers[i] !== undefined);
    const perfect = st.quiz.every(([, good], i) => q.answers[i] === good);
    if (all && !q.bao) { q.bao = true; baoFin(st.quiz.filter(([, good], i) => q.answers[i] === good).length / st.quiz.length); }
    rerender();
    if (!all || !perfect) return;
    // Le défi du jour compte à chaque lecture réussie ; la récompense, une seule fois par histoire
    progressChallenge('story');
    if (!done[st.id]) {
      done[st.id] = true;
      save('stories', done);
      reward('story');
    }
  },
};
