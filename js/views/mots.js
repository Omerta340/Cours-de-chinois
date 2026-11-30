import { THEMES, WORDS, CHAR_TYPES, RADICALS } from '../data.js';
import { themeSeal, $, esc, shuffle, icon, sayBtn, speak, autoSpeak, toast, hz, showHz, isHan, pinyinHTML, state, rerender, openSheet, closeSheet, save, art } from '../core.js';
import { levelOf, isMastered, review, reviewQueue, dueWords, nextNewWords } from '../store.js';
import { writerHTML, mountWriter, animate, practice } from '../writer.js';
import { canPractiseSpeaking, useRecognition, listen, listenErrorMessage } from '../speech.js';
import { resetRec, recordPanelHTML } from './record.js';
import { reward } from '../game.js';
import { viewLecture } from './lecture.js';
import { reportLink } from './report.js';

export const themeWords = id => (id === 'all' ? WORDS : WORDS.filter(w => w.theme === id));

// Bouton qui affiche le thème choisi ; il ouvre la grille de tous les thèmes
export function themePicker(current, act) {
  const t = current === 'all' ? { id: 'all', name: 'Tous les thèmes', icon: 'etoile' } : THEMES.find(x => x.id === current);
  const ws = themeWords(current);
  const m = ws.filter(isMastered).length;
  return `
    <button class="theme-picker" data-act="theme-sheet" data-target="${act}" data-current="${current}">
      ${themeSeal(t.id, 'tp-icon')}
      <span class="tp-text"><small>Thème</small><b>${t.name}</b></span>
      <span class="tp-count">${m}/${ws.length}</span>
      <span class="tp-chev">▾</span>
    </button>`;
}

function themeSheetHTML(current, act) {
  const all = [{ id: 'all', name: 'Tous', icon: 'etoile' }, ...THEMES];
  return `
    <div class="sheet-list">
      <h2>Choisir un thème</h2>
      <div class="theme-grid">${all.map(t => {
        const ws = themeWords(t.id);
        const m = ws.filter(isMastered).length;
        return `<button class="theme-tile ${t.id === current ? 'on' : ''}" data-act="${act}" data-id="${t.id}">
          ${themeSeal(t.id, 'tt-icon')}
          <b>${t.name}</b>
          <span class="tt-bar"><i style="width:${Math.round((m / ws.length) * 100)}%"></i></span>
          <small>${m}/${ws.length} maîtrisés</small>
        </button>`;
      }).join('')}</div>
    </div>`;
}

export function themeChips(current, act) {
  const all = [{ id: 'all', name: 'Tous', icon: 'etoile' }, ...THEMES];
  return `<div class="chips" role="tablist">${all.map(t => {
    const ws = themeWords(t.id);
    const m = ws.filter(isMastered).length;
    return `<button class="chip ${t.id === current ? 'on' : ''}" data-act="${act}" data-id="${t.id}">
      ${themeSeal(t.id, 'mini')} ${t.name} <small>${m}/${ws.length}</small></button>`;
  }).join('')}</div>`;
}

export function viewMots() {
  if (state.cards?.source === 'review') return flashcardHTML();
  const words = themeWords(state.vocabTheme);
  const mastered = words.filter(isMastered).length;
  const pct = Math.round((mastered / words.length) * 100);
  const seg = `
    <div class="subnav"><div class="seg">
      <button class="${state.vocabMode === 'liste' ? 'on' : ''}" data-act="vmode" data-mode="liste">Liste</button>
      <button class="${state.vocabMode === 'cartes' ? 'on' : ''}" data-act="vmode" data-mode="cartes">Cartes</button>
      <button class="${state.vocabMode === 'lecture' ? 'on' : ''}" data-act="vmode" data-mode="lecture">Lecture</button>
    </div></div>`;
  if (state.vocabMode === 'lecture') return seg + viewLecture();
  const head = `
    <div class="progress-line">
      <div class="bar"><i style="width:${pct}%"></i></div>
      <span>${mastered} / ${words.length} maîtrisés</span>
    </div>`;
  const body = state.vocabMode === 'liste' ? wordList(words) : flashcardHTML();
  return `${seg}${themePicker(state.vocabTheme, 'theme')}${head}${body}`;
}

