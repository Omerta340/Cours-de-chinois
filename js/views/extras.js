// Accueil vivant : la mascotte Bao, le coffre du jour, les fêtes chinoises.
import { LESSONS } from '../data.js';
import { $, esc, icon, hz, sayBtn, pinyinHTML, settings, openSheet, rerender, toast, art } from '../core.js';
import { streak, todayCount, isLessonDone, dueWords } from '../store.js';
import { profile, chestReady, openChest, avatarHTML, coinIcon, coins, feedBao } from '../game.js';
import { energy, stageOf, MAX_ENERGY, COSTS, SNACKS, minutesTo, minutesToWake, durationText } from '../energie.js';
import { currentFete } from '../fetes.js';
import { artURL } from '../art.js';
import { sfx, confetti } from '../fx.js';
import { rollTrouvaille } from '../tresors.js';
import { baoFigure, flushReveals, openWardrobe } from './tresors.js';

/* ---------- Mascotte : Bao le panda (宝宝) ---------- */

function mascotMessage() {
  const name = profile()?.name;
  const hi = name ? `${esc(name)}, ` : '';
  const h = new Date().getHours();
  const s = streak();
  const done = todayCount();
  const goal = settings.goal;
  const fete = currentFete();
  const next = LESSONS.find(l => !isLessonDone(l.id));
  const st = stageOf();
  if (st.id === 'dort') return { mood: 'lune', text: `Zzz… Bao s’est endormi. Les mini-jeux, les scènes et les duels rapportent moitié moins d’XP et de pièces ; la série et les révisions, elles, ne changent pas. Il se réveille dans ${durationText(minutesToWake())}… ou offrez-lui un thé !` };
  if (st.id === 'epuise') return { mood: 'theiere', text: `${hi}je suis épuisé… Encore un jeu et je m’endors. La série, elle, ne me fatigue pas !` };
  if (fete) return { mood: 'fete', text: `${fete.wishFr} <span class="hz">${hz(fete.wish)}</span> Un événement de fête est ouvert : trois missions et une récompense exclusive vous attendent !` };
  if (!LESSONS.some(l => isLessonDone(l.id))) return { mood: 'salut', text: `${hi || 'B'}${hi ? 'b' : ''}ienvenue ! Je suis Bao <span class="hz">${hz('宝宝')}</span>. On commence la série par les tons ?` };
  if (done >= goal) return { mood: 'etoile', text: `${hi}objectif du jour atteint, bravo ! ${s > 1 ? `${s} jours d’affilée !` : 'Revenez demain pour lancer la série.'}` };
  if (s >= 3 && done < goal) return { mood: 'flamme', text: `${hi}${s} jours de suite ! Encore ${goal - done} réponse${goal - done > 1 ? 's' : ''} pour garder la série.` };
  if (dueWords().length >= 5) return { mood: 'livres', text: `${hi}${dueWords().length} mots vous attendent dans les révisions. Quelques minutes suffisent !` };
  if (next) return { mood: 'sourire', text: `${hi}une petite partie de la série aujourd’hui ? Elle ne prend que quelques minutes.` };
  if (h < 11) return { mood: 'soleil', text: `${hi}<span class="hz">${hz('早上好')}</span> ! Bonne journée de chinois.` };
  if (h >= 21) return { mood: 'lune', text: `${hi}<span class="hz">${hz('晚安')}</span> ! Une petite révision avant de dormir ?` };
  return { mood: 'sourire', text: `${hi}<span class="hz">${hz('加油')}</span> (jiāyóu) : courage, continuez comme ça !` };
}

export function mascotHTML() {
  const m = mascotMessage();
  const st = stageOf();
  return `
    <div class="mascot s-${st.id}">
      <button class="mascot-panda" data-act="bao-garderobe" aria-label="Habiller Bao : sa garde-robe"><span class="panda">${baoFigure(baoArt(st), st.id)}</span><span class="mood" aria-hidden="true">${art(m.mood)}</span></button>
      <div class="mascot-bubble">${m.text}${bubbleEnergyHTML(st)}</div>
    </div>`;
}

// L'énergie de Bao, en bas de sa bulle ; un appui ouvre sa fiche
function bubbleEnergyHTML(st) {
  const e = Math.floor(energy());
  return `
    <button class="bubble-energy s-${st.id}" data-act="energy-open" aria-label="Énergie de Bao : ${e} sur ${MAX_ENERGY}, ${st.fr.toLowerCase()}">
      <span class="be-label">Énergie</span><span class="energy-bar"><i style="width:${e}%"></i></span><b class="energy-num">${e}</b>
    </button>`;
}

/* ---------- Énergie de Bao ---------- */

// Le dessin de Bao selon sa fatigue
export const baoArt = (st = stageOf()) => `bao-${st.id}`;

// Jauge d'énergie (accueil et onglet Jouer) ; un appui ouvre la fiche de Bao
export function energyLineHTML(withBao = false) {
  const e = Math.floor(energy());
  const st = stageOf();
  return `
    <button class="energy-line s-${st.id}" data-act="energy-open" aria-label="Énergie de Bao : ${e} sur ${MAX_ENERGY}, ${st.fr.toLowerCase()}">
      ${withBao ? `<span class="energy-bao" aria-hidden="true">${baoFigure(baoArt(st), st.id)}</span>` : ''}
      <span class="energy-txt"><b>Énergie de Bao</b><small>${st.fr}</small></span>
      <span class="energy-bar"><i style="width:${e}%"></i></span>
      <b class="energy-num">${e}</b>
    </button>`;
}

