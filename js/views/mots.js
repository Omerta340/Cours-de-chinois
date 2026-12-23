import { THEMES, WORDS, CHAR_TYPES, RADICALS } from '../data.js';
import { themeSeal, $, esc, shuffle, icon, sayBtn, speak, autoSpeak, toast, hz, showHz, isHan, pinyinHTML, state, rerender, openSheet, closeSheet, save, art } from '../core.js';
import { levelOf, isMastered, isSeen, review, reviewQueue, dueWords, nextNewWords, hardWords } from '../store.js';
import { newSession } from './quiz.js';
import { writerHTML, mountWriter, animate, practice } from '../writer.js';
import { canPractiseSpeaking, canAnalyse, speechMethod, setSpeechMethod, checkWord, recognitionUnavailable, speakErrorMessage, stopVoice } from '../speech.js';
import { speakResultHTML, micLevel } from './record.js';
import { reward } from '../game.js';
import { reportLink } from './report.js';
import { bonusOf, bonusWords, bonusDone, bonusOpen } from '../serie.js';
import { tx } from '../i18n.js';
import { listenHTML, listenSource } from '../ecoute.js';
import { pinBtn, pinsOf } from '../epingles.js';
import { listeThemes, listeWords, listeHTML, listeBtn, nouvelleListeTile, persoBtn } from './listes.js';
import { hskOf } from '../hsk.js';
import { mesureDe } from '../mesure.js';
import { exampleOf, chargeExemples } from '../exemples-charge.js';

// Étiquette du niveau HSK (examen officiel) d'un mot, s'il est dans les niveaux 1 ou 2
const hskTag = w => (hskOf(w.hanzi) ? `<span class="hsk-tag">HSK ${hskOf(w.hanzi)}</span>` : '');

// Phrase d'exemple du mot, avec sa voix
function exampleHTML(w, cls = '') {
  const e = exampleOf(w.hanzi);
  if (e === undefined) { // pas encore chargées : la phrase prend sa place dès qu'elle arrive
    chargeExemples().then(m => m && document.querySelectorAll('[data-ex]').forEach(el => { if (el.dataset.ex === w.id) el.outerHTML = exampleHTML(w, el.className); }));
    return `<div class="${cls}" data-ex="${esc(w.id)}"></div>`;
  }
  return e ? `
    <div class="card word-ex ${cls}">
      <p class="eyebrow">${tx('Exemple')}</p>
      <div class="word-ex-line"><span class="hz">${hz(e.h, e.py)}</span>${sayBtn(e.h)}</div>
      <p class="small muted">${esc(e.fr)}</p>
    </div>` : '';
}

// « Tous » : les mots de base, plus ceux des HSK 4 à 6 déjà vus (sinon la liste aurait des milliers de mots).
// « hsk1 » à « hsk6 » : tous les mots d'un niveau HSK (page HSK), chacun une seule fois
const hskLv = id => (/^hsk[1-6]$/.test(id) ? Number(id[3]) : 0);
const levelCache = {};
const levelWords = lv => (levelCache[lv] ||= [...new Map(WORDS.filter(w => hskOf(w.hanzi) === lv).map(w => [w.hanzi, w])).values()]);
const myWords = () => pinsOf('mots').map(id => WORDS.find(w => w.id === id)).filter(Boolean);
export const themeWords = id => (id === 'difficiles' ? hardWords() : id === 'mesmots' ? myWords() : id.startsWith('liste-') ? listeWords(id) : id === 'all' ? WORDS.filter(w => !w.lv || isSeen(w)) : hskLv(id) ? levelWords(hskLv(id)) : WORDS.filter(w => w.theme === id));
const themeOf = id => (id === 'difficiles' ? { id, name: tx('Mes mots difficiles') } : id === 'mesmots' ? { id, name: tx('Mes mots') } : id === 'all' ? { id: 'all', name: tx('Tous les thèmes'), icon: 'etoile' } : hskLv(id) ? { id, name: `HSK ${hskLv(id)}` } : [...listeThemes(), ...THEMES].find(x => x.id === id));

