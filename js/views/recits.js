// « Histoire et légendes » (Explorer) : la frise de l'histoire de la Chine, les grands mythes et les superstitions,
// avec leurs vignettes peintes.
import { HISTOIRE, MYTHES, ERAS } from '../recits.js';
import { SUPERSTITIONS, SUP_GROUPS } from '../superstitions.js';
import { REGIONS, PLATS, CUISINE_HIST, TABLE, TABLE_PHRASES, FETE_PLATS, VERBES } from '../cuisine.js';
import { FETES } from '../fetes.js';
import { esc, hz, state, rerender, icon, pinyinHTML, closeSheet, openSheet, sayBtn, load, save } from '../core.js';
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

// Carnet du gourmet : les plats goûtés
const tasted = new Set(load('gourmet', []));
const say = h => sayBtn(h, tx('Écouter {hz}', { hz: h }));
// Une ligne de vocabulaire : caractères, pinyin et sens, puis une précision
const wordLi = ([h, py, fr], more = '') => `
  <li><span class="hz cui-big">${hz(h, py)}</span><span class="cui-w"><span>${pinyinHTML(py)} · <b>${esc(fr)}</b></span>${more}</span>${say(h)}</li>`;

function cuisineHTML() {
  const groups = REGIONS.map(r => `
    <h3 class="sup-group"><span class="hz">${hz(r.hz)}</span> ${esc(r.fr)}</h3>
    <p class="cui-line small muted">${esc(r.line)}</p>
    <div class="mythe-grid">${PLATS.filter(p => p.region === r.id).map(p => `
      <button class="mythe-tile" data-act="cui-open" data-id="${p.id}">
        ${img(p.id, 'mythe-img')}
        ${tasted.has(p.id) ? `<span class="cui-tick" title="${tx('Goûté')}">${icon('check')}</span>` : ''}
        <b>${esc(p.fr)}</b>
        <small><span class="hz">${hz(p.hz)}</span></small>
      </button>`).join('')}
    </div>`).join('');
  const page = (id, seal, title, line) => `
    <button class="set-entry" data-act="cui-page" data-id="${id}">
      <span class="set-seal" aria-hidden="true">${hz(seal)}</span>
      <span class="set-text"><b>${title}</b><small>${line}</small></span>
      ${icon('play')}
    </button>`;
  const fete = id => FETES.find(f => f.id === id);
  return `
    ${head('hist-quit', tx('Culture'), tx('Cuisine chinoise'), '中国菜')}
    <p class="recit-intro">${txt(tx('La Chine compte huit grandes cuisines régionales (八大菜系), et bien d’autres saveurs locales. Voici trois plats typiques de douze régions, avec leur histoire et leur recette pour deux personnes.'))}</p>
    <nav class="cui-pages">
      ${page('histoire', '史', tx('Histoire de la cuisine chinoise'), tx('Du millet au piment : dix mille ans dans un bol'))}
      ${page('table', '茶', tx('Thé et bonnes manières'), tx('Servir le thé, les baguettes, trinquer, payer'))}
    </nav>
    <p class="cui-carnet"><span class="set-seal" aria-hidden="true">${hz('食')}</span><span>${tx('Carnet du gourmet : <b>{k}</b> / {n} plats goûtés', { k: tasted.size, n: PLATS.length })}</span></p>
    ${groups}
    <h3 class="sup-group"><span class="hz">${hz('节')}</span> ${tx('Les plats des fêtes')}</h3>
    <div class="card cui-card"><ul class="cui-words">${FETE_PLATS.map(f => wordLi(f.w, `
      <small class="cui-fete"><span class="hz">${hz(fete(f.fete).hz)}</span> ${esc(fete(f.fete).fr)}</small><small>${txt(f.why)}</small>`)).join('')}</ul></div>
    <h3 class="sup-group"><span class="hz">${hz('做')}</span> ${tx('Les verbes de la cuisine')}</h3>
    <div class="card cui-card"><ul class="cui-words">${VERBES.map(v => wordLi(v.v, `
      <small class="cui-ex">${v.plat ? `<button class="link" data-act="cui-open" data-id="${v.plat}">` : '<span>'}<span class="hz">${hz(v.ex[0], v.ex[1])}</span> ${pinyinHTML(v.ex[1])} · ${esc(v.ex[2])}${v.plat ? '</button>' : '</span>'}</small>`)).join('')}</ul></div>`;
}

