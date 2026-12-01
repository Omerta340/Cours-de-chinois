// Fiches de révision (Explorer › Bibliothèque) : un résumé de chaque unité terminée, des tons et des mots déjà vus.
import { LESSONS, THEMES, WORDS, DIALOGUES, GRAMMAR, TONES, SANDHI, SOUNDS } from '../data.js';
import { themeSeal, esc, icon, sayBtn, hz, showHz, shuffle, toast, contourSVG, pinyinHTML, state, rerender } from '../core.js';
import { isLessonDone, isMastered, isSeen, levelOf } from '../store.js';
import { newSession } from './quiz.js';
import { flashcardHTML } from './mots.js';
import { sealHTML } from '../game.js';

// Remplace chaque suite de caractères chinois par sa version affichée (simplifiée ou traditionnelle)
const hzText = str => esc(str).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${showHz(run)}</span>`);

const lessonWords = l => (l.theme ? WORDS.filter(w => w.theme === l.theme) : []);

/* ---------- Page « Fiches » ---------- */

export function viewFiches() {
  if (state.cards?.source === 'review') return flashcardHTML();
  return state.fiche ? viewFiche() : fichesSectionHTML();
}

/* ---------- Liste des fiches ---------- */

export function fichesSectionHTML() {
  const seen = WORDS.filter(isSeen).length;
  const cards = LESSONS.map((l, i) => {
    const open = isLessonDone(l.id);
    return `
      <button class="fiche-tile ${open ? '' : 'locked'}" data-act="fiche-open" data-id="${l.id}" ${open ? '' : 'aria-disabled="true"'}>
        <span class="fiche-num">${i + 1}</span>
        <span class="hz fiche-zh">${[...showHz(l.zh)].map(c => `<span>${c}</span>`).join('')}</span>
        <span class="fiche-title">${l.title}</span>
        ${open ? '' : `<span class="fiche-lock">${icon('lock')}</span>`}
      </button>`;
  }).join('');
  const done = LESSONS.filter(l => isLessonDone(l.id)).length;
  return `
    <section>
      <p class="muted section-sub">${done ? `${done} fiche${done > 1 ? 's' : ''} débloquée${done > 1 ? 's' : ''} · chaque unité terminée débloque sa fiche.` : 'Chaque unité terminée de la série débloque sa fiche de révision.'}</p>
      <button class="card fiche-all" data-act="fiche-open" data-id="mots" ${seen ? '' : 'disabled'}>
        ${sealHTML('词汇')}
        <span><b>Tous mes mots</b><br><span class="small muted">${seen} mot${seen > 1 ? 's' : ''} déjà rencontré${seen > 1 ? 's' : ''}, classés par thème</span></span>
        ${icon('play')}
      </button>
      <div class="fiche-grid">${cards}</div>
    </section>`;
}

/* ---------- Une fiche ---------- */

function vocabTable(words) {
  return `<table class="fiche-vocab">${words.map(w => `
    <tr data-act="word" data-id="${esc(w.id)}">
      <td class="hz">${hz(w.hanzi, w.py)}</td>
      <td>${pinyinHTML(w.py)}</td>
      <td>${esc(w.fr)}</td>
      <td class="lvl" title="${isMastered(w) ? 'Maîtrisé' : isSeen(w) ? 'En cours' : 'Pas encore vu'}"><i class="${isMastered(w) ? 'm' : isSeen(w) ? 's' : ''}"></i></td>
    </tr>`).join('')}</table>`;
}

function grammarBlock(idx) {
  const g = GRAMMAR[idx];
  const [h, py, fr] = g.ex[0];
  return `<div class="fiche-rule"><b>${g.title}</b><p>${hzText(g.text)}</p>
    <div class="fiche-ex"><span class="hz">${hz(h, py)}</span> ${sayBtn(h)}<br>${pinyinHTML(py)}<br><span class="muted small">${esc(fr)}</span></div></div>`;
}

function ficheHead(seal, title, sub) {
  return `
    <div class="lesson-head no-print">
      <button class="ghost-x" data-act="fiche-close" aria-label="Retour">${icon('back')}</button>
      <small class="muted">Fiche de révision</small>
    </div>
    <div class="fiche-paper">
      <div class="fiche-header">
        ${sealHTML(seal)}
        <div><h2>${title}</h2><p class="muted small">${sub}</p></div>
      </div>`;
}

const ficheActions = `
  <div class="row-center no-print">
    <button class="btn" data-act="fiche-review">${icon('redo')} Réviser ces mots</button>
    <button class="btn ghost" data-act="fiche-quiz">${icon('play')} Quiz</button>
    <button class="btn ghost" data-act="fiche-print">Imprimer</button>
  </div>`;

function lessonFiche(l) {
  const words = lessonWords(l);
  const d = DIALOGUES[l.dialogue];
  const lines = d ? d.lines.slice(0, 4) : [];
  return `${ficheHead(l.zh, `${l.title}`, `Unité ${LESSONS.indexOf(l) + 1} · ${words.length} mots`)}
      <h3 class="fiche-h"><span class="hz">要点</span> À retenir</h3>
      <ul class="fiche-keys">${(l.keys || []).map(k => `<li>${hzText(k)}</li>`).join('')}</ul>

      <h3 class="fiche-h"><span class="hz">词汇</span> Vocabulaire</h3>
      ${vocabTable(words)}
      <p class="legend small muted no-print"><i class="m"></i> maîtrisé <i class="s"></i> en cours <i></i> pas encore vu · touchez un mot pour le détail</p>

      ${lines.length ? `<h3 class="fiche-h"><span class="hz">对话</span> Phrases clés</h3>
      <div class="fiche-lines">${lines.map(([, h, py, fr]) => `
        <div class="fiche-line"><div><span class="hz">${hz(h, py)}</span><br>${pinyinHTML(py)}<br><span class="muted small">${esc(fr)}</span></div>${sayBtn(h)}</div>`).join('')}</div>` : ''}

      ${(l.grammar || []).length ? `<h3 class="fiche-h"><span class="hz">语法</span> Grammaire</h3>${l.grammar.map(grammarBlock).join('')}` : ''}
    </div>
    ${ficheActions}`;
}

function tonesFiche() {
  return `${ficheHead('声调', 'Les tons', 'Unité 1 · l’essentiel à savoir')}
      <h3 class="fiche-h"><span class="hz">四声</span> Les 4 tons + le ton neutre</h3>
      <div class="fiche-tones">${TONES.map(t => `
        <button class="fiche-tone" data-act="say" data-say="${t.say}">
          ${contourSVG(t.contour, t.n)}
          <span><b class="t${t.n}">${t.name}</b> — ${t.label}<br>${pinyinHTML(t.py)} <span class="hz">${hz(t.hanzi)}</span> <span class="muted small">${t.fr}</span></span>
        </button>`).join('')}</div>
      <h3 class="fiche-h"><span class="hz">变调</span> Quand les tons changent</h3>
      <ul class="fiche-keys">${SANDHI.map(s => `<li><b>${hzText(s.title)}</b> : ${s.rule} <span class="hz">${hz(s.ex[0][0], s.ex[0][2])}</span> ${pinyinHTML(s.ex[0][2])}</li>`).join('')}</ul>
      <h3 class="fiche-h"><span class="hz">发音</span> Sons pièges</h3>
      <table class="fiche-vocab sounds-mini">${SOUNDS.map(([py, how, h, ex]) => `
        <tr><td class="snd">${py}</td><td>${how}</td><td class="hz">${hz(h, ex)}</td></tr>`).join('')}</table>
    </div>
    <div class="row-center no-print">
      <button class="btn" data-act="fiche-drill">${icon('sound')} S’entraîner à l’oreille</button>
      <button class="btn ghost" data-act="fiche-print">Imprimer</button>
    </div>`;
}

function allWordsFiche() {
  const groups = THEMES.map(t => ({ t, words: WORDS.filter(w => w.theme === t.id && isSeen(w)) })).filter(g => g.words.length);
  const total = groups.reduce((n, g) => n + g.words.length, 0);
  const mastered = WORDS.filter(isMastered).length;
  return `${ficheHead('词汇', 'Tous mes mots', `${total} mots rencontrés · ${mastered} maîtrisés`)}
      ${groups.map(g => `
        <h3 class="fiche-h">${themeSeal(g.t.id, 'mini')} ${g.t.name} <span class="muted small">${g.words.length}</span></h3>
        ${vocabTable(g.words.sort((a, b) => levelOf(a) - levelOf(b)))}`).join('')}
    </div>
    ${ficheActions}`;
}

export function viewFiche() {
  const id = state.fiche;
  if (id === 'mots') return allWordsFiche();
  if (id === 'tons') return tonesFiche();
  const l = LESSONS.find(x => x.id === id);
  return l ? lessonFiche(l) : '';
}

function ficheWords() {
  if (state.fiche === 'mots') return WORDS.filter(isSeen);
  const l = LESSONS.find(x => x.id === state.fiche);
  return l ? lessonWords(l) : [];
}

export const fichesActions = {
  'fiche-open'(el) {
    const id = el.dataset.id;
    if (id !== 'mots' && !isLessonDone(id)) {
      toast('Terminez d’abord cette unité de la série pour débloquer sa fiche.');
      return;
    }
    state.fiche = id;
    rerender(false);
  },
  'fiche-close'() { state.fiche = null; rerender(false); },
  'fiche-print'() { window.print(); },
  'fiche-review'() {
    const words = shuffle(ficheWords()).slice(0, 25);
    state.cards = { source: 'review', queue: words, pos: 0, flipped: false, known: 0, again: 0 };
    rerender(false);
    window.scrollTo(0, 0);
  },
  'fiche-quiz'() {
    state.quiz.session = newSession(ficheWords(), 'hanzi-fr', { diff: state.quiz.diff || 'normal' });
    state.tab = 'quiz';
    rerender(false);
  },
  'fiche-drill'() { state.tab = 'tons'; rerender(false); setTimeout(() => document.getElementById('drill')?.scrollIntoView({ block: 'center' }), 50); },
};

