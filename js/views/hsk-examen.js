// Examens blancs HSK 1 à 6 : une partie écoute et une partie lecture, chronométrées, notées sur 200 (réussi à 120),
// comme l'examen officiel. Les mots viennent des listes HSK (js/hsk.js), les phrases des exemples des mots (js/exemples.js).
import { baoFin } from '../bao-fin.js';
import { WORDS } from '../data.js';
import { themeWords } from './mots.js';
import { isMastered } from '../store.js';
import { hskOf } from '../hsk.js';
import { exampleOf, chargeExemples } from '../exemples-charge.js';
import { esc, icon, hz, shuffle, pinyinHTML, state, rerender, speak, load, save, toast, $ } from '../core.js';
import { reward, sealHTML } from '../game.js';
import { sfx } from '../fx.js';
import { tx } from '../i18n.js';

export const HSK_EXAMS = {
  1: { seal: '一级', minutes: 12, per: [4, 3, 3] },
  2: { seal: '二级', minutes: 18, per: [5, 5, 5] },
  3: { seal: '三级', minutes: 22, per: [6, 6, 6] },
  4: { seal: '四级', minutes: 25, per: [7, 7, 6] },
  5: { seal: '五级', minutes: 28, per: [8, 8, 6] },
  6: { seal: '六级', minutes: 30, per: [8, 8, 8] },
};
export const hskResult = lv => results[lv];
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