// Bouton qui affiche le thème choisi ; il ouvre la grille de tous les thèmes
export function themePicker(current, act) {
  const t = themeOf(current);
  const ws = themeWords(current);
  const m = ws.filter(isMastered).length;
  return `
    <button class="theme-picker" data-act="theme-sheet" data-target="${act}" data-current="${current}">
      ${themeSeal(t.id, 'tp-icon')}
      <span class="tp-text"><small>${tx('Thème')}</small><b>${t.name}</b></span>
      <span class="tp-count">${m}/${ws.length}</span>
      <span class="tp-chev">▾</span>
    </button>`;
}

function themeSheetHTML(current, act) {
  const tile = (t, name = t.name) => {
    const ws = themeWords(t.id);
    const m = ws.filter(isMastered).length;
    return `<button class="theme-tile ${t.id === current ? 'on' : ''}" data-act="${act}" data-id="${t.id}">
      ${themeSeal(t.id, 'tt-icon')}
      <b>${name}</b>
      <span class="tt-bar"><i style="width:${ws.length ? Math.round((m / ws.length) * 100) : 0}%"></i></span>
      <small>${tx('{m}/{n} maîtrisés', { m, n: ws.length })}</small>
    </button>`;
  };
  // Les thèmes des HSK 4 à 6 : repliés, un groupe par niveau
  const levels = [...new Set(THEMES.map(t => t.lv).filter(Boolean))];
  return `
    <div class="sheet-list">
      <h2>${tx('Choisir un thème')}</h2>
      <div class="theme-grid">${[{ id: 'all', name: tx('Tous'), icon: 'etoile' }, { id: 'difficiles', name: tx('Mes mots difficiles') }, { id: 'mesmots', name: tx('Mes mots') }, ...listeThemes()].map(t => tile(t)).join('')}${nouvelleListeTile()}${THEMES.filter(t => !t.lv).map(t => tile(t)).join('')}</div>
      ${levels.map(lv => {
        const ts = THEMES.filter(t => t.lv === lv), ws = WORDS.filter(w => w.lv === lv);
        return `<details class="coll-more" ${ts.some(t => t.id === current) ? 'open' : ''}>
          <summary>HSK ${lv} · ${tx('{m}/{n} maîtrisés', { m: ws.filter(isMastered).length, n: ws.length })}</summary>
          <div class="theme-grid">${ts.map(t => tile(t, t.name.replace(/^HSK \d · /, ''))).join('')}</div>
        </details>`;
      }).join('')}
    </div>`;
}

export function themeChips(current, act) {
  const all = [{ id: 'all', name: tx('Tous'), icon: 'etoile' }, ...THEMES];
  return `<div class="chips" role="tablist">${all.map(t => {
    const ws = themeWords(t.id);
    const m = ws.filter(isMastered).length;
    return `<button class="chip ${t.id === current ? 'on' : ''}" data-act="${act}" data-id="${t.id}">
      ${themeSeal(t.id, 'mini')} ${t.name} <small>${m}/${ws.length}</small></button>`;
  }).join('')}</div>`;
}

// Écoute seule : chaque mot du thème puis sa phrase d'exemple
listenSource('vocab', () => {
  const texts = [], row = [];
  themeWords(state.vocabTheme).slice(0, state.vocabMore || 200).forEach((w, i) => {
    texts.push(w.hanzi); row.push(i);
    const e = exampleOf(w.hanzi);
    if (e) { texts.push(e.h); row.push(i); }
  });
  return { texts, row, rows: '.word-list > li' };
});
// Révisions du jour : les mots de la série, à écouter avant ou après
listenSource('revisions', () => ({ texts: (state.cards?.queue || []).map(w => w.hanzi) }));

