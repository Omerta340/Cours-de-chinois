// « Histoire et légendes » (Explorer) : la frise de l'histoire de la Chine et les grands mythes, avec leurs vignettes peintes.
import { HISTOIRE, MYTHES, ERAS } from '../recits.js';
import { esc, hz, state, rerender, icon, pinyinHTML, closeSheet } from '../core.js';

const img = (id, cls) => `<img class="${cls}" src="art/recits/${id}.webp" alt="" loading="lazy" decoding="async">`;
// Texte français où les caractères chinois suivent le réglage simplifié / traditionnel
const txt = s => esc(s).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${hz(run)}</span>`);

const head = (back, small, title, zh) => `
  <div class="lesson-head">
    <button class="ghost-x" data-act="${back}" aria-label="Retour">${icon('back')}</button>
    <div><small class="muted">${small}</small><h2>${title} <span class="hz-inline">${hz(zh)}</span></h2></div>
  </div>`;

// Précédent / suivant en bas d'une fiche
function navHTML(list, i, act) {
  const prev = list[i - 1], next = list[i + 1];
  return `
    <div class="recit-nav">
      ${prev ? `<button class="recit-step" data-act="${act}" data-id="${prev.id}">${img(prev.id, 'recit-mini')}<span><small>Précédent</small><b>${esc(prev.fr)}</b></span></button>` : '<span></span>'}
      ${next ? `<button class="recit-step next" data-act="${act}" data-id="${next.id}"><span><small>Suivant</small><b>${esc(next.fr)}</b></span>${img(next.id, 'recit-mini')}</button>` : '<span></span>'}
    </div>`;
}

function heroHTML(e, eyebrow) {
  return `
    <div class="card recit-hero">
      ${img(e.id, 'recit-img')}
      <div class="recit-hero-txt">
        <p class="eyebrow">${esc(eyebrow)}</p>
        <div class="recit-zh"><span class="hz">${hz(e.hz, e.py)}</span></div>
        <div class="recit-py">${pinyinHTML(e.py)}</div>
        <p class="recit-line">${esc(e.line)}</p>
      </div>
    </div>`;
}

/* ---------- Histoire : la frise ---------- */

function friseHTML() {
  let era = '';
  const items = HISTOIRE.map(e => {
    const sep = e.era !== era ? `<li class="frise-era"><span>${ERAS[e.era]}</span></li>` : '';
    era = e.era;
    return `${sep}
      <li><button class="frise-item" data-act="hist-open" data-id="${e.id}">
        <span class="frise-dot" aria-hidden="true"></span>
        ${img(e.id, 'frise-img')}
        <span class="frise-txt"><small class="frise-date">${esc(e.dates)}</small><b><span class="hz">${hz(e.hz)}</span> ${esc(e.fr)}</b><small>${esc(e.line)}</small></span>
        ${icon('play')}
      </button></li>`;
  }).join('');
  return `
    ${head('hist-quit', 'Histoire et légendes', 'Histoire de la Chine', '中国历史')}
    <p class="recit-intro">Plus de quatre mille ans d’histoire en ${HISTOIRE.length} étapes, des premiers villages à la Chine d’aujourd’hui. Touchez une période pour lire sa fiche.</p>
    <ol class="frise">${items}</ol>`;
}

function ficheHTML(id) {
  const i = HISTOIRE.findIndex(e => e.id === id);
  const e = HISTOIRE[i];
  return `
    ${head('hist-list', 'Histoire de la Chine', esc(e.fr), e.hz)}
    ${heroHTML(e, e.dates)}
    <div class="card recit-text">${e.text.map(p => `<p>${txt(p)}</p>`).join('')}</div>
    <div class="card recit-retenir">
      <h3><span class="set-seal" aria-hidden="true">${hz('记')}</span> À retenir</h3>
      <ul>${e.retenir.map(r => `<li>${txt(r)}</li>`).join('')}</ul>
    </div>
    ${navHTML(HISTOIRE, i, 'hist-open')}`;
}

/* ---------- Mythologie ---------- */

function mythesHTML() {
  return `
    ${head('hist-quit', 'Histoire et légendes', 'Mythologie', '神话')}
    <p class="recit-intro">Les mythes chinois racontent la naissance du monde, expliquent les fêtes et ont donné de nombreuses expressions. Touchez un récit pour le lire.</p>
    <div class="mythe-grid">${MYTHES.map(m => `
      <button class="mythe-tile" data-act="myth-open" data-id="${m.id}">
        ${img(m.id, 'mythe-img')}
        <b>${esc(m.fr)}</b>
        <small><span class="hz">${hz(m.hz)}</span></small>
      </button>`).join('')}
    </div>`;
}

function mytheHTML(id) {
  const i = MYTHES.findIndex(m => m.id === id);
  const m = MYTHES[i];
  return `
    ${head('myth-list', 'Mythologie', esc(m.fr), m.hz)}
    ${heroHTML(m, 'Mythe chinois')}
    <div class="card recit-text recit-conte">${m.text.map(p => `<p>${txt(p)}</p>`).join('')}</div>
    <div class="card recit-retenir">
      <h3><span class="set-seal" aria-hidden="true">${hz('今')}</span> Aujourd’hui encore</h3>
      <p>${txt(m.today)}</p>
    </div>
    ${navHTML(MYTHES, i, 'myth-open')}`;
}

/* ---------- Page et actions ---------- */

export function viewRecits() {
  const { sec, id } = state.hist;
  if (sec === 'mythes') return id && MYTHES.some(m => m.id === id) ? mytheHTML(id) : mythesHTML();
  return id && HISTOIRE.some(e => e.id === id) ? ficheHTML(id) : friseHTML();
}

const show = (sec, id = null) => { state.hist = { sec, id }; state.pageTab = 'explorer'; rerender(false); window.scrollTo(0, 0); };

export const recitsActions = {
  'hist-open'(el) { show('histoire', el.dataset.id); },
  'hist-list'() { show('histoire'); },
  'myth-open'(el) { show('mythes', el.dataset.id); },
  'myth-list'() { show('mythes'); },
  'hist-quit'() { state.hist = null; rerender(false); window.scrollTo(0, 0); },
  // Depuis la carte de la série : ouvrir une période de la frise ou un mythe dans Explorer
  'hist-goto'(el) {
    closeSheet();
    state.tab = 'explorer'; state.rp = null; state.ev = null;
    show(el.dataset.sec === 'mythes' ? 'mythes' : 'histoire', el.dataset.id);
  },
};
