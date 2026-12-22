// « Explorer » : une mosaïque d'images (à la façon de Pinterest) : les niveaux HSK, la Bibliothèque (pour relire),
// mon monde (jardin, village, signe), le voyage et les villes, la culture et l'histoire. En haut, une recherche
// (mots, villes, plats, rubriques) et des pastilles pour ne garder qu'une rubrique.
import { CHENGYU, newTag, WORDS, ROUTE, STORIES, FEUILLETON } from '../data.js';
import { allExamples, chargeExemples } from '../exemples-charge.js';
import { newStories, lectureActions } from './lecture.js';
import { $, esc, hz, state, rerender, art, icon, sayBtn, pinyinHTML, pinyinText, openSheet, closeSheet, load, save, toast } from '../core.js';
import { startGame } from './jeux.js';
import { today, isLessonDone, isMastered } from '../store.js';
import { openZodiac } from './zodiaque.js';
import { openGarden } from './jardin.js';
import { openVillage } from './village.js';
import { openMap, CITIES, cityImg, cityThumb, villeVive } from './carte.js';
import { PLATS } from '../cuisine.js';
import { themeWords } from './mots.js';
import { reportLink } from './report.js';
import { ouvert, seuilDe } from '../ouvertures.js';
import { tx } from '../i18n.js';
import { pinsOf, resumeHTML } from '../epingles.js';

const CATS = [
  { id: 'lib', title: tx('Bibliothèque'), items: [
    ['mots-tons', 'livre', tx('Mots et tons'), tx('Vocabulaire, règles et sons')],
    ['caracteres', 'caractere', tx('Écrire et construire'), tx('Caractères, grammaire et calligraphie')],
    ['parler', 'panda', tx('Parler'), tx('Discussion, jeu de rôle, virelangues')],
    ['lire', 'histoires', tx('Lire et réviser'), tx('Histoires et fiches des unités')],
  ] },
  { id: 'monde', title: tx('Mon monde'), items: [
    ['minijeux', 'puzzle', tx('Mini-jeux'), tx('Jeux et duels')],
    ['monde', 'jardin', tx('Mon monde'), tx('Jardin, village et signe chinois')],
  ] },
  { id: 'voyage', title: tx('Voyage'), items: [
    ['voyage', 'valise', tx('Préparer mon voyage'), tx('Liste, adresse, phrases de survie')],
    ['carte', null, tx('Carte et villes de Chine'), tx('16 villes, lieux et plats')],
  ] },
  { id: 'culture', title: tx('Culture'), items: [
    ['fetes', 'lanterne', tx('Fêtes chinoises'), tx('Les événements')],
    ['cuisine', 'bol', tx('Cuisine chinoise'), tx('Les plats des régions')],
    ['legendes', 'qin', tx('Histoire et légendes'), tx('Histoire, mythologie et superstitions')],
  ] },
];
// Les rubriques regroupées dans une tuile : une feuille les propose, chacune garde sa page
const HUBS = {
  'mots-tons': [tx('Mots et tons'), [['mots', 'livre', tx('Vocabulaire'), tx('Tous les mots')], ['tons', 'tons', tx('Les tons'), tx('Règles et sons')]]],
  parler: [tx('Parler'), [['causer', 'panda', tx('Discuter avec Bao'), tx('Il demande, vous répondez')], ['role', 'opera', tx('Une journée en Chine'), tx('Le jeu de rôle : dix moments d’une journée à Pékin.')], ['virelangues', 'son', tx('Virelangues'), tx('Pour délier la langue')]]],
  lire: [tx('Lire et réviser'), [['histoires', 'histoires', tx('Histoires'), tx('Lire en chinois')], ['dialogues', 'amis', tx('Dialogues'), tx('Par niveau HSK')], ['texte', 'coller', tx('Lire un texte'), tx('Un message, un menu, un panneau')], ['fiches', 'fiches', tx('Fiches'), tx('Résumés des unités')]]],
  monde: [tx('Mon monde'), [['jardin', 'jardin', tx('Mon jardin'), tx('Il grandit avec vous')], ['village', 'maison', tx('Mon village'), tx('Des boutiques à construire')], ['zodiaque', 'dragon', tx('Mon signe chinois'), tx('Le zodiaque')]]],
  legendes: [tx('Histoire et légendes'), [['histoire', 'qin', tx('Histoire de la Chine'), tx('Des origines à aujourd’hui')], ['mythes', 'change', tx('Mythologie'), tx('Dieux, héros et légendes')], ['superstitions', 'fuenvers', tx('Superstitions chinoises'), tx('Porte-bonheur et tabous')]]],
};
// Quatre grands groupes, rangés par usage ; chacun garde ses rubriques (titres de section et couleurs)
const GROUPS = [
  { id: 'apprendre', title: tx('Apprendre'), cats: ['lib'] },
  { id: 'monde', title: tx('Mon monde'), cats: ['monde'] },
  { id: 'voyage', title: tx('Voyage'), cats: ['voyage'] },
  { id: 'culture', title: tx('Culture'), cats: ['culture'] },
];
const ITEMS = [...CATS.flatMap(c => c.items.map(it => ({ it, cat: c.id }))), ...Object.values(HUBS).flatMap(([, its]) => its.map(it => ({ it, cat: 'monde' }))),
  // Trouvables par la recherche : les onglets de « Écrire et construire », et les examens (S'exercer › Examens)
  { it: ['examens', 'diplome', tx('Examens'), tx('Examens impériaux, brevets et HSK')], cat: 'lib' },
  { it: ['grammaire', 'ecrire', tx('Grammaire'), tx('L’ordre des mots')], cat: 'lib' }, { it: ['pinceau', 'pinceau', tx('Calligraphie'), tx('Le pinceau et le maître')], cat: 'lib' }];
