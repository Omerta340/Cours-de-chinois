// L'onglet Découvrir (state.tab 'explorer') : la carte, le voyage, la culture, et une recherche (mots, villes, plats, rubriques).
// Les tuiles de tous les onglets sont ici aussi : chaque rubrique n'a qu'une place.
import { CHENGYU, newTag, WORDS, ROUTE, STORIES, FEUILLETON } from '../data.js';
import { allExamples, chargeExemples } from '../exemples-charge.js';
import { newStories, lectureActions } from './lecture.js';
import { $, esc, hz, state, rerender, art, icon, sayBtn, pinyinHTML, pinyinText, openSheet, closeSheet, load, save, toast, hooks } from '../core.js';
import { startGame } from './jeux.js';
import { today, isLessonDone } from '../store.js';
import { openZodiac } from './zodiaque.js';
import { openGarden } from './jardin.js';
import { openMap, CITIES, cityThumb } from './carte.js';
import { PLATS } from '../cuisine.js';
import { reportLink } from './report.js';
import { ouvert, seuilDe } from '../ouvertures.js';
import { baoFigure } from './tresors.js';
import { favTresor } from '../tresors.js';
import { tx } from '../i18n.js';
import { pinsOf, resumeHTML } from '../epingles.js';

// Par section, les rubriques : [rubrique, dessin, titre, description]
const TUILES = {
  // Apprendre › Mots et règles
  outils: [
    ['mots', 'livre', tx('Vocabulaire'), tx('Tous les mots')],
    ['tons', 'tons', tx('Les tons'), tx('Règles et sons')],
    ['grammaire', 'ecrire', tx('Grammaire'), tx('L’ordre des mots')],
    ['caracteres', 'caractere', tx('Caractères'), tx('Comment ils sont construits')],
    ['pinceau', 'pinceau', tx('Calligraphie'), tx('Le pinceau et le maître')],
    ['fiches', 'fiches', tx('Fiches'), tx('Résumés des unités')],
  ],
  // S'exercer › Entraînement : parler, puis lire
  exercer: [
    ['causer', 'panda', tx('Discuter avec Bao'), tx('Il demande, vous répondez')],
    ['role', 'opera', tx('Une journée en Chine'), tx('Le jeu de rôle : dix moments d’une journée à Pékin.')],
    ['virelangues', 'son', tx('Virelangues'), tx('Pour délier la langue')],
    ['histoires', 'histoires', tx('Histoires'), tx('Lire en chinois')],
    ['dialogues', 'amis', tx('Dialogues'), tx('Par niveau HSK')],
    ['texte', 'coller', tx('Lire un texte ou une photo'), tx('Un message, un menu, un panneau')],
  ],
  // Profil › Moi
  monde: [
    ['jardin', 'jardin', tx('Mon jardin'), tx('Il grandit avec vous')],
    ['village', 'maison', tx('Mon village'), tx('Des boutiques à construire')],
    ['zodiaque', 'dragon', tx('Mon signe chinois'), tx('Le zodiaque')],
  ],
  decouvrir: [
    ['carte', 'carte', tx('Carte et villes de Chine'), tx('16 villes, lieux et plats')],
    ['voyage', 'valise', tx('Préparer mon voyage'), tx('Liste, adresse, phrases de survie')],
    ['cuisine', 'bol', tx('Cuisine chinoise'), tx('Les plats des régions')],
    ['fetes', 'lanterne', tx('Fêtes chinoises'), tx('Les événements')],
    ['histoire', 'qin', tx('Histoire de la Chine'), tx('Des origines à aujourd’hui')],
    ['mythes', 'change', tx('Mythologie'), tx('Dieux, héros et légendes')],
    ['superstitions', 'fuenvers', tx('Superstitions chinoises'), tx('Porte-bonheur et tabous')],
  ],
};
// Trouvables par la recherche : toutes les tuiles, l'exercice oral des dialogues et deux sections de S'exercer
const RUBRIQUES = [...Object.values(TUILES).flat(),
  ['ensemble', 'son', tx('Parler en même temps'), tx('Par-dessus la voix, de plus en plus vite')],
  ['poemes', 'pinceau', tx('Poèmes'), tx('Dix poèmes à écouter et à réciter')],
  ['ombres', 'opera', tx('Le théâtre d’ombres'), tx('Composez une pièce, les marionnettes la jouent')],
  ['soir', 'lune', tx('Le mode du soir'), tx('Pluie douce et trois mots avant de dormir')],
  ['karaoke', 'musique', tx('Karaoké'), tx('Quatre chansons au guzheng, à chanter soi-même')],
  ['minijeux', 'puzzle', tx('Mini-jeux'), tx('Jeux et duels')], ['examens', 'diplome', tx('Examens'), tx('Examens impériaux, brevets et HSK')]];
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

