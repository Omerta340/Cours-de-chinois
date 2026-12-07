// « Histoire et légendes » (Explorer) : la frise de l'histoire de la Chine, les grands mythes et les superstitions,
// avec leurs vignettes peintes.
import { HISTOIRE, MYTHES, ERAS } from '../recits.js';
import { SUPERSTITIONS, SUP_GROUPS } from '../superstitions.js';
import { REGIONS, PLATS } from '../cuisine.js';
import { esc, hz, state, rerender, icon, pinyinHTML, closeSheet, sayBtn } from '../core.js';
import { tx } from '../i18n.js';

const img = (id, cls) => `<img class="${cls}" src="art/recits/${id}.webp" alt="" loading="lazy" decoding="async">`;
// Texte français où les caractères chinois suivent le réglage simplifié / traditionnel
const txt = s => esc(s).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${hz(run)}</span>`);

const head = (back, small, title, zh) => `
  <div class="lesson-head">
    <button class="ghost-x" data-act="${back}" aria-label="${tx('Retour')}">${icon('back')}</button>
    <div><small class="muted">${small}</small><h2>${title} <span class="hz-inline">${hz(zh)}</span></h2></div>
  </div>`;

// Précédent / suivant en bas d'une fiche
function navHTML(list, i, act) {
  const prev = list[i - 1], next = list[i + 1];
  return `
    <div class="recit-nav">
      ${prev ? `<button class="recit-step" data-act="${act}" data-id="${prev.id}">${img(prev.id, 'recit-mini')}<span><small>${tx('Précédent')}</small><b>${esc(prev.fr)}</b></span></button>` : '<span></span>'}
      ${next ? `<button class="recit-step next" data-act="${act}" data-id="${next.id}"><span><small>${tx('Suivant')}</small><b>${esc(next.fr)}</b></span>${img(next.id, 'recit-mini')}</button>` : '<span></span>'}
    </div>`;
}

function heroHTML(e, eyebrow, say = '') {
  return `
    <div class="card recit-hero">
      ${img(e.id, 'recit-img')}
      <div class="recit-hero-txt">
        <p class="eyebrow">${esc(eyebrow)}</p>
        <div class="recit-zh"><span class="hz">${hz(e.hz, e.py)}</span></div>
        <div class="recit-py">${pinyinHTML(e.py)}${say}</div>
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
    ${head('hist-quit', tx('Histoire et légendes'), tx('Histoire de la Chine'), '中国历史')}
    <p class="recit-intro">${tx('Plus de quatre mille ans d’histoire en {n} étapes, des premiers villages à la Chine d’aujourd’hui. Touchez une période pour lire sa fiche.', { n: HISTOIRE.length })}</p>
    <ol class="frise">${items}</ol>`;
}

function ficheHTML(id) {
  const i = HISTOIRE.findIndex(e => e.id === id);
  const e = HISTOIRE[i];
  return `
    ${head('hist-list', tx('Histoire de la Chine'), esc(e.fr), e.hz)}
    ${heroHTML(e, e.dates)}
    <div class="card recit-text">${e.text.map(p => `<p>${txt(p)}</p>`).join('')}</div>
    <div class="card recit-retenir">
      <h3><span class="set-seal" aria-hidden="true">${hz('记')}</span> ${tx('À retenir')}</h3>
      <ul>${e.retenir.map(r => `<li>${txt(r)}</li>`).join('')}</ul>
    </div>
    ${navHTML(HISTOIRE, i, 'hist-open')}`;
}

/* ---------- Mythologie ---------- */

function mythesHTML() {
  return `
    ${head('hist-quit', tx('Histoire et légendes'), tx('Mythologie'), '神话')}
    <p class="recit-intro">${tx('Les mythes chinois racontent la naissance du monde, expliquent les fêtes et ont donné de nombreuses expressions. Touchez un récit pour le lire.')}</p>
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
    ${head('myth-list', tx('Mythologie'), esc(m.fr), m.hz)}
    ${heroHTML(m, tx('Mythe chinois'))}
    <div class="card recit-text recit-conte">${m.text.map(p => `<p>${txt(p)}</p>`).join('')}</div>
    <div class="card recit-retenir">
      <h3><span class="set-seal" aria-hidden="true">${hz('今')}</span> ${tx('Aujourd’hui encore')}</h3>
      <p>${txt(m.today)}</p>
    </div>
    ${navHTML(MYTHES, i, 'myth-open')}`;
}

/* ---------- Superstitions ---------- */

// 吉 : porte-bonheur ; 忌 : à éviter
const KIND = { j: ['吉', tx('Porte-bonheur')], t: ['忌', tx('À éviter')], jt: ['吉忌', tx('Porte-bonheur ou malheur')] };
const badge = k => `<span class="sup-badge ${k}" aria-label="${KIND[k][1]}">${[...KIND[k][0]].map(c => `<i>${hz(c)}</i>`).join('')}</span>`;

function superstitionsHTML() {
  const groups = SUP_GROUPS.map(g => `
    <h3 class="sup-group"><span class="hz">${hz(g.hz)}</span> ${esc(g.fr)}</h3>
    <div class="mythe-grid">${SUPERSTITIONS.filter(e => e.group === g.id).map(e => `
      <button class="mythe-tile sup-tile" data-act="sup-open" data-id="${e.id}">
        ${badge(e.kind)}
        ${img(e.id, 'mythe-img')}
        <b>${esc(e.fr)}</b>
        <small><span class="hz">${hz(e.hz)}</span></small>
      </button>`).join('')}
    </div>`).join('');
  return `
    ${head('hist-quit', tx('Histoire et légendes'), tx('Superstitions chinoises'), '吉凶')}
    <p class="recit-intro">${tx('En Chine, beaucoup de croyances naissent de la langue : deux mots qui se prononcent presque pareil partagent la chance… ou le malheur. Les connaître, c’est apprendre du vocabulaire et éviter quelques maladresses en voyage.')}</p>
    <p class="sup-legend small">${badge('j')} ${tx('porte-bonheur')} ${badge('t')} ${tx('à éviter')}</p>
    ${groups}`;
}

// Le jeu de sons : deux mots presque identiques à l'oreille
function sonsHTML(e) {
  if (!e.sons) return '';
  const word = ([h, py, fr]) => `
    <span class="sup-word">
      <span class="hz">${hz(h, py)}</span>
      ${pinyinHTML(py)}
      <small>${esc(fr)}</small>
      ${sayBtn(h, tx('Écouter {hz}', { hz: h }))}
    </span>`;
  return `
    <div class="card sup-sons">
      <h3><span class="set-seal" aria-hidden="true">${hz('音')}</span> ${tx('Le jeu de sons')}</h3>
      <div class="sup-pair">${word(e.sons[0])}<span class="sup-eq" aria-label="${tx('se prononce presque comme')}">≈</span>${word(e.sons[1])}</div>
    </div>`;
}

function superstitionHTML(id) {
  const i = SUPERSTITIONS.findIndex(e => e.id === id);
  const e = SUPERSTITIONS[i];
  const g = SUP_GROUPS.find(x => x.id === e.group);
  return `
    ${head('sup-list', tx('Superstitions chinoises'), esc(e.fr), e.hz)}
    ${heroHTML(e, `${g.fr} · ${KIND[e.kind][1]}`)}
    ${sonsHTML(e)}
    <div class="card recit-text">${e.text.map(p => `<p>${txt(p)}</p>`).join('')}</div>
    <div class="card recit-retenir">
      <h3><span class="set-seal" aria-hidden="true">${hz('行')}</span> ${tx('En pratique')}</h3>
      <p>${txt(e.conseil)}</p>
    </div>
    ${navHTML(SUPERSTITIONS, i, 'sup-open')}`;
}

/* ---------- Cuisine chinoise ---------- */

function cuisineHTML() {
  const groups = REGIONS.map(r => `
    <h3 class="sup-group"><span class="hz">${hz(r.hz)}</span> ${esc(r.fr)}</h3>
    <p class="cui-line small muted">${esc(r.line)}</p>
    <div class="mythe-grid">${PLATS.filter(p => p.region === r.id).map(p => `
      <button class="mythe-tile" data-act="cui-open" data-id="${p.id}">
        ${img(p.id, 'mythe-img')}
        <b>${esc(p.fr)}</b>
        <small><span class="hz">${hz(p.hz)}</span></small>
      </button>`).join('')}
    </div>`).join('');
  return `
    ${head('hist-quit', tx('Culture'), tx('Cuisine chinoise'), '中国菜')}
    <p class="recit-intro">${txt(tx('La Chine compte huit grandes cuisines régionales (八大菜系), et bien d’autres saveurs locales. Voici trois plats typiques de douze régions, avec leur histoire et leur recette pour deux personnes.'))}</p>
    ${groups}`;
}

function platHTML(id) {
  const i = PLATS.findIndex(p => p.id === id);
  const p = PLATS[i];
  const r = REGIONS.find(x => x.id === p.region);
  const ingr = p.ingr.map(([q, n, h, py]) => `
    <li><b>${esc(q)}</b><span class="cui-n"><span>${esc(n)}</span>${h ? `<span class="cui-zh"><span class="hz">${hz(h, py)}</span> ${pinyinHTML(py)} ${sayBtn(h, tx('Écouter {hz}', { hz: h }))}</span>` : ''}</span></li>`).join('');
  return `
    ${head('cui-list', tx('Cuisine chinoise'), esc(p.fr), p.hz)}
    ${heroHTML(p, `${r.fr} · ${r.hz}`, sayBtn(p.hz, tx('Écouter {hz}', { hz: p.hz })))}
    <div class="card recit-text">${p.text.map(t => `<p>${txt(t)}</p>`).join('')}</div>
    <div class="card cui-card">
      <h3><span class="set-seal" aria-hidden="true">${hz('料')}</span> ${tx('Ingrédients pour 2 personnes')}</h3>
      <ul class="cui-ingr">${ingr}</ul>
    </div>
    <div class="card cui-card">
      <h3><span class="set-seal" aria-hidden="true">${hz('做')}</span> ${tx('Préparation')}</h3>
      <ol class="cui-steps">${p.steps.map(t => `<li>${txt(t)}</li>`).join('')}</ol>
    </div>
    ${navHTML(PLATS, i, 'cui-open')}`;
}

/* ---------- Page et actions ---------- */

export function viewRecits() {
  const { sec, id } = state.hist;
  if (sec === 'mythes') return id && MYTHES.some(m => m.id === id) ? mytheHTML(id) : mythesHTML();
  if (sec === 'cuisine') return id && PLATS.some(p => p.id === id) ? platHTML(id) : cuisineHTML();
  if (sec === 'superstitions') return id && SUPERSTITIONS.some(e => e.id === id) ? superstitionHTML(id) : superstitionsHTML();
  return id && HISTOIRE.some(e => e.id === id) ? ficheHTML(id) : friseHTML();
}

const show = (sec, id = null) => { state.hist = { sec, id }; state.pageTab = 'explorer'; rerender(false); window.scrollTo(0, 0); };

export const recitsActions = {
  'hist-open'(el) { show('histoire', el.dataset.id); },
  'hist-list'() { show('histoire'); },
  'myth-open'(el) { show('mythes', el.dataset.id); },
  'myth-list'() { show('mythes'); },
  'sup-open'(el) { show('superstitions', el.dataset.id); },
  'sup-list'() { show('superstitions'); },
  'cui-open'(el) { show('cuisine', el.dataset.id); },
  'cui-list'() { show('cuisine'); },
  'hist-quit'() { state.hist = null; rerender(false); window.scrollTo(0, 0); },
  // Depuis la carte de la série : ouvrir une période de la frise, un mythe ou un plat dans Explorer
  'hist-goto'(el) {
    closeSheet();
    state.tab = 'explorer'; state.rp = null; state.ev = null;
    show(el.dataset.sec, el.dataset.id);
  },
};