// Les questions d'un niveau : trois sortes d'écoute, puis trois sortes de lecture.
// Les questions de phrase prennent un mot du niveau qui a une phrase d'exemple ; s'il n'y en a plus (HSK 4 à 6 surtout),
// c'est une question de mot à la place : « quel mot avez-vous entendu ? » à l'écoute, « quel mot veut dire… ? » en lecture.
export function buildHsk(lv) {
  const def = HSK_EXAMS[lv];
  const pool = wordsUpTo(lv);
  const exOf = w => { const e = exampleOf(w.hanzi); return e && e.h.includes(w.hanzi) ? e : null; };
  const own = pool.filter(w => hskOf(w.hanzi) === lv);
  const main = shuffle(own), exs = shuffle(own.filter(exOf));
  const used = new Set();
  const take = list => { let w; while ((w = list.pop()) && used.has(w.hanzi)); if (w) used.add(w.hanzi); return w; };
  const pick = () => take(main) || shuffle(pool)[0];
  const withEx = () => { const w = take(exs); return w ? [w, exOf(w)] : null; };
  const qs = [];
  const sentenceOpts = (w, e) => shuffle([{ fr: e.fr, ok: true }, ...shuffle(pool.filter(x => x.hanzi !== w.hanzi))
    .map(x => exampleOf(x.hanzi)).filter(x => x && x.fr !== e.fr).slice(0, 2).map(x => ({ fr: x.fr, ok: false }))]);
  const mot = sec => { const w = pick(); qs.push({ sec, kind: 'mot', w, say: w.hanzi, opts: options(w, pool, 4, x => x.hanzi).map(x => ({ h: x.hanzi, ok: x === w })) }); };
  const sens = sec => { const w = pick(); qs.push({ sec, kind: 'sens', w, say: sec === 'L' ? w.hanzi : undefined, opts: options(w, pool, 4, x => x.fr).map(x => ({ fr: x.fr, ok: x === w })) }); };
  const hzQ = () => { const w = pick(); qs.push({ sec: 'R', kind: 'hz', w, opts: options(w, pool.filter(x => x === w || x.fr !== w.fr), 4, x => x.hanzi).map(x => ({ h: x.hanzi, py: x.py, ok: x === w })) }); };
  const [a, b, c] = def.per;
  for (let i = 0; i < a; i++) mot('L');
  for (let i = 0; i < b; i++) sens('L');
  for (let i = 0; i < c; i++) { const r = withEx(); if (r) qs.push({ sec: 'L', kind: 'phrase', w: r[0], e: r[1], say: r[1].h, opts: sentenceOpts(...r) }); else mot('L'); }
  for (let i = 0; i < a; i++) sens('R');
  for (let i = 0; i < b; i++) {
    const r = withEx();
    if (r) qs.push({ sec: 'R', kind: 'trou', w: r[0], e: r[1], opts: options(r[0], pool.filter(x => !r[1].h.includes(x.hanzi) || x === r[0]), 4, x => x.hanzi).map(x => ({ h: x.hanzi, py: x.py, ok: x === r[0] })) });
    else hzQ();
  }
  for (let i = 0; i < c; i++) { const r = withEx(); if (r) qs.push({ sec: 'R', kind: 'phrase', w: r[0], e: r[1], opts: sentenceOpts(...r) }); else hzQ(); }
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

/* ---------- Page HSK d'Explorer : les 6 niveaux, leurs mots et leur examen ---------- */

export function viewHskPage() {
  return `
    <section class="hsk-page">
      <button class="map-back" data-act="explore" data-to="examens">‹ ${tx('Examens')}</button>
      <div class="hsk-hero">
        <h2>${tx('Les niveaux HSK')}</h2>
        <p>${tx('Le HSK est l’examen officiel de chinois. Ses 6 niveaux, tous leurs mots, et un examen blanc par niveau : écoute puis lecture, 120 points sur 200 pour réussir.')}</p>
        <span class="hsk-hero-zh hz" aria-hidden="true">${hz('汉')}</span>
      </div>
      <div class="hsk-levels">${Object.entries(HSK_EXAMS).map(([lv, d]) => {
        const ws = themeWords(`hsk${lv}`), m = ws.filter(isMastered).length, pct = Math.round((m / ws.length) * 100), r = results[lv];
        return `
        <div class="hsk-level ${r?.pass ? 'done' : ''}">
          <span class="hsk-level-top">${sealHTML(d.seal)}${r?.pass ? `<span class="hsk-ok">${icon('check')}</span>` : ''}</span>
          <b>HSK ${lv}</b>
          <small>${tx('{n} mots · {p} % maîtrisés', { n: ws.length, p: pct })}</small>
          <span class="hsk-bar"><i style="width:${pct}%"></i></span>
          ${r ? `<small class="${r.pass ? 'ok-text' : 'muted'}">${tx('Meilleure note : {s} / 200', { s: r.best })}</small>` : `<small class="muted">${tx('{n} questions · {m} min', { n: d.per.reduce((s, k) => s + k, 0) * 2, m: d.minutes })}</small>`}
          <span class="hsk-btns"><button data-act="hsk-words" data-lv="${lv}">${tx('Mots')}</button><button data-act="hsk-start" data-lv="${lv}">${tx('Examen')}</button></span>
        </div>`;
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
  baoFin(x.score.total / 200);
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
    'R-hz': tx('Quel mot a ce sens ?'),
  }[`${q.sec}-${q.kind}`];
  let prompt;
  if (q.sec === 'L') prompt = `<button class="play-big" data-act="hsk-say" aria-label="${tx('Réécouter')}">${icon('sound')}</button>`;
  else if (q.kind === 'sens') prompt = `<span class="hz big">${x.lv === 1 ? hz(q.w.hanzi, q.w.py) : hz(q.w.hanzi)}</span>`;
  else if (q.kind === 'hz') prompt = `<span class="hsk-sens">${esc(q.w.fr)}</span>`;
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
  async 'hsk-start'(el) {
    await chargeExemples();
    state.hsk = buildHsk(Number(el.dataset.lv));
    state.tab = 'quiz'; state.quizSec = 'examens';
    rerender(false);
    window.scrollTo(0, 0);
    setTimeout(sayQ, 400);
  },
  'hsk-say'() { sayQ(); },
  // Les mots d'un niveau : la page Vocabulaire, sur le niveau choisi
  'hsk-words'(el) {
    state.tab = 'mots'; state.hskp = null; state.cards = null; state.vocabMode = 'liste';
    state.vocabTheme = `hsk${el.dataset.lv}`; state.vocabMore = 0;
    rerender(false);
    window.scrollTo(0, 0);
  },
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
