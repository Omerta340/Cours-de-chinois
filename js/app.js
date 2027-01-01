// Point d'entrée : onglets, rendu et actions.
import { $, hooks, state, icon, speak, hz, toast, closeSheet, applySettings, settings, art, glide } from './core.js';
import { streak, todayCount, isSeen } from './store.js';
import { unitsDone } from './serie.js';
import { WORDS } from './data.js';
import { viewAccueil, accueilActions } from './views/accueil.js';
import { viewTons, tonsActions } from './views/tons.js';
import { viewMots, motsActions } from './views/mots.js';
import { viewLogique, logiqueActions } from './views/logique.js';
import { coursActions } from './views/cours.js';
import { viewApprendre, serieActions, poseRouleau } from './views/serie.js';
import { viewQuiz, quizActions } from './views/quiz.js';
import { reglagesActions, onSettingInput } from './views/reglages.js';
import { fichesActions, viewFiches } from './views/fiches.js';
import { viewProfil, profilActions, importBackup } from './views/profil.js';
import { brevetsActions } from './views/brevets.js';
import { viewHskPage } from './views/hsk-examen.js';
import { lectureActions, viewLecture } from './views/lecture.js';
import { jeuxActions } from './views/jeux.js';
import { extrasActions, applyFeteDecor } from './views/extras.js';
import { carteActions, onMapInput } from './views/carte.js';
import { partageActions, readChallenge } from './views/partage.js';
import { splash, sfx } from './fx.js';
import './traduire.js';
import { refreshUnlocks } from './game.js';
import { initChartTips } from './charts.js';
import { reportActions } from './views/report.js';
import { viewRole, roleActions } from './views/role.js';
import { theatreActions, fermeTheatre } from './theatre.js';
import { viewEcouter, ecouterActions } from './views/ecouter.js';
import { zodiacActions } from './views/zodiaque.js';
import { pinceauActions } from './views/pinceau.js';
import { writerActions } from './writer.js';
import { recordActions } from './views/record.js';
import { jardinActions, initGardenScroll } from './views/jardin.js';
import { viewExplorer, guideLieu, explorerActions, onExploreSearch, searchPicked } from './views/explorer.js';
import { viewEvents, evenementsActions } from './views/evenements.js';
import { tresorsActions, flushReveals } from './views/tresors.js';
import { amisActions, readFriendLink, syncFriends, publishMine } from './views/amis.js';
import { compteActions, readKeyFile, initCloud } from './views/compte.js';
import { initMail } from './mail.js';
import { initRappel } from './rappel.js';
import { ecouteActions } from './ecoute.js';
import { semaineActions, trackWeek, trackMonth } from './views/semaine.js';
import { trackYear } from './annee.js';
import { duelsActions, syncDuels } from './views/duels.js';
import { onboardingActions, startOnboarding } from './views/onboarding.js';
import { applySkin, closeReward, openGrades, openBadges, openShop, coins, coinIcon, boostLeft, useStreakLanterns } from './game.js';
import { viewBoutique, boutiqueActions } from './views/boutique.js';
import { neufActions, initNeuf } from './views/neuf.js';
import { listesActions, onListeInput, readListe } from './views/listes.js';
import { epinglesActions, noteResume, resumeData } from './epingles.js';
import { saisonActions, applyTermeColor } from './views/saison.js';
import { tx, lang, dayText, DAY_LONG, DAY_SHORT, DAY_WEEKDAY } from './i18n.js';

// Rubriques chargées à leur première visite, pour que l'app s'ouvre plus vite (le service worker les garde : elles marchent aussi hors connexion)
const TARD = {
  recits: () => import('./views/recits.js'), voyage: () => import('./views/voyage.js'), village: () => import('./views/village.js'),
  texte: () => import('./views/texte.js'), causer: () => import('./views/causer.js'), virelangues: () => import('./views/virelangues.js'), poemes: () => import('./views/poemes.js'), karaoke: () => import('./views/karaoke.js'), soir: () => import('./views/soir.js'), ombres: () => import('./views/ombres.js'), ensemble: () => import('./views/ensemble.js'),
  annee: () => import('./views/annee.js'), nouvelan: () => import('./views/nouvelan.js'), nom: () => import('./views/nom.js'),
};
const chargees = {};
// Le module d'une rubrique, ses actions branchées ; rien sans réseau, la toute première fois
const charge = hooks.charge = async nom => {
  if (!chargees[nom]) {
    try { chargees[nom] = await TARD[nom](); } catch { toast(tx('Connectez-vous pour ouvrir cette rubrique la première fois.')); return null; }
    for (const [k, v] of Object.entries(chargees[nom])) if (k.endsWith('Actions')) Object.assign(ACTIONS, v);
  }
  return chargees[nom];
};
const tard = (nom, vue) => () => {
  if (chargees[nom]) return chargees[nom][vue]();
  charge(nom).then(m => { if (m) render(); });
  return `<p class="muted center">${tx('Chargement…')}</p>`;
};