export function viewMots() {
  if (state.cards?.source === 'review') return flashcardHTML();
  if (state.vocabMode !== 'cartes') state.vocabMode = 'liste';
  chargeExemples(); // pour l'écoute seule
  const words = themeWords(state.vocabTheme);
  const mastered = words.filter(isMastered).length;
  const pct = words.length ? Math.round((mastered / words.length) * 100) : 0;
  const seg = `
    <div class="subnav"><div class="seg">
      <button class="${state.vocabMode === 'liste' ? 'on' : ''}" data-act="vmode" data-mode="liste">${tx('Liste')}</button>
      <button class="${state.vocabMode === 'cartes' ? 'on' : ''}" data-act="vmode" data-mode="cartes">${tx('Cartes')}</button>
    </div></div>`;
  const head = `
    <div class="progress-line">
      <div class="bar"><i style="width:${pct}%"></i></div>
      <span>${tx('{m} / {n} maîtrisés', { m: mastered, n: words.length })}</span>
    </div>`;
  // Les longues listes (HSK 5 et 6 : des milliers de mots) s'affichent par tranches de 200
  const shown = state.vocabMore || 200;
  const more = words.length > shown ? `<button class="btn ghost wide" data-act="vocab-more">${tx('Afficher {n} mots de plus', { n: Math.min(200, words.length - shown) })}</button>` : '';
  const listen = listenHTML('vocab', tx('Écouter mots et exemples'));
  const body = state.vocabMode === 'liste' ? listen + wordList(words.slice(0, shown)) + more : flashcardHTML();
  if (state.vocabTheme === 'difficiles') return `${seg}${themePicker(state.vocabTheme, 'theme')}${hardHTML(words)}${words.length ? body : ''}`;
  if (state.vocabTheme === 'mesmots') return `${seg}${themePicker(state.vocabTheme, 'theme')}${myHTML(words)}${words.length ? body : ''}`;
  if (state.vocabTheme.startsWith('liste-')) return `${seg}${themePicker(state.vocabTheme, 'theme')}${listeHTML(state.vocabTheme, words)}${words.length ? body : ''}`;
  return `${seg}${themePicker(state.vocabTheme, 'theme')}${head}${bonusHTML(state.vocabTheme)}${body}`;
}

// Mes mots difficiles : explication, et une série d'exercices rien qu'avec eux
function hardHTML(words) {
  if (!words.length) return `<div class="card center"><p class="muted">${tx('Aucun mot difficile pour l’instant. Un mot que vous ratez souvent apparaîtra ici, jusqu’à ce que vous le sachiez de nouveau.')}</p></div>`;
  return `<div class="card hard-card">
      <p class="small muted">${tx('Les mots que vous ratez le plus en ce moment. Chaque bonne réponse les fait reculer dans la liste.')}</p>
      ${words.length >= 4 ? `<button class="btn wide" data-act="hard-quiz">${icon('play')} ${tx('S’entraîner sur ces {n} mots', { n: words.length })}</button>` : `<p class="small muted">${tx('Encore {n} mot(s) et l’entraînement s’ouvre.', { n: 4 - words.length })}</p>`}
    </div>`;
}

// Mes mots : ceux épinglés depuis leur fiche, à réviser à part
function myHTML(words) {
  if (!words.length) return `<div class="card center"><p class="muted">${tx('Aucun mot pour l’instant. Touchez « Épingler » sur la fiche d’un mot pour l’ajouter ici.')}</p></div>`;
  return `<div class="card hard-card">
      <p class="small muted">${tx('Les mots que vous avez épinglés. Touchez un mot puis « Épinglé » pour le retirer.')}</p>
      ${words.length >= 4 ? `<button class="btn wide" data-act="hard-quiz" data-t="mesmots">${icon('play')} ${tx('S’entraîner sur ces {n} mots', { n: words.length })}</button>` : `<p class="small muted">${tx('Encore {n} mot(s) et l’entraînement s’ouvre.', { n: 4 - words.length })}</p>`}
    </div>`;
}

