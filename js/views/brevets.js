// Brevets par thème et examens impériaux, avec diplôme.
import { THEMES, WORDS, DRILL, LESSONS } from '../data.js';
import { isLessonDone, isSeen } from '../store.js';
import { esc, icon, hz, shuffle, pinyinHTML, openSheet, closeSheet, toast, state, rerender, speak, save, art } from '../core.js';
import { brevetOf, brevetCount, saveBrevet, reward, sealHTML, profile, avatarHTML, gradeOf, levelInfo, xp, coins } from '../game.js';
import { makeChoice, buildOrder } from './quiz.js';

const THEME_ZH = {
  salut: '问候', gens: '人物', famille: '家庭', nombres: '数字', temps: '时间', manger: '饮食', lieux: '地点', verbes: '动词',
  mots: '虚词', objets: '物品', corps: '身体', couleurs: '颜色', transports: '交通', loisirs: '爱好', travail: '工作',
};

export const BREVETS = [
  { id: 'b-tons', title: 'Les tons', zh: '声调', icon: 'tons', desc: 'Reconnaître le ton de 12 syllabes.' },
  ...THEMES.map(t => ({ id: `b-${t.id}`, title: t.name, zh: THEME_ZH[t.id] || t.name, icon: t.icon, theme: t.id, desc: `15 questions sur le thème « ${t.name} ».` })),
  { id: 'b-grammaire', title: 'Grammaire', zh: '语法', icon: 'ecrire', desc: 'Remettre 10 phrases dans le bon ordre.' },
];

const firstThemes = n => THEMES.slice(0, n).map(t => t.id);
export const EXAMS = [
  { id: 'exam-district', hz: '童试', py: 'tong2 shi4', fr: 'Examen du district', themes: firstThemes(5), count: 20, desc: 'Les 5 premiers thèmes · 20 questions' },
  { id: 'exam-province', hz: '乡试', py: 'xiang1 shi4', fr: 'Examen provincial', themes: firstThemes(10), count: 25, desc: 'Les 10 premiers thèmes · 25 questions' },
  { id: 'exam-capitale', hz: '会试', py: 'hui4 shi4', fr: 'Examen de la capitale', themes: THEMES.map(t => t.id), count: 30, desc: 'Tous les thèmes · 30 questions' },
  { id: 'exam-palais', hz: '殿试', py: 'dian4 shi4', fr: 'Examen du palais', themes: THEMES.map(t => t.id), count: 30, order: 10, desc: 'Tous les thèmes et des phrases · 30 questions' },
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
    return { ...makeChoice(w, pool.length >= 4 ? pool : WORDS, mode, 4, { distinct: true }), mode, fresh: !isSeen(w) };
  });
}