// Écrans (state.tab) : titre, titre chinois, vue
const VIEWS = {
  accueil: [tx('Accueil'), '首页', viewAccueil],
  apprendre: [tx('Apprendre'), '学习', viewApprendre],
  quiz: [tx('S’exercer'), '练习', viewQuiz],
  explorer: [tx('Découvrir'), '发现', viewExplorer],
  profil: [tx('Profil'), '我的', viewProfil],
  // Pages rangées dans un onglet (RANGE)
  tons: [tx('Les tons'), '声调', viewTons],
  mots: [tx('Vocabulaire'), '词汇', viewMots],
  logique: [tx('Caractères'), '汉字', viewLogique],
  fiches: [tx('Fiches'), '卡片', viewFiches],
  histoires: [tx('Histoires'), '故事', viewLecture],
  voyage: [tx('Voyage'), '旅行', tard('voyage', 'viewVoyage')],
  // La boutique, ouverte par le compteur de pièces en haut de l'écran
  boutique: [tx('Boutique'), '商店', viewBoutique],
};
// Où est la tuile de chaque page : [onglet, réglage, section]. La flèche « retour » y ramène
const OUTIL = ['apprendre', 'coursSec', 'outils'];
const RANGE = { mots: OUTIL, tons: OUTIL, logique: OUTIL, fiches: OUTIL, histoires: ['quiz', 'quizSec', 'entrainement'], voyage: ['explorer'] };
// Barre du bas : identifiant, libellé, chinois, icône
const NAV = [
  ['accueil', tx('Accueil'), '首页', 'maison'],
  ['apprendre', tx('Apprendre'), '学习', 'rouleau'],
  ['quiz', tx('S’exercer'), '练习', 'boulier'],
  ['explorer', tx('Découvrir'), '发现', 'boussole'],
  ['profil', tx('Profil'), '我的', 'panda'],
];
// Le boulier et la boussole en plusieurs morceaux : les boules glissent et l'aiguille tourne quand l'onglet s'ouvre
const MORCEAUX = { boulier: ['tringles', 'boules1', 'boules2'], boussole: ['cadran', 'aiguille'] };
const objet = ic => (MORCEAUX[ic] ? `<svg class="art" viewBox="0 0 48 48" aria-hidden="true">${MORCEAUX[ic].map(n => `<image class="o-${n}" href="art/${n}.webp" width="48" height="48"/>`).join('')}</svg>` : art(ic, `o-${ic}`));
const navOf = tab => RANGE[tab]?.[0] || (tab === 'boutique' ? navOf(state.shopFrom || 'accueil') : tab);