// Thème hors série : ses 3 parties d'exercices
function bonusHTML(id) {
  const t = bonusOf(id);
  if (!t) return '';
  const parts = [0, 1, 2].map(p => {
    const done = bonusDone(id, p), open = bonusOpen(id, p);
    return `<button class="bonus-part ${done ? 'done' : ''} ${open ? '' : 'locked'}" data-act="bonus-start" data-id="${id}" data-p="${p}">
      <b>${tx('Partie {n}', { n: p + 1 })}</b><small>${tx('{n} mots', { n: bonusWords(t, p).length })}</small>${done ? icon('check') : open ? icon('play') : icon('lock')}</button>`;
  }).join('');
  return `
    <div class="card bonus-card">
      <p class="eyebrow">${tx('Parcours du thème')}</p>
      <p class="small muted">${tx('Trois parties d’exercices, comme dans la série : on découvre les mots deux par deux, puis on s’exerce aussitôt.')}</p>
      <div class="bonus-parts">${parts}</div>
    </div>`;
}

export function wordList(words, compact = false) {
  return `<ul class="word-list ${compact ? 'compact' : ''}">${words.map(w => `
    <li>
      <button class="word-row" data-act="word" data-id="${esc(w.id)}">
        <span class="hz">${hz(w.hanzi, w.py)}</span>
        <span class="word-meta">${pinyinHTML(w.py)}<span class="fr">${esc(w.fr)}</span>${hskTag(w)}</span>
        ${isMastered(w) ? `<span class="badge" title="${tx('Maîtrisé')}">${icon('check')}</span>` : ''}
      </button>
      ${sayBtn(w.hanzi)}
    </li>`).join('')}</ul>`;
}

/* ---------- Cartes mémoire (par thème ou révisions du jour) ---------- */

function buildThemeCards() {
  const words = themeWords(state.vocabTheme);
  const byLevel = {};
  for (const w of shuffle(words)) (byLevel[levelOf(w)] ||= []).push(w);
  const queue = Object.keys(byLevel).sort((a, b) => a - b).flatMap(k => byLevel[k]).slice(0, 20);
  state.cards = { source: 'theme', theme: state.vocabTheme, queue, pos: 0, flipped: false, known: 0, again: 0 };
}

export function startReview() {
  const queue = reviewQueue();
  state.cards = { source: 'review', queue, pos: 0, flipped: false, known: 0, again: 0 };
}