function cuisineHistHTML() {
  return `
    ${head('cui-list', tx('Cuisine chinoise'), tx('Histoire de la cuisine chinoise'), '饮食史')}
    <p class="recit-intro">${tx('Dix mille ans d’histoire dans un bol de riz : comment la cuisine chinoise est devenue ce qu’elle est.')}</p>
    ${CUISINE_HIST.map(([seal, dates, title, text]) => `
      <div class="card recit-text cui-era">
        <h3><span class="set-seal" aria-hidden="true">${hz(seal)}</span><span><small class="frise-date">${esc(dates)}</small>${esc(title)}</span></h3>
        <p>${txt(text)}</p>
      </div>`).join('')}`;
}

function tableHTML() {
  return `
    ${head('cui-list', tx('Cuisine chinoise'), tx('Thé et bonnes manières'), '茶与礼')}
    ${TABLE.map(([seal, title, paras]) => `
      <div class="card recit-text cui-era">
        <h3><span class="set-seal" aria-hidden="true">${hz(seal)}</span><span>${esc(title)}</span></h3>
        ${paras.map(p => `<p>${txt(p)}</p>`).join('')}
      </div>`).join('')}
    <h3 class="sup-group"><span class="hz">${hz('说')}</span> ${tx('Phrases utiles à table')}</h3>
    <div class="card cui-card"><ul class="cui-words">${TABLE_PHRASES.map(p => wordLi(p)).join('')}</ul></div>`;
}