// Pages ouvertes par-dessus un onglet, et qui y restent : titre, titre chinois, vue
const RECITS = { histoire: [tx('Histoire de la Chine'), '中国历史'], mythes: [tx('Mythologie'), '神话'], superstitions: [tx('Superstitions chinoises'), '吉凶'], cuisine: [tx('Cuisine chinoise'), '中国菜'] };
const OUTILS = { texte: [tx('Lire un texte'), '读中文', tard('texte', 'viewTexte')], causer: [tx('Discuter avec Bao'), '聊天', tard('causer', 'viewCauser')], virelangues: [tx('Virelangues'), '绕口令', tard('virelangues', 'viewVirelangues')], poemes: [tx('Poèmes'), '诗歌', tard('poemes', 'viewPoemes')], karaoke: [tx('Karaoké'), '卡拉OK', tard('karaoke', 'viewKaraoke')], soir: [tx('Le mode du soir'), '晚上', tard('soir', 'viewSoir')], ombres: [tx('Le théâtre d’ombres'), '皮影戏', tard('ombres', 'viewOmbres')], ensemble: [tx('Parler en même temps'), '跟着说', tard('ensemble', 'viewEnsemble')], ecouter: [tx('Écouter sans lire'), '听对话', viewEcouter] };
const pageOuverte = () => (state.pageTab !== state.tab || (state.tab === 'quiz' && (state.quiz.session || state.hsk)) ? null // un exercice en cours passe devant
  : state.rp ? [tx('Une journée en Chine'), '中国一日游', viewRole] : state.ev ? [tx('Fêtes chinoises'), '节日', viewEvents]
  : state.hist ? [...RECITS[state.hist.sec], tard('recits', 'viewRecits')] : state.hskp ? [tx('Les niveaux HSK'), '考试', viewHskPage] : OUTILS[state.outil]);

// Le titre tient toujours en entier : le chinois s'efface d'abord, puis les lettres rapetissent un peu.
// Refait quand la police des titres arrive (elle se charge après le premier affichage) et quand l'écran tourne.
function fitTitle() {
  const t = $('#title'), bar = t.parentElement;
  // Au dixième de pixel : scrollWidth arrondit, et un titre trop long de 0,2 px finissait en « … »
  const texte = document.createRange();
  const over = () => { texte.selectNodeContents(t); return texte.getBoundingClientRect().width > t.getBoundingClientRect().width; };
  bar.classList.remove('title-row'); t.classList.remove('tight'); t.style.fontSize = '';
  if (!over()) return;
  t.classList.add('tight');
  for (let s = parseFloat(getComputedStyle(t).fontSize); over() && s > 15; s--) t.style.fontSize = `${s - 1}px`;
  // Toujours trop long (petit iPhone, texte agrandi) : le titre passe en entier sur sa propre ligne
  if (over()) { t.classList.remove('tight'); t.style.fontSize = ''; bar.classList.add('title-row'); }
}
document.fonts?.addEventListener('loadingdone', fitTitle);
addEventListener('resize', fitTitle);

