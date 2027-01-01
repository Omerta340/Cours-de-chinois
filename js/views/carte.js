// Carte de la série : chaque unité est une ville de Chine, avec une anecdote culturelle.
import { ROUTE } from '../data.js';
import { esc, icon, hz, sayBtn, pinyinHTML, openSheet, closeSheet, state, rerender, load, art } from '../core.js';
import { isLessonDone } from '../store.js';
import { VILLES, LIEUX, LIEUX_CAPITALES, TEMPS } from '../villes.js';
import { HISTOIRE, MYTHES } from '../recits.js';
import { REGIONS, PLATS } from '../cuisine.js';
import { recitVif } from '../art.js';
import { tx, isFr } from '../i18n.js';
import { pinBtn } from '../epingles.js';

// [unité, caractères, pinyin, nom, x, y, anecdote] — x, y en % (carte stylisée, sans frontières : fond peint dans js/carte-encre.js)
export const CITIES = [
  ['tons', '北京', 'Bei3 jing1', tx('Pékin'), 68, 24, tx('Le chinois standard, le 普通话 (pǔtōnghuà), se base sur la prononciation de Pékin. Votre voyage commence ici !')],
  ['saluer', '天津', 'Tian1 jin1', tx('Tianjin'), 77, 28, tx('Grand port voisin de Pékin, célèbre pour ses petits pains farcis à la vapeur, les 包子 (bāozi).')],
  ['presenter', '南京', 'Nan2 jing1', tx('Nankin'), 71, 46, tx('Son nom veut dire « capitale du Sud », comme 北京 veut dire « capitale du Nord ».')],
  ['compter', '苏州', 'Su1 zhou1', tx('Suzhou'), 82, 50, tx('La « Venise de l’Orient » : canaux et jardins classiques, inscrits au patrimoine mondial.')],
  ['famille', '上海', 'Shang4 hai3', tx('Shanghai'), 91, 56, tx('La plus grande ville de Chine. Son nom veut dire « sur la mer ».')],
  ['temps', '杭州', 'Hang2 zhou1', tx('Hangzhou'), 80, 59, tx('Ville du lac de l’Ouest et du thé vert 龙井 (lóngjǐng), le « puits du dragon ».')],
  ['manger', '香港', 'Xiang1 gang3', tx('Hong Kong'), 71, 91, tx('Son nom veut dire « port parfumé ». On y parle surtout cantonais, une autre langue chinoise.')],
  ['lieux', '广州', 'Guang3 zhou1', tx('Canton'), 61, 86, tx('Berceau des 点心 (diǎnxīn), les dim sum, petites bouchées servies avec le thé.')],
  ['verbes', '桂林', 'Gui4 lin2', tx('Guilin'), 50, 74, tx('Ses pics de calcaire au bord de la rivière Li figurent au dos du billet de 20 yuans.')],
  ['questions', '昆明', 'Kun1 ming2', tx('Kunming'), 27, 76, tx('Surnommée la « ville du printemps éternel » (春城) pour son climat doux toute l’année.')],
  ['decrire', '拉萨', 'La1 sa4', tx('Lhassa'), 10, 54, tx('Perchée à plus de 3 600 m d’altitude, au pied du palais du Potala.')],
  ['corps', '成都', 'Cheng2 du1', tx('Chengdu'), 29, 55, tx('La ville des pandas géants et de la cuisine pimentée du Sichuan.')],
  ['couleurs', '重庆', 'Chong2 qing4', tx('Chongqing'), 40, 61, tx('Ville de montagnes et de brouillard, patrie de la fondue épicée, le 火锅 (huǒguō).')],
  ['transports', '西安', 'Xi1 an1', 'Xi’an', 44, 42, tx('Ancienne capitale et départ de la route de la Soie. Près d’ici dort l’armée de terre cuite.')],
  ['loisirs', '洛阳', 'Luo4 yang2', tx('Luoyang'), 56, 40, tx('Une des plus anciennes capitales de Chine, célèbre pour ses pivoines, les 牡丹 (mǔdan).')],
  ['travail', '哈尔滨', 'Ha1 er3 bin1', tx('Harbin'), 86, 9, tx('Ville du grand nord : chaque hiver, son festival de glace et de neige sculpte de vrais palais de glace.')],
];