const itemOf = to => ITEMS.find(x => x.it[0] === to);
/* ---------- Proverbe du jour (成语) : bandeau sur l'Accueil, rouleau complet en feuille ---------- */

const todayIndex = () => today() % CHENGYU.length;
const proverbOfDay = () => CHENGYU[todayIndex()];

// Mon recueil : les proverbes du jour déjà ouverts (indices dans CHENGYU, du plus ancien au plus récent)
export const proverbsCollected = () => load('proverbes', []);
function collect(i) {
  const c = proverbsCollected();
  if (!c.includes(i)) { c.push(i); save('proverbes', c); }
}

export function proverbRowHTML() {
  const [h, py, sens] = proverbOfDay();
  return `
    <button class="proverb-row line" data-act="proverbe-open" aria-label="${tx('Proverbe du jour : {sens}', { sens: esc(sens) })}">
      <small class="eyebrow">成语</small>
      <span class="hz">${hz(h, py)}</span>
      <span class="proverb-sens">${esc(sens)}</span>
      ${icon('play')}
    </button>`;
}

function proverbCard(i = todayIndex()) {
  const [h, py, sens, litt, histoire] = CHENGYU[i];
  const label = i === todayIndex() ? tx('Proverbe du jour') : proverbsCollected().includes(i) ? tx('Mon recueil') : tx('Proverbe');
  return `
    <div class="scroll" aria-label="${label}">
      <div class="scroll-rod"></div>
      <div class="scroll-paper">
        <p class="eyebrow">成语 · ${label}</p>
        <div class="scroll-zh hz">${hz(h, py)}</div>
        <div class="small">${pinyinHTML(py)} ${sayBtn(h)}</div>
        <p class="scroll-sens"><b>${esc(sens)}</b> ${reportLink(`proverbe:${h}`, h, true)}</p>
        <details>
          <summary class="small">${tx('Mot à mot et histoire')}</summary>
          <p class="small muted">« ${esc(litt)} »</p>
          <p class="small">${esc(histoire)}</p>
        </details>
      </div>
      <div class="scroll-rod"></div>
    </div>`;
}

/* ---------- Onglet Explorer ---------- */

// La ville où l'on en est sur la route de la série (la prochaine à atteindre, ou la dernière)
const cityNow = () => (ROUTE.find(l => !isLessonDone(l.id)) || ROUTE[ROUTE.length - 1]).id;