/* ---------- Tuiles et onglet Découvrir ---------- */

// Un lieu peint (tools/hd/lieux.js) : une case du dessin par rubrique, son nom sur une plaque au pied de l'objet
// Ce qui bouge dans une case : [image, classe], posé et animé par css/style.css (« Les lieux vivent »)
const VIE = {
  role: [['lieux/v-lanterne', 'l1'], ['lieux/v-lanterne', 'l2'], ['opera', 'masque']],
  virelangues: [['lieux/v-gong', 'gong'], ['lieux/v-maillet', 'maillet']],
  dialogues: [['lieux/v-vapeur', 'f1'], ['lieux/v-vapeur', 'f1 bis']],
  cuisine: [['lieux/v-vapeur', 'f2'], ['lieux/v-vapeur', 'f2 bis'], ['lieux/v-vapeur', 'f3']],
  fetes: [['tetedragon', 'lion'], ['lieux/v-lanterne', 'l3'], ['lieux/v-lanterne', 'l4']],
  mythes: [['dragon', 'dragon-ombre']],
  superstitions: [['lieux/v-patte', 'patte']],
  shop: [['lieux/v-lanterne', 'l5'], ['lieux/v-lanterne', 'l6'], ['ouverture/dedans', 'dedans'], ['ouverture/corps', 'corps'], ['ouverture/couvercle', 'couvercle']],
  village: [['lieux/v-battant', 'b1'], ['lieux/v-battant', 'b2']],
  zodiaque: [['dragonor', 'dragon-or']],
  mots: [['lieux/v-livre', 'livre']],
  tons: [1, 2, 3, 4, 5, 6].map(i => ['lieux/v-cloche', `cloche c${i}`]),
  caracteres: [['lieux/v-yong', 'yong']],
  pinceau: [1, 2, 3, 4].map(i => ['lieux/v-pinceau', `pinceau q${i}`]),
  fiches: [['lieux/v-parchemin', 'parchemin']],
  // La salle aux trésors (Profil › Collection)
  'c-images': [['lieux/v-portrait', 'portrait']],
  'c-couleurs': [1, 2, 3, 4].map(i => [`lieux/v-soie${i}`, `soie s${i}`]),
  'c-titres': [['lieux/v-honneur', 'honneur']],
  'c-badges': [['lieux/v-sceau', 'sceau']],
  'c-fetes': [['lieux/v-lanterne', 'l7'], ['lieux/v-lanterne', 'l8'], ['petards', 'petards']],
  'c-cadres': [['cadres/dragon', 'cadre']],
  // Le pavillon de thé (Profil › Amis)
  'a-carte': [['lettre', 'lettre']],
  'a-ajout': [['lieux/v-battant', 'b1'], ['lieux/v-battant', 'b2']],
  'a-aide': [['lieux/v-aide', 'aide']],
  // La foire du temple (S'exercer › Mini-jeux) ; la pluie de caractères est écrite, dans DESSUS
  'g-paires': [['lieux/v-tuile', 'tuile'], ['lieux/v-tuile', 'tuile bis']],
  'g-assembleur': [['lieux/v-bloc1', 'bloc1'], ['lieux/v-bloc2', 'bloc2']],
  'g-jumeaux': [['lieux/v-poupee', 'poupee'], ['lieux/v-poupee', 'poupee bis']],
  'g-mesure': [['lieux/v-fleau', 'fleau']],
  'g-clavier': [['lieux/v-type', 'type']],
  'g-oreille': [['lieux/v-tambour', 'tambour'], ['lieux/v-baguette', 'baguette'], ['lieux/v-baguette', 'baguette bis']],
  'g-resto': [['lieux/v-vapeur', 'f5'], ['lieux/v-vapeur', 'f5 bis']],
  'g-proverbes': [['lieux/v-qian', 'qian']],
  'g-duels': [['lieux/v-epee', 'epee'], ['lieux/v-epee', 'epee bis']],
  // La route du palais (S'exercer › Examens)
  'exam-palais': [['lieux/v-battant', 'pg'], ['lieux/v-battant', 'pd']],
  'exam-capitale': [['lieux/v-battant', 'pg'], ['lieux/v-battant', 'pd']],
  'exam-province': [['lieux/v-battant', 'pg'], ['lieux/v-battant', 'pd'], ['lieux/v-lanterne', 'l9'], ['lieux/v-lanterne', 'l10']],
  'exam-district': [['lieux/v-battant', 'pg'], ['lieux/v-battant', 'pd']],
};
const vie = to => (VIE[to] || []).map(([img, cl]) => `<img class="vie ${cl.replace(/\S+/g, 'v-$&')}" src="art/${img}.webp" alt="">`).join('');
const petales = n => '<i class="v-petale"></i>'.repeat(n);
const DESSUS = { // le reste, sans image
  causer: () => `<span class="lieu-bao">${baoFigure('salut')}</span>`,
  histoires: () => (newStories() ? newTag() : ''),
  badges: () => '<i class="v-eclat"></i>'.repeat(3),
  jardin: () => `<span class="v-rond">${petales(3)}</span>`,
  'c-tresors': () => `<img class="vie v-fav" src="art/tresors/${favTresor() || 'hulu'}.webp" alt="">${DESSUS.badges()}`,
  'c-jardin': () => petales(3),
  'c-album': () => '<i class="vie v-page"></i>',
  'g-pluie': () => [...'雨水木火'].map(h => `<i class="vie v-goutte hz" aria-hidden="true">${h}</i>`).join(''),
};
export const endroit = (to, attrs, nom, petit = '') => `<button ${attrs}>${vie(to)}${DESSUS[to]?.() || ''}<span class="lieu-nom"><b>${nom}</b>${petit ? `<small>${petit}</small>` : ''}</span></button>`;
export const lieuHTML = (id, section, avant = '') => `<div class="lieu lieu-${id}">${avant}${TUILES[section].map(([to, , nom]) =>
  endroit(to, `data-act="explore" data-to="${to}" ${ouvert(to) ? '' : 'disabled'}`, esc(nom), ouvert(to) ? '' : `${icon('lock')} ${tx('après l’unité {n}', { n: seuilDe(to) })}`)).join('')}${id === 'cour' ? petales(6) : ''}</div>`;

