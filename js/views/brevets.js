// Brevets (un par unité de la série, plus la grammaire) et examens impériaux, avec diplôme.
import { WORDS, CORE, DRILL, LESSONS } from '../data.js';
import { unitWords } from '../serie.js';
import { isLessonDone, isSeen } from '../store.js';
import { esc, icon, hz, shuffle, pinyinHTML, openSheet, closeSheet, toast, state, rerender, speak, save, art } from '../core.js';
import { brevetOf, saveBrevet, reward, sealHTML, profile, avatarHTML, gradeOf, levelInfo, xp, coins } from '../game.js';
import { makeChoice, buildOrder } from './quiz.js';
import { locale, tx } from '../i18n.js';
import { hskRowsHTML, hskViewHTML, hskActions } from './hsk-examen.js';

// Le brevet d'une unité porte le même nom que l'unité
export const BREVETS = [
  ...LESSONS.map(l => (l.kind === 'tones'
    ? { id: 'b-tons', title: l.title, zh: l.zh, desc: tx('Reconnaître le ton de 12 syllabes.') }
    : { id: `b-${l.theme}`, title: l.title, zh: l.zh, theme: l.theme, desc: tx('15 questions sur les mots de l’unité « {titre} ».', { titre: l.title }) })),
  { id: 'b-grammaire', title: tx('Grammaire'), zh: '语法', desc: tx('Remettre 10 phrases dans le bon ordre.') },
];

// Les examens portent sur les mots appris dans la série (les unités 2 à 16 ont chacune un thème)
const firstThemes = n => LESSONS.filter(l => l.theme).slice(0, n).map(l => l.theme);
const ALL = LESSONS.filter(l => l.theme).length;
export const EXAMS = [
  { id: 'exam-district', hz: '童试', py: 'tong2 shi4', fr: tx('Examen du district'), themes: firstThemes(5), count: 20, desc: tx('Unités 2 à 6 · 20 questions') },
  { id: 'exam-province', hz: '乡试', py: 'xiang1 shi4', fr: tx('Examen provincial'), themes: firstThemes(10), count: 25, desc: tx('Unités 2 à 11 · 25 questions') },
  { id: 'exam-capitale', hz: '会试', py: 'hui4 shi4', fr: tx('Examen de la capitale'), themes: firstThemes(ALL), count: 30, desc: tx('Toutes les unités · 30 questions') },
  { id: 'exam-palais', hz: '殿试', py: 'dian4 shi4', fr: tx('Examen du palais'), themes: firstThemes(ALL), count: 30, order: 10, desc: tx('Toutes les unités et des phrases · 30 questions') },
];
// Seuils de réussite : brevets 70 %, examens impériaux 75 %
const passOf = s => (s.exam.kind === 'exam' ? 0.75 : 0.7);
const MODES = ['hanzi-fr', 'fr-hanzi', 'py-hanzi', 'audio-hanzi', 'hanzi-py'];

const examUnlocked = i => i === 0 || !!brevetOf(EXAMS[i - 1].id);

/* ---------- Construction des examens ---------- */

function mixedQuestions(pool, count) {
  return shuffle(pool).slice(0, Math.min(count, pool.length)).map((w, i) => {
    let mode = MODES[i % MODES.length];
    if (mode === 'hanzi-py' && !/[1-4]/.test(w.py)) mode = 'hanzi-fr';
    return { ...makeChoice(w, pool.length >= 4 ? pool : CORE, mode, 4, { distinct: true }), mode, fresh: !isSeen(w) };
  });
}

export function buildSession(def, kind, pool = null) {
  let questions;
  if (def.id === 'b-tons') {
    const pseudo = DRILL.map(([h, py]) => ({ id: `drill|${h}`, hanzi: h, py, fr: tx('Quel est le ton ?') }));
    questions = shuffle(pseudo).slice(0, 12).map(w => ({ ...makeChoice(w, pseudo, 'hanzi-py', 4), mode: 'hanzi-py' }));
  } else if (def.id === 'b-grammaire') {
    questions = buildOrder(10).map(q => ({ ...q, mode: 'ordre' }));
  } else if (kind === 'brevet') {
    questions = mixedQuestions(pool || WORDS.filter(w => w.theme === def.theme), 15);
  } else {
    const pool = LESSONS.filter(l => def.themes.includes(l.theme)).flatMap(unitWords);
    const nOrder = def.order || 0;
    questions = shuffle([...mixedQuestions(pool, def.count - nOrder), ...buildOrder(nOrder).map(q => ({ ...q, mode: 'ordre' }))]);
  }
  return {
    mode: 'exam', exam: { id: def.id, kind, title: kind === 'exam' ? def.fr : tx('Brevet : {titre}', { titre: def.title }) },
    diff: 'normal', questions, pos: 0, score: 0, errors: [], combo: 0, lives: null,
    over: false, ended: false, xp0: xp(), coins0: coins(),
  };
}