function buildSession(def, kind) {
  let questions;
  if (def.id === 'b-tons') {
    const pseudo = DRILL.map(([h, py]) => ({ id: `drill|${h}`, hanzi: h, py, fr: 'Quel est le ton ?' }));
    questions = shuffle(pseudo).slice(0, 12).map(w => ({ ...makeChoice(w, pseudo, 'hanzi-py', 4), mode: 'hanzi-py' }));
  } else if (def.id === 'b-grammaire') {
    questions = buildOrder(10).map(q => ({ ...q, mode: 'ordre' }));
  } else if (kind === 'brevet') {
    questions = mixedQuestions(WORDS.filter(w => w.theme === def.theme), 15);
  } else {
    const pool = WORDS.filter(w => def.themes.includes(w.theme));
    const nOrder = def.order || 0;
    questions = shuffle([...mixedQuestions(pool, def.count - nOrder), ...buildOrder(nOrder).map(q => ({ ...q, mode: 'ordre' }))]);
  }
  return {
    mode: 'exam', exam: { id: def.id, kind, title: kind === 'exam' ? def.fr : `Brevet : ${def.title}` },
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
    ? `<p class="pass">${art('lanterne')} Réussi ! Le Ministère des Rites vous décerne votre diplôme.</p>
       <button class="btn small" data-act="diploma" data-id="${s.exam.id}">${icon('check')} Voir mon diplôme</button>`
    : `<p class="muted">Il faut ${need} bonnes réponses sur ${s.questions.length} pour réussir. Révisez et retentez votre chance !</p>`;
}

/* ---------- Écran « Brevets » ---------- */

export function viewBrevets() {
  const lessonsDone = LESSONS.filter(l => isLessonDone(l.id)).length;
  if (lessonsDone < 2 && !brevetCount()) {
    return `
      <div class="card locked-panel">
        ${sealHTML('科举', 'pending big')}
        <h3>Bientôt les examens !</h3>
        <p class="muted">Terminez 2 leçons pour débloquer les brevets et les examens impériaux.</p>
        <div class="bar"><i style="width:${lessonsDone * 50}%"></i></div>
        <p class="small muted">${lessonsDone} / 2 leçons</p>
      </div>`;
  }
  const exams = EXAMS.map((e, i) => {
    const r = brevetOf(e.id);
    const open = examUnlocked(i);
    return `
      <button class="exam-row ${r ? 'done' : ''} ${open ? '' : 'locked'}" data-act="${r ? 'diploma' : 'exam-start'}" data-id="${e.id}" ${open ? '' : 'disabled'}>
        ${sealHTML(e.hz)}
        <span class="exam-meta"><b>${e.fr}</b><small>${pinyinHTML(e.py)} · ${e.desc}</small>
          <small class="${r ? 'ok-text' : 'muted'}">${r ? `Réussi ${r.score}/${r.total} · voir le diplôme` : open ? '75 % pour réussir' : 'Réussissez l’examen précédent'}</small></span>
        ${r ? icon('check') : open ? icon('play') : icon('lock')}
      </button>
      ${r ? `<button class="link retry" data-act="exam-start" data-id="${e.id}">Repasser l’examen</button>` : ''}`;
  }).join('');
  const brevets = BREVETS.map(b => {
    const r = brevetOf(b.id);
    return `
      <button class="brevet-tile ${r ? 'done' : ''}" data-act="brevet-open" data-id="${b.id}">
        ${sealHTML(b.zh, r ? '' : 'pending')}
        <b>${b.title}</b>
        <small>${r ? `✓ ${r.score}/${r.total}` : 'À obtenir'}</small>
      </button>`;
  }).join('');
  return `
    <section class="hero">
      <p class="eyebrow">科举 · Les examens impériaux</p>
      <h2>Obtenez vos diplômes</h2>
      <p>En Chine ancienne, le <b>Ministère des Rites</b> (<span class="hz">${hz('礼部')}</span>) organisait les examens. 75 % de bonnes réponses aux examens (70 % aux brevets), et le diplôme est à vous.</p>
    </section>
    <section>
      <h3 class="section-title">Examens de niveau</h3>
      <div class="exam-list">${exams}</div>
    </section>
    <section>
      <h3 class="section-title">Brevets par sujet <span class="muted small">${brevetCount()} / ${BREVETS.length}</span></h3>
      <div class="brevet-grid">${brevets}</div>
    </section>`;
}

/* ---------- Diplôme ---------- */

function diplomaHTML(id) {
  const r = brevetOf(id);
  const exam = EXAMS.find(e => e.id === id);
  const b = BREVETS.find(x => x.id === id);
  const p = profile();
  const gr = gradeOf(levelInfo().lv);
  const date = new Date(r.day * 86400000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const title = exam ? exam.fr : `Brevet : ${b.title}`;
  const zh = exam ? exam.hz : b.zh;
  return `
    <div class="sheet-list">
      <div class="diploma">
        <div class="diploma-inner">
          <p class="diploma-top"><span class="hz">${hz('证书')}</span> · Diplôme impérial</p>
          <div class="diploma-zh hz">${hz(zh)}</div>
          <h2>${title}</h2>
          <p class="small">Le Ministère des Rites certifie que</p>
          <div class="diploma-name">${p ? `${avatarHTML(p.avatar)} <b>${esc(p.name)}</b>` : '<b>un lettré anonyme</b>'}</div>
          <p class="small">${p ? `<span class="hz">${hz(gr.hz)}</span> ${gr.fr}, ` : ''}a réussi cette épreuve avec <b>${r.score} / ${r.total}</b>.</p>
          <p class="small muted">Délivré le ${date}</p>
          <div class="diploma-seals">
            <span class="diploma-stamp hz">${hz('合格')}</span>
            <span class="diploma-sign"><span class="hz">${hz('礼部')}</span><small>Ministère des Rites</small></span>
          </div>
        </div>
      </div>
      <div class="row-center no-print">
        <button class="btn small" data-act="diploma-share" data-id="${id}">Partager</button>
        <button class="btn small ghost" data-act="fiche-print">Imprimer</button>
      </div>
    </div>`;
}

export const brevetsActions = {
  'quiz-sec'(el) { state.quizSec = el.dataset.id; save('quizSec', el.dataset.id); rerender(false); },
  'brevet-open'(el) {
    if (brevetOf(el.dataset.id)) { openSheet(diplomaHTML(el.dataset.id)); return; }
    const b = BREVETS.find(x => x.id === el.dataset.id);
    openSheet(`
      <div class="sheet-body">
        ${sealHTML(b.zh, 'big')}
        <h2>Brevet : ${b.title}</h2>
        <p class="muted">${b.desc}<br>Il faut 70 % de bonnes réponses. Le pinyin est affiché et vous avez droit à des indices.</p>
        <button class="btn" data-act="exam-start" data-id="${b.id}">${icon('play')} Passer le brevet</button>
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
    const text = `🏮 J’ai obtenu ${exam ? `l’${exam.fr} (${exam.hz})` : `le brevet « ${b.title} »`} avec ${r.score}/${r.total} en apprenant le chinois avec Zhōngwén !`;
    try {
      if (navigator.share) await navigator.share({ text, title: 'Mon diplôme impérial' });
      else { await navigator.clipboard.writeText(text); toast('Texte copié !'); }
    } catch { /* partage annulé */ }
  },
};