let brandBack = null;
function render(keepScroll = true) {
  const y = window.scrollY;
  if (!VIEWS[state.tab]) state.tab = 'accueil';
  const page = pageOuverte();
  let [label, zh, view] = page || VIEWS[state.tab];
  // La page « Caractères » porte le nom de la rubrique ouverte
  if (state.tab === 'logique') [label, zh] = { grammaire: [tx('Grammaire'), '语法'], pinceau: [tx('Calligraphie'), '书法'] }[state.logicSec] || [label, zh];
  if (state.tab === 'histoires' && state.lectSec === 'dialogues') [label, zh] = [tx('Dialogues'), '对话'];
  const nav = navOf(state.tab);
  $('#view').innerHTML = view();
  guideLieu();
  // Une fiche ouverte dans une page : son retour monte dans la barre du haut, et son titre reste s'il dit autre chose que la barre
  const tete = $('#view .lesson-head'), fleche = tete?.querySelector('.ghost-x'), sous = tete?.querySelector('h2');
  if (fleche) (sous && !sous.textContent.trim().startsWith(label) ? fleche : tete).remove();
  const title = $('#title');
  title.innerHTML = `${label} <span class="hz-inline">${hz(zh)}</span>`;
  // Dans une page, le sceau devient un bouton « retour »
  const back = fleche?.dataset.act || (page || RANGE[state.tab] ? 'retour' : state.tab === 'boutique' ? 'shop-back' : '');
  if (back !== brandBack) {
    brandBack = back;
    $('.brand').firstElementChild.outerHTML = back // le premier seulement : le signe « hors ligne » reste
      ? `<button class="back-btn" data-act="${back}" aria-label="${tx('Retour')}">${icon('back')}</button>`
      : '<img class="seal" src="icons/logo.webp" alt="" width="36" height="36">';
  }
  // La série de jours et l'objectif du jour (l'anneau se remplit), en haut de chaque écran
  const s = streak(), done = todayCount(), goal = settings.goal;
  const dayBtn = $('#day-btn');
  dayBtn.innerHTML = `<span class="day-ring${done >= goal ? ' full' : ''}" style="--p:${Math.min(100, Math.round((done / goal) * 100))}"><span>${art('lanterne')}</span></span><b>${s}</b>`;
  dayBtn.setAttribute('aria-label', tx('Série : {n} jour. Objectif du jour : {k} sur {g}|Série : {n} jours. Objectif du jour : {k} sur {g}', { n: s, k: Math.min(done, goal), g: goal }));
  // Les pièces, en haut de chaque écran (un appui ouvre la boutique)
  const boost = boostLeft();
  $('#coins-btn').innerHTML = `${coinIcon()}<b id="coins-n">${coins()}</b>${boost ? '<i class="boost-badge">×2</i>' : ''}`;
  $('#coins-btn').classList.toggle('on', state.tab === 'boutique');
  fitTitle();
  nouvelEcran();
  initGardenScroll($('#view'));
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === nav));
  document.querySelectorAll('.tab-zh').forEach((el, i) => { el.innerHTML = hz(NAV[i][2]); });
  if (!topbarWatched) measureTopbar();
  window.scrollTo(0, keepScroll ? y : 0);
  poseRouleau(!keepScroll);
}
// Un autre écran (autre titre, ou une page ouverte ou fermée) : il apparaît en fondu très court, comme une goutte d'encre qui se pose sous le doigt. Une question suivante ou un simple réglage ne fait rien.
let ecran, ouvertOnglet, touche = [0, 0, -1e4];
addEventListener('pointerdown', e => { touche = [e.clientX, e.clientY, performance.now()]; }, { capture: true, passive: true });
function nouvelEcran() {
  const v = $('#view'), avant = ecran; ecran = [state.tab, brandBack, $('#title').textContent, v.querySelector('.lesson-head h2')?.textContent, !!v.querySelector('.ghost-x')].join('|');
  const onglet = NAV.findIndex(n => n[0] === navOf(state.tab)), sens = Math.sign(onglet - ouvertOnglet); ouvertOnglet = onglet;
  if (!avant || ecran === avant) return;
  // Un autre onglet : l'écran se déroule de côté comme un rouleau de soie, sous le bâton de bois qui roule vers l'onglet d'avant
  if (sens) {
    document.querySelector('.deroule')?.remove();
    document.body.insertAdjacentHTML('beforeend', `<i class="deroule${sens < 0 ? ' retour' : ''}" aria-hidden="true"><b></b></i>`);
    document.body.lastElementChild.addEventListener('animationend', e => { if (e.animationName === 'deroule') e.target.remove(); });
    return;
  }
  v.classList.remove('se-pose'); void v.offsetWidth; v.classList.add('se-pose');
  if (performance.now() - touche[2] > 900) return; // venu tout seul : pas de goutte
  document.body.insertAdjacentHTML('beforeend', `<i class="encre-pose" aria-hidden="true" style="left:${touche[0]}px;top:${touche[1]}px"></i>`);
  const goutte = document.body.lastElementChild; setTimeout(() => goutte.remove(), 450);
}
hooks.render = (k) => render(k);
// L'écran principal d'un onglet : on ferme les pages ouvertes par-dessus (une partie en cours reste enregistrée)
function mainScreen() {
  state.fiche = null;
  state.rp = null;
  state.ev = null;
  state.hist = null;
  state.hskp = null;
  state.outil = null;
  state.exQ = '';
  state.story = null;
  state.game = null;
  state.coursSec = 'parcours';
  state.runOpen = false;
  if (state.cards?.source === 'review') state.cards = null;
}

// Changer d'onglet : il s'ouvre toujours en haut (Apprendre : devant Bao), sur son écran principal
function goTo(target, reglage, section) {
  state.tab = target;
  mainScreen();
  if (reglage) state[reglage] = section;
  render(false);
  flushReveals();
}