// Appelé à la fin d'un examen : enregistre la réussite et donne la récompense
export function finishExam(s) {
  const pass = s.score / s.questions.length >= passOf(s);
  s.exam.pass = pass;
  if (pass && saveBrevet(s.exam.id, s.score, s.questions.length)) {
    setTimeout(() => reward(s.exam.kind === 'exam' ? 'exam' : 'brevet'), 300);
  } else if (pass) saveBrevet(s.exam.id, s.score, s.questions.length);
}

export function examResultHTML(s) {
  const need = Math.ceil(s.questions.length * passOf(s));
  return s.exam.pass
    ? `<p class="pass">${art('lanterne')} ${tx('Réussi ! Le Ministère des Rites vous décerne votre diplôme.')}</p>
       <button class="btn small" data-act="diploma" data-id="${s.exam.id}">${icon('check')} ${tx('Voir mon diplôme')}</button>`
    : `<p class="muted">${tx('Il faut {k} bonnes réponses sur {n} pour réussir. Révisez et retentez votre chance !', { k: need, n: s.questions.length })}</p>`;
}

/* ---------- Écran « Examens » (onglet Jouer) ---------- */

export function viewBrevets() {
  if (state.hsk) return hskViewHTML();
  const lessonsDone = LESSONS.filter(l => isLessonDone(l.id)).length;
  if (lessonsDone < 2) {
    return `
      <div class="card locked-panel">
        ${sealHTML('科举', 'pending big')}
        <h3>${tx('Bientôt les examens !')}</h3>
        <p class="muted">${tx('Terminez 2 unités de la série pour débloquer les examens impériaux.')}</p>
        <div class="bar"><i style="width:${lessonsDone * 50}%"></i></div>
        <p class="small muted">${tx('{k} / 2 unités', { k: lessonsDone })}</p>
      </div>
      ${hskRowsHTML()}`;
  }
  const exams = EXAMS.map((e, i) => {
    const r = brevetOf(e.id);
    const open = examUnlocked(i);
    return `
      <button class="exam-row ${r ? 'done' : ''} ${open ? '' : 'locked'}" data-act="${r ? 'diploma' : 'exam-start'}" data-id="${e.id}" ${open ? '' : 'disabled'}>
        ${sealHTML(e.hz)}
        <span class="exam-meta"><b>${e.fr}</b><small>${e.desc}</small>
          <small class="${r ? 'ok-text' : 'muted'}">${r ? tx('Réussi {score}/{total} · voir le diplôme', { score: r.score, total: r.total }) : open ? tx('75 % pour réussir') : tx('Réussissez l’examen précédent')}</small></span>
        ${r ? icon('check') : open ? icon('play') : icon('lock')}
      </button>
      ${r ? `<button class="link retry" data-act="exam-start" data-id="${e.id}">${tx('Repasser l’examen')}</button>` : ''}`;
  }).join('');
  const gram = BREVETS.find(b => b.id === 'b-grammaire');
  const gr = brevetOf(gram.id);
  const owned = BREVETS.filter(b => b.id !== 'b-grammaire' && brevetOf(b.id));
  return `
    <section class="hero compact">
      <p class="eyebrow">${tx('科举 · Les examens impériaux')}</p>
      <p>${tx('Quatre grands examens pour valider votre niveau : 75 % de bonnes réponses, et le diplôme est à vous.')}</p>
    </section>
    <div class="exam-list">${exams}
      <button class="exam-row ${gr ? 'done' : ''}" data-act="brevet-open" data-id="${gram.id}">
        ${sealHTML(gram.zh)}
        <span class="exam-meta"><b>${tx('Brevet de grammaire')}</b><small>${gram.desc}</small>
          <small class="${gr ? 'ok-text' : 'muted'}">${gr ? tx('Réussi {score}/{total} · voir le diplôme', { score: gr.score, total: gr.total }) : tx('70 % pour réussir')}</small></span>
        ${gr ? icon('check') : icon('play')}
      </button>
    </div>
    <section>
      <h3 class="section-title">${tx('Mes brevets d’unité')} <span class="muted small">${owned.length} / ${LESSONS.length}</span></h3>
      <p class="muted section-sub">${tx('Chaque unité de la série se termine par son brevet (onglet Apprendre).')}</p>
      ${owned.length ? `<div class="brevet-grid">${owned.map(b => {
        const r = brevetOf(b.id);
        return `<button class="brevet-tile done" data-act="diploma" data-id="${b.id}">${sealHTML(b.zh)}<b>${b.title}</b><small>✓ ${r.score}/${r.total}</small></button>`;
      }).join('')}</div>` : ''}
    </section>
    ${hskRowsHTML()}`;
}