export function wordList(words, compact = false) {
  return `<ul class="word-list ${compact ? 'compact' : ''}">${words.map(w => `
    <li>
      <button class="word-row" data-act="word" data-id="${esc(w.id)}">
        <span class="hz">${hz(w.hanzi, w.py)}</span>
        <span class="word-meta">${pinyinHTML(w.py)}<span class="fr">${esc(w.fr)}</span></span>
        ${isMastered(w) ? `<span class="badge" title="Maîtrisé">${icon('check')}</span>` : ''}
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
  state.tab = 'mots';
}

export function flashcardHTML() {
  const c = state.cards;
  if (!c || (c.source === 'theme' && c.theme !== state.vocabTheme)) { buildThemeCards(); return flashcardHTML(); }
  const isReview = c.source === 'review';
  const top = isReview ? `
    <div class="review-top">
      <button class="ghost-x" data-act="review-quit" aria-label="Quitter">${icon('close')}</button>
      <div class="bar"><i style="width:${c.queue.length ? (c.pos / c.queue.length) * 100 : 100}%"></i></div>
      <span class="small">${Math.min(c.pos + 1, c.queue.length)}/${c.queue.length}</span>
    </div>
    <p class="eyebrow center">Révisions du jour</p>` : '';

  if (c.pos >= c.queue.length) {
    return `${top}
      <div class="card done">
        <div class="done-emoji">${art(c.queue.length ? 'fete' : 'the')}</div>
        <h3>${c.queue.length ? 'Série terminée !' : 'Rien à réviser pour l’instant'}</h3>
        ${c.queue.length ? `<p><b>${c.known}</b> connus · <b>${c.again}</b> à revoir</p>` : '<p class="muted">Revenez demain, ou apprenez de nouveaux mots dans une leçon.</p>'}
        ${isReview
          ? `<button class="btn" data-act="review-quit">Terminer</button>`
          : `<button class="btn" data-act="cards-restart">${icon('redo')} Nouvelle série</button>`}
      </div>`;
  }
  const w = c.queue[c.pos];
  const isNew = isReview && levelOf(w) === 0 && !dueWords().includes(w);
  return `${top}
    <p class="muted center small">${isNew ? '<span class="tag">Nouveau mot</span> ' : ''}${isReview ? '' : `Carte ${c.pos + 1} / ${c.queue.length} — `}touchez la carte pour la retourner</p>
    <div class="flash ${c.flipped ? 'flipped' : ''}" data-act="card-flip">
      <div class="flash-inner">
        <div class="face front">
          <span class="hz huge">${hz(w.hanzi)}</span>
          <span class="muted small">Que signifie ce mot ?</span>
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
      <button class="btn again" data-act="card-again">À revoir</button>
      ${sayBtn(w.hanzi, 'Écouter', 'mid')}
      <button class="btn know" data-act="card-know">Je sais</button>
    </div>`;
}

/* ---------- Fiches détaillées ---------- */

function charExplanation(ch) {
  for (const t of CHAR_TYPES) {
    const it = t.items.find(i => i[0] === ch);
    if (it) return it[3];
  }
  for (const [r, fr, ex] of RADICALS) {
    if (ex.some(e => e[0] === ch)) return `Contient la clé ${r} (${fr})`;
  }
  return '';
}

