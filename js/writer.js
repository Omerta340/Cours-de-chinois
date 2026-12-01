// Ordre des traits : animation et entraînement au tracé (bibliothèque Hanzi Writer).
import { showHz, toast } from './core.js';
import { reward } from './game.js';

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

const charDataLoader = (ch, onLoad, onError) => {
  fetch(`strokes/${encodeURIComponent(ch)}.json`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(onLoad)
    .catch(onError);
};

// Grille d'écriture traditionnelle 米字格
export const GRID = `<svg class="mi-grid" viewBox="0 0 100 100" aria-hidden="true">
  <rect x="1" y="1" width="98" height="98" rx="2"/>
  <path d="M1 50H99M50 1V99M1 1L99 99M99 1L1 99"/></svg>`;

let current = null;

function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

// Monte un tracé dans l'élément #id pour le caractère ch
export async function mountWriter(id, ch) {
  const el = document.getElementById(id);
  if (!el) return null;
  let HW;
  try { HW = await loadLib(); } catch { el.querySelector('.writer-msg')?.replaceChildren('Impossible de charger le tracé.'); return null; }
  el.querySelector('.writer-target').innerHTML = '';
  const size = el.querySelector('.writer-box').clientWidth || 240;
  const target = showHz(ch);
  current = HW.create(el.querySelector('.writer-target'), target, {
    width: size, height: size, padding: 12,
    showOutline: true,
    strokeColor: css('--ink') || '#221c17',
    radicalColor: css('--accent') || '#c23b22',
    outlineColor: css('--line') || '#e6dccb',
    drawingColor: css('--accent') || '#c23b22',
    highlightColor: css('--t3') || '#2a9256',
    strokeAnimationSpeed: 1.1,
    delayBetweenStrokes: 220,
    charDataLoader,
    onLoadCharDataError: () => {
      const msg = el.querySelector('.writer-msg');
      if (msg) msg.textContent = 'Tracé indisponible pour ce caractère.';
    },
  });
  return current;
}

export function animate() {
  if (!current) return;
  setMsg('');
  current.animateCharacter();
}

export function practice() {
  if (!current) return;
  setMsg('Tracez chaque trait dans l’ordre, avec le doigt.');
  current.quiz({
    showHintAfterMisses: 2,
    onComplete: ({ totalMistakes }) => {
      reward('trace', { perfect: totalMistakes === 0 });
      setMsg(totalMistakes === 0 ? 'Parfait, sans aucune erreur ! 太棒了！' : `Terminé ! ${totalMistakes} erreur${totalMistakes > 1 ? 's' : ''}.`);
      if (totalMistakes === 0) toast('Bravo !');
    },
  });
}

// Tracé noté dans la série : onDone(nombre d'erreurs) à la fin
export function traceQuiz(onDone) {
  if (!current) return;
  current.quiz({ showHintAfterMisses: 2, onComplete: ({ totalMistakes }) => onDone(totalMistakes) });
}

function setMsg(t) {
  const m = document.querySelector('.writer .writer-msg');
  if (m) m.textContent = t;
}

export function writerHTML(id) {
  return `<div class="writer" id="${id}"><div class="writer-box">${GRID}<div class="writer-target"></div></div><p class="writer-msg muted small"></p></div>`;
}