export function flashcardHTML() {
  const c = state.cards;
  if (!c || (c.source === 'theme' && c.theme !== state.vocabTheme)) { buildThemeCards(); return flashcardHTML(); }
  const isReview = c.source === 'review';
  const top = isReview ? `
    <div class="review-top">
      <button class="ghost-x" data-act="review-quit" aria-label="${tx('Quitter')}">${icon('close')}</button>
      <div class="bar"><i style="width:${c.queue.length ? (c.pos / c.queue.length) * 100 : 100}%"></i></div>
      <span class="small">${Math.min(c.pos + 1, c.queue.length)}/${c.queue.length}</span>
    </div>
    <p class="eyebrow center">${tx('Révisions du jour')}</p>
    ${c.queue.length ? listenHTML('revisions', tx('Écouter les mots du jour')) : ''}` : '';

  if (c.pos >= c.queue.length) {
    return `${top}
      <div class="card done">
        <div class="done-emoji">${art(c.queue.length ? 'fete' : 'the')}</div>
        <h3>${c.queue.length ? tx('Série terminée !') : tx('Rien à réviser pour l’instant')}</h3>
        ${c.queue.length ? `<p>${tx('<b>{k}</b> connus · <b>{a}</b> à revoir', { k: c.known, a: c.again })}</p>` : `<p class="muted">${tx('Revenez demain, ou apprenez de nouveaux mots dans la série.')}</p>`}
        ${isReview
          ? `<button class="btn" data-act="review-quit">${tx('Terminer')}</button>`
          : `<button class="btn" data-act="cards-restart">${icon('redo')} ${tx('Nouvelle série')}</button>`}
      </div>`;
  }
  const w = c.queue[c.pos];
  const isNew = isReview && levelOf(w) === 0 && !dueWords().includes(w);
  return `${top}
    <p class="muted center small">${isNew ? `<span class="tag">${tx('Nouveau mot')}</span> ` : ''}${isReview ? '' : `${tx('Carte {i} / {n}', { i: c.pos + 1, n: c.queue.length })} — `}${tx('touchez la carte pour la retourner')}</p>
    <div class="flash ${c.flipped ? 'flipped' : ''}" data-act="card-flip">
      <div class="flash-inner">
        <div class="face front">
          <span class="hz huge">${hz(w.hanzi)}</span>
          <span class="muted small">${tx('Que signifie ce mot ?')}</span>
        </div>
        <div class="face back">
          <span class="hz huge">${hz(w.hanzi, w.py)}</span>
          <span class="py-big">${pinyinHTML(w.py)}</span>
          <span class="fr-big">${esc(w.fr)}</span>
          ${w.note ? `<span class="note">${esc(w.note)}</span>` : ''}
        </div>
      </div>
    </div>
    <div class="card-actions ${c.flipped ? '' : 'hidden'}">
      <button class="btn again" data-act="card-again">${tx('À revoir')}</button>
      ${sayBtn(w.hanzi, tx('Écouter'), 'mid')}
      <button class="btn know" data-act="card-know">${tx('Je sais')}</button>
    </div>
    ${exampleHTML(w, `flash-ex ${c.flipped ? '' : 'hidden'}`)}`;
}

/* ---------- Fiches détaillées ---------- */

function charExplanation(ch) {
  for (const t of CHAR_TYPES) {
    const it = t.items.find(i => i[0] === ch);
    if (it) return it[3];
  }
  for (const [r, fr, ex] of RADICALS) {
    if (ex.some(e => e[0] === ch)) return tx('Contient la clé {r} ({sens})', { r, sens: fr });
  }
  return '';
}

function writingBlock(chars) {
  return `
    <div class="card writing">
      <h4>${icon('brush')} ${tx('Écrire')}</h4>
      ${chars.length > 1 ? `<div class="char-tabs">${chars.map((ch, i) =>
        `<button class="${i === 0 ? 'on' : ''}" data-act="writer-char" data-ch="${ch}"><span class="hz">${ch}</span></button>`).join('')}</div>` : ''}
      ${writerHTML('writer')}
      <div class="row-center">
        <button class="btn small" data-act="writer-animate">${icon('play')} ${tx('Voir l’ordre des traits')}</button>
        <button class="btn small ghost" data-act="writer-practice">${icon('brush')} ${tx('À moi !')}</button>
        <button class="btn small ghost writer-hint-btn" data-act="writer-hint">${art('ampoule')} ${tx('Indice')}</button>
      </div>
    </div>`;
}

// Les autres mots qui contiennent un de ses caractères, lu pareil (学 → 学生, 大学…), les plus simples d'abord
export function familles(w, max = 4) {
  const lu = (x, c) => { const s = x.py.split(/[ |]/), h = [...x.hanzi].filter(isHan); return s.length === h.length ? s[h.indexOf(c)].replace(/[^a-zü]/gi, '').toLowerCase() : ''; };
  return [...new Set(w.hanzi)].filter(c => isHan(c) && !'子儿们了的'.includes(c)).map(c => [c, [...new Map(WORDS
    .filter(x => x.hanzi !== w.hanzi && x.hanzi.length > 1 && x.hanzi.includes(c) && lu(x, c) === lu(w, c)).map(x => [x.hanzi, x])).values()]
    .sort((a, b) => (hskOf(a.hanzi) || 7) - (hskOf(b.hanzi) || 7) || a.hanzi.length - b.hanzi.length).slice(0, max)]).filter(([, l]) => l.length);
}
// « un livre » : le nom compté avec son mot de mesure
const mesureHTML = w => {
  const m = mesureDe(w);
  return m ? `<div class="card"><h4>${tx('Pour compter')} : <span class="hz">${hz(m.c)}</span></h4><div class="sentence"><div><span class="hz">${hz(m.zh, m.zhPy)}</span><br>${pinyinHTML(m.zhPy)}</div>${sayBtn(m.zh)}</div><p class="small muted">${m.usage}</p></div>` : '';
};
const famillesHTML = w => {
  const f = familles(w);
  return f.length ? `<div class="card"><h4>${tx('Mots de la même famille')}</h4><ul class="explain">${f.flatMap(([, l]) => l).map(x => `
        <li><button class="link-row" data-act="word" data-id="${esc(x.id)}"><span class="hz">${showHz(x.hanzi)}</span> <span>${esc(x.fr)}</span></button></li>`).join('')}</ul></div>` : '';
};

