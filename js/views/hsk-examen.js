// Examen blanc HSK 1 et HSK 2 : une partie écoute et une partie lecture, chronométrées, notées sur 200 (réussi à 120),
// comme l'examen officiel. Les mots viennent des listes HSK (js/hsk.js), les phrases des exemples des mots (js/exemples.js).
import { WORDS } from '../data.js';
import { hskOf } from '../hsk.js';
import { exampleOf } from '../exemples.js';
import { esc, icon, hz, shuffle, pinyinHTML, state, rerender, speak, load, save, toast, $ } from '../core.js';
import { reward, sealHTML } from '../game.js';
import { sfx } from '../fx.js';
import { tx } from '../i18n.js';

export const HSK_EXAMS = {
  1: { seal: '一级', minutes: 12, per: [4, 3, 3] },
  2: { seal: '二级', minutes: 18, per: [5, 5, 5] },
};
const PASS = 120;
const results = load('hskExam', {});

const wordsUpTo = lv => [...new Map(WORDS.filter(w => w.theme !== 'cuisine' && hskOf(w.hanzi) >= 1 && hskOf(w.hanzi) <= lv)
  .map(w => [w.hanzi, w])).values()];

// n réponses différentes : la bonne et des leurres pris dans d'autres thèmes (pour qu'un seul choix convienne)
function options(w, pool, n, key) {
  const seen = new Set([key(w)]);
  const others = [];
  for (const x of shuffle(pool.filter(x => x.theme !== w.theme))) {
    if (others.length >= n - 1) break;
    if (!seen.has(key(x))) { seen.add(key(x)); others.push(x); }
  }
  return shuffle([w, ...others]);
}

// Les questions d'un niveau : trois sortes d'écoute, puis trois sortes de lecture
export function buildHsk(lv) {
  const def = HSK_EXAMS[lv];
  const pool = wordsUpTo(lv);
  // Le niveau 2 interroge surtout sur ses propres mots
  const main = shuffle(pool.filter(w => hskOf(w.hanzi) === lv));
  const pick = () => main.pop() || shuffle(pool)[0];
  const withEx = () => { for (let k = 0; k < 50; k++) { const w = pick(); const e = exampleOf(w.hanzi); if (e && e.h.includes(w.hanzi)) return [w, e]; } return null; };
  const qs = [];
  const sentenceOpts = (w, e) => shuffle([{ fr: e.fr, ok: true }, ...shuffle(pool.filter(x => x.hanzi !== w.hanzi))
    .map(x => exampleOf(x.hanzi)).filter(x => x && x.fr !== e.fr).slice(0, 2).map(x => ({ fr: x.fr, ok: false }))]);
  const [a, b, c] = def.per;
  for (let i = 0; i < a; i++) { const w = pick(); qs.push({ sec: 'L', kind: 'mot', w, say: w.hanzi, opts: options(w, pool, 4, x => x.hanzi).map(x => ({ h: x.hanzi, ok: x === w })) }); }
  for (let i = 0; i < b; i++) { const w = pick(); qs.push({ sec: 'L', kind: 'sens', w, say: w.hanzi, opts: options(w, pool, 4, x => x.fr).map(x => ({ fr: x.fr, ok: x === w })) }); }
  for (let i = 0; i < c; i++) { const r = withEx(); if (r) qs.push({ sec: 'L', kind: 'phrase', w: r[0], e: r[1], say: r[1].h, opts: sentenceOpts(...r) }); }
  for (let i = 0; i < a; i++) { const w = pick(); qs.push({ sec: 'R', kind: 'sens', w, opts: options(w, pool, 4, x => x.fr).map(x => ({ fr: x.fr, ok: x === w })) }); }
  for (let i = 0; i < b; i++) {
    const r = withEx();
    if (r) qs.push({ sec: 'R', kind: 'trou', w: r[0], e: r[1], opts: options(r[0], pool.filter(x => !r[1].h.includes(x.hanzi) || x === r[0]), 4, x => x.hanzi).map(x => ({ h: x.hanzi, py: x.py, ok: x === r[0] })) });
  }
  for (let i = 0; i < c; i++) { const r = withEx(); if (r) qs.push({ sec: 'R', kind: 'phrase', w: r[0], e: r[1], opts: sentenceOpts(...r) }); }
  return { lv, qs, pos: 0, end: false, deadline: Date.now() + def.minutes * 60000 };
}