function media(to, e) {
  if (to === 'carte') return '<img src="art/carte/fond.webp" alt="" loading="lazy">';
  if (to === 'villes') {
    const c = CITIES.find(x => x[0] === cityNow());
    return `<img src="${cityImg(c[0])}" alt="" loading="lazy">${villeVive(c[0])}<span class="pin-over"><span class="hz">${hz(c[1])}</span><i><span class="pyt">${esc(pinyinText(c[2]))}</span> · ${esc(c[3])}</i></span>`;
  }
  if (to === 'hsk') {
    return `<span class="pin-hsk-rows">${[1, 2, 3, 4, 5, 6].map(lv => {
      const ws = themeWords(`hsk${lv}`), p = Math.round((ws.filter(isMastered).length / ws.length) * 100);
      return `<span class="pin-hsk-row"><span class="pin-hsk-seal hz">${hz('一二三四五六'[lv - 1])}</span><span class="pin-hsk-bar"><i style="width:${p}%"></i></span></span>`;
    }).join('')}</span>`;
  }
  if (to === 'epingles') {
    const pics = [...pinsOf('villes').map(id => `<i style="${cityThumb(id)}"></i>`), ...pinsOf('plats').map(id => `<i style="background-image:url(art/recits/${esc(id)}.webp)"></i>`),
      ...pinsOf('mots').map(id => WORDS.find(w => w.id === id)).filter(Boolean).map(w => `<i class="hz">${hz(w.hanzi)}</i>`)].slice(0, 4);
    if (pics.length) return `<span class="pin-board n${pics.length}">${pics.join('')}</span>`;
  }
  if (to === 'passeport') {
    const n = ROUTE.filter(l => isLessonDone(l.id)).length;
    return `<span class="pin-pass"><span class="pass-cover"><span class="hz">${hz('护照')}</span><i aria-hidden="true">${hz('中')}</i><small>${n} / ${ROUTE.length}</small></span></span>`;
  }
  return `<span class="pin-art">${art(e)}</span>`;
}

function pinHTML({ it: [to, e, title, desc], cat }) {
  const act = to === 'villes' ? `data-act="city-open" data-id="${cityNow()}"` : `data-act="explore" data-to="${to}"`;
  return `
    <button class="pin pin-${cat} pin-${to}" ${act}>${to === 'histoires' && newStories() ? newTag() : ''}
      <span class="pin-media">${media(to, e)}</span>
      <span class="pin-txt"><b>${esc(title)}</b><small>${hzDesc(desc)}</small></span>
    </button>`;
}