function writingBlock(chars) {
  return `
    <div class="card writing">
      <h4>${icon('brush')} Écrire</h4>
      ${chars.length > 1 ? `<div class="char-tabs">${chars.map((ch, i) =>
        `<button class="${i === 0 ? 'on' : ''}" data-act="writer-char" data-ch="${ch}"><span class="hz">${ch}</span></button>`).join('')}</div>` : ''}
      ${writerHTML('writer')}
      <div class="row-center">
        <button class="btn small" data-act="writer-animate">${icon('play')} Voir l’ordre des traits</button>
        <button class="btn small ghost" data-act="writer-practice">${icon('brush')} À moi !</button>
      </div>
    </div>`;
}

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
      <span class="muted small sheet-theme">${themeSeal(theme.id, 'mini')} ${theme.name}</span>
      <div class="hz giant">${hz(w.hanzi, w.py)}</div>
      <div class="py-big">${pinyinHTML(w.py)}</div>
      <div class="fr-big">${esc(w.fr)}</div>
      ${w.note ? `<p class="note">${esc(w.note)}</p>` : ''}
      <div class="row-center">
        <button class="btn" data-act="say" data-say="${esc(w.hanzi)}">${icon('sound')} Écouter</button>
        <button class="btn ghost" data-act="say-slow" data-say="${esc(w.hanzi)}">Lentement</button>
        ${canPractiseSpeaking ? `<button class="btn ghost" data-act="word-speak" data-id="${esc(w.id)}">${icon('mic')} Prononcer</button>` : ''}
      </div>
      <p class="speak-result small" id="speak-result"></p>
      ${reportLink(`mot:${w.id}`, w.hanzi)}
      <div id="speak-zone" class="speak-zone"></div>
      ${explained ? `<div class="card"><h4>Comment c’est construit</h4><ul class="explain">${explained}</ul></div>` : ''}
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
      <div class="row-center"><button class="btn" data-act="say" data-say="${esc(ch)}">${icon('sound')} Écouter</button></div>
      ${writingBlock([ch])}
    </div>`);
  autoSpeak(ch);
  mountWriter('writer', ch);
}

export const motsActions = {
  theme(el) { state.vocabTheme = el.dataset.id; closeSheet(); rerender(false); },
  'theme-sheet'(el) { openSheet(themeSheetHTML(el.dataset.current, el.dataset.target)); },
  vmode(el) { state.vocabMode = el.dataset.mode; save('vocabMode', el.dataset.mode); if (state.cards?.source === 'review') state.cards = null; rerender(); },
  word(el) { const w = WORDS.find(x => x.id === el.dataset.id); if (w) openWord(w); },
  char(el) { openChar(el.dataset.ch, el.dataset.py, el.dataset.fr, el.dataset.how); },
  'writer-char'(el) {
    document.querySelectorAll('.char-tabs button').forEach(b => b.classList.toggle('on', b === el));
    mountWriter('writer', el.dataset.ch);
  },
  async 'word-speak'(el) {
    const w = WORDS.find(x => x.id === el.dataset.id);
    const out = $('#speak-result');
    const showRecorder = () => {
      out.textContent = '';
      resetRec(w, 'sheet');
      $('#speak-zone').innerHTML = recordPanelHTML();
      $('#speak-zone').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    if (!useRecognition()) { showRecorder(); return; }
    out.textContent = 'J’écoute… prononcez le mot.';
    out.className = 'speak-result small';
    try {
      const { ok, heard } = await listen(w.hanzi, w.py);
      if (ok) reward('speak-ok');
      out.innerHTML = ok ? 'Parfait, c’est bien prononcé !' : `Pas tout à fait${heard ? ` : j’ai entendu <span class="hz">${hz(heard)}</span>` : ''}. Réessayez !`;
      out.className = `speak-result small ${ok ? 'ok' : 'ko'}`;
    } catch (err) {
      if (['unsupported', 'service-not-allowed', 'network', 'language-not-supported'].includes(err?.message)) showRecorder();
      else { out.textContent = ''; toast(listenErrorMessage(err)); }
    }
  },
  'writer-animate'() { animate(); },
  'writer-practice'() { practice(); },
  'card-flip'() {
    const c = state.cards;
    c.flipped = !c.flipped;
    $('.flash').classList.toggle('flipped', c.flipped);
    $('.card-actions').classList.toggle('hidden', !c.flipped);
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
  'review-start'() { startReview(); rerender(false); },
  'review-quit'() { state.cards = null; state.tab = 'accueil'; rerender(false); },
};