const ACTIONS = {
  'app-reload'() { location.reload(); },
  tab(el) {
    if (el.closest('#sheet')) closeSheet(); // depuis « Quoi de neuf »
    const target = el.dataset.tab;
    sfx('onglet', NAV.findIndex(n => n[0] === target)); // chaque onglet a sa note de guzheng
    // Toucher l'onglet déjà ouvert : retour en haut et à son écran principal
    if (target === state.tab) {
      mainScreen();
      render(false);
      window.scrollTo({ top: 0, behavior: glide() });
      return;
    }
    goTo(target);
  },
  retour() { goTo(...(RANGE[state.tab] || [state.tab])); },
  say(el) { speak(el.dataset.say); },
  jump(el) { document.getElementById(el.dataset.to)?.scrollIntoView({ behavior: glide(), block: 'start' }); },
  'say-slow'(el) { speak(el.dataset.say, 0.45); },
  'sheet-close'() { closeSheet(); },
  'offline-info'() { toast(tx('Hors ligne : les leçons, les mots et les sons déjà sur le téléphone marchent. Amis, duels et sauvegarde reprennent avec le réseau.')); },
  ...accueilActions,
  ...tonsActions,
  ...motsActions,
  ...logiqueActions,
  ...coursActions,
  ...serieActions,
  ...quizActions,
  ...reglagesActions,
  ...fichesActions,
  ...profilActions,
  ...brevetsActions,
  ...lectureActions,
  ...jeuxActions,
  ...extrasActions,
  ...carteActions,
  ...partageActions,
  ...reportActions,
  ...onboardingActions,
  ...roleActions, ...theatreActions,
  ...ecouterActions,
  ...zodiacActions,
  ...pinceauActions,
  ...writerActions, ...recordActions,
  ...jardinActions,
  ...explorerActions,
  ...semaineActions,
  ...duelsActions,
  ...evenementsActions,
  ...tresorsActions,
  ...amisActions,
  ...compteActions,
  ...boutiqueActions,
  ...epinglesActions,
  ...listesActions,
  ...neufActions,
  ...saisonActions,
  ...ecouteActions,
  'reward-close'() { closeReward(); flushReveals(); },
  'outil-quit'() { state.outil = null; render(false); },
  // Une épingle ou la carte ouvrent un récit ou un plat : la rubrique se charge, puis prend la main (ses actions remplacent celles-ci)
  ...Object.fromEntries(['hist-open', 'myth-open', 'sup-open', 'cui-open', 'hist-goto'].map(a => [a, async el => { if (await charge('recits')) ACTIONS[a](el); }])),
  async 'annee-open'(el) { if (await charge('annee')) ACTIONS['annee-open'](el); },
  async 'na-open'(el) { if (await charge('nouvelan')) ACTIONS['na-open'](el); },
  async 'nom-open'(el) { if (await charge('nom')) ACTIONS['nom-open'](el); },
  async 'ens-lance'(el) { if (await charge('ensemble')) ACTIONS['ens-lance'](el); }, // depuis la séance du jour
  'open-grades'() { openGrades(); },
  'open-badges'() { openBadges(); },
  'open-shop'(el) { openShop(el?.dataset?.rayon); },
  // « Reprendre » : rouvre la dernière chose ouverte, dans son onglet
  'resume-go'() {
    const r = resumeData();
    if (!r || !ACTIONS[r.act]) return;
    state.tab = r.act === 'story-open' ? 'histoires' : 'explorer';
    render();
    const el = document.createElement('button');
    Object.entries(r.data || {}).forEach(([k, v]) => { el.dataset[k] = v; });
    ACTIONS[r.act](el);
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.act];
  if (!fn) return;
  e.stopPropagation();
  noteResume(el);
  searchPicked(el);
  // Dans un lieu peint, l'objet touché réagit (gong, coffre, portes…), puis la rubrique s'ouvre
  if (el.closest('.lieu') && glide() === 'smooth') { if (el.matches('.touche')) return; el.classList.add('touche'); setTimeout(() => { fn(el, e); el.classList.remove('touche'); }, 220); return; }
  fn(el, e);
});

document.addEventListener('input', e => {
  if (e.target.dataset.input === 'rate') onSettingInput(e.target);
  if (e.target.dataset.input === 'carte-temps') onMapInput(e.target);
  if (e.target.dataset.input === 'ex-search') onExploreSearch(e.target);
  if (e.target.dataset.input === 'liste-cherche') onListeInput(e.target);
});
document.addEventListener('change', e => {
  if (e.target.dataset.input === 'voice' || e.target.dataset.input === 'rappel-h') onSettingInput(e.target);
  if (e.target.dataset.input === 'import') importBackup(e.target);
  if (e.target.dataset.input === 'liste-nom') onListeInput(e.target);
  if (e.target.dataset.input === 'acct-file') readKeyFile(e.target);
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (document.querySelector('.th')) fermeTheatre(); else closeSheet(); } });