export function viewExplorer() {
  // Le dernier groupe visité se rouvre tel quel
  const cur = (GROUPS.find(g => g.id === (state.exCat || load('exGroupe', ''))) || GROUPS[0]).id;
  const g = GROUPS.find(x => x.id === cur);
  const q = state.exQ || '';
  const sections = g.cats.map(id => CATS.find(c => c.id === id)).map(c => `
        ${g.cats.length > 1 ? `<h3 class="ex-sec">${esc(c.title)}</h3>` : ''}
        <div class="ex-masonry">${c.items.map(it => pinHTML({ it, cat: c.id })).join('')}</div>`).join('');
  return `
    <section class="explorer" id="explorer">
      <label class="ex-search">${icon('search')}<input type="search" data-input="ex-search" value="${esc(q)}" placeholder="${tx('Un mot, une ville, un plat…')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="${tx('Rechercher')}"></label>
      <div id="ex-results" ${q ? '' : 'hidden'}>${q ? resultsHTML(q) : ''}</div>
      <div id="ex-pins" ${q ? 'hidden' : ''}>
        ${resumeHTML(true)}
        <div class="ex-chips" role="tablist">${GROUPS.map(x => `
          <button class="ex-chip ${x.id === cur ? 'on' : ''}" role="tab" aria-selected="${x.id === cur}" data-act="ex-cat" data-id="${x.id}">${esc(x.title)}</button>`).join('')}</div>${sections}
      </div>
    </section>`;
}
const hzDesc = d => esc(d).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${hz(run)}</span>`);

/* ---------- Recherche : mots, villes, plats, rubriques ---------- */

// Sans accents, sans tons, sans espaces : « nǐ hǎo », « ni3 hao3 » et « nihao » se valent
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s\d'’·-]/g, '');
let index = null;
const wordIndex = () => (index ||= [...new Map(WORDS.map(w => [w.hanzi, w])).values()].map(w => ({ w, py: norm(w.py), fr: norm(w.fr) })));

// Distance entre deux mots (lettres changées, ajoutées, enlevées ou inversées), au plus k ; k + 1 au-delà
export function near(a, b, k) {
  if (Math.abs(a.length - b.length) > k) return k + 1;
  let p2 = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
    }
    if (Math.min(...c) > k) return k + 1;
    [p2, p] = [p, c];
  }
  return Math.min(p[b.length], k + 1);
}

// Sans résultat exact, on cherche de nouveau en acceptant une faute de frappe (deux à partir de 6 lettres)
function resultsHTML(raw, fuzzy = false) {
  const q = raw.trim(), n = norm(q), han = /\p{Script=Han}/u.test(q);
  if (!q || (!han && n.length < 2)) return `<p class="muted small center">${tx('Tapez au moins deux lettres.')}</p>`;
  const k = n.length >= 6 ? 2 : 1;
  const hasPy = py => (fuzzy ? near(n, norm(py).slice(0, n.length), 1) <= 1 : norm(py).startsWith(n)); // pinyin : une faute au plus
  const hasFr = fr => (fuzzy ? String(fr).toLowerCase().split(/[^\p{L}]+/u).some(t => t && near(n, norm(t), k) <= k) : norm(fr).includes(n));
  const hit = (h, py, fr) => (han ? h.includes(q) : hasPy(py) || hasFr(fr));
  const tiles = ITEMS.filter(x => hasFr(x.it[2]) || hasFr(x.it[3])).slice(0, 4);
  const cities = CITIES.filter(c => hit(c[1], c[2], c[3])).slice(0, 4);
  const plats = PLATS.filter(p => hit(p.hz, p.py, p.fr)).slice(0, 6);
  // Mots : ceux dont le pinyin commence par la recherche d'abord, puis ceux qui la contiennent dans leur sens
  const ws = wordIndex().filter(x => (han ? x.w.hanzi.includes(q) : fuzzy ? hasPy(x.w.py) || hasFr(x.w.fr) : x.py.startsWith(n) || x.fr.includes(n)))
    .sort((a, b) => (a.py === n || a.fr === n ? 0 : 1) - (b.py === n || b.fr === n ? 0 : 1) || (a.w.lv ? 1 : 0) - (b.w.lv ? 1 : 0) || a.w.hanzi.length - b.w.hanzi.length)
    .slice(0, 30).map(x => x.w);
  // Proverbes : ceux du recueil d'abord ; phrases : il faut au moins 3 lettres
  const mine = new Set(proverbsCollected());
  const provs = CHENGYU.map((_, i) => i).filter(i => hit(CHENGYU[i][0], CHENGYU[i][1], CHENGYU[i][2])).sort((a, b) => mine.has(b) - mine.has(a)).slice(0, 4);
  const stories = [...STORIES, ...FEUILLETON].filter(st => (han ? st.lines.some(l => l[0].includes(q)) || (st.zh || '').includes(q) : hasFr(st.title) || st.lines.some(l => hasFr(l[2])))).slice(0, 4);
  const exs = han || n.length >= 3 ? (allExamples() || []).filter(x => (han ? x.h.includes(q) : hasFr(x.fr))).slice(0, 6) : [];
  const row = (attrs, img, title, sub) => `<button class="ex-res" ${attrs}>${img}<span class="ex-res-txt"><b>${title}</b><small>${sub}</small></span></button>`;
  const group = (label, html) => (html ? `<h3 class="ex-res-h">${label}</h3>${html}` : '');
  const out = group(tx('Rubriques'), tiles.map(({ it: [to, e, title, desc] }) => row(to === 'villes' ? `data-act="city-open" data-id="${cityNow()}"` : `data-act="explore" data-to="${to}"`,
    `<span class="ex-res-img ex-res-art">${to === 'villes' || to === 'carte' || to === 'hsk' ? art(to === 'hsk' ? 'diplome' : 'carte') : art(e)}</span>`, esc(title), hzDesc(desc))).join(''))
    + group(tx('Villes'), cities.map(c => row(`data-act="city-open" data-id="${c[0]}"`, `<span class="ex-res-img" style="${cityThumb(c[0])}"></span>`, `<span class="hz">${hz(c[1])}</span> ${esc(c[3])}`, `<span class="pyt">${esc(pinyinText(c[2]))}</span>`)).join(''))
    + group(tx('Plats'), plats.map(p => row(`data-act="cui-open" data-id="${p.id}"`, `<img class="ex-res-img" src="art/recits/${p.id}.webp" alt="" loading="lazy">`, esc(p.fr), `<span class="hz">${hz(p.hz)}</span> <span class="pyt">${esc(pinyinText(p.py))}</span>`)).join(''))
    + group(tx('Mots'), ws.map(w => row(`data-act="word" data-id="${esc(w.id)}"`, `<span class="ex-res-img ex-res-hz hz">${hz(w.hanzi)}</span>`, pinyinHTML(w.py), esc(w.fr))).join(''))
    + group(tx('Proverbes'), provs.map(i => row(`data-act="proverbe-voir" data-i="${i}"`, `<span class="ex-res-img ex-res-art">${art('rouleau')}</span>`, `<span class="hz">${hz(CHENGYU[i][0])}</span>`, esc(CHENGYU[i][2]))).join(''))
    + group(tx('Histoires'), stories.map(st => row(`data-act="search-story" data-id="${st.id}"`, `<span class="ex-res-img ex-res-art">${art('livre')}</span>`, esc(st.title), `<span class="hz">${hz(st.zh || st.lines[0][0])}</span>`)).join(''))
    + group(tx('Phrases d’exemple'), exs.map(x => row(`data-act="say" data-say="${esc(x.h)}"`, `<span class="ex-res-img ex-res-art">${icon('sound')}</span>`, `<span class="hz">${hz(x.h, x.py)}</span>`, esc(x.fr))).join(''));
  if (out) return fuzzy ? `<p class="muted small">${tx('Pas de résultat exact pour « {q} ». Résultats proches :', { q: esc(q) })}</p>${out}` : out;
  if (!fuzzy && !han && n.length >= 4) return resultsHTML(raw, true);
  return `<p class="muted small center">${tx('Aucun résultat pour « {q} ».', { q: esc(q) })}</p>`;
}

// Dernières recherches (celles qui ont mené à un résultat touché), proposées quand le champ est vide
const recentHTML = () => {
  const r = load('recherches', []);
  return r.length ? `<h3 class="ex-res-h">${tx('Dernières recherches')}</h3><div class="recent-q">${r.map(q => `<button class="chip" data-act="search-again" data-q="${esc(q)}">${icon('search')} ${esc(q)}</button>`).join('')}
    <button class="link small" data-act="search-forget">${tx('Effacer')}</button></div>` : '';
};
// Un résultat touché (recherche d'Explorer ou de l'en-tête) : la recherche est retenue ; la fiche de l'en-tête se ferme
// et la page s'ouvre dans l'onglet Explorer (un mot et une ville restent des fiches ; une phrase se lit sur place)
export function searchPicked(el) {
  const box = el.closest('#gs-results, #ex-results');
  if (!box) return;
  const q = (box.id === 'gs-results' ? $('.gsearch input') : $('#explorer [data-input="ex-search"]'))?.value.trim();
  if (q) save('recherches', [q, ...load('recherches', []).filter(x => x !== q)].slice(0, 6));
  const act = el.dataset.act;
  if (box.id !== 'gs-results' || ['say', 'search-again', 'search-forget'].includes(act)) return;
  closeSheet();
  if (act !== 'word' && act !== 'city-open') state.tab = 'explorer';
}

// À chaque lettre : seuls les résultats changent (le champ garde le clavier)
export function onExploreSearch(el) {
  if (el.value && !allExamples()) chargeExemples().then(m => m && el.isConnected && onExploreSearch(el));
  if (el.closest('#sheet')) { $('#gs-results').innerHTML = el.value ? resultsHTML(el.value) : recentHTML(); return; } // recherche de l'en-tête
  state.exQ = el.value;
  const res = document.getElementById('ex-results'), pins = document.getElementById('ex-pins');
  if (!res || !pins) return;
  res.hidden = !el.value; pins.hidden = !!el.value;
  res.innerHTML = el.value ? resultsHTML(el.value) : '';
}

const go = tab => { state.tab = tab; state.rp = null; state.ev = null; state.hist = null; state.hskp = null; state.outil = null; };
// Jeu de rôle, fêtes, histoire et mythologie s'ouvrent ici même, dans l'onglet Explorer
const page = (key, value) => { state.rp = null; state.ev = null; state.hist = null; state.hskp = null; state.outil = null; state[key] = value; state.pageTab = 'explorer'; };

const ROUTES = {
  tons() { go('tons'); },
  mots() { go('mots'); state.cards = null; state.vocabMode = 'liste'; },
  caracteres() { go('logique'); state.logicSec = 'construction'; },
  grammaire() { go('logique'); state.logicSec = 'grammaire'; },
  pinceau() { go('logique'); state.logicSec = 'pinceau'; },
  histoires() { go('histoires'); state.story = null; state.lectSec = ''; },
  dialogues() { go('histoires'); state.story = null; state.lectSec = 'dialogues'; },
  fiches() { go('fiches'); state.fiche = null; },
  voyage() { go('voyage'); state.voyage = { sec: 'prep', sit: null, quiz: null }; },
  phrases() { go('voyage'); state.voyage = { sec: 'phrases', sit: null, quiz: null }; },
  hsk() { state.tab = 'explorer'; page('hskp', true); },
  minijeux() { go('jeux'); state.game = null; state.quiz.session = null; },
  examens() { go('quiz'); state.quizSec = 'examens'; state.hsk = null; },
  texte() { page('outil', 'texte'); },
  causer() { page('outil', 'causer'); },
  virelangues() { page('outil', 'virelangues'); },
  role() { page('rp', { id: null }); },
  fetes() { page('ev', { id: null }); },
  histoire() { page('hist', { sec: 'histoire', id: null }); },
  mythes() { page('hist', { sec: 'mythes', id: null }); },
  superstitions() { page('hist', { sec: 'superstitions', id: null }); },
  cuisine() { page('hist', { sec: 'cuisine', id: null }); },
};
/* ---------- Mes épingles et mon passeport ---------- */

const resRow = (attrs, img, title, sub) => `<button class="ex-res" ${attrs}>${img}<span class="ex-res-txt"><b>${title}</b><small>${sub}</small></span></button>`;
function openPins() {
  const villes = pinsOf('villes').map(id => CITIES.find(c => c[0] === id)).filter(Boolean);
  const plats = pinsOf('plats').map(id => PLATS.find(p => p.id === id)).filter(Boolean);
  const mots = pinsOf('mots').map(id => WORDS.find(w => w.id === id)).filter(Boolean);
  const board = (title, html, n) => (n ? `<h3 class="section-title">${title} <span class="muted small">${n}</span></h3><div class="pins-board">${html}</div>` : '');
  openSheet(`
    <div class="sheet-body pins-sheet">
      <p class="eyebrow">${tx('Jouer')}</p>
      <h2>${art('epingle')} ${tx('Mes épingles')}</h2>
      ${villes.length + plats.length + mots.length ? '' : `<p class="muted">${tx('Rien d’épinglé pour l’instant : touchez « Épingler » sur la fiche d’un mot, d’un plat ou d’une ville.')}</p>`}
      ${board(tx('Villes'), villes.map(c => resRow(`data-act="city-open" data-id="${c[0]}"`, `<span class="ex-res-img" style="${cityThumb(c[0])}"></span>`, `<span class="hz">${hz(c[1])}</span> ${esc(c[3])}`, `<span class="pyt">${esc(pinyinText(c[2]))}</span>`)).join(''), villes.length)}
      ${board(tx('Plats'), plats.map(p => resRow(`data-act="cui-open" data-id="${p.id}"`, `<img class="ex-res-img" src="art/recits/${p.id}.webp" alt="" loading="lazy">`, esc(p.fr), `<span class="hz">${hz(p.hz)}</span> <span class="pyt">${esc(pinyinText(p.py))}</span>`)).join(''), plats.length)}
      ${board(tx('Mots'), mots.map(w => resRow(`data-act="word" data-id="${esc(w.id)}"`, `<span class="ex-res-img ex-res-hz hz">${hz(w.hanzi)}</span>`, pinyinHTML(w.py), esc(w.fr))).join(''), mots.length)}
    </div>`);
}

// Le passeport : un tampon rouge par ville atteinte dans la série, avec sa date
const dayDate = d => new Date(d * 86400000).toLocaleDateString(document.documentElement.lang || 'fr', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
function openPassport() {
  const stamps = load('passeport', {});
  let added = false;
  ROUTE.forEach(l => { if (isLessonDone(l.id) && !stamps[l.id]) { stamps[l.id] = today(); added = true; } });
  if (added) save('passeport', stamps);
  const n = ROUTE.filter(l => isLessonDone(l.id)).length;
  openSheet(`
    <div class="sheet-body passport-sheet">
      <div class="pass-head"><span class="hz">${hz('护照')}</span><div><h2>${tx('Mon passeport')}</h2><p class="small muted">${tx('{n} tampon sur {t}|{n} tampons sur {t}', { n, t: ROUTE.length })}</p></div></div>
      <p class="small muted">${tx('Chaque ville atteinte dans la série reçoit son tampon, à la date de votre arrivée.')}</p>
      <div class="pass-pages">${ROUTE.map((l, i) => {
        const c = CITIES.find(x => x[0] === l.id);
        const done = isLessonDone(l.id);
        return `<button class="pass-page ${done ? 'done' : ''}" data-act="city-open" data-id="${l.id}" aria-label="${esc(c[3])}">
          <span class="pass-stamp" style="--r:${((i * 37) % 17) - 8}deg">${done ? `<span class="hz">${hz(c[1])}</span><small>${esc(dayDate(stamps[l.id]))}</small>` : icon('lock')}</span>
          <b>${esc(c[3])}</b><small>${tx('Unité {n}', { n: i + 1 })}</small></button>`;
      }).join('')}</div>
    </div>`);
}

const openHub = id => {
  const [title, items] = HUBS[id];
  openSheet(`<div class="sheet-list"><h2>${title}</h2>${items.map(([to, e, t, d]) => resRow(`data-act="explore" data-to="${to}"`, `<span class="ex-res-img">${art(e)}</span>`, esc(t), ouvert(to) ? esc(d) : `${icon('lock')} ${tx('après l’unité {n}', { n: seuilDe(to) })}`)).join('')}</div>`);
};
const SHEETS = {
  monde: () => openHub('monde'),
  legendes: () => openHub('legendes'),
  'mots-tons': () => openHub('mots-tons'),
  lire: () => openHub('lire'),
  parler: () => openHub('parler'),
  epingles: openPins,
  passeport: openPassport,
  zodiaque: openZodiac,
  jardin: openGarden,
  village: openVillage,
  carte: openMap,
};

// Sous le rouleau : le recueil, et le jeu dès 4 proverbes
function recueilButtons() {
  const n = proverbsCollected().length;
  return `
    <button class="btn ghost wide" data-act="proverbe-recueil">${art('rouleau')} ${tx('Mon recueil · {n} proverbe sur {total}|Mon recueil · {n} proverbes sur {total}', { n, total: CHENGYU.length })}</button>
    ${n >= 4 ? `<button class="link" data-act="proverbe-jeu">${tx('Jouer à « Quel est le sens ? »')}</button>` : `<p class="small muted center">${tx('Encore {n} proverbe à découvrir pour ouvrir le jeu « Quel est le sens ? ».|Encore {n} proverbes à découvrir pour ouvrir le jeu « Quel est le sens ? ».', { n: 4 - n })}</p>`}`;
}

function recueilHTML() {
  const list = [...proverbsCollected()].reverse();
  return `
    <div class="sheet-list recueil">
      <h2>${tx('Mon recueil')} <span class="hz-inline">${hz('成语')}</span></h2>
      <p class="small muted">${tx('{n} proverbe sur {total}. Un nouveau chaque jour : ouvrez le proverbe du jour sur l’Accueil.|{n} proverbes sur {total}. Un nouveau chaque jour : ouvrez le proverbe du jour sur l’Accueil.', { n: list.length, total: CHENGYU.length })}</p>
      ${list.map(i => {
        const [h, py, sens] = CHENGYU[i];
        return `<button class="slim-row prov-row" data-act="proverbe-voir" data-i="${i}"><span class="hz">${hz(h, py)}</span>
          <span>${pinyinHTML(py)}<br><small>${esc(sens)}</small></span>${icon('play')}</button>`;
      }).join('')}
      ${list.length >= 4 ? `<button class="btn wide" data-act="proverbe-jeu">${tx('Jouer à « Quel est le sens ? »')}</button>` : ''}
    </div>`;
}

export const explorerActions = {
  // Loupe de l'en-tête : la même recherche qu'Explorer, depuis n'importe quel écran
  'search-open'() {
    openSheet(`<div class="gsearch"><label class="ex-search">${icon('search')}<input type="search" data-input="ex-search" placeholder="${tx('Un mot, une ville, un plat…')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="${tx('Rechercher')}"></label><div id="gs-results">${recentHTML()}</div></div>`);
    $('.gsearch input').focus();
  },
  'search-again'(el) { const i = $('.gsearch input'); if (i) { i.value = el.dataset.q; onExploreSearch(i); } },
  'search-forget'() { save('recherches', []); $('#gs-results').innerHTML = ''; },
  // Une histoire trouvée : elle s'ouvre dans l'onglet Histoires
  'search-story'(el) { const tab = state.tab; state.tab = 'histoires'; lectureActions['story-open'](el); if (state.story !== el.dataset.id) { state.tab = tab; rerender(false); } },
  'proverbe-open'() {
    collect(todayIndex());
    openSheet(`<div class="sheet-body">${proverbCard()}${recueilButtons()}</div>`);
  },
  'proverbe-recueil'() { openSheet(recueilHTML()); },
  'proverbe-voir'(el) {
    const i = Number(el.dataset.i);
    const add = proverbsCollected().includes(i) ? '' : `<button class="btn wide" data-act="proverbe-ajout" data-i="${i}">${tx('Ajouter à mon recueil')}</button>`;
    openSheet(`<div class="sheet-body">${proverbCard(i)}${add}<button class="btn ghost wide" data-act="proverbe-recueil">${art('rouleau')} ${tx('Voir mon recueil')}</button></div>`);
  },
  'proverbe-ajout'(el) { collect(Number(el.dataset.i)); toast(tx('Ajouté à votre recueil.')); explorerActions['proverbe-voir'](el); },
  'proverbe-jeu'() {
    closeSheet();
    state.tab = 'jeux';
    state.quiz.session = null;
    startGame('proverbes');
    rerender(false);
    window.scrollTo(0, 0);
  },
  'ex-cat'(el) { state.exCat = el.dataset.id; save('exGroupe', state.exCat); rerender(); window.scrollTo(0, 0); },
  explore(el) {
    const to = el.dataset.to;
    if (!HUBS[to] && $('#sheet')?.classList.contains('open')) closeSheet(); // venu d'une tuile regroupée
    if (SHEETS[to]) { SHEETS[to](); return; }
    ROUTES[to]?.();
    rerender(false);
    window.scrollTo(0, 0);
  },
};