const cityOf = id => CITIES.find(c => c[0] === id);
// Dessin de chaque ville (art/villes/, source js/villes-encre.js) ; position horizontale du monument pour la vignette ronde
export const cityImg = id => `art/villes/${id}.webp`;
// La ville en mouvement, posée par-dessus son image fixe ; le module et ses calques ne sont chargés qu'à la première ville affichée
let vives;
export const villeVive = id => { vives ||= typeof customElements === 'undefined' || import('../villes-vives.js').catch(() => (vives = 0)); return `<ville-vive data-id="${id}"></ville-vive>`; };
const FOCUS = { temps: 72, verbes: 70, questions: 18, corps: 56, couleurs: 22, transports: 60, travail: 22 };
export const cityThumb = id => `background-image:url(${cityImg(id)});background-position:${FOCUS[id] ?? 50}% 50%`;
// « Les Tang » → « des Tang », « La République » → « de la République »
// (dans une autre langue, la forme vient du dictionnaire : voir la fin de recits.js)
const deFr = e => (isFr ? e.fr.replace(/^Les /, 'des ').replace(/^La /, 'de la ').replace(/^Le /, 'du ') : e.nomDe);
// « Les Tang » en milieu de phrase → « les Tang »
const lowFr = e => (isFr ? e.fr.replace(/^L/, 'l') : e.nomSous);
// « La Grande Muraille » → « Grande Muraille » (sans l'article, dans la légende de la carte)
const sansArticle = s => s.replace(/^(La|Le|The|El|Die|Der|Das) /, '');
const LIEN_FR = (sec, id) => (sec === 'mythes' ? MYTHES : HISTOIRE).find(e => e.id === id);

// Époque choisie dans le « Voyage dans le temps » (les Tang au départ)
let epoch = TEMPS.findIndex(t => t.id === 'tang');
const where = id => (LIEUX_CAPITALES[id] ? { x: LIEUX_CAPITALES[id][2], y: LIEUX_CAPITALES[id][3] } : { x: cityOf(id)[4], y: cityOf(id)[5] });

function epochInfo(i) {
  const t = TEMPS[i];
  const e = HISTOIRE.find(h => h.id === t.id);
  return `<b><span class="hz">${hz(e.hz)}</span> ${esc(e.fr)}</b> <small>${esc(e.dates)}</small>
    <span class="temps-caps">${tx('Capitale : {villes}|Capitales : {villes}', { n: t.caps.length, villes: t.caps.map(([, l]) => esc(l)).join(' · ') })}</span>
    <button class="link" data-act="hist-goto" data-sec="histoire" data-id="${t.id}">${tx('Lire la fiche {de}', { de: esc(deFr(e)) })} ›</button>`;
}

// Allume les capitales de l'époque choisie, sans redessiner la carte
function showEpoch(i) {
  epoch = i;
  const caps = TEMPS[i].caps.map(([id]) => id);
  document.querySelectorAll('.map-wrap [data-cap]').forEach(el => el.classList.toggle('capital', caps.includes(el.dataset.cap)));
  const info = document.getElementById('temps-info');
  if (info) info.innerHTML = epochInfo(i);
}
export function onMapInput(el) { showEpoch(Number(el.value)); }

