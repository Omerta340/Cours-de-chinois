// Onglet « Accueil » : une seule page, l'essentiel du jour.
import { WORDS } from '../data.js';
import { mascotHTML, chestHTML } from './extras.js';
import { feteCardHTML, nouvelAnCardHTML } from './evenements.js';
import { icon, state, rerender, load, save, art } from '../core.js';
import { isSeen, dueWords, nextNewWords, today } from '../store.js';
import { flashcardHTML, startReview } from './mots.js';
import { installBanner } from './tons.js';
import { xp, dailyChallenges, profile } from '../game.js';
import { seanceCardHTML, placementCardHTML } from './serie.js';
import { unitsDone } from '../serie.js';
import { wishRowHTML, boostRowHTML } from './boutique.js';
import { cloudActive } from './compte.js';
import { weekCardHTML, monthCardHTML } from './semaine.js';
import { anneeCardHTML } from '../annee.js';
import { duelCardsHTML } from './duels.js';
import { syncOn } from '../amis-sync.js';
import { proverbRowHTML } from './explorer.js';
import { gardenBandHTML } from './jardin.js';
import { storyRowHTML } from './lecture.js';
import { termeRowHTML, motRowHTML } from './saison.js';
import { resumeHTML } from '../epingles.js';
import { panneRowHTML } from './report.js';
import { neufHTML } from './neuf.js';
import { tx } from '../i18n.js';

export function viewAccueil() {
  // Révisions du jour en cours
  if (state.cards?.source === 'review') return flashcardHTML();
  const started = unitsDone() > 0 || WORDS.some(isSeen);
  // Juste sous Bao (et son énergie, dans sa bulle) : la séance du jour, un seul bouton. Le reste apparaît au fil des progrès.
  // (Révisions et erreurs seules : onglet S'exercer ; profil : onglet Profil ; voyage et culture : onglet Découvrir.)
  if (!started) return `${installBanner()}${mascotHTML()}${seanceCardHTML()}${placementCardHTML()}${gardenBandHTML()}${proverbRowHTML()}
       <div class="slim-list">${panneRowHTML()}${nouvelAnCardHTML()}${feteCardHTML()}${registerRow()}</div>`;
  // Séance, jardin, puis une seule nouveauté (la plus utile d'abord) ; le reste sous « Tout voir »
  const [une = '', ...L] = [nouvelAnCardHTML(), soirRow(), anneeCardHTML(false), duelCardsHTML(), chestHTML(), monthCardHTML(), weekCardHTML(), anneeCardHTML(true), backupReminder(), feteCardHTML(), registerRow(), storyRowHTML(), motRowHTML(), termeRowHTML(), boostRowHTML(), wishRowHTML()].filter(h => h.trim());
  return `${installBanner() || neufHTML()}${mascotHTML()}${seanceCardHTML()}${placementCardHTML()}${gardenBandHTML()}
    <div class="slim-list">${panneRowHTML()}${une}</div>
    <details class="ac-plus" ${state.acTout ? 'open' : ''}><summary data-act="ac-tout">${tx('Tout voir')} (${L.length + 2})</summary>
      ${challengesCard()}${proverbRowHTML()}<div class="slim-list">${L.join('')}</div></details>${resumeHTML()}`;
}

/* ---------- Révisions du jour (onglet S'exercer) ---------- */

export function reviewCard() {
  const due = dueWords().length;
  const fresh = nextNewWords().length;
  const total = due + fresh;
  if (!total) return '';
  return `
    <div class="card review-card">
      <div class="review-info">
        <p class="eyebrow">${tx('Révisions du jour')}</p>
        <h3>${tx('{n} carte à travailler|{n} cartes à travailler', { n: total })}</h3>
        <p class="muted small">${tx('{n} à revoir', { n: due })} · ${tx('{n} nouveau mot|{n} nouveaux mots', { n: fresh })}</p>
      </div>
      <button class="btn" data-act="review-start">${icon('play')} ${tx('Réviser')}</button>
    </div>`;
}

/* ---------- Petites lignes : sauvegarde, inscription ---------- */

// Le mode du soir : proposé de 20 h à 4 h
const soirRow = () => { const h = new Date().getHours(); return h >= 20 || h < 4 ? `<button class="slim-row" data-act="explore" data-to="soir">${art('lune')}
    <span><b>${tx('Le mode du soir')}</b> · ${tx('Pluie douce et trois mots avant de dormir')}</span></button>` : ''; };

function backupReminder() {
  // Sauvegarde en ligne active : plus besoin d'y penser
  if (cloudActive()) return '';
  const last = load('lastBackup', 0);
  if (xp() < 300 || today() - last < 14) return '';
  return `<button class="slim-row" data-act="settings" data-cat="compte">${art('coffre')}
    <span><b>${tx('Pensez à sauvegarder')}</b> · ${syncOn() ? tx('activez la sauvegarde en ligne avec un compte') : last ? tx('dernière sauvegarde il y a plus de 2 semaines') : tx('votre progression n’est que sur cet iPhone')}</span>${icon('play')}</button>`;
}

function registerRow() {
  if (profile()) return '';
  return `<button class="slim-row" data-act="open-carte" data-sec="moi">${art('rouleau')}
    <span>${tx('<b>Créez votre carte de lettré</b> · un pseudo et une image')}</span>${icon('play')}</button>`;
}

/* ---------- Défis du jour ---------- */

function challengesCard() {
  const list = dailyChallenges();
  return `
    <div class="card challenges">
      <div class="challenges-head"><p class="eyebrow">${tx('Défis du jour')}</p><span class="small muted">${tx('+40 XP chacun')}</span></div>
      ${list.map(c => `
        <div class="challenge ${c.done ? 'done' : ''}">
          <span class="challenge-check">${c.done ? icon('check') : ''}</span>
          <div class="challenge-body">
            <span class="small">${c.label}</span>
            <div class="bar"><i style="width:${Math.round((c.prog / c.target) * 100)}%"></i></div>
          </div>
          <span class="small muted num">${c.prog}/${c.target}</span>
        </div>`).join('')}
    </div>`;
}

export const accueilActions = {
  // Reste ouvert quand l'écran se redessine (le clic arrive avant que le volet bouge)
  'ac-tout'(el) { state.acTout = !el.parentElement.open; },
  'open-games'() { state.tab = 'quiz'; state.quizSec = 'jeux'; state.quiz.session = null; rerender(false); },
  'review-start'() { state.tab = 'accueil'; startReview(); rerender(false); window.scrollTo(0, 0); },
};