function platHTML(id) {
  const i = PLATS.findIndex(p => p.id === id);
  const p = PLATS[i];
  const r = REGIONS.find(x => x.id === p.region);
  const ingr = p.ingr.map(([q, n, h, py]) => `
    <li><b>${esc(q)}</b><span class="cui-n"><span>${esc(n)}</span>${h ? `<span class="cui-zh"><span class="hz">${hz(h, py)}</span> ${pinyinHTML(py)} ${say(h)}</span>` : ''}</span></li>`).join('');
  const done = tasted.has(p.id);
  return `
    ${head('cui-list', tx('Cuisine chinoise'), esc(p.fr), p.hz)}
    ${heroHTML(p, `${r.fr} · ${r.hz}`, say(p.hz))}
    <div class="cui-actions">
      <button class="btn" data-act="cui-cook" data-id="${p.id}">${icon('play')} ${tx('Je cuisine')}</button>
      <button class="btn ghost" data-act="cui-courses" data-id="${p.id}">${icon('cards')} ${tx('Liste de courses')}</button>
      <button class="btn ghost ${done ? 'on' : ''}" data-act="cui-taste" data-id="${p.id}" aria-pressed="${done}">${icon('check')} ${done ? tx('Goûté !') : tx('J’ai goûté ce plat')}</button>
    </div>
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

// Mode « Je cuisine » : les ingrédients à réunir, puis une étape par écran, en grand
function cookHTML(p) {
  const k = state.hist.cook, n = p.steps.length;
  const body = k === 0
    ? `<ul class="cook-ingr">${p.ingr.map(([q, nom, h]) => `<li><b>${esc(q)}</b> ${esc(nom)}${h ? ` <span class="hz">${hz(h)}</span>` : ''}</li>`).join('')}</ul>`
    : k <= n ? `<p class="cook-step">${txt(p.steps[k - 1])}</p>`
    : `<p class="cook-step">${tx('C’est prêt ! On dit : <span class="hz">{hz}</span> (màn man chī), « mangez tranquillement ».', { hz: hz('慢慢吃') })}</p>
      <div class="row-center">
        ${tasted.has(p.id) ? `<span class="pass">${icon('check')} ${tx('Dans votre carnet du gourmet')}</span>` : `<button class="btn" data-act="cui-taste" data-id="${p.id}">${icon('check')} ${tx('J’ai goûté ce plat')}</button>`}
      </div>`;
  return `
    ${head('cui-cook-quit', tx('Je cuisine'), esc(p.fr), p.hz)}
    <div class="cook-bar" aria-hidden="true"><i style="width:${Math.round(k / (n + 1) * 100)}%"></i></div>
    <div class="card cook-card">
      <p class="eyebrow">${k === 0 ? tx('Rassemblez les ingrédients') : k <= n ? tx('Étape {k} sur {n}', { k, n }) : tx('Bon appétit !')}</p>
      ${body}
    </div>
    <div class="cook-nav">
      <button class="btn ghost" data-act="cui-step" data-d="-1" ${k === 0 ? 'disabled' : ''}>${tx('Précédent')}</button>
      ${k <= n ? `<button class="btn" data-act="cui-step" data-d="1">${k === n ? tx('C’est prêt !') : tx('Suivant')}</button>`
        : `<button class="btn" data-act="cui-cook-quit">${tx('Retour à la recette')}</button>`}
    </div>`;
}

// Liste de courses en chinois, à montrer au marché
function openCourses(p) {
  const seen = new Set();
  const items = p.ingr.filter(([, , h]) => h && !seen.has(h) && seen.add(h));
  openSheet(`
    <div class="sheet-body cui-courses">
      <p class="eyebrow">${tx('Liste de courses')} · <span class="hz">${hz('购物单')}</span></p>
      <h2>${esc(p.fr)}</h2>
      <p class="small muted">${tx('Montrez cette liste au marché ou au supermarché.')}</p>
      <ul class="cui-shop">${items.map(([q, n, h, py]) => `
        <li><span class="hz">${hz(h, py)}</span><span><small>${pinyinHTML(py)}</small><b>${esc(n)}</b> <small>· ${esc(q)}</small></span>${say(h)}</li>`).join('')}</ul>
      <p class="cui-ask"><span class="hz">${hz('我要买这些。', 'wo3|yao4|mai3|zhe4 xie1.')}</span> ${say('我要买这些。')}<small>${tx('Je voudrais acheter tout ça.')}</small></p>
    </div>`);
}

/* ---------- Page et actions ---------- */

export function viewRecits() {
  const { sec, id } = state.hist;
  if (sec === 'mythes') return id && MYTHES.some(m => m.id === id) ? mytheHTML(id) : mythesHTML();
  if (sec === 'cuisine') {
    if (id === 'histoire') return cuisineHistHTML();
    if (id === 'table') return tableHTML();
    const p = PLATS.find(x => x.id === id);
    return p ? (state.hist.cook >= 0 ? cookHTML(p) : platHTML(id)) : cuisineHTML();
  }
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
  'cui-page'(el) { show('cuisine', el.dataset.id); },
  'cui-taste'(el) {
    const id = el.dataset.id;
    if (tasted.has(id)) tasted.delete(id); else tasted.add(id);
    save('gourmet', [...tasted]);
    rerender(false);
  },
  'cui-courses'(el) { openCourses(PLATS.find(p => p.id === el.dataset.id)); },
  'cui-cook'() { state.hist.cook = 0; rerender(false); window.scrollTo(0, 0); },
  'cui-step'(el) { state.hist.cook = Math.max(0, state.hist.cook + Number(el.dataset.d)); rerender(false); window.scrollTo(0, 0); },
  'cui-cook-quit'() { delete state.hist.cook; rerender(false); window.scrollTo(0, 0); },
  'hist-quit'() { state.hist = null; rerender(false); window.scrollTo(0, 0); },
  // Depuis la carte de la série : ouvrir une période de la frise, un mythe ou un plat dans Explorer
  'hist-goto'(el) {
    closeSheet();
    state.tab = 'explorer'; state.rp = null; state.ev = null;
    show(el.dataset.sec, el.dataset.id);
  },
};
