// Point d'entrée : onglets, rendu et actions.
import { $, save, load, hooks, state, icon, speak, hz, toast, closeSheet, applySettings } from './core.js';
import { viewAccueil, accueilActions } from './views/accueil.js';
import { viewTons, tonsActions } from './views/tons.js';
import { viewMots, motsActions } from './views/mots.js';
import { viewLogique, logiqueActions } from './views/logique.js';
import { viewQuiz, quizActions } from './views/quiz.js';
import { reglagesActions, onSettingInput } from './views/reglages.js';
import { recordActions } from './views/record.js';
import { fichesActions } from './views/fiches.js';
import { viewProfil, profilActions, importBackup } from './views/profil.js';
import { brevetsActions } from './views/brevets.js';
import { lectureActions } from './views/lecture.js';
import { jeuxActions } from './views/jeux.js';
import { extrasActions, applyFeteDecor } from './views/extras.js';
import { carteActions } from './views/carte.js';
import { partageActions, readChallenge } from './views/partage.js';
import { splash } from './fx.js';
import { refreshUnlocks } from './game.js';
import { initChartTips } from './charts.js';
import { reportActions } from './views/report.js';
import { viewRole, roleActions } from './views/role.js';
import { zodiacActions } from './views/zodiaque.js';
import { pinceauActions } from './views/pinceau.js';
import { jardinActions } from './views/jardin.js';
import { viewExplorer, explorerActions } from './views/explorer.js';
import { viewEvents, evenementsActions } from './views/evenements.js';
import { amisActions, readFriendLink } from './views/amis.js';
import { voyageActions } from './views/voyage.js';
import { compteActions, readKeyFile } from './views/compte.js';
import { onboardingActions, startOnboarding } from './views/onboarding.js';
import { applySkin, closeReward, openGrades, openBadges, openShop, shopHTML, buySkin, equipSkin } from './game.js';

// Écrans (state.tab) : titre, titre chinois, vue
const VIEWS = {
  accueil: ['Accueil', '首页', viewAccueil],
  tons: ['Apprendre', '学习', viewTons],
  mots: ['Apprendre', '学习', viewMots],
  logique: ['Apprendre', '学习', viewLogique],
  quiz: ['Jouer', '游戏', viewQuiz],
  explorer: ['Explorer', '探索', viewExplorer],
  profil: ['Profil', '我的', viewProfil],
};
// « Apprendre » regroupe trois écrans, choisis en haut de l'écran
const LEARN = [['tons', 'Tons'], ['mots', 'Mots'], ['logique', 'Caractères']];
// Barre du bas : identifiant, libellé, chinois, icône
const NAV = [
  ['accueil', 'Accueil', '首页', 'accueil'],
  ['apprendre', 'Apprendre', '学习', 'apprendre'],
  ['quiz', 'Jouer', '游戏', 'jouer'],
  ['explorer', 'Explorer', '探索', 'explorer'],
  ['profil', 'Profil', '我的', 'profil'],
];
const navOf = tab => (LEARN.some(l => l[0] === tab) ? 'apprendre' : tab);

function render(keepScroll = true) {
  const y = window.scrollY;
  if (!VIEWS[state.tab]) state.tab = 'accueil';
  const [label, zh, view] = VIEWS[state.tab];
  const nav = navOf(state.tab);
  $('#title').innerHTML = `${label} <span class="hz-inline">${hz(zh)}</span>`;
  const top = $('#topnav');
  top.hidden = nav !== 'apprendre';
  top.innerHTML = nav === 'apprendre' ? `<div class="seg learn-seg">${LEARN.map(([id, l]) =>
    `<button class="${id === state.tab ? 'on' : ''}" data-act="learn-tab" data-tab="${id}">${l}</button>`).join('')}</div>` : '';
  if (nav === 'apprendre') save('learnTab', state.tab);
  // Jeu de rôle et fêtes s'ouvrent par-dessus l'onglet d'où on les lance, et y restent
  const page = state.pageTab === state.tab && (state.rp ? viewRole : state.ev ? viewEvents : null);
  $('#view').innerHTML = page ? page() : view();
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === nav));
  document.querySelectorAll('.tab-zh').forEach((el, i) => { el.innerHTML = hz(NAV[i][2]); });
  measureTopbar();
  window.scrollTo(0, keepScroll ? y : 0);
}
hooks.render = (k) => render(k);
const scrollMemory = {};

