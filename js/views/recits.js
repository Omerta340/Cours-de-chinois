// « Histoire et légendes » (Découvrir) : la frise de l'histoire de la Chine, les grands mythes et les superstitions,
// avec leurs vignettes peintes.
import { HISTOIRE, MYTHES, ERAS } from '../recits.js';
import { SUPERSTITIONS, SUP_GROUPS } from '../superstitions.js';
import { REGIONS, PLATS } from '../cuisine.js';
import { CUISINE_HIST, TABLE, TABLE_PHRASES, FETE_PLATS, VERBES, qty } from '../cuisine-recettes.js';
import { WORDS } from '../data.js';
import { addToReview, isSeen } from '../store.js';
import { refreshUnlocks, progressChallenge } from '../game.js';
import { cuisineMapHTML, openCuisineMap, gourmetHTML } from './carte.js';
import { FETES } from '../fetes.js';
import { esc, hz, state, rerender, icon, pinyinHTML, closeSheet, openSheet, sayBtn, load, save, toast, glide } from '../core.js';
import { sfx } from '../fx.js';
import { recitVif } from '../art.js';
import { tx } from '../i18n.js';
import { pinBtn } from '../epingles.js';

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
      ${recitVif(e.id, 'recit-img')}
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

// Filtres de la liste : [id, sceau, nom, test]
const FILTRES = [
  ['piquant', '辣', tx('Piquant'), p => p.piment >= 2],
  ['doux', '淡', tx('Doux'), p => !p.piment],
  ['rapide', '快', tx('Rapide'), p => p.min <= 30],
  ['vege', '素', tx('Végétarien'), p => p.vege],
];
let filtre = null;
// Nombre de personnes choisi pour les recettes (les quantités sont écrites pour 2)
let parts = 2;

const tileHTML = p => `
  <button class="mythe-tile" data-act="cui-open" data-id="${p.id}">
    ${img(p.id, 'mythe-img')}
    ${tasted.has(p.id) ? `<span class="cui-tick" title="${tx('Goûté')}">${icon('check')}</span>` : ''}
    <b>${esc(p.fr)}</b>
    <small><span class="hz">${hz(p.hz)}</span></small>
  </button>`;

// La région servie sur la table, et de quel côté arrivent ses plats (-1, 1)
let region = null, sens = 1;
const platsDe = r => PLATS.filter(p => p.region === r.id);
const voisine = d => REGIONS[(REGIONS.indexOf(region) + d + REGIONS.length) % REGIONS.length];
const tableDe = () => `
    <div class="lieu lieu-restaurant" style="--sens:${sens}"><p class="cui-enseigne"><span class="hz">${hz(region.hz)}</span><b>${esc(region.fr)}</b></p>${platsDe(region).map(p => `<button data-act="cui-open" data-id="${p.id}">
      <img class="vie v-plat" src="art/plats/${p.id}.webp" alt="">${tasted.has(p.id) ? `<span class="cui-tick" title="${tx('Goûté')}">${icon('check')}</span>` : ''}<span class="lieu-nom"><b>${esc(p.fr)}</b></span></button>`).join('')}</div>
    <div class="cui-tour">${[-1, 1].map(d => `<button class="btn small ghost" data-act="cui-tourne" data-d="${d}" aria-label="${esc(voisine(d).fr)}">${icon(d < 0 ? 'back' : 'play')}</button>`).join(`<button class="btn small" data-act="cui-region" data-id="${region.id}">${tx('La cuisine de la région')}</button>`)}</div>
    <p class="small muted center">${esc(region.line)}</p>`;