export function openWord(w) {
  const theme = THEMES.find(t => t.id === w.theme);
  const chars = [...w.hanzi].filter(isHan);
  // Conversion du mot entier (et non caractère par caractère) pour l'écriture traditionnelle
  const shown = [...showHz(w.hanzi)].filter(isHan);
  const explained = chars.map((ch, i) => {
    const e = charExplanation(ch);
    return e ? `<li><span class="hz">${shown[i]}</span> <span>${e}</span></li>` : '';
  }).join('');
  openSheet(`
    <div class="sheet-body">
      <span class="muted small sheet-theme">${themeSeal(theme.id, 'mini')} ${theme.name} ${hskTag(w)}</span>
      <div class="hz giant">${hz(w.hanzi, w.py)}</div>
      <div class="py-big">${pinyinHTML(w.py)}</div>
      <div class="fr-big">${esc(w.fr)}</div>
      ${w.note ? `<p class="note">${esc(w.note)}</p>` : ''}
      <div class="row-center">
        <button class="btn" data-act="say" data-say="${esc(w.hanzi)}">${icon('sound')} ${tx('Écouter')}</button>
        <button class="btn ghost" data-act="say-slow" data-say="${esc(w.hanzi)}">${tx('Lentement')}</button>
        ${canPractiseSpeaking ? `<button class="btn ghost" data-act="word-speak" data-id="${esc(w.id)}">${icon('mic')} ${tx('Prononcer')}</button>` : ''}
      </div>
      <div class="row-center">${pinBtn('mots', w.id)}${listeBtn(w.id)}${persoBtn(w)}</div>
      <div id="liste-choix"></div>
      <p class="speak-result small" id="speak-result"></p>
      ${reportLink(`mot:${w.id}`, w.hanzi)}
      ${exampleHTML(w)}
      ${explained ? `<div class="card"><h4>${tx('Comment c’est construit')}</h4><ul class="explain">${explained}</ul></div>` : ''}
      ${mesureHTML(w)}
      ${famillesHTML(w)}
      ${writingBlock(shown)}
    </div>`);
  autoSpeak(w.hanzi);
  mountWriter('writer', shown[0]);
}

// Fiche d'un caractère seul (depuis l'onglet Logique)
export function openChar(ch, py, fr, how) {
  openSheet(`
    <div class="sheet-body">
      <div class="hz giant">${py ? hz(ch, py) : hz(ch)}</div>
      ${py ? `<div class="py-big">${pinyinHTML(py)}</div>` : ''}
      ${fr ? `<div class="fr-big">${esc(fr)}</div>` : ''}
      ${how ? `<p class="note">${esc(how)}</p>` : ''}
      <div class="row-center"><button class="btn" data-act="say" data-say="${esc(ch)}">${icon('sound')} ${tx('Écouter')}</button></div>
      ${writingBlock([ch])}
    </div>`);
  autoSpeak(ch);
  mountWriter('writer', ch);
}

let speaking = false;