// Page « Examens » (Explorer et Accueil) : les mêmes examens que Jouer › Examens, plus l'accès aux niveaux HSK
export function viewExamsPage() {
  return `<section class="exams-page">
    <button class="map-back" data-act="tab" data-tab="explorer">‹ ${tx('Explorer')}</button>
    ${viewBrevets()}
    <button class="exam-row" data-act="explore" data-to="hsk">${sealHTML('汉')}
      <span class="exam-meta"><b>${tx('Les niveaux HSK')}</b><small>${tx('6 niveaux, leurs mots, un examen blanc chacun')}</small></span>${icon('play')}</button>
  </section>`;
}

/* ---------- Diplôme ---------- */

function diplomaHTML(id) {
  const r = brevetOf(id);
  const exam = EXAMS.find(e => e.id === id);
  const b = BREVETS.find(x => x.id === id);
  const p = profile();
  const gr = gradeOf(levelInfo().lv);
  const date = new Date(r.day * 86400000).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const title = exam ? exam.fr : tx('Brevet : {titre}', { titre: b.title });
  const zh = exam ? exam.hz : b.zh;
  return `
    <div class="sheet-list">
      <div class="diploma">
        <div class="diploma-inner">
          <p class="diploma-top"><span class="hz">${hz('证书')}</span> · ${tx('Diplôme impérial')}</p>
          <div class="diploma-zh hz">${hz(zh)}</div>
          <h2>${title}</h2>
          <p class="small">${tx('Le Ministère des Rites certifie que')}</p>
          <div class="diploma-name">${p ? `${avatarHTML(p.avatar)} <b>${esc(p.name)}</b>` : `<b>${tx('un lettré anonyme')}</b>`}</div>
          <p class="small">${p ? `<span class="hz">${hz(gr.hz)}</span> ${gr.fr}, ` : ''}${tx('a réussi cette épreuve avec <b>{score} / {total}</b>.', { score: r.score, total: r.total })}</p>
          <p class="small muted">${tx('Délivré le {date}', { date })}</p>
          <div class="diploma-seals">
            <span class="diploma-stamp hz">${hz('合格')}</span>
            <span class="diploma-sign"><span class="hz">${hz('礼部')}</span><small>${tx('Ministère des Rites')}</small></span>
          </div>
        </div>
      </div>
      <div class="row-center no-print">
        <button class="btn small" data-act="diploma-share" data-id="${id}">${tx('Partager')}</button>
        <button class="btn small ghost" data-act="fiche-print">${tx('Imprimer')}</button>
      </div>
    </div>`;
}

export const brevetsActions = {
  ...hskActions,
  'quiz-sec'(el) { state.quizSec = el.dataset.id; save('quizSec', el.dataset.id); rerender(false); },
  'brevet-open'(el) {
    if (brevetOf(el.dataset.id)) { openSheet(diplomaHTML(el.dataset.id)); return; }
    const b = BREVETS.find(x => x.id === el.dataset.id);
    openSheet(`
      <div class="sheet-body">
        ${sealHTML(b.zh, 'big')}
        <h2>${tx('Brevet : {titre}', { titre: b.title })}</h2>
        <p class="muted">${b.desc}<br>${tx('Il faut 70 % de bonnes réponses. Le pinyin est affiché et vous avez droit à des indices.')}</p>
        <button class="btn" data-act="exam-start" data-id="${b.id}">${icon('play')} ${tx('Passer le brevet')}</button>
      </div>`);
  },
  'exam-start'(el) {
    const id = el.dataset.id;
    const exam = EXAMS.find(e => e.id === id);
    const def = exam || BREVETS.find(b => b.id === id);
    state.quiz.session = buildSession(def, exam ? 'exam' : 'brevet');
    state.tab = 'quiz';
    closeSheet();
    rerender(false);
    const q = state.quiz.session.questions[0];
    if (q.mode === 'audio-hanzi') setTimeout(() => speak(q.word.hanzi), 250);
  },
  diploma(el) { openSheet(diplomaHTML(el.dataset.id)); },
  async 'diploma-share'(el) {
    const r = brevetOf(el.dataset.id);
    const exam = EXAMS.find(e => e.id === el.dataset.id);
    const b = BREVETS.find(x => x.id === el.dataset.id);
    const score = `${r.score}/${r.total}`;
    const text = exam ? tx('🏮 J’ai obtenu l’{examen} ({hz}) avec {score} en apprenant le chinois avec Zhōngwén !', { examen: exam.fr, hz: exam.hz, score })
      : tx('🏮 J’ai obtenu le brevet « {titre} » avec {score} en apprenant le chinois avec Zhōngwén !', { titre: b.title, score });
    try {
      if (navigator.share) await navigator.share({ text, title: tx('Mon diplôme impérial') });
      else { await navigator.clipboard.writeText(text); toast(tx('Texte copié !')); }
    } catch { /* partage annulé */ }
  },
};