function cuisineHTML() {
  region ||= REGIONS.find(r => platsDe(r).some(p => !tasted.has(p.id))) || REGIONS[0];
  const page = (id, seal, title, line) => `
    <button class="set-entry" data-act="cui-page" data-id="${id}">
      <span class="set-seal" aria-hidden="true">${hz(seal)}</span>
      <span class="set-text"><b>${title}</b><small>${line}</small></span>
      ${icon('play')}
    </button>`;
  return `
    ${head('hist-quit', tx('Culture'), tx('Cuisine chinoise'), '中国菜')}
    <p class="recit-intro">${txt(tx('La Chine compte huit grandes cuisines régionales (八大菜系), et bien d’autres saveurs locales. Voici trois plats typiques de seize régions, avec leur histoire et leur recette.'))}</p>
    ${cuisineMapHTML('cui-sert', region.id)}
    <p class="map-legend small">${tx('Touchez un sceau : ses trois plats arrivent sur la table. Il devient rouge vif quand vous les avez tous goûtés.')}</p>
    ${tableDe()}
    <nav class="cui-pages">
      ${page('carnet', '食', tx('Tous les plats'), tx('Carnet du gourmet : <b>{k}</b> / {n} plats goûtés', { k: PLATS.filter(p => tasted.has(p.id)).length, n: PLATS.length }).replace(/<\/?b>/g, ''))}
      ${page('histoire', '史', tx('Histoire de la cuisine chinoise'), tx('Du millet au piment : dix mille ans dans un bol'))}
      ${page('table', '茶', tx('Thé et bonnes manières'), tx('Servir le thé, les baguettes, trinquer, payer'))}
      ${page('plats-fetes', '节', tx('Les plats des fêtes'), tx('Raviolis, gâteaux de lune… et ce qu’ils veulent dire'))}
      ${page('verbes', '做', tx('Les verbes de la cuisine'), tx('Couper, sauter, cuire à la vapeur…'))}
    </nav>`;
}

// Tous les plats, une rangée par région, à trier
function carnetHTML() {
  const f = FILTRES.find(x => x[0] === filtre), shown = PLATS.filter(p => !f || f[3](p));
  return `
    ${head('cui-list', tx('Cuisine chinoise'), tx('Tous les plats'), '菜单')}
    ${gourmetHTML(false)}
    <div class="chips cui-filtres" role="group" aria-label="${tx('Filtrer les plats')}">
      <button class="chip ${f ? '' : 'on'}" data-act="cui-filtre" data-id="" aria-pressed="${!f}">${tx('Tous')} <small>${PLATS.length}</small></button>
      ${FILTRES.map(([id, seal, nom, ok]) => `<button class="chip ${filtre === id ? 'on' : ''}" data-act="cui-filtre" data-id="${id}" aria-pressed="${filtre === id}"><span class="hz">${hz(seal)}</span> ${nom} <small>${PLATS.filter(ok).length}</small></button>`).join('')}
    </div>
    ${REGIONS.map(r => {
      const plats = shown.filter(p => p.region === r.id);
      return plats.length ? `
    <h3 class="sup-group"><button class="cui-reg" data-act="cui-region" data-id="${r.id}"><span class="hz">${hz(r.hz)}</span> ${esc(r.fr)} <span class="cui-reg-more">›</span></button></h3>
    <div class="cui-rang">${plats.map(p => `<button data-act="cui-open" data-id="${p.id}"><img src="art/plats/${p.id}.webp" alt="" loading="lazy">${tasted.has(p.id) ? `<span class="cui-tick" title="${tx('Goûté')}">${icon('check')}</span>` : ''}<b>${esc(p.fr)}</b></button>`).join('')}</div>` : '';
    }).join('')}`;
}

function platsFetesHTML() {
  const fete = id => FETES.find(f => f.id === id);
  return `
    ${head('cui-list', tx('Cuisine chinoise'), tx('Les plats des fêtes'), '节日菜')}
    <div class="card cui-card"><ul class="cui-words">${FETE_PLATS.map(f => wordLi(f.w, `
      <small class="cui-fete"><span class="hz">${hz(fete(f.fete).hz)}</span> ${esc(fete(f.fete).fr)}</small><small>${txt(f.why)}</small>`)).join('')}</ul></div>`;
}

function verbesHTML() {
  return `
    ${head('cui-list', tx('Cuisine chinoise'), tx('Les verbes de la cuisine'), '做菜')}
    <div class="card cui-card"><ul class="cui-words">${VERBES.map(v => wordLi(v.v, `
      <small class="cui-ex">${v.plat ? `<button class="link" data-act="cui-open" data-id="${v.plat}">` : '<span>'}<span class="hz">${hz(v.ex[0], v.ex[1])}</span> ${pinyinHTML(v.ex[1])} · ${esc(v.ex[2])}${v.plat ? '</button>' : '</span>'}</small>`)).join('')}</ul></div>`;
}