// La première fois dans un lieu peint, Bao montre un objet : « Touchez-moi ! ». Dès qu'on touche un objet du lieu, c'est compris.
// Là où il est déjà dans le décor (cour, palais, pavillon), seule sa bulle s'ajoute
export function guideLieu() {
  const lieu = document.querySelector('#view .lieu'), id = lieu?.className.match(/lieu-(\w+)/)[1], vus = load('guide', []);
  if (!lieu || vus.includes(id)) return;
  const objet = lieu.querySelector('.entrouverte') || [...lieu.querySelectorAll('button:not(:disabled, .ami-assis)')].find(b => b.querySelector('.lieu-nom'));
  if (!objet) return;
  const deja = lieu.querySelector('.lieu-bao, .ami-hote');
  objet.classList.add('guide');
  objet.insertAdjacentHTML('beforeend', `<span class="lieu-guide${deja ? ' seul' : ''}">${deja ? '' : baoFigure('salut')}<span class="guide-bulle"><b class="hz">${hz('点我！')}</b>${tx('Touchez-moi !')}</span></span>`);
  lieu.addEventListener('click', e => {
    if (!e.target.closest('button')) return;
    save('guide', [...load('guide', []).filter(x => x !== id), id]);
    objet.classList.remove('guide'); objet.querySelector('.lieu-guide')?.remove();
  });
}