// Notes sur 100 par partie, 200 en tout
export function hskScore(x) {
  const part = sec => { const q = x.qs.filter(q => q.sec === sec); return q.length ? Math.round((100 * q.filter(q => q.picked !== undefined && q.opts[q.picked].ok).length) / q.length) : 0; };
  const L = part('L'), R = part('R');
  return { L, R, total: L + R, pass: L + R >= PASS };
}

/* ---------- Rangée dans l'écran Examens ---------- */

export function hskRowsHTML() {
  return `
    <section>
      <h3 class="section-title">${tx('Examen blanc HSK')}</h3>
      <p class="muted section-sub">${tx('Le HSK est l’examen officiel de chinois. Écoute puis lecture, en temps limité : 120 points sur 200 pour réussir.')}</p>
      <div class="exam-list">${Object.entries(HSK_EXAMS).map(([lv, d]) => {
        const r = results[lv];
        const n = d.per.reduce((s, k) => s + k, 0) * 2;
        return `
        <button class="exam-row ${r?.pass ? 'done' : ''}" data-act="hsk-start" data-lv="${lv}">
          ${sealHTML(d.seal)}
          <span class="exam-meta"><b>${tx('HSK {lv}', { lv })}</b><small>${tx('{n} questions · {m} min', { n, m: d.minutes })}</small>
            <small class="${r?.pass ? 'ok-text' : 'muted'}">${r ? tx('Meilleure note : {s} / 200', { s: r.best }) : tx('120 / 200 pour réussir')}</small></span>
          ${r?.pass ? icon('check') : icon('play')}
        </button>`;
      }).join('')}</div>
    </section>`;
}

/* ---------- Examen en cours ---------- */

let clock = null;
const left = x => Math.max(0, Math.ceil((x.deadline - Date.now()) / 1000));
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function tick() {
  const x = state.hsk;
  if (!x || x.end) { clearInterval(clock); clock = null; return; }
  const s = left(x);
  const el = $('#hsk-clock');
  if (el) { el.textContent = mmss(s); el.classList.toggle('low', s <= 60); }
  if (!s) { finish(x); toast(tx('Temps écoulé !')); if (state.tab === 'quiz') rerender(false); }
}
function finish(x) {
  x.end = true;
  clearInterval(clock); clock = null;
  x.score = hskScore(x);
  const prev = results[x.lv];
  x.first = x.score.pass && !prev?.pass;
  results[x.lv] = { best: Math.max(prev?.best || 0, x.score.total), pass: !!prev?.pass || x.score.pass };
  save('hskExam', results);
  if (x.first) setTimeout(() => reward('hsk'), 300);
}
const sayQ = () => { const q = state.hsk?.qs[state.hsk.pos]; if (q?.say && !state.hsk.end) speak(q.say); };

const optHTML = (q, o, i) => `<button class="opt ${q.picked === i ? 'picked' : ''}" data-act="hsk-pick" data-i="${i}" ${q.picked !== undefined ? 'disabled' : ''}>${
  o.h ? `<span class="hz">${hz(o.h)}</span>${o.py && state.hsk.lv === 1 ? `<small>${pinyinHTML(o.py)}</small>` : ''}` : `<span>${esc(o.fr)}</span>`}</button>`;

function resultHTML(x) {
  const s = x.score;
  const wrong = x.qs.filter(q => q.picked === undefined || !q.opts[q.picked].ok);
  return `
    <div class="card done hsk-result">
      ${sealHTML(HSK_EXAMS[x.lv].seal, s.pass ? 'big' : 'pending big')}
      <h3>${s.pass ? tx('Réussi ! Vous avez le niveau HSK {lv}.', { lv: x.lv }) : tx('Pas encore : il faut 120 points.')}</h3>
      <p class="hsk-total"><b>${s.total}</b> / 200</p>
      <div class="hsk-parts"><span>${tx('Écoute')} <b>${s.L}</b> / 100</span><span>${tx('Lecture')} <b>${s.R}</b> / 100</span></div>
      <button class="btn" data-act="hsk-start" data-lv="${x.lv}">${icon('redo')} ${tx('Repasser l’examen')}</button>
      <button class="link" data-act="hsk-quit">${tx('Retour aux examens')}</button>
    </div>
    ${wrong.length ? `<section><h3 class="section-title">${tx('À revoir')}</h3><ul class="word-list compact">${wrong.map(q => {
      const t = q.e && q.kind !== 'mot' && q.kind !== 'sens' ? { h: q.e.h, py: q.e.py, fr: q.e.fr } : { h: q.w.hanzi, py: q.w.py, fr: q.w.fr };
      return `<li><div class="word-row"><span class="hz">${hz(t.h, t.py)}</span><span class="word-meta"><span class="fr">${esc(t.fr)}</span></span></div><button class="say" data-act="say" data-say="${esc(t.h)}" aria-label="${tx('Écouter')}">${icon('sound')}</button></li>`;
    }).join('')}</ul></section>` : ''}`;
}