// La région sur la petite carte, son goût, et les liens vers sa page et la carte de Chine
const regionCard = (r, more = '') => `
  <div class="card cui-region">
    ${cuisineMapHTML(null, r.id)}
    <div class="cui-region-txt">
      <p class="eyebrow">${tx('Le goût')}</p>
      <div class="cui-gout"><span class="hz">${hz(r.gout[0], r.gout[1])}</span>${say(r.gout[0])}</div>
      <div class="small">${pinyinHTML(r.gout[1])} · <b>${esc(r.gout[2])}</b></div>
      ${more}
      <button class="link" data-act="cui-map" data-id="${r.id}">${tx('Voir sur la carte')} ›</button>
    </div>
  </div>`;

function regionHTML(r) {
  const plats = PLATS.filter(p => p.region === r.id);
  return `
    ${head('cui-list', tx('Cuisine chinoise'), esc(r.fr), r.hz)}
    <div class="recit-py cui-region-py">${pinyinHTML(r.py)}${say(r.hz)}</div>
    ${regionCard(r, `<p class="small muted">${esc(r.line)}</p>`)}
    <div class="card recit-text">
      <h3 class="cui-h"><span class="set-seal" aria-hidden="true">${hz('因')}</span> ${tx('Pourquoi on mange ainsi')}</h3>
      ${r.why.map(t => `<p>${txt(t)}</p>`).join('')}
    </div>
    <div class="card cui-card">
      <h3><span class="set-seal" aria-hidden="true">${hz('料')}</span> ${tx('Les ingrédients phares')}</h3>
      <ul class="cui-words">${r.ingr.map(w => wordLi(w)).join('')}</ul>
    </div>
    <h3 class="sup-group"><span class="hz">${hz('菜')}</span> ${tx('Trois plats à goûter')} <small class="muted">${tx('{k} / 3 plats goûtés', { k: plats.filter(p => tasted.has(p.id)).length })}</small></h3>
    <div class="mythe-grid">${plats.map(tileHTML).join('')}</div>`;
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

// Durée lisible : 25 min, 1 h 30, 3 jours
const duree = m => (m >= 1440 ? tx('{n} jour|{n} jours', { n: Math.round(m / 1440) })
  : m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}` : `${m} min`);
// Mot de mesure pour commander : 一份, 一碗…
const MW = { 份: tx('une portion'), 碗: tx('un bol'), 笼: tx('un panier vapeur'), 只: tx('un entier (pour un animal)'), 个: tx('un, une (le plus courant)'), 杯: tx('un verre, une tasse') };
const wordOf = p => WORDS.find(w => w.id === `${p.hz}|${p.py}`);

function platHTML(id) {
  const i = PLATS.findIndex(p => p.id === id);
  const p = PLATS[i];
  const r = REGIONS.find(x => x.id === p.region);
  const ingr = p.ingr.map(([q, n, h, py]) => `
    <li><b>${esc(qty(q, parts / 2))}</b><span class="cui-n"><span>${esc(n)}</span>${h ? `<span class="cui-zh"><span class="hz">${hz(h, py)}</span> ${pinyinHTML(py)} ${say(h)}</span>` : ''}</span></li>`).join('');
  const done = tasted.has(p.id);
  const inRev = isSeen(wordOf(p));
  const dots = (n, cls) => `<span class="cui-dots ${cls}" aria-hidden="true">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const mwPy = p.order[1].split('|')[2];
  return `
    ${head('cui-list', tx('Cuisine chinoise'), esc(p.fr), p.hz)}
    ${heroHTML(p, `${r.fr} · ${r.hz}`, say(p.hz))}
    <div class="cui-meta">
      <div><small>${tx('Temps')}</small><b>${duree(p.min)}</b></div>
      <div><small>${tx('Difficulté')}</small><b>${dots(p.diff, 'diff')} ${[tx('Facile'), tx('Moyen'), tx('Difficile')][p.diff - 1]}</b></div>
      <div><small>${tx('Piment')}</small><b>${p.piment ? `${dots(p.piment, 'pim')} ${[tx('Un peu'), tx('Piquant'), tx('Très piquant')][p.piment - 1]}` : tx('Doux')}</b></div>
      ${p.vege ? `<div><small>${tx('Sans viande')}</small><b><span class="hz">${hz('素')}</span> ${tx('Végétarien')}</b></div>` : ''}
    </div>
    <div class="cui-actions">
      <button class="btn" data-act="cui-cook" data-id="${p.id}">${icon('play')} ${tx('Je cuisine')}</button>
      <button class="btn ghost" data-act="cui-courses" data-id="${p.id}">${icon('cards')} ${tx('Liste de courses')}</button>
      <button class="btn ghost ${done ? 'on' : ''}" data-act="cui-taste" data-id="${p.id}" aria-pressed="${done}">${icon('check')} ${done ? tx('Goûté !') : tx('J’ai goûté ce plat')}</button>
      ${pinBtn('plats', p.id)}
    </div>
    <div class="card recit-text">${p.text.map(t => `<p>${txt(t)}</p>`).join('')}</div>
    <div class="card cui-card cui-order">
      <h3><span class="set-seal" aria-hidden="true">${hz('点')}</span> ${tx('Commander ce plat')}</h3>
      <div class="cui-order-zh"><span class="hz">${hz(p.order[0], p.order[1])}</span>${say(p.order[0])}</div>
      <p class="cui-order-py">${pinyinHTML(p.order[1])}</p>
      <p>« ${esc(tx('Je voudrais {plat}.', { plat: p.fr.replace(/^(Le|La|Les|El|Los|Las) /, a => a.toLowerCase()).replace(/^L’/, 'l’') }))} »</p>
      <p class="small muted"><span class="hz">${hz('一' + p.mw)}</span> ${pinyinHTML(mwPy)} : ${esc(MW[p.mw])}</p>
      <button class="btn ghost small ${inRev ? 'on' : ''}" data-act="cui-revise" data-id="${p.id}" ${inRev ? 'disabled' : ''}>${icon('check')} ${inRev ? tx('Dans vos révisions') : tx('Ajouter le plat à mes révisions')}</button>
    </div>
    <div class="card cui-card">
      <h3><span class="set-seal" aria-hidden="true">${hz('料')}</span> ${tx('Ingrédients pour {n} personnes', { n: parts })}</h3>
      <div class="seg compact cui-parts" role="group" aria-label="${tx('Nombre de personnes')}">${[2, 4, 6].map(n => `
        <button class="${n === parts ? 'on' : ''}" data-act="cui-parts" data-n="${n}" aria-pressed="${n === parts}">${tx('{n} pers.', { n })}</button>`).join('')}</div>
      <ul class="cui-ingr">${ingr}</ul>
    </div>
    <div class="card cui-card">
      <h3><span class="set-seal" aria-hidden="true">${hz('做')}</span> ${tx('Préparation')}</h3>
      <ol class="cui-steps">${p.steps.map(t => `<li>${txt(t)}</li>`).join('')}</ol>
    </div>
    ${regionCard(r, `<button class="link" data-act="cui-region" data-id="${r.id}">${tx('La cuisine de la région')} : ${esc(r.fr)} ›</button>`)}
    ${navHTML(PLATS, i, 'cui-open')}`;
}