export function viewExplorer() {
  const q = state.exQ || '';
  return `
    <section class="explorer" id="explorer">
      <label class="ex-search">${icon('search')}<input type="search" data-input="ex-search" value="${esc(q)}" placeholder="${tx('Un mot, une ville, un plat…')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="${tx('Rechercher')}"></label>
      <div id="ex-results" ${q ? '' : 'hidden'}>${q ? resultsHTML(q) : ''}</div>
      <div id="ex-pins" ${q ? 'hidden' : ''}>${resumeHTML(true)}${lieuHTML('place', 'decouvrir')}</div>
    </section>`;
}
const hzDesc = d => esc(d).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${hz(run)}</span>`);

/* ---------- Recherche : mots, villes, plats, rubriques ---------- */

// Sans accents, sans tons, sans espaces : « nǐ hǎo », « ni3 hao3 » et « nihao » se valent
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s\d'’·-]/g, '');
let index = null;
export const oublieIndex = () => { index = null; }; // un mot personnel a changé (views/listes.js)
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
function comparer(raw, fuzzy) {
  const q = raw.trim(), n = norm(q), han = /\p{Script=Han}/u.test(q), k = n.length >= 6 ? 2 : 1;
  const hasPy = py => (fuzzy ? near(n, norm(py).slice(0, n.length), 1) <= 1 : norm(py).startsWith(n)); // pinyin : une faute au plus
  const hasFr = fr => (fuzzy ? String(fr).toLowerCase().split(/[^\p{L}]+/u).some(t => t && near(n, norm(t), k) <= k) : norm(fr).includes(n));
  return { q, n, han, hasPy, hasFr, court: !q || (!han && n.length < 2) };
}
// Mots : ceux dont le pinyin commence par la recherche d'abord, puis ceux qui la contiennent dans leur sens (aussi pour views/listes.js)
export function motsTrouves(raw, fuzzy = false) {
  const { q, n, han, hasPy, hasFr, court } = comparer(raw, fuzzy);
  if (court) return [];
  return wordIndex().filter(x => (han ? x.w.hanzi.includes(q) : fuzzy ? hasPy(x.w.py) || hasFr(x.w.fr) : x.py.startsWith(n) || x.fr.includes(n)))
    .sort((a, b) => (a.py === n || a.fr === n ? 0 : 1) - (b.py === n || b.fr === n ? 0 : 1) || (a.w.lv ? 1 : 0) - (b.w.lv ? 1 : 0) || a.w.hanzi.length - b.w.hanzi.length)
    .slice(0, 30).map(x => x.w);
}
function resultsHTML(raw, fuzzy = false) {
  const { q, n, han, hasPy, hasFr, court } = comparer(raw, fuzzy);
  if (court) return `<p class="muted small center">${tx('Tapez au moins deux lettres.')}</p>`;
  const hit = (h, py, fr) => (han ? h.includes(q) : hasPy(py) || hasFr(fr));
  const tiles = RUBRIQUES.filter(x => hasFr(x[2]) || hasFr(x[3])).slice(0, 4);
  const cities = CITIES.filter(c => hit(c[1], c[2], c[3])).slice(0, 4);
  const plats = PLATS.filter(p => hit(p.hz, p.py, p.fr)).slice(0, 6);
  const ws = motsTrouves(raw, fuzzy);
  // Proverbes : ceux du recueil d'abord ; phrases : il faut au moins 3 lettres
  const mine = new Set(proverbsCollected());
  const provs = CHENGYU.map((_, i) => i).filter(i => hit(CHENGYU[i][0], CHENGYU[i][1], CHENGYU[i][2])).sort((a, b) => mine.has(b) - mine.has(a)).slice(0, 4);
  const stories = [...STORIES, ...FEUILLETON].filter(st => (han ? st.lines.some(l => l[0].includes(q)) || (st.zh || '').includes(q) : hasFr(st.title) || st.lines.some(l => hasFr(l[2])))).slice(0, 4);
  const exs = han || n.length >= 3 ? (allExamples() || []).filter(x => (han ? x.h.includes(q) : hasFr(x.fr))).slice(0, 6) : [];
  const row = (attrs, img, title, sub) => `<button class="ex-res" ${attrs}>${img}<span class="ex-res-txt"><b>${title}</b><small>${sub}</small></span></button>`;
  const group = (label, html) => (html ? `<h3 class="ex-res-h">${label}</h3>${html}` : '');
  const out = group(tx('Rubriques'), tiles.map(([to, e, title, desc]) => row(`data-act="explore" data-to="${to}"`,
    `<span class="ex-res-img ex-res-art">${art(e)}</span>`, esc(title), hzDesc(desc))).join(''))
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
// Un résultat touché (recherche de Découvrir ou de l'en-tête) : la recherche est retenue ; la fiche de l'en-tête se ferme
export function searchPicked(el) {
  const box = el.closest('#gs-results, #ex-results');
  if (!box) return;
  const q = (box.id === 'gs-results' ? $('.gsearch input') : $('#explorer [data-input="ex-search"]'))?.value.trim();
  if (q) save('recherches', [q, ...load('recherches', []).filter(x => x !== q)].slice(0, 6));
  const act = el.dataset.act;
  if (box.id !== 'gs-results' || ['say', 'search-again', 'search-forget'].includes(act)) return;
  closeSheet();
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
// Jeu de rôle, fêtes, récits… s'ouvrent par-dessus l'onglet où est leur tuile
const page = (tab, key, value) => { go(tab); state[key] = value; state.pageTab = tab; if (tab === 'quiz') { state.quiz.session = null; state.hsk = null; } };
const ROUTES = {
  tons() { go('tons'); },
  mots() { go('mots'); state.cards = null; state.vocabMode = 'liste'; },
  caracteres() { go('logique'); state.logicSec = 'construction'; },
  grammaire() { go('logique'); state.logicSec = 'grammaire'; },
  pinceau() { go('logique'); state.logicSec = 'pinceau'; },
  histoires() { go('histoires'); state.story = null; state.lectSec = ''; },
  dialogues() { go('histoires'); state.story = null; state.lectSec = 'dialogues'; },
  fiches() { go('fiches'); state.fiche = null; },
  voyage() { go('voyage'); state.voyage = { sec: '', sit: null, quiz: null }; },
  phrases() { go('voyage'); state.voyage = { sec: 'phrases', sit: null, quiz: null }; },
  hsk() { page('quiz', 'hskp', true); state.quizSec = 'examens'; },
  minijeux() { go('quiz'); state.quizSec = 'jeux'; state.game = null; state.quiz.session = null; },
  examens() { go('quiz'); state.quizSec = 'examens'; state.hsk = null; state.quiz.session = null; },
  texte() { page('quiz', 'outil', 'texte'); },
  causer() { page('quiz', 'outil', 'causer'); },
  virelangues() { page('quiz', 'outil', 'virelangues'); },
  poemes() { page('quiz', 'outil', 'poemes'); },
  karaoke() { page('quiz', 'outil', 'karaoke'); },
  ombres() { page('quiz', 'outil', 'ombres'); },
  soir() { page('quiz', 'outil', 'soir'); },
  ecouter() { page('quiz', 'outil', 'ecouter'); },
  ensemble() { page('quiz', 'outil', 'ensemble'); },
  role() { page('quiz', 'rp', { id: null }); },
  fetes() { page('explorer', 'ev', { id: null }); },
  histoire() { page('explorer', 'hist', { sec: 'histoire', id: null }); },
  mythes() { page('explorer', 'hist', { sec: 'mythes', id: null }); },
  superstitions() { page('explorer', 'hist', { sec: 'superstitions', id: null }); },
  cuisine() { page('explorer', 'hist', { sec: 'cuisine', id: null }); },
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
      <p class="eyebrow">${tx('Profil')}</p>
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

const SHEETS = {
  epingles: openPins,
  passeport: openPassport,
  zodiaque: openZodiac,
  jardin: openGarden,
  village: () => hooks.charge('village').then(m => m?.openVillage()),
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
  // Loupe de l'en-tête : la même recherche que Découvrir, depuis n'importe quel écran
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
    state.tab = 'quiz'; state.quizSec = 'jeux';
    state.quiz.session = null;
    startGame('proverbes');
    rerender(false);
    window.scrollTo(0, 0);
  },
  explore(el) {
    const to = el.dataset.to;
    if (SHEETS[to]) { SHEETS[to](); return; }
    closeSheet(); // depuis une fiche (« Quoi de neuf », les jeux d'un étal)
    ROUTES[to]?.();
    rerender(false);
    window.scrollTo(0, 0);
  },
};
