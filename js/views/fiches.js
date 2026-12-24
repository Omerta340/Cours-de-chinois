// Fiches de révision (Apprendre › Mots et règles) : un résumé de chaque unité terminée, des tons et des mots déjà vus.
import { afficheHTML, textesDits } from '../theatre.js';
import { LESSONS, lessonWords, THEMES, WORDS, DIALOGUES, GRAMMAR, TONES, SANDHI, SOUNDS } from '../data.js';
import { themeSeal, esc, icon, sayBtn, hz, showHz, shuffle, toast, contourSVG, pinyinHTML, state, rerender } from '../core.js';
import { isLessonDone, isMastered, isSeen, levelOf } from '../store.js';
import { newSession } from './quiz.js';
import { flashcardHTML } from './mots.js';
import { sealHTML } from '../game.js';
import { tx } from '../i18n.js';
import { listenHTML, listenSource } from '../ecoute.js';

// Écoute seule : tout le dialogue de l'unité (les 4 premières lignes sont affichées sur la fiche)
listenSource('dialogue', id => ({ texts: textesDits(id), row: (DIALOGUES[id]?.lines || []).map((_, i) => i), rows: '.fiche-line' }));

// Remplace chaque suite de caractères chinois par sa version affichée (simplifiée ou traditionnelle)
const hzText = str => esc(str).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${showHz(run)}</span>`);


/* ---------- Page « Fiches » ---------- */

export function viewFiches() {
  if (state.cards?.source === 'review') return flashcardHTML();
  return state.fiche ? viewFiche() : fichesSectionHTML();
}

/* ---------- Liste des fiches ---------- */

export function fichesSectionHTML() {
  const seen = WORDS.filter(isSeen).length;
  const tile = (l, i) => {
    const open = isLessonDone(l.id);
    return `
      <button class="fiche-tile ${open ? '' : 'locked'}" data-act="fiche-open" data-id="${l.id}" ${open ? '' : 'aria-disabled="true"'}>
        <span class="fiche-num">${i + 1}</span>
        <span class="hz fiche-zh">${[...showHz(l.zh)].map(c => `<span>${c}</span>`).join('')}</span>
        <span class="fiche-title">${l.title}</span>
        ${open ? '' : `<span class="fiche-lock">${icon('lock')}</span>`}
      </button>`;
  };
  const open = LESSONS.map((l, i) => [l, i]).filter(([l]) => isLessonDone(l.id)).map(([l, i]) => tile(l, i)).join('');
  const locked = LESSONS.map((l, i) => [l, i]).filter(([l]) => !isLessonDone(l.id)).map(([l, i]) => tile(l, i)).join('');
  const done = LESSONS.filter(l => isLessonDone(l.id)).length;
  return `
    <section>
      <p class="muted section-sub fiches-intro">${done ? tx('{n} fiche débloquée · chaque unité terminée débloque sa fiche.|{n} fiches débloquées · chaque unité terminée débloque sa fiche.', { n: done }) : tx('Chaque unité terminée de la série débloque sa fiche de révision.')}</p>
      <button class="card fiche-all" data-act="fiche-open" data-id="mots" ${seen ? '' : 'disabled'}>
        ${sealHTML('词汇')}
        <span><b>${tx('Tous mes mots')}</b><br><span class="small muted">${tx('{n} mot déjà rencontré, classés par thème|{n} mots déjà rencontrés, classés par thème', { n: seen })}</span></span>
        ${icon('play')}
      </button>
      ${open ? `<h3 class="ac-sec">${tx('Mes fiches')}</h3><div class="fiche-grid">${open}</div>` : ''}
      ${locked ? `<h3 class="ac-sec">${tx('À débloquer')}</h3><div class="fiche-grid">${locked}</div>` : ''}
    </section>`;
}

/* ---------- Une fiche ---------- */

function vocabTable(words) {
  return `<table class="fiche-vocab">${words.map(w => `
    <tr data-act="word" data-id="${esc(w.id)}">
      <td class="hz">${hz(w.hanzi, w.py)}</td>
      <td>${pinyinHTML(w.py)}</td>
      <td>${esc(w.fr)}</td>
      <td class="lvl" title="${isMastered(w) ? tx('Maîtrisé') : isSeen(w) ? tx('En cours') : tx('Pas encore vu')}"><i class="${isMastered(w) ? 'm' : isSeen(w) ? 's' : ''}"></i></td>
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
      <button class="ghost-x" data-act="fiche-close" aria-label="${tx('Retour')}">${icon('back')}</button>
      <small class="muted">${tx('Fiche de révision')}</small>
    </div>
    <div class="fiche-paper">
      <div class="fiche-header">
        ${sealHTML(seal)}
        <div><h2>${title}</h2><p class="muted small">${sub}</p></div>
      </div>`;
}

const ficheActions = `
  <div class="row-center no-print">
    <button class="btn" data-act="fiche-review">${icon('redo')} ${tx('Réviser ces mots')}</button>
    <button class="btn ghost" data-act="fiche-quiz">${icon('play')} ${tx('Quiz')}</button>
    <button class="btn ghost" data-act="fiche-print">${tx('Imprimer')}</button>
  </div>`;

function lessonFiche(l) {
  const words = lessonWords(l);
  const d = DIALOGUES[l.dialogue];
  const lines = d ? d.lines.slice(0, 4) : [];
  return `${ficheHead(l.zh, `${l.title}`, `${tx('Unité {n}', { n: LESSONS.indexOf(l) + 1 })} · ${tx('{n} mots', { n: words.length })}`)}
      <h3 class="fiche-h"><span class="hz">要点</span> ${tx('À retenir')}</h3>
      <ul class="fiche-keys">${(l.keys || []).map(k => `<li>${hzText(k)}</li>`).join('')}</ul>

      <h3 class="fiche-h"><span class="hz">词汇</span> ${tx('Vocabulaire')}</h3>
      ${vocabTable(words)}
      <p class="legend small muted no-print"><i class="m"></i> ${tx('maîtrisé')} <i class="s"></i> ${tx('en cours')} <i></i> ${tx('pas encore vu · touchez un mot pour le détail')}</p>

      ${lines.length ? `<h3 class="fiche-h"><span class="hz">对话</span> ${tx('Phrases clés')}</h3>
      ${afficheHTML(l.dialogue)}
      <div class="no-print">${listenHTML(`dialogue:${l.dialogue}`, tx('Écouter tout le dialogue'))}</div>
      <div class="fiche-lines">${lines.map(([, h, py, fr], i) => `
        <div class="fiche-line"><div><span class="hz">${hz(h, py)}</span><br>${pinyinHTML(py)}<br><span class="muted small">${esc(fr)}</span></div>${sayBtn(textesDits(l.dialogue)[i])}</div>`).join('')}</div>` : ''}

      ${(l.grammar || []).length ? `<h3 class="fiche-h"><span class="hz">语法</span> ${tx('Grammaire')}</h3>${l.grammar.map(grammarBlock).join('')}` : ''}
    </div>
    ${ficheActions}`;
}

function tonesFiche() {
  return `${ficheHead('声调', tx('Les tons'), tx('Unité 1 · l’essentiel à savoir'))}
      <h3 class="fiche-h"><span class="hz">四声</span> ${tx('Les 4 tons + le ton neutre')}</h3>
      <div class="fiche-tones">${TONES.map(t => `
        <button class="fiche-tone" data-act="say" data-say="${t.say}">
          ${contourSVG(t.contour, t.n)}
          <span><b class="t${t.n}">${t.name}</b> — ${t.label}<br>${pinyinHTML(t.py)} <span class="hz">${hz(t.hanzi)}</span> <span class="muted small">${t.fr}</span></span>
        </button>`).join('')}</div>
      <h3 class="fiche-h"><span class="hz">变调</span> ${tx('Quand les tons changent')}</h3>
      <ul class="fiche-keys">${SANDHI.map(s => `<li><b>${hzText(s.title)}</b> : ${s.rule} <span class="hz">${hz(s.ex[0][0], s.ex[0][2])}</span> ${pinyinHTML(s.ex[0][2])}</li>`).join('')}</ul>
      <h3 class="fiche-h"><span class="hz">发音</span> ${tx('Sons pièges')}</h3>
      <table class="fiche-vocab sounds-mini">${SOUNDS.map(([py, how, h, ex]) => `
        <tr><td class="snd">${py}</td><td>${how}</td><td class="hz">${hz(h, ex)}</td></tr>`).join('')}</table>
    </div>
    <div class="row-center no-print">
      <button class="btn" data-act="fiche-drill">${icon('sound')} ${tx('S’entraîner à l’oreille')}</button>
      <button class="btn ghost" data-act="fiche-print">${tx('Imprimer')}</button>
    </div>`;
}

function allWordsFiche() {
  const groups = THEMES.map(t => ({ t, words: WORDS.filter(w => w.theme === t.id && isSeen(w)) })).filter(g => g.words.length);
  const total = groups.reduce((n, g) => n + g.words.length, 0);
  const mastered = WORDS.filter(isMastered).length;
  return `${ficheHead('词汇', tx('Tous mes mots'), tx('{n} mots rencontrés · {m} maîtrisés', { n: total, m: mastered }))}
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
      toast(tx('Terminez d’abord cette unité de la série pour débloquer sa fiche.'));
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