// Retour du téléphone (geste ou bouton) : ferme la fiche ou le jeu, ou fait comme la flèche du haut ; l'app ne se ferme pas par accident
history.replaceState({ zw: 0 }, '');
history.pushState({ zw: 1 }, '');
window.addEventListener('popstate', () => {
  history.pushState({ zw: 1 }, '');
  if ($('.th')) fermeTheatre();
  else if ($('#sheet').classList.contains('open')) closeSheet();
  else if (state.game && state.tab === 'quiz') ACTIONS['game-quit']();
  else $('.back-btn')?.click();
});

// Pas de zoom sur la page : Safari sur iPhone ignore user-scalable=no, on bloque donc le geste à deux doigts
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });

// Fiche ouverte : sur iPhone, un glissement ne doit jamais faire défiler la page derrière.
// Hors de la fiche on bloque ; dans la fiche, on bloque seulement quand elle est déjà en haut ou en bas.
let touchX = 0, touchY = 0;
document.addEventListener('touchstart', e => { touchX = e.touches[0]?.clientX ?? 0; touchY = e.touches[0]?.clientY ?? 0; }, { passive: true });
// Glisser le doigt de côté : le sous-onglet voisin, puis l'onglet voisin (jamais pendant une partie, sur une page ouverte, ni sur ce qui défile de côté ; les bords sont laissés à l'iPhone)
let glisse = 0;
const defileDeCote = el => { for (; el && el !== document.body; el = el.parentElement) if (el.matches('input, textarea, canvas, [draggable="true"]') || (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX))) return true; return false; };
document.addEventListener('touchstart', e => {
  const x = e.touches[0].clientX;
  glisse = e.touches.length === 1 && x > 24 && x < innerWidth - 24 && e.target.matches('html, body, #view, #view *') && !document.documentElement.matches('.sheet-open, .th-ouvert') && !document.querySelector('#view :is(.back-btn, .ghost-x), .badge-overlay, .unlock-overlay') && !brandBack && !defileDeCote(e.target) ? e.timeStamp : 0;
}, { passive: true });
document.addEventListener('touchend', e => {
  const t = e.changedTouches[0], dx = t.clientX - touchX, vers = dx < 0 ? 'nextElementSibling' : 'previousElementSibling';
  if (!glisse || e.timeStamp - glisse > 600 || Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(t.clientY - touchY)) return;
  (document.querySelector('#view .subnav button.on')?.[vers] || document.querySelector('.tabbar button.on')?.[vers])?.click();
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (e.touches.length > 1) { e.preventDefault(); return; } // deux doigts : pas de zoom
  if (!document.documentElement.matches('.sheet-open, .th-ouvert')) return;
  const t = e.touches[0];
  if (!t) return;
  const dx = t.clientX - touchX, dy = t.clientY - touchY;
  if (e.target.closest?.('input[type="range"]') || Math.abs(dx) > Math.abs(dy)) return; // curseurs et listes horizontales
  const panel = e.target.closest?.('.sheet-panel, .th-panneau');
  if (!panel) { e.preventDefault(); return; }
  const atTop = panel.scrollTop <= 0;
  const atBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1;
  if ((atTop && dy > 0) || (atBottom && dy < 0)) e.preventDefault();
}, { passive: false });

/* ---------- Démarrage ---------- */

applySettings();
applySkin();
applyFeteDecor();
applyTermeColor();

// Hauteur de la barre du haut, pour que les onglets internes restent collés juste dessous
// (la valeur est divisée par la taille du texte, car les onglets internes sont eux-mêmes agrandis)
function measureTopbar() {
  const zoom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zoom')) || 1;
  document.documentElement.style.setProperty('--topbar-h', `${$('.topbar').getBoundingClientRect().height / zoom}px`);
}
// Mesurée seulement quand sa taille change (pas à chaque écran : la mesure forcerait un calcul de mise en page en plus)
const topbarWatched = 'ResizeObserver' in window;
if (topbarWatched) new ResizeObserver(measureTopbar).observe($('.topbar'));
measureTopbar();
window.addEventListener('resize', measureTopbar);
$('.tabbar').innerHTML = `<div class="fret" aria-hidden="true"></div>` + NAV.map(([id, label, zh, ic]) =>
  `<button data-act="tab" data-tab="${id}" class="${id === navOf(state.tab) ? 'on' : ''}">
    <span class="tab-ic">${objet(ic)}</span><span class="tab-fr">${label}</span><span class="tab-zh">${zh}</span>
  </button>`).join('');