export const motsActions = {
  theme(el) { state.vocabTheme = el.dataset.id; state.vocabMore = 0; closeSheet(); rerender(false); },
  // Depuis l'Accueil : la liste « Mes mots difficiles »
  'hard-open'() { state.tab = 'mots'; state.vocabTheme = 'difficiles'; state.vocabMode = 'liste'; state.cards = null; rerender(false); window.scrollTo(0, 0); },
  'hard-quiz'(el) {
    state.quiz.session = newSession(themeWords(el.dataset.t || 'difficiles'), 'hanzi-fr', { diff: state.quiz.diff || 'normal' });
    state.tab = 'quiz';
    rerender(false);
  },
  'vocab-more'() { state.vocabMore = (state.vocabMore || 200) + 200; rerender(); },
  'theme-sheet'(el) { openSheet(themeSheetHTML(el.dataset.current, el.dataset.target)); },
  vmode(el) { state.vocabMode = el.dataset.mode; save('vocabMode', el.dataset.mode); if (state.cards?.source === 'review') state.cards = null; rerender(); },
  word(el) { const w = WORDS.find(x => x.id === el.dataset.id); if (w) openWord(w); },
  char(el) { openChar(el.dataset.ch, el.dataset.py, el.dataset.fr, el.dataset.how); },
  'writer-char'(el) {
    document.querySelectorAll('.char-tabs button').forEach(b => b.classList.toggle('on', b === el));
    mountWriter('writer', el.dataset.ch);
  },
  // Prononcer le mot : noté automatiquement (reconnaissance vocale, ou analyse des tons)
  async 'word-speak'(el) {
    const w = WORDS.find(x => x.id === el.dataset.id);
    const out = $('#speak-result');
    if (speaking) { if (speechMethod() === 'tons') stopVoice(); return; }
    speaking = true;
    const tons = speechMethod() === 'tons';
    out.className = 'speak-result small';
    out.textContent = tons ? tx('J’écoute… dites le mot (je m’arrête tout seul).') : tx('J’écoute… prononcez le mot.');
    el.classList.add('listening');
    try {
      const res = await checkWord(w, undefined, { onLevel: tons ? micLevel(el) : null });
      if (res.ok) reward('speak-ok');
      out.className = 'speak-result';
      out.innerHTML = speakResultHTML(res, w);
    } catch (err) {
      out.textContent = '';
      if (!tons && recognitionUnavailable(err) && canAnalyse) {
        setSpeechMethod('tons');
        out.textContent = tx('La reconnaissance vocale n’est pas disponible ici. Touchez à nouveau « Prononcer » : l’app vérifiera vos tons.');
      } else toast(speakErrorMessage(err));
    }
    el.classList.remove('listening', 'lvl');
    el.style.removeProperty('--lvl');
    speaking = false;
  },
  'writer-animate'() { animate(); },
  'writer-practice'() { practice(); },
  'card-flip'() {
    const c = state.cards;
    c.flipped = !c.flipped;
    $('.flash').classList.toggle('flipped', c.flipped);
    $('.card-actions').classList.toggle('hidden', !c.flipped);
    $('.flash-ex')?.classList.toggle('hidden', !c.flipped);
    if (c.flipped) autoSpeak(c.queue[c.pos].hanzi);
  },
  'card-know'() { const c = state.cards; review(c.queue[c.pos], true); reward('card-ok'); c.known++; c.pos++; c.flipped = false; rerender(); },
  'card-again'() {
    const c = state.cards;
    const w = c.queue[c.pos];
    review(w, false);
    reward('card-ko');
    c.again++;
    // En révision, un mot raté revient en fin de série
    if (c.source === 'review' && !c.queue.slice(c.pos + 1).includes(w)) c.queue.push(w);
    c.pos++; c.flipped = false; rerender();
  },
  'cards-restart'() { buildThemeCards(); rerender(); },
  'review-quit'() { state.cards = null; rerender(false); window.scrollTo(0, 0); },
};

