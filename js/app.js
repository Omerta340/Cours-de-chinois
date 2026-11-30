// Point d'entrée : onglets, rendu et actions.
import { $, save, hooks, state, icon, speak, hz, toast, closeSheet, applySettings } from './core.js';
import { viewAccueil, accueilActions } from './views/accueil.js';
import { viewTons, tonsActions } from './views/tons.js';
import { viewMots, motsActions } from './views/mots.js';
import { viewLogique, logiqueActions } from './views/logique.js';
import { viewQuiz, quizActions } from './views/quiz.js';
import { reglagesActions, onSettingInput } from './views/reglages.js';
import { recordActions } from './views/record.js';
import { fichesActions } from './views/fiches.js';
import { profilActions, importBackup } from './views/profil.js';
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
import { roleActions } from './views/role.js';
import { zodiacActions } from './views/zodiaque.js';
import { pinceauActions } from './views/pinceau.js';
import { jardinActions } from './views/jardin.js';
import { explorerActions } from './views/explorer.js';
import { evenementsActions } from './views/evenements.js';
import { amisActions, readFriendLink } from './views/amis.js';
import { voyageActions } from './views/voyage.js';
import { compteActions, readKeyFile } from './views/compte.js';
import { onboardingActions, startOnboarding } from './views/onboarding.js';
import { applySkin, closeReward, openGrades, openBadges, openShop, shopHTML, buySkin, equipSkin } from './game.js';

const TABS = [
  ['accueil', 'Accueil', '首页', viewAccueil],
  ['tons', 'Tons', '声调', viewTons],
  ['mots', 'Mots', '词汇', viewMots],
  ['logique', 'Logique', '汉字', viewLogique],
  ['quiz', 'Quiz', '练习', viewQuiz],
];

function render(keepScroll = true) {
  const y = window.scrollY;
  const tab = TABS.find(t => t[0] === state.tab) || TABS[0];
  $('#title').innerHTML = `${tab[1]} <span class="hz-inline">${hz(tab[2])}</span>`;
  $('#view').innerHTML = tab[3]();
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab[0]));
  document.querySelectorAll('.tab-zh').forEach((el, i) => { el.innerHTML = hz(TABS[i][2]); });
  window.scrollTo(0, keepScroll ? y : 0);
}
hooks.render = (k) => { render(k); measureTopbar(); };
const scrollMemory = {};

const ACTIONS = {
  tab(el) {
    const target = el.dataset.tab;
    // Toucher l'onglet déjà ouvert : retour en haut et à son écran principal
    if (target === state.tab) {
      state.lesson = null;
      state.fiche = null;
      state.rp = null;
      state.ev = null;
      state.amis = null;
      state.voyage = null;
      if (state.cards?.source === 'review') state.cards = null;
      render(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Chaque onglet retrouve sa position de défilement
    scrollMemory[state.tab] = window.scrollY;
    state.tab = target;
    save('tab', state.tab);
    if (state.tab !== 'mots' && state.cards?.source === 'review') state.cards = null;
    render(false);
    window.scrollTo(0, scrollMemory[target] || 0);
  },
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
$('.tabbar').innerHTML = `<div class="fret" aria-hidden="true"></div>` + TABS.map(([id, label, zh]) =>
  `<button data-act="tab" data-tab="${id}" class="${id === state.tab ? 'on' : ''}">
    <span class="tab-ic">${icon(id)}</span><span class="tab-fr">${label}</span><span class="tab-zh">${zh}</span>
  </button>`).join('');
if (!TABS.some(t => t[0] === state.tab)) state.tab = 'accueil';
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