// Au lancement, toujours l'accueil (avec, le lundi, le bilan de la semaine passée)
trackWeek(); trackMonth(); trackYear();
state.tab = 'accueil';
initNeuf(!unitsDone() && !WORDS.some(isSeen));
// Les libellés fixes de la page, dans la langue choisie
$('#coins-btn').setAttribute('aria-label', tx('Boutique'));
$('.gear').setAttribute('aria-label', tx('Réglages'));
$('.search-btn').setAttribute('aria-label', tx('Rechercher'));
$('.offline').setAttribute('aria-label', tx('Hors ligne'));
// Sans réseau : un petit nuage barré sur le logo (un toucher dit ce qui marche quand même)
const onNet = () => { $('.offline').hidden = navigator.onLine; };
addEventListener('online', onNet); addEventListener('offline', onNet); onNet();
$('.tabbar').setAttribute('aria-label', tx('Navigation'));
$('.sheet-x').setAttribute('aria-label', tx('Fermer'));
render(false);
// Jours oubliés : les lanternes de série s'allument à votre place
const lit = useStreakLanterns();
if (lit) setTimeout(() => { toast(tx('Votre lanterne de série s’est allumée : votre série continue !|Vos {n} lanternes de série se sont allumées : votre série continue !', { n: lit })); render(); }, 1800);
splash();
startOnboarding();
readChallenge();
readFriendLink();
readListe();
// Serveur des amis : ma carte et celles de mes amis se mettent à jour à l'ouverture et au retour dans l'app
setTimeout(async () => { await syncFriends(); syncDuels(); }, 2500);
// Au repos après le lancement : les formats de date sont préparés, le Profil et les statistiques s'ouvrent ensuite plus vite
(window.requestIdleCallback || (f => setTimeout(f, 3000)))(() => [DAY_LONG, DAY_SHORT, DAY_WEEKDAY].forEach(o => dayText(0, o)));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { syncFriends(); syncDuels(); trackWeek(); trackMonth(); trackYear(); }
  else publishMine({ keepalive: true }).catch(() => {});
});
refreshUnlocks();
initCloud(); // sauvegarde en ligne automatique
initMail(); // sauvegarde liée à l'e-mail
initRappel(); // rappel quotidien : l'app a été ouverte aujourd'hui
setTimeout(flushReveals, 1800); // trésors découverts (exploits déjà accomplis, trouvailles en attente)
setTimeout(() => import('./horsligne.js').then(m => m.syncPack()).catch(() => {}), 6000); // sons et tracés du voyage changés depuis : retéléchargés seuls
initChartTips();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Mise à jour : on vérifie à chaque retour dans l'app ; quand une nouvelle version est prête (son code téléchargé),
  // un bandeau propose de relancer, sans interrompre ce qu'on fait. Sinon, elle s'ouvre au prochain lancement.
  const was = navigator.serviceWorker.controller?.scriptURL;
  const langOf = u => new URL(u).searchParams.get('lang');
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Après un changement de langue, le nouveau service worker n'est pas une nouvelle version de l'app
    if (!was || $('.update-bar') || (langOf(was) && langOf(was) !== langOf(navigator.serviceWorker.controller.scriptURL))) return;
    document.body.insertAdjacentHTML('beforeend', `<button class="update-bar" data-act="app-reload">${tx('Nouvelle version de l’app prête')} · <b>${tx('Relancer')}</b></button>`);
  });
  navigator.serviceWorker.register(`./sw.js?lang=${lang}`, { updateViaCache: 'none' }).then(reg => {
    const suite = () => navigator.serviceWorker.ready.then(r => r.active.postMessage('images')); // le reste des images, là où il s'était arrêté
    reg.update(); suite();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { reg.update(); suite(); } });
  }).catch(() => {});
}