function energySheetHTML() {
  const e = energy();
  const st = stageOf(e);
  const full = e >= MAX_ENERGY - 0.5;
  return `
    <div class="sheet-body energy-sheet s-${st.id}">
      <div class="energy-big" aria-hidden="true">${baoFigure(baoArt(st), st.id)}</div>
      <h2>Bao est ${st.fr.toLowerCase()} <span class="hz-inline">${hz(st.hz)}</span></h2>
      <div class="energy-bar big"><i style="width:${Math.floor(e)}%"></i></div>
      <p class="small muted">Énergie ${Math.floor(e)} / ${MAX_ENERGY} · ${full ? 'au maximum' : `pleine forme dans ${durationText(minutesTo())}`}</p>
      ${st.id === 'dort' ? `<p class="energy-warn">Tant qu’il dort, les mini-jeux, les scènes et les duels rapportent <b>moitié moins d’XP et de pièces</b>. Apprendre n’est pas touché. Il se réveille dans ${durationText(minutesToWake())}.</p>` : ''}
      <h3 class="section-title">Le requinquer</h3>
      <div class="snacks">${SNACKS.map(sn => `
        <button class="snack" data-act="energy-feed" data-id="${sn.id}" ${full || coins() < sn.price ? 'disabled' : ''}>
          <span class="snack-ic" aria-hidden="true">${art(sn.art)}</span>
          <span class="snack-txt"><b>${sn.fr}</b><small><span class="hz">${hz(sn.hz, sn.py)}</span> · ${sn.gain >= MAX_ENERGY ? 'toute son énergie' : `+${sn.gain} d’énergie`}</small></span>
          <span class="snack-price">${coinIcon()} ${sn.price}</span>
        </button>`).join('')}</div>
      <p class="small muted">Vous avez ${coinIcon()} ${coins()} pièces.${full ? ' Bao n’a besoin de rien pour l’instant !' : ''}
        <button class="link" data-act="shop-open" data-rayon="bao">Marchander à la boutique</button></p>
      <h3 class="section-title">Ce qui le fatigue</h3>
      <ul class="energy-costs">${Object.values(COSTS).map(c => `<li><span>${c.fr}</span><b>−${c.n}</b></li>`).join('')}</ul>
      <p class="small muted">Apprendre ne le fatigue jamais : la série, les révisions, l’entraînement, les brevets, les examens, les histoires, la calligraphie et le volet Voyage sont gratuits. Bao se repose tout seul : il retrouve toute son énergie en 4 heures.</p>
    </div>`;
}

/* ---------- Coffre du jour ---------- */

export function chestHTML() {
  if (!chestReady()) return '';
  return `<button class="slim-row chest-card" data-act="chest-open"><span class="chest" aria-hidden="true">${art('coffre')}</span>
    <span><b>Coffre du jour</b> · une surprise vous attend</span>${icon('play')}</button>`;
}

/* ---------- Fêtes ---------- */

// Décor de fête sur toute l'app
export function applyFeteDecor() {
  const f = currentFete();
  document.documentElement.dataset.fete = f ? f.id : '';
  document.documentElement.style.setProperty('--fete-deco', f ? `url("${artURL(f.deco, 64)}")` : 'none');
}

/* ---------- Actions ---------- */

export function prizeSheet(title, prize) {
  openSheet(`
    <div class="sheet-body prize">
      <div class="prize-burst" aria-hidden="true">${art(prize.avatar ? 'etincelles' : 'piece')}</div>
      <h2>${title}</h2>
      ${prize.avatar ? `${avatarHTML(prize.avatar.id, { size: 'big' })}
        <p><b>Image rare : ${prize.avatar.fr}</b><br><span class="hz">${hz(prize.avatar.hz, prize.avatar.py)}</span> ${pinyinHTML(prize.avatar.py)}</p>
        <p class="small muted">${prize.already ? 'Vous l’aviez déjà : les pièces sont pour vous !' : 'Elle est maintenant dans vos images de profil.'}</p>` : ''}
      <p class="prize-coins">${coinIcon()} +${prize.coins} pièces</p>
      <button class="btn" data-act="sheet-close">Merci !</button>
    </div>`);
}

export const extrasActions = {
  'energy-open'() { openSheet(energySheetHTML()); },
  'bao-garderobe'() { const st = stageOf(); openWardrobe(baoArt(st), st.id); },
  'energy-feed'(el) {
    const sn = SNACKS.find(x => x.id === el.dataset.id);
    if (!sn || !feedBao(sn.id)) { toast('Pas assez de pièces… gagnez-en avec la série et l’entraînement !'); return; }
    sfx('chime');
    toast(`Bao savoure ${sn.fr.toLowerCase()} : ${sn.gain >= MAX_ENERGY ? 'le voilà en pleine forme' : `+${sn.gain} d’énergie`} !`);
    $('#sheet-content').innerHTML = energySheetHTML();
    rerender();
  },
  'chest-open'(el) {
    const c = el.querySelector('.chest');
    if (c) c.classList.add('opening');
    sfx('coin');
    setTimeout(() => {
      const prize = openChest();
      if (!prize) return;
      confetti({ count: prize.avatar ? 90 : 40 });
      sfx(prize.avatar ? 'chime' : 'coin');
      prizeSheet(prize.avatar ? 'Incroyable !' : 'Coffre ouvert !', prize);
      rerender();
      // Le coffre peut aussi cacher un trésor
      rollTrouvaille('coffre');
      setTimeout(flushReveals, 1100);
    }, 450);
  },
};
