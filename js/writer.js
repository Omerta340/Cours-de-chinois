// Ordre des traits et tracé au doigt (bibliothèque Hanzi Writer).
// En plus de la bibliothèque : le nom de chaque trait (横 héng, 竖 shù…) pendant l'animation et le tracé,
// un point rouge qui montre où commencer après une erreur, un indice qui dessine le trait suivant avec son sens,
// et le tracé « de mémoire », sans le modèle gris.
import { showHz, toast, hz } from './core.js';
import { reward } from './game.js';
import { strokeNames } from './traits.js';
import { sfx, buzz } from './fx.js';
import { tx } from './i18n.js';

let loading = null;
function loadLib() {
  if (window.HanziWriter) return Promise.resolve(window.HanziWriter);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'vendor/hanzi-writer.min.js';
      s.onload = () => resolve(window.HanziWriter);
      s.onerror = () => { loading = null; reject(new Error('lib')); };
      document.head.appendChild(s);
    });
  }
  return loading;
}

// Les données d'un caractère (formes et lignes centrales des traits), chargées une seule fois
const dataCache = new Map();
function charJSON(ch) {
  if (!dataCache.has(ch)) {
    dataCache.set(ch, fetch(`strokes/${encodeURIComponent(ch)}.json`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(err => { dataCache.delete(ch); throw err; }));
  }
  return dataCache.get(ch);
}
const charDataLoader = (ch, onLoad, onError) => { charJSON(ch).then(onLoad).catch(onError); };

// Grille d'écriture traditionnelle 米字格
export const GRID = `<svg class="mi-grid" viewBox="0 0 100 100" aria-hidden="true">
  <rect x="1" y="1" width="98" height="98" rx="2"/>
  <path d="M1 50H99M50 1V99M1 1L99 99M99 1L1 99"/></svg>`;

// Le tracé en cours : { el, writer, ch, medians, names, idx, mistakes, hints, mode, run }
let current = null;
export const writerState = () => current;

function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
const SVGNS = 'http://www.w3.org/2000/svg';

// Monte un tracé dans l'élément #id pour le caractère ch
export async function mountWriter(id, ch) {
  const el = document.getElementById(id);
  if (!el) return null;
  let HW;
  try { HW = await loadLib(); } catch { setMsg(tx('Impossible de charger le tracé.'), el); return null; }
  el.querySelector('.writer-target').innerHTML = '';
  const size = el.querySelector('.writer-box').clientWidth || 240;
  const target = showHz(ch);
  const ink = css('--ink') || '#221c17';
  const writer = HW.create(el.querySelector('.writer-target'), target, {
    width: size, height: size, padding: 12,
    showOutline: true,
    strokeColor: ink,
    radicalColor: css('--accent') || '#c23b22',
    outlineColor: css('--line') || '#e6dccb',
    drawingColor: ink,
    drawingWidth: Math.max(5, Math.round(size / 26)),
    highlightColor: css('--accent') || '#c23b22',
    strokeAnimationSpeed: 1.1,
    delayBetweenStrokes: 220,
    charDataLoader,
    onLoadCharDataError: () => setMsg(tx('Tracé indisponible pour ce caractère.'), el),
  });
  const me = { el, writer, ch: target, medians: [], names: [], idx: 0, mistakes: 0, hints: 0, mode: 'idle', run: 0 };
  current = me;
  try {
    const data = await charJSON(target);
    me.medians = data.medians;
    me.names = strokeNames(data.medians);
  } catch { /* pas de données : le tracé n'est pas possible */ }
  renderDots(me);
  return writer;
}

/* ---------- Affichage autour du tracé ---------- */

function setMsg(html, el = current?.el) {
  const m = el?.querySelector('.writer-msg');
  if (m) m.innerHTML = html;
}
// Un point par trait : faits, en cours, à venir
function renderDots(me, at = me.mode === 'idle' ? -1 : me.idx) {
  const box = me.el.querySelector('.writer-dots');
  if (!box) return;
  box.innerHTML = me.names.map((_, i) => `<i class="${i < at ? 'on' : i === at ? 'cur' : ''}"></i>`).join('');
}
// « Trait 2 sur 5 · 竖 shù — vertical, de haut en bas »
function strokeLine(me, i, lead = '') {
  const n = me.names[i];
  if (!n) return lead;
  return `${lead}<span class="wr-count">${tx('Trait {i} sur {n}', { i: i + 1, n: me.names.length })}</span> · <b class="hz wr-name">${hz(n.zh)}</b> <span class="wr-py">${n.py}</span> <span class="wr-fr">— ${n.fr}</span>`;
}

// Le calque dessiné par-dessus le caractère (dans le repère des données : 1024 de côté)
function overlay(me) {
  const svg = me.el.querySelector('.writer-target svg');
  const g = svg?.querySelector('g');
  if (!g) return null;
  let ov = g.querySelector('.trace-ov');
  if (!ov) { ov = document.createElementNS(SVGNS, 'g'); ov.setAttribute('class', 'trace-ov'); g.appendChild(ov); }
  return ov;
}
function clearOverlay(me) { const ov = overlay(me); if (ov) ov.innerHTML = ''; }
// Le point rouge où commence le trait attendu
function showStart(me, i) {
  const ov = overlay(me), m = me.medians[i];
  if (!ov || !m) return;
  ov.innerHTML = `<circle class="ov-start" cx="${m[0][0]}" cy="${m[0][1]}" r="34"/>`;
}
// L'indice : le chemin du trait avec une flèche dans le sens du tracé
function showPath(me, i) {
  const ov = overlay(me), m = me.medians[i];
  if (!ov || !m) return;
  const d = m.map((p, k) => `${k ? 'L' : 'M'}${p[0]} ${p[1]}`).join('');
  const [a, b] = [m[m.length - 2], m[m.length - 1]];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const tip = (r, da) => `${b[0] + Math.cos(ang + da) * r} ${b[1] + Math.sin(ang + da) * r}`;
  ov.innerHTML = `
    <path class="ov-path" d="${d}" pathLength="100"/>
    <path class="ov-head" d="M${tip(30, 0)}L${tip(60, 2.5)}L${tip(60, -2.5)}Z"/>
    <circle class="ov-start" cx="${m[0][0]}" cy="${m[0][1]}" r="34"/>`;
}

/* ---------- Animation de l'ordre des traits ---------- */

// Les traits l'un après l'autre, avec leur nom ; renvoie une promesse (interrompue si on relance autre chose)
export async function animate() {
  const me = current;
  if (!me) return;
  const run = ++me.run;
  me.mode = 'anim';
  me.writer.cancelQuiz();
  clearOverlay(me);
  me.writer.showOutline();
  me.writer.hideCharacter();
  for (let i = 0; i < Math.max(me.names.length, 1); i++) {
    if (me.run !== run || current !== me) return;
    me.idx = i;
    renderDots(me, i);
    setMsg(strokeLine(me, i));
    await me.writer.animateStroke(i).catch(() => {});
    await new Promise(r => setTimeout(r, 160));
  }
  if (me.run !== run || current !== me) return;
  me.mode = 'idle';
  renderDots(me, me.names.length);
  setMsg(tx('{n} trait. À vous !|{n} traits. À vous !', { n: me.names.length }));
  return true;
}

/* ---------- Tracé au doigt ---------- */

// Lance le tracé : outline = false pour tracer de mémoire ; onDone({ mistakes, hints })
export function traceQuiz({ outline = true, onDone, onProgress } = {}) {
  const me = current;
  if (!me) return;
  const run = ++me.run;
  me.mode = outline ? 'guide' : 'memoire';
  me.idx = 0; me.mistakes = 0; me.hints = 0;
  clearOverlay(me);
  if (outline) me.writer.showOutline(); else me.writer.hideOutline();
  renderDots(me, 0);
  setMsg(strokeLine(me, 0, outline ? '' : tx('De mémoire · ')));
  me.writer.quiz({
    showHintAfterMisses: 3,
    highlightOnComplete: true,
    leniency: 1.05,
    onCorrectStroke: ({ strokeNum }) => {
      if (me.run !== run) return;
      me.idx = strokeNum + 1;
      clearOverlay(me);
      renderDots(me);
      sfx('trait');
      flash(me, 'ok');
      if (me.idx < me.names.length) setMsg(strokeLine(me, me.idx, outline ? '' : tx('De mémoire · ')));
      onProgress?.(me);
    },
    onMistake: ({ strokeNum, mistakesOnStroke }) => {
      if (me.run !== run) return;
      me.mistakes++;
      flash(me, 'ko');
      buzz(15);
      // Une erreur : on rappelle le trait attendu et on montre où il commence
      const n = me.names[strokeNum];
      showStart(me, strokeNum);
      setMsg(`<span class="wr-oops">${tx('Pas tout à fait.')}</span> ${n ? tx('Ce trait est un {nom} : {sens}.', { nom: `<b class="hz wr-name">${hz(n.zh)}</b> <span class="wr-py">${n.py}</span>`, sens: n.fr }) : ''} ${mistakesOnStroke >= 2 ? tx('Partez du point rouge.') : ''}`);
      onProgress?.(me);
    },
    onComplete: ({ totalMistakes }) => {
      if (me.run !== run) return;
      me.mode = 'fini';
      me.mistakes = totalMistakes;
      clearOverlay(me);
      renderDots(me, me.names.length);
      if (!outline) me.writer.showOutline();
      const n = me.names.length;
      setMsg(totalMistakes
        ? `${tx('Terminé : {n} trait|Terminé : {n} traits', { n })}, ${tx('{n} erreur.|{n} erreurs.', { n: totalMistakes })}`
        : `${tx('<b>Parfait :</b> le trait sans erreur !|<b>Parfait :</b> les {n} traits sans erreur !', { n })} ${hz('太棒了')}！`);
      onDone?.({ mistakes: totalMistakes, hints: me.hints });
    },
  });
}

// Indice : le trait attendu se dessine en rouge, avec une flèche dans le bon sens. Renvoie le nombre d'indices.
export function hintStroke() {
  const me = current;
  if (!me || (me.mode !== 'guide' && me.mode !== 'memoire')) return 0;
  me.hints++;
  showPath(me, me.idx);
  me.writer.highlightStroke(me.idx).catch?.(() => {});
  const n = me.names[me.idx];
  setMsg(`${strokeLine(me, me.idx, '')}${n ? `<br><span class="small">${tx('Suivez la flèche, du point rouge vers la pointe.')}</span>` : ''}`);
  return me.hints;
}

// Petit éclair vert (trait réussi) ou secousse rouge (erreur)
function flash(me, kind) {
  const box = me.el.querySelector('.writer-box');
  if (!box) return;
  box.classList.remove('wr-ok', 'wr-ko');
  void box.offsetWidth;
  box.classList.add(kind === 'ok' ? 'wr-ok' : 'wr-ko');
}

// Les étoiles d'un tracé : 3 sans erreur ni indice, 2 avec peu d'erreurs, 1 sinon
export function traceStars(mistakes, hints, strokes) {
  if (!mistakes && !hints) return 3;
  return mistakes + hints * 2 <= Math.max(2, Math.round(strokes / 3)) ? 2 : 1;
}
export const starsHTML = n => `<span class="stars" aria-label="${tx('{n} étoile sur 3|{n} étoiles sur 3', { n })}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;

/* ---------- Fiche d'un mot : « À moi ! » ---------- */

export function practice() {
  const me = current;
  if (!me) return;
  me.el.classList.add('practising');
  traceQuiz({
    onDone: ({ mistakes, hints }) => {
      me.el.classList.remove('practising');
      const factor = [1, 0.6, 0.35, 0.2][Math.min(hints, 3)];
      reward('trace', { perfect: mistakes === 0 && !hints, factor });
      const stars = traceStars(mistakes, hints, me.names.length);
      setMsg(`${starsHTML(stars)} ${mistakes === 0 ? tx('Parfait, sans aucune erreur ! 太棒了！') : `${tx('Terminé !')} ${tx('{n} erreur.|{n} erreurs.', { n: mistakes })}`}${hints ? ` · ${tx('{n} indice|{n} indices', { n: hints })}` : ''}`);
      if (mistakes === 0 && !hints) toast(tx('Bravo !'));
    },
  });
}

// Actions des boutons du tracé dans une fiche
export const writerActions = {
  'writer-hint'() {
    const n = hintStroke();
    if (n) toast(tx('Indice : l’XP de ce tracé baisse de {n} %.', { n: Math.round((1 - [1, 0.6, 0.35, 0.2][Math.min(n, 3)]) * 100) }));
  },
};

export function writerHTML(id) {
  return `<div class="writer" id="${id}">
    <div class="writer-box">${GRID}<div class="writer-target"></div></div>
    <div class="writer-dots" aria-hidden="true"></div>
    <p class="writer-msg small" aria-live="polite"></p>
  </div>`;
}