export function hskViewHTML() {
  const x = state.hsk;
  if (x.end) return resultHTML(x);
  if (!clock) clock = setInterval(tick, 1000);
  const q = x.qs[x.pos];
  const secQs = x.qs.filter(k => k.sec === q.sec);
  const head = q.sec === 'L' ? `${tx('Écoute')} 听力` : `${tx('Lecture')} 阅读`;
  const ask = {
    'L-mot': tx('Quel mot avez-vous entendu ?'), 'L-sens': tx('Que signifie le mot entendu ?'), 'L-phrase': tx('Que signifie la phrase entendue ?'),
    'R-sens': tx('Que signifie ce mot ?'), 'R-trou': tx('Quel mot complète la phrase ?'), 'R-phrase': tx('Que signifie cette phrase ?'),
  }[`${q.sec}-${q.kind}`];
  let prompt;
  if (q.sec === 'L') prompt = `<button class="play-big" data-act="hsk-say" aria-label="${tx('Réécouter')}">${icon('sound')}</button>`;
  else if (q.kind === 'sens') prompt = `<span class="hz big">${x.lv === 1 ? hz(q.w.hanzi, q.w.py) : hz(q.w.hanzi)}</span>`;
  else if (q.kind === 'trou') prompt = `<span class="hz hsk-sentence">${esc(q.e.h).replace(esc(q.w.hanzi), '<span class="hsk-blank">（　）</span>')}</span>`;
  else prompt = `<span class="hz hsk-sentence">${x.lv === 1 ? hz(q.e.h, q.e.py) : hz(q.e.h)}</span>`;
  return `
    <div class="game-top">
      <button class="ghost-x" data-act="hsk-quit" aria-label="${tx('Quitter')}">${icon('close')}</button>
      <b>HSK ${x.lv} · ${head}</b>
      <span class="game-stats">${secQs.indexOf(q) + 1} / ${secQs.length} · <span id="hsk-clock" class="hsk-clock">${mmss(left(x))}</span></span>
    </div>
    <div class="bar"><i style="width:${(x.pos / x.qs.length) * 100}%"></i></div>
    <p class="eyebrow center">${ask}</p>
    <div class="card prompt small-prompt">${prompt}</div>
    <div class="opts ${q.opts[0].h ? 'hsk-hz' : 'text'} ${q.kind === 'phrase' ? 'hsk-one' : ''}">${q.opts.map((o, i) => optHTML(q, o, i)).join('')}</div>`;
}

export const hskActions = {
  'hsk-start'(el) {
    state.hsk = buildHsk(Number(el.dataset.lv));
    state.tab = 'quiz'; state.quizSec = 'examens';
    rerender(false);
    window.scrollTo(0, 0);
    setTimeout(sayQ, 400);
  },
  'hsk-say'() { sayQ(); },
  'hsk-pick'(el) {
    const x = state.hsk;
    const q = x?.qs[x.pos];
    if (!q || x.end || q.picked !== undefined) return;
    q.picked = Number(el.dataset.i);
    sfx('flip');
    el.classList.add('picked');
    // Comme à l'examen : pas de correction avant la fin
    setTimeout(() => {
      if (state.hsk !== x || x.end) return;
      if (x.pos + 1 < x.qs.length) x.pos++;
      else finish(x);
      rerender(false);
      setTimeout(sayQ, 250);
    }, 350);
  },
  'hsk-quit'() {
    const x = state.hsk;
    if (x && !x.end && !confirm(tx('Quitter l’examen ? Vos réponses seront perdues.'))) return;
    clearInterval(clock); clock = null;
    state.hsk = null;
    rerender(false);
  },
};
