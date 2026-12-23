// Carte de la série : chaque unité est une ville de Chine, avec une anecdote culturelle.
import { ROUTE } from '../data.js';
import { esc, icon, hz, sayBtn, pinyinHTML, openSheet, closeSheet, state, rerender, load, art, glide } from '../core.js';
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

// Petits dessins de la carte, comme sur une carte illustrée : [x %, y %, largeur %, dessin]
const camel = x => `<g transform="translate(${x} 0)"><path d="M4 14C5 9 8 8 9 11C10 7 13 7 14 11C16 10 17 11 17 13L19 8C19 6 21 6 22 7L23.5 8.2L21 9L19.5 15C18 17 15 17 13 17H6C4 17 3.5 16 4 14Z"/><path d="M6 17v7M8.5 17v7M13 17v7M15.5 17v7" fill="none" stroke-width="1.2" stroke-linecap="round"/></g>`;
const DESSINS = [
  // Caravane dans le désert de Gobi
  [33, 9, 13, `<svg viewBox="0 0 52 26"><g fill="#a9743f" stroke="#6a4520" stroke-width=".6">${camel(0)}${camel(16)}${camel(32)}</g><path d="M0 25.5h52" stroke="#c99a5c" stroke-width="1"/></svg>`],
  // Grue du Mandchourie
  [70, 8, 10, '<svg viewBox="0 0 40 24"><path d="M4 12C10 4 16 6 20 11C24 6 30 4 36 10C30 9 25 11 22 14L14 14C11 11 8 10 4 12Z" fill="#fbf7ee" stroke="#4a4038" stroke-width=".7"/><path d="M4 12l3-1M36 10l-3 .3" stroke="#222" stroke-width="2" stroke-linecap="round"/><path d="M22 13.5L31 16.5" stroke="#222" stroke-width="1.4"/><circle cx="31.6" cy="16.6" r="1.4" fill="#fbf7ee" stroke="#222" stroke-width=".5"/><circle cx="31.8" cy="15.6" r=".7" fill="#d7262a"/><path d="M32.8 16.9l3 1" stroke="#8a7a5a" stroke-width=".7"/><path d="M14 14L8 19" stroke="#4a4038" stroke-width=".7"/></svg>'],
  // Yak du plateau tibétain
  [19, 47.5, 9, '<svg viewBox="0 0 34 22"><path d="M5 9C7 5 17 4 23 6C27 5 30 7 30 10L31 13C31 15 29 15.5 28 14L26.6 12.5C26 15 25 16 23 16.6L22 20M19 17L19 20M10 17L10 20M7 16L6.5 20" fill="none" stroke="#3a2c24" stroke-width="1.4" stroke-linecap="round"/><path d="M5 9C7 5 17 4 23 6C27 5 30 7 30 10L31 13C30 15 29 15 28 14C27 16 25 17 23 17L21 18.5L19 17.5L16 18.5L13 17.5L10 18.5L7.5 17.2L5.5 16C3 15 3 11 5 9Z" fill="#4c3b30"/><path d="M27.5 6.8C28 4.5 30 4 31 5M27.3 7C26 5 26.5 3.6 27.6 3.2" fill="none" stroke="#efe6d2" stroke-width="1" stroke-linecap="round"/><circle cx="29" cy="9.6" r=".5" fill="#efe6d2"/></svg>'],
  // Panda géant et son bambou
  [34, 67, 7.5, '<svg viewBox="0 0 26 26"><path d="M20 26V3M20 9l4-3M20 15l-4-3M20 20l4-3" stroke="#5c8a3a" stroke-width="1.3" stroke-linecap="round"/><path d="M23.6 5.5c1.5-.3 2.3.4 2.3.4c-.8.9-1.9.8-2.3-.4ZM16.5 11.8c-1.6-.2-2.3.6-2.3.6c.9.8 2 .7 2.3-.6Z" fill="#7aa64a"/><ellipse cx="10" cy="19" rx="7.5" ry="6" fill="#fbf8f2" stroke="#2a2a2a" stroke-width=".6"/><path d="M3.2 18c1-3 4-4 6.8-4c2.6 0 5 1 6.4 3.4C15 19.5 12.5 20 10 20c-3 0-5.4-.6-6.8-2Z" fill="#232323"/><path d="M5 25l.3-3M14.8 25l-.3-3" stroke="#232323" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="9" r="5.4" fill="#fbf8f2" stroke="#2a2a2a" stroke-width=".6"/><circle cx="5.6" cy="4.8" r="1.9" fill="#232323"/><circle cx="14.4" cy="4.8" r="1.9" fill="#232323"/><ellipse cx="8" cy="9" rx="1.3" ry="1.7" fill="#232323" transform="rotate(-20 8 9)"/><ellipse cx="12" cy="9" rx="1.3" ry="1.7" fill="#232323" transform="rotate(20 12 9)"/><ellipse cx="10" cy="11.4" rx=".9" ry=".6" fill="#232323"/><path d="M15.5 15.5l3.4-2" stroke="#232323" stroke-width="2.2" stroke-linecap="round"/></svg>'],
  // Jonque sur le Yangzi
  [58.5, 58.5, 8, '<svg viewBox="0 0 30 24"><path d="M14 2C10 6 9 12 10 17H18C19 12 18 6 14 2Z" fill="#c4612f" stroke="#7a3618" stroke-width=".6"/><path d="M10.5 6H17M9.8 9H18.2M9.6 12H18.4M9.8 15H18.2" stroke="#7a3618" stroke-width=".5"/><path d="M22 7C20 10 20 13 20.6 17H25C25.4 13 24.6 10 22 7Z" fill="#d98a4a" stroke="#7a3618" stroke-width=".6"/><path d="M14 2V18M22 7V18" stroke="#5a3418" stroke-width=".7"/><path d="M2 17H28L25 21.5H6Z" fill="#7a4a26"/><path d="M1 23C6 22 10 23.5 15 22.6S24 23.5 29 22.6" fill="none" stroke="#6aa0c0" stroke-width=".8"/></svg>'],
  // Rizières en terrasses du Sud
  [38, 86, 11, '<svg viewBox="0 0 40 22"><path d="M2 20C10 14 30 14 38 20Z" fill="#7fae55"/><path d="M5 15C12 10 28 10 35 15C28 13 12 13 5 15Z" fill="#9cc46a"/><path d="M9 10.5C15 6.5 25 6.5 31 10.5C25 9 15 9 9 10.5Z" fill="#b6d683"/><path d="M13 6.5C17 3.6 23 3.6 27 6.5C23 5.6 17 5.6 13 6.5Z" fill="#cfe5a0"/><path d="M6 18.6C14 15.4 26 15.4 34 18.6M9 14C15 11.8 25 11.8 31 14M12.5 9.8C17 8 23 8 27.5 9.8" fill="none" stroke="#e8f5ff" stroke-width=".7" opacity=".9"/></svg>'],
  // Barque de pêcheur en mer de Chine orientale
  [88, 80, 7, '<svg viewBox="0 0 26 20"><path d="M12 2V14" stroke="#5a3418" stroke-width=".7"/><path d="M12 2.5C16 5 18 9 18.5 13H12.6Z" fill="#efe2c4" stroke="#7a5a38" stroke-width=".5"/><path d="M3 14H23L20 17.5H6Z" fill="#5c3a20"/><path d="M8 14V11.5H10V14" fill="#2a2a2a"/><path d="M7 11.6L9 10.2L11 11.6Z" fill="#c9a24a"/><path d="M1 19C6 18 9 19.4 13 18.6S20 19.4 25 18.6" fill="none" stroke="#4f86a8" stroke-width=".8"/></svg>'],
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
      ${DESSINS.map(([x, y, w, svg]) => `<span class="map-deco" style="left:${x}%;top:${y}%;width:${w}%" aria-hidden="true">${svg}</span>`).join('')}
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
export function gourmetHTML() {
  const t = new Set(load('gourmet', []));
  const full = REGIONS.filter(r => tastedIn(r, t) === 3).length;
  const all = full === REGIONS.length;
  const n = PLATS.filter(p => t.has(p.id)).length;
  return `
    <p class="cui-carnet${all ? ' all' : ''}">${all ? art('trophee', 'cui-trophy') : `<span class="set-seal" aria-hidden="true">${hz('食')}</span>`}
      <span><span>${tx('Carnet du gourmet : <b>{k}</b> / {n} plats goûtés', { k: n, n: PLATS.length })}</span>
      <small>${all ? tx('Toutes les régions sont complètes : vous êtes un fin gourmet !') : tx('{k} / {n} régions complètes', { k: full, n: REGIONS.length })}</small></span></p>
    <div class="bar cui-bar" aria-hidden="true"><i style="width:${Math.round((n / PLATS.length) * 100)}%"></i></div>
    <div class="cui-regions">${REGIONS.map(r => { const k = tastedIn(r, t); return `
      <span class="cui-rg${k === 3 ? ' full' : ''}"><span class="hz">${hz(r.seal)}</span><span class="cui-rg-name">${esc(r.fr)}</span><b>${k}/3</b></span>`; }).join('')}</div>`;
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
    state.serieOpen = el.dataset.id;
    rerender(false);
    setTimeout(() => document.getElementById(`unit-${el.dataset.id}`)?.scrollIntoView({ block: 'start', behavior: glide() }), 60);
  },
};
export { openMap };