// Petits dessins de la carte, comme sur une carte illustrée (tools/hd/carte.js) : [x %, y %, largeur %, image]
const DESSINS = [
  [33, 9, 15, 'carte/chameaux'], // Caravane dans le désert de Gobi
  [70, 8, 10, 'carte/grue'], // Grue de Mandchourie
  [19, 47.5, 9, 'carte/yak'], // Yak du plateau tibétain
  [34, 67, 8, 'panda'], // Bao, au pays des pandas
  [58.5, 57.5, 9, 'carte/jonque'], // Jonque sur le Yangzi
  [38, 86, 12, 'carte/rizieres'], // Rizières en terrasses du Sud
  [88, 80, 8, 'hd/obj-barque'], // Barque de pêcheur en mer de Chine orientale
];

export function mapHTML() {
  const next = ROUTE.find(l => !isLessonDone(l.id));
  const pts = ROUTE.map(l => cityOf(l.id));
  const path = pts.map(([, , , , x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const doneCount = ROUTE.filter(l => isLessonDone(l.id)).length;
  const donePath = pts.slice(0, Math.max(1, doneCount + (next ? 1 : 0))).map(([, , , , x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const caps = TEMPS[epoch].caps.map(([id]) => id);
  return `
    <div class="map-wrap">
      <svg class="map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path class="map-route" d="${path}"/>
        <path class="map-route done" d="${donePath}"/>
      </svg>
      ${DESSINS.map(([x, y, w, n]) => `<span class="map-deco" style="left:${x}%;top:${y}%;width:${w}%" aria-hidden="true"><img src="art/${n}.webp" alt=""></span>`).join('')}
      <span class="map-label" style="left:51%;top:21.5%">${hz('黄河')}</span>
      <span class="map-label" style="left:52%;top:63.4%">${hz('长江')}</span>
      <span class="map-label sea" style="left:95%;top:66%">${hz('东海')}</span>
      ${Object.entries(LIEUX_CAPITALES).map(([id, [h, fr, x, y]]) => `
        <span class="map-cap ${caps.includes(id) ? 'capital' : ''}" data-cap="${id}" style="left:${x}%;top:${y}%" aria-label="${fr}"><i></i><span class="hz">${hz(h)}</span></span>`).join('')}
      ${LIEUX.map(l => `
        <button class="map-lieu" style="left:${l.x}%;top:${l.y}%" data-act="lieu-open" data-id="${l.id}" aria-label="${esc(l.fr)}"><span class="hz">${hz(l.seal)}</span></button>`).join('')}
      ${pts.map((c, i) => {
        const l = ROUTE[i];
        const done = isLessonDone(l.id);
        const isNext = next && l.id === next.id;
        return `<button class="city ${done ? 'done' : ''} ${isNext ? 'next' : ''} ${!done && !isNext ? 'locked' : ''} ${caps.includes(l.id) ? 'capital' : ''}" data-cap="${l.id}" style="left:${c[4]}%; top:${c[5]}%"
          data-act="city-open" data-id="${l.id}" aria-label="${c[3]}">
          <span class="city-dot" style="${cityThumb(l.id)}"><b>${done ? '✓' : i + 1}</b></span>
          <span class="city-name"><span class="hz">${hz(c[1])}</span></span>
        </button>`;
      }).join('')}
      <span class="map-compass" aria-hidden="true">北<br>↑</span>
    </div>
    <div class="city-strip">${pts.map((c, i) => {
      const l = ROUTE[i], done = isLessonDone(l.id);
      return `<button class="city-pin ${done ? 'done' : ''}" data-act="city-open" data-id="${l.id}">
        <img src="${cityImg(l.id)}" alt="" width="900" height="550" loading="lazy">${villeVive(l.id)}
        <span class="city-pin-over"><span class="hz">${hz(c[1])}</span><i>${i + 1} · ${esc(c[3])}${done ? ' ✓' : ''}</i></span></button>`;
    }).join('')}</div>
    <p class="map-legend small">${tx('Touchez une ville pour son histoire, ou un sceau :')}
      ${LIEUX.map(l => `<button class="link" data-act="lieu-open" data-id="${l.id}"><span class="map-seal-mini hz">${hz(l.seal)}</span> ${esc(sansArticle(l.fr))}</button>`).join(' · ')}.
      ${tx('Chaque unité terminée vous fait avancer sur la route.')}</p>
    <div class="temps">
      <div class="temps-head"><span class="set-seal" aria-hidden="true">${hz('朝')}</span><b>${tx('Voyage dans le temps')}</b><small>${tx('Faites glisser : la capitale de l’époque s’allume')}</small></div>
      <input type="range" min="0" max="${TEMPS.length - 1}" step="1" value="${epoch}" data-input="carte-temps" aria-label="${tx('Époque')}">
      <div class="temps-ticks" aria-hidden="true">${TEMPS.map(t => `<span>${hz(t.court)}</span>`).join('')}</div>
      <p class="temps-info" id="temps-info" aria-live="polite">${epochInfo(epoch)}</p>
    </div>`;
}

/* ---------- Couche « Cuisine » : un sceau par cuisine régionale ---------- */

// Plats goûtés d'une région (carnet du gourmet, enregistré par la page Cuisine)
const tastedIn = (r, t) => PLATS.filter(p => p.region === r.id && t.has(p.id)).length;

// act : action au toucher (sans act, petite carte non cliquable) ; on : la région mise en avant
// Un sceau devient rouge vif quand ses 3 plats sont goûtés
export function cuisineMapHTML(act, on = null) {
  const t = new Set(load('gourmet', []));
  return `
    <div class="map-wrap map-cui${act ? '' : ' mini'}">
      ${REGIONS.map(r => {
        const k = tastedIn(r, t);
        const cls = `map-lieu map-cuisine${k === 3 ? ' full' : ''}${on === r.id ? ' focus' : on && !act ? ' dim' : ''}`;
        const pos = `left:${r.carte[0]}%;top:${r.carte[1]}%`;
        const inner = `<span class="hz">${hz(r.seal)}</span><small><span class="hz">${hz(r.gout[0])}</span></small>`;
        return act
          ? `<button class="${cls}" style="${pos}" data-act="${act}" data-id="${r.id}" aria-label="${esc(r.fr)} · ${tx('{k} / 3 plats goûtés', { k })}">${inner}</button>`
          : `<span class="${cls}" style="${pos}" aria-hidden="true">${inner}</span>`;
      }).join('')}
      <span class="map-compass" aria-hidden="true">北<br>↑</span>
    </div>`;
}

// Carnet du gourmet : plats goûtés (avec une barre), régions complètes, bilan région par région, trophée quand tout est goûté
export function gourmetHTML(regions = true) {
  const t = new Set(load('gourmet', []));
  const full = REGIONS.filter(r => tastedIn(r, t) === 3).length;
  const all = full === REGIONS.length;
  const n = PLATS.filter(p => t.has(p.id)).length;
  return `
    <p class="cui-carnet${all ? ' all' : ''}">${all ? art('trophee', 'cui-trophy') : `<span class="set-seal" aria-hidden="true">${hz('食')}</span>`}
      <span><span>${tx('Carnet du gourmet : <b>{k}</b> / {n} plats goûtés', { k: n, n: PLATS.length })}</span>
      <small>${all ? tx('Toutes les régions sont complètes : vous êtes un fin gourmet !') : tx('{k} / {n} régions complètes', { k: full, n: REGIONS.length })}</small></span></p>
    <div class="bar cui-bar" aria-hidden="true"><i style="width:${Math.round((n / PLATS.length) * 100)}%"></i></div>
    ${regions ? `<div class="cui-regions">${REGIONS.map(r => { const k = tastedIn(r, t); return `
      <span class="cui-rg${k === 3 ? ' full' : ''}"><span class="hz">${hz(r.seal)}</span><span class="cui-rg-name">${esc(r.fr)}</span><b>${k}/3</b></span>`; }).join('')}</div>` : ''}`;
}

// Couche affichée : les villes de la série ou les cuisines régionales
let layer = 'villes', focus = null;
function showMap() {
  const cui = layer === 'cuisine';
  openSheet(`
    <div class="sheet-list map-sheet">
      <h2>${cui ? tx('La carte des saveurs') : tx('La route de la série')}</h2>
      <div class="seg compact" role="tablist">${[['villes', tx('Villes')], ['cuisine', tx('Cuisine')]].map(([v, l]) => `
        <button role="tab" aria-selected="${v === layer}" class="${v === layer ? 'on' : ''}" data-act="map-layer" data-v="${v}">${l}</button>`).join('')}</div>
      ${cui ? `${cuisineMapHTML('cuisine-open', focus)}
        <p class="map-legend small">${tx('Touchez un sceau pour découvrir la cuisine de la région. Il devient rouge vif quand vous avez goûté ses trois plats.')}</p>
        ${gourmetHTML()}` : mapHTML()}
    </div>`);
}
const openMap = () => { layer = 'villes'; focus = null; showMap(); };
// Depuis une fiche de la Cuisine : la carte des saveurs, la région mise en avant
export const openCuisineMap = id => { layer = 'cuisine'; focus = id; showMap(); };

// Liens vers la frise ou les mythes
const liensHTML = liens => `<div class="lien-chips">${liens.map(([sec, id]) => {
  const e = LIEN_FR(sec, id);
  return `<button class="lien-chip" data-act="hist-goto" data-sec="${sec}" data-id="${id}"><img src="art/recits/${id}.webp" alt="" loading="lazy"><span><small>${sec === 'mythes' ? tx('Mythe') : esc(e.dates)}</small><b>${esc(e.fr)}</b></span></button>`;
}).join('')}</div>`;

// Les plats des régions liées à une ville ou à un lieu (ou d'une région), vers leur recette
const cuisineHTML = regions => {
  const plats = PLATS.filter(p => regions.some(r => r.id === p.region));
  const t = new Set(load('gourmet', []));
  return plats.length ? `<h4>${tx('À table')}</h4><div class="lien-chips">${plats.map(p => {
    const r = REGIONS.find(x => x.id === p.region);
    return `<button class="lien-chip" data-act="hist-goto" data-sec="cuisine" data-id="${p.id}"><img src="art/recits/${p.id}.webp" alt="" loading="lazy"><span><small>${esc(r.fr)}${t.has(p.id) ? ` · ${tx('Goûté')}` : ''}</small><b>${esc(p.fr)}</b></span></button>`;
  }).join('')}</div>` : '';
};
const cuisineOf = id => cuisineHTML(REGIONS.filter(r => r.villes.includes(id)));

const backToMap = `<button class="map-back" data-act="map-back">‹ ${tx('La carte')}</button>`;

function citySheet(id) {
  const c = cityOf(id);
  const v = VILLES[id];
  const l = ROUTE.find(x => x.id === id);
  const i = ROUTE.indexOf(l);
  const done = isLessonDone(id);
  const next = ROUTE.find(x => !isLessonDone(x.id));
  const open = done || (next && next.id === id);
  const capOf = TEMPS.filter(t => t.caps.some(([cid]) => cid === id)).map(t => HISTOIRE.find(h => h.id === t.id));
  openSheet(`
    <div class="sheet-body city-sheet">
      ${backToMap}
      <div class="city-hero"><img src="${cityImg(id)}" alt="" width="900" height="550">${villeVive(id)}</div>
      <span class="muted small">${tx('Unité {n} · « {titre} »', { n: i + 1, titre: l.title })}</span>
      <div class="hz giant">${hz(c[1], c[2])}</div>
      <div class="py-big">${pinyinHTML(c[2])} ${sayBtn(c[1])}</div>
      <div class="fr-big">${esc(c[3])}</div>
      <div class="row-center">${pinBtn('villes', id)}</div>
      <p class="note city-fact">${txt(c[6])}</p>
      ${open ? `<button class="btn" data-act="city-lesson" data-id="${id}">${icon('play')} ${done ? tx('Revoir l’unité') : tx('Ouvrir l’unité')}</button>`
        : `<p class="muted small">${tx('Terminez les étapes précédentes pour atteindre cette ville.')}</p>`}
      <div class="card city-hist">
        <p class="eyebrow">${esc(v.region)}</p>
        <h3><span class="set-seal" aria-hidden="true">${hz('史')}</span> ${tx('Son histoire')}</h3>
        ${v.text.map(p => `<p>${txt(p)}</p>`).join('')}
        ${capOf.length ? `<p class="city-caps">${tx('<b>Capitale</b> sous {epoques}', { epoques: capOf.map(e => esc(lowFr(e))).join(', ') })}</p>` : ''}
        <h4>${tx('Grandes dates')}</h4>
        <ol class="city-dates">${v.dates.map(([d, t]) => `<li><b>${esc(d)}</b><span>${txt(t)}</span></li>`).join('')}</ol>
        <h4>${tx('À voir')}</h4>
        <ul class="city-voir">${v.voir.map(t => `<li>${txt(t)}</li>`).join('')}</ul>
        <h4>${tx('Dans la frise')}</h4>
        ${liensHTML(v.liens)}
        ${cuisineOf(id)}
      </div>
    </div>`);
}

function lieuSheet(id) {
  const l = LIEUX.find(x => x.id === id);
  openSheet(`
    <div class="sheet-body city-sheet">
      ${backToMap}
      ${recitVif(l.img, 'lieu-img')}
      <div class="hz giant small-giant">${hz(l.hz, l.py)}</div>
      <div class="py-big">${pinyinHTML(l.py)} ${sayBtn(l.hz)}</div>
      <div class="fr-big">${esc(l.fr)}</div>
      <div class="card city-hist">
        ${l.text.map(p => `<p>${txt(p)}</p>`).join('')}
        <h4>${tx('Dans la frise')}</h4>
        ${liensHTML(l.liens)}
        ${cuisineOf(id)}
      </div>
    </div>`);
}

function cuisineSheet(id) {
  const r = REGIONS.find(x => x.id === id);
  openSheet(`
    <div class="sheet-body city-sheet">
      ${backToMap}
      <span class="muted small">${tx('Cuisine chinoise')}</span>
      <div class="hz giant small-giant">${hz(r.hz, r.py)}</div>
      <div class="py-big">${pinyinHTML(r.py)} ${sayBtn(r.hz)}</div>
      <div class="fr-big">${esc(r.fr)}</div>
      <div class="card city-hist">
        <p>${esc(r.line)}</p>
        <p class="cui-gout-line"><span class="hz">${hz(r.gout[0], r.gout[1])}</span> ${pinyinHTML(r.gout[1])} · <b>${esc(r.gout[2])}</b> ${sayBtn(r.gout[0])}</p>
        ${cuisineHTML([r])}
        <button class="btn wide" data-act="hist-goto" data-sec="cuisine" data-id="${r.id}">${tx('Toute la cuisine de la région')} ›</button>
      </div>
    </div>`);
}

// Texte français où les caractères chinois suivent le réglage simplifié / traditionnel
const txt = s => esc(s).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${hz(run)}</span>`);

export const carteActions = {
  'city-open'(el) { citySheet(el.dataset.id); },
  'lieu-open'(el) { lieuSheet(el.dataset.id); },
  'cuisine-open'(el) { cuisineSheet(el.dataset.id); },
  'map-back'() { showMap(); },
  'map-layer'(el) { layer = el.dataset.v; focus = null; showMap(); },
  'city-lesson'(el) {
    closeSheet();
    state.tab = 'apprendre'; state.coursSec = 'parcours';
    state.runOpen = false;
    rerender(false);
    document.getElementById(`unit-${el.dataset.id}`)?.querySelector('.rl-etape').click();
  },
};
export { openMap };