// Mode « Je cuisine » : les ingrédients à réunir, puis une étape par écran, en grand
function cookHTML(p) {
  const k = state.hist.cook, n = p.steps.length;
  const body = k === 0
    ? `<ul class="cook-ingr">${p.ingr.map(([q, nom, h]) => `<li><b>${esc(qty(q, parts / 2))}</b> ${esc(nom)}${h ? ` <span class="hz">${hz(h)}</span>` : ''}</li>`).join('')}</ul>`
    : k <= n ? `<p class="cook-step">${txt(p.steps[k - 1])}</p>`
    : `<p class="cook-step">${tx('C’est prêt ! On dit : <span class="hz">{hz}</span> (màn man chī), « mangez tranquillement ».', { hz: hz('慢慢吃') })}</p>
      <div class="row-center">
        <span class="pass">${icon('check')} ${tx('Dans votre carnet du gourmet')}</span>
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
        <li><span class="hz">${hz(h, py)}</span><span><small>${pinyinHTML(py)}</small><b>${esc(n)}</b> <small>· ${esc(qty(q, parts / 2))}</small></span>${say(h)}</li>`).join('')}</ul>
      <p class="cui-ask"><span class="hz">${hz('我要买这些。', 'wo3|yao4|mai3|zhe4 xie1.')}</span> ${say('我要买这些。')}<small>${tx('Je voudrais acheter tout ça.')}</small></p>
    </div>`);
}

/* ---------- Page et actions ---------- */

export function viewRecits() {
  const { sec, id } = state.hist;
  if (sec === 'mythes') return id && MYTHES.some(m => m.id === id) ? mytheHTML(id) : mythesHTML();
  if (sec === 'cuisine') {
    const page = { histoire: cuisineHistHTML, table: tableHTML, carnet: carnetHTML, 'plats-fetes': platsFetesHTML, verbes: verbesHTML }[id];
    if (page) return page();
    const r = REGIONS.find(x => x.id === id);
    if (r) return regionHTML(r);
    const p = PLATS.find(x => x.id === id);
    return p ? (state.hist.cook >= 0 ? cookHTML(p) : platHTML(id)) : cuisineHTML();
  }
  if (sec === 'superstitions') return id && SUPERSTITIONS.some(e => e.id === id) ? superstitionHTML(id) : superstitionsHTML();
  return id && HISTOIRE.some(e => e.id === id) ? ficheHTML(id) : friseHTML();
}

const show = (sec, id = null) => { state.hist = { sec, id }; state.tab = state.pageTab = 'explorer'; rerender(false); window.scrollTo(0, 0); };

const aTable = o => document.querySelector('.lieu-restaurant').scrollIntoView({ block: 'center', ...o });
function sert(r) {
  sens = REGIONS.indexOf(r) < REGIONS.indexOf(region) ? -1 : 1;
  region = r; sfx('onglet', REGIONS.indexOf(r) % 5); rerender(); aTable({ behavior: glide() });
}

export const recitsActions = {
  'hist-open'(el) { show('histoire', el.dataset.id); },
  'hist-list'() { show('histoire'); },
  'myth-open'(el) { show('mythes', el.dataset.id); },
  'myth-list'() { show('mythes'); },
  'sup-open'(el) { show('superstitions', el.dataset.id); },
  'sup-list'() { show('superstitions'); },
  'cui-open'(el) { show('cuisine', el.dataset.id); },
  'cui-list'() { // d'un plat ou d'une région, on revient à la table
    const { id } = state.hist, r = REGIONS.find(x => x.id === (PLATS.find(p => p.id === id)?.region || id));
    region = r || region;
    show('cuisine'); if (r) aTable();
  },
  'cui-sert'(el) { sert(REGIONS.find(r => r.id === el.dataset.id)); },
  'cui-tourne'(el) { sert(voisine(Number(el.dataset.d))); },
  'cui-page'(el) { show('cuisine', el.dataset.id); },
  'cui-taste'(el) {
    const id = el.dataset.id;
    if (tasted.has(id)) tasted.delete(id); else { tasted.add(id); progressChallenge('gourmet'); }
    save('gourmet', [...tasted]);
    refreshUnlocks();
    rerender(false);
  },
  'cui-region'(el) { show('cuisine', el.dataset.id); },
  'cui-map'(el) { openCuisineMap(el.dataset.id); },
  'cui-filtre'(el) { filtre = el.dataset.id || null; rerender(false); },
  'cui-parts'(el) { parts = Number(el.dataset.n); rerender(false); },
  'cui-revise'(el) {
    if (addToReview(wordOf(PLATS.find(p => p.id === el.dataset.id)))) toast(tx('Ajouté à vos révisions'));
    rerender(false);
  },
  'cui-courses'(el) { openCourses(PLATS.find(p => p.id === el.dataset.id)); },
  'cui-cook'() { state.hist.cook = 0; rerender(false); window.scrollTo(0, 0); },
  'cui-step'(el) {
    const h = state.hist, p = PLATS.find(x => x.id === h.id);
    h.cook = Math.max(0, h.cook + Number(el.dataset.d));
    // Recette finie : le défi du jour compte à chaque fois, le carnet du gourmet la première fois
    if (p && h.cook === p.steps.length + 1) {
      progressChallenge('gourmet');
      if (!tasted.has(p.id)) {
        tasted.add(p.id); save('gourmet', [...tasted]); refreshUnlocks();
        toast(tx('Plat ajouté à votre carnet du gourmet'));
      }
    }
    rerender(false); window.scrollTo(0, 0);
  },
  'cui-cook-quit'() { delete state.hist.cook; rerender(false); window.scrollTo(0, 0); },
  'hist-quit'() { state.hist = null; rerender(false); window.scrollTo(0, 0); },
  // Depuis la carte de la série : ouvrir une période de la frise, un mythe ou un plat dans Découvrir
  'hist-goto'(el) {
    closeSheet();
    state.rp = null; state.ev = null;
    show(el.dataset.sec, el.dataset.id);
  },
};