function goTo(target) {
  // Chaque écran retrouve sa position de défilement
  scrollMemory[state.tab] = window.scrollY;
  state.tab = target;
  save('tab', state.tab);
  if (state.tab !== 'mots' && state.cards?.source === 'review') state.cards = null;
  render(false);
  window.scrollTo(0, scrollMemory[target] || 0);
}

const ACTIONS = {
  tab(el) {
    const target = el.dataset.tab;
    // Toucher l'onglet déjà ouvert : retour en haut et à son écran principal
    if (target === navOf(state.tab)) {
      state.lesson = null;
      state.fiche = null;
      state.rp = null;
      state.ev = null;
      state.voyage = null;
      if (state.cards?.source === 'review') state.cards = null;
      render(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    goTo(target === 'apprendre' ? load('learnTab', 'tons') : target);
  },
  'learn-tab'(el) { if (el.dataset.tab !== state.tab) goTo(el.dataset.tab); },
  say(el) { speak(el.dataset.say); },
  jump(el) { document.getElementById(el.dataset.to)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'say-slow'(el) { speak(el.dataset.say, 0.45); },
  'sheet-close'() { closeSheet(); },
  ...accueilActions,
  ...tonsActions,
  ...motsActions,
  ...logiqueActions,
  ...quizActions,
  ...reglagesActions,
  ...recordActions,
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
  ...roleActions,
  ...zodiacActions,
  ...pinceauActions,
  ...jardinActions,
  ...explorerActions,
  ...evenementsActions,
  ...amisActions,
  ...voyageActions,
  ...compteActions,
  'reward-close'() { closeReward(); },
  'open-grades'() { openGrades(); },
  'open-badges'() { openBadges(); },
  'open-shop'() { openShop(); },
  'skin-buy'(el) {
    if (!buySkin(el.dataset.id)) { toast('Pas assez de pièces… gagnez de l’expérience !'); return; }
    $('#sheet-content').innerHTML = shopHTML();
    render();
  },
  'skin-equip'(el) { equipSkin(el.dataset.id); $('#sheet-content').innerHTML = shopHTML(); render(); },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.act];
  if (!fn) return;
  e.stopPropagation();
  fn(el);
});

document.addEventListener('input', e => { if (e.target.dataset.input === 'rate') onSettingInput(e.target); });
document.addEventListener('change', e => {
  if (e.target.dataset.input === 'voice') onSettingInput(e.target);
  if (e.target.dataset.input === 'import') importBackup(e.target);
  if (e.target.dataset.input === 'acct-file') readKeyFile(e.target);
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

/* ---------- Démarrage ---------- */

applySettings();
applySkin();
applyFeteDecor();

// Hauteur de la barre du haut, pour que les onglets internes restent collés juste dessous
// (la valeur est divisée par la taille du texte, car les onglets internes sont eux-mêmes agrandis)
function measureTopbar() {
  const zoom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zoom')) || 1;
  document.documentElement.style.setProperty('--topbar-h', `${$('.topbar').getBoundingClientRect().height / zoom}px`);
}
measureTopbar();
window.addEventListener('resize', measureTopbar);
$('.tabbar').innerHTML = `<div class="fret" aria-hidden="true"></div>` + NAV.map(([id, label, zh, ic]) =>
  `<button data-act="tab" data-tab="${id}" class="${id === navOf(state.tab) ? 'on' : ''}">
    <span class="tab-ic">${icon(ic)}</span><span class="tab-fr">${label}</span><span class="tab-zh">${zh}</span>
  </button>`).join('');
if (!VIEWS[state.tab]) state.tab = 'accueil';
render(false);
splash();
startOnboarding();
readChallenge();
readFriendLink();
refreshUnlocks();
initChartTips();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Mise à jour automatique : on vérifie à chaque retour dans l'app, et on recharge quand une nouvelle version est prête
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
    reg.update();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update(); });
  }).catch(() => {});
}
