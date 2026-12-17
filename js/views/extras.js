// Accueil vivant : la mascotte Bao, le coffre du jour, les fêtes chinoises.
import { LESSONS } from '../data.js';
import { $, esc, icon, hz, sayBtn, pinyinHTML, settings, openSheet, rerender, toast, art, load } from '../core.js';
import { streak, todayCount, isLessonDone, dueWords, today } from '../store.js';
import { profile, chestReady, openChest, avatarHTML, coinIcon, coins, feedBao } from '../game.js';
import { energy, stageOf, MAX_ENERGY, COSTS, SNACKS, minutesTo, minutesToWake, durationText } from '../energie.js';
import { currentFete } from '../fetes.js';
import { artURL } from '../art.js';
import { sfx, confetti, reduced } from '../fx.js';
import { rollTrouvaille, baoPoseChoisie, groupeDePose, POSES_GROUPES, mascotteChoisie, baoTenue } from '../tresors.js';
import { baoFigure, flushReveals, openWardrobe } from './tresors.js';
import { prendreFete } from '../bao-fin.js';
import { tx, lower } from '../i18n.js';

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
  if (st.id === 'dort') return { mood: 'lune', text: tx('Zzz… Bao s’est endormi. Les mini-jeux, les scènes et les duels rapportent moitié moins d’XP et de pièces ; la série et les révisions, elles, ne changent pas. Il se réveille dans {duree}… ou offrez-lui un thé !', { duree: durationText(minutesToWake()) }) };
  if (st.id === 'epuise') return { mood: 'theiere', text: tx('{hi}je suis épuisé… Encore un jeu et je m’endors. La série, elle, ne me fatigue pas !', { hi }) };
  if (fete) return { mood: 'fete', text: `${fete.wishFr} <span class="hz">${hz(fete.wish)}</span> ${tx('Un événement de fête est ouvert : trois missions et une récompense exclusive vous attendent !')}` };
  if (!LESSONS.some(l => isLessonDone(l.id))) return { mood: 'salut', text: hi ? tx('{hi}bienvenue ! Je suis Bao {hz}. On commence la série par les tons ?', { hi, hz: `<span class="hz">${hz('宝宝')}</span>` }) : tx('Bienvenue ! Je suis Bao {hz}. On commence la série par les tons ?', { hz: `<span class="hz">${hz('宝宝')}</span>` }) };
  if (done >= goal) return { mood: 'etoile', text: `${tx('{hi}objectif du jour atteint, bravo !', { hi })} ${s > 1 ? tx('{n} jours d’affilée !', { n: s }) : tx('Revenez demain pour lancer la série.')}` };
  if (s >= 3 && done < goal) return { mood: 'flamme', text: tx('{hi}{s} jours de suite ! Encore {n} réponse pour garder la série.|{hi}{s} jours de suite ! Encore {n} réponses pour garder la série.', { hi, s, n: goal - done }) };
  if (dueWords().length >= 5) return { mood: 'livres', text: tx('{hi}{n} mots vous attendent dans les révisions. Quelques minutes suffisent !', { hi, n: dueWords().length }) };
  if (next) return { mood: 'sourire', text: tx('{hi}une petite partie de la série aujourd’hui ? Elle ne prend que quelques minutes.', { hi }) };
  if (h < 11) return { mood: 'soleil', text: tx('{hi}{hz} ! Bonne journée de chinois.', { hi, hz: `<span class="hz">${hz('早上好')}</span>` }) };
  if (h >= 21) return { mood: 'lune', text: tx('{hi}{hz} ! Une petite révision avant de dormir ?', { hi, hz: `<span class="hz">${hz('晚安')}</span>` }) };
  return { mood: 'sourire', text: tx('{hi}{hz} (jiāyóu) : courage, continuez comme ça !', { hi, hz: `<span class="hz">${hz('加油')}</span>` }) };
}

// En pleine forme, Bao prend la pose qui va avec son message
const POSE_HUMEUR = { salut: 'salut', soleil: 'salut', fete: 'fete', etoile: 'fete', flamme: 'kungfu', livres: 'etude', sourire: 'pense' };
// Une pose choisie dans la garde-robe, sinon celle du message (en forme) ou une variante selon l'heure (fatigué, épuisé, endormi)
export function poseDeBao(st, mood) {
  const g = groupeDePose(st.id);
  return (g && baoPoseChoisie(g)) || (st.id === 'forme' && POSE_HUMEUR[mood]) || (g && g !== 'forme' && POSES_GROUPES[g][new Date().getHours() % POSES_GROUPES[g].length][0]) || st.id;
}
let dernierePose = null;

// Bao vivant : un calque sur ses yeux (mêmes mesures que js/bao-encre.js). Yeux ouverts : l'iris suit le doigt (--gx, --gy,
// js/bao3d.js) ; avec ses paupières il cligne. Fête et étude : seulement les paupières (ses yeux y sont dessinés autrement).
const OEIL = (x, i) => `<clipPath id="bao-oeil-${i}"><ellipse cx="${x}" cy="38" rx="3.7" ry="4.1"/></clipPath><ellipse cx="${x}" cy="38" rx="3.8" ry="4.2" fill="#fbf7ee"/>
  <g clip-path="url(#bao-oeil-${i})"><g class="iris"><ellipse cx="${x + 0.15}" cy="38.35" rx="3.1" ry="3.5" fill="#5e3416"/><ellipse cx="${x + 0.15}" cy="38.9" rx="2" ry="2.2" fill="#120d0b"/>
  <ellipse cx="${x + 0.2}" cy="40.2" rx="2.2" ry="1" fill="#8a5a2e" opacity=".55"/><circle cx="${x + 1.2}" cy="37" r="1.45" fill="#fff"/><circle cx="${x - 1}" cy="39.7" r=".6" fill="#fff" opacity=".9"/></g></g>`;
const PAUPIERES = '<ellipse class="paupiere" cx="38.6" cy="38" rx="4.4" ry="4.8" fill="#2b2624"/><ellipse class="paupiere" cx="57.4" cy="38" rx="4.4" ry="4.8" fill="#2b2624"/>';
function yeuxBao(pose) {
  const suit = ['forme', 'kungfu', 'pense'].includes(pose);
  if (!suit && !['fete', 'etude'].includes(pose)) return '';
  const yeux = `${suit ? OEIL(38.6, 0) + OEIL(57.4, 1) : ''}${PAUPIERES}`;
  return `<svg class="bao-yeux" viewBox="0 0 96 96" aria-hidden="true">${pose === 'pense' ? `<g transform="rotate(5 48 46)">${yeux}</g>` : yeux}</svg>`;
}
// De temps en temps il cligne ; toutes les ~25 s, selon l'heure et la saison : il bâille le soir, éternue au printemps, grelotte en hiver
let vivant = false, tours = 0;
function baoVivant() {
  if (vivant) return;
  vivant = true;
  const tour = () => {
    setTimeout(tour, 3000 + Math.random() * 4000);
    const p = document.querySelector('.mascot-panda .panda'), fig = p?.querySelector('.bao-fig');
    if (!fig || document.hidden || reduced() || document.querySelector('.sheet.open, #reward.open, .tr-reveal.open, .bao-fin')) return;
    const y = fig.querySelector('.bao-yeux');
    if (y) { y.classList.add('cligne'); setTimeout(() => y.classList.remove('cligne'), 260); }
    if (++tours % 5 || !['forme', 'kungfu', 'pense', 'fete', 'etude', 'salut'].includes(p.dataset.pose)) return;
    const d = new Date(), h = d.getHours(), m = d.getMonth();
    const geste = (cls, dit, son, ms, fin) => {
      fig.classList.add(cls);
      p.insertAdjacentHTML('afterend', `<i class="vivant-dit" aria-hidden="true">${dit}</i>`);
      sfx(son);
      setTimeout(() => { fig.classList.remove(cls); p.parentElement?.querySelector('.vivant-dit')?.remove(); fin?.(); }, ms);
    };
    if (h >= 20 && h < 23) {
      const img = fig.querySelector('.bao-3d > svg.art image'), avant = img?.getAttribute('href');
      if (!img) return;
      img.setAttribute('href', artURL('bao-bailleur'));
      geste('anim-baille', '好困…', 'pose-bailleur', 2600, () => img.setAttribute('href', avant));
    } else if (m >= 2 && m <= 4) geste('anim-eternue', '阿嚏！', 'atchoum', 1600);
    else if (m === 11 || m <= 1) geste('anim-grelotte', '好冷！', 'brr', 1800);
  };
  setTimeout(tour, 2500);
}
export function mascotHTML() {
  const m = mascotMessage();
  const st = stageOf();
  // Après une récompense, Bao la rejoue ici avec le geste de sa catégorie
  const fete = prendreFete();
  const pose = fete?.pose || poseDeBao(st, m.mood);
  // Un son quand Bao change de pose tout seul (pas au premier affichage)
  const change = dernierePose && dernierePose !== pose;
  if (change) sfx(`pose-${pose}`);
  dernierePose = pose;
  baoVivant();
  // Un accessoire gagné aujourd'hui : il le garde sur lui toute la journée
  const neuf = load('baoNeuf', null);
  const tenue = neuf?.d === today() ? { ...baoTenue(), [neuf.c]: neuf.id } : undefined;
  return `
    <div class="mascot s-${st.id}">
      <button class="mascot-panda${fete ? ` cel-${fete.cat}` : ''}" data-act="bao-garderobe" aria-label="${tx('Habiller Bao : sa garde-robe')}"><span class="panda${fete ? ' anim-cel' : change ? ` anim-${pose}` : ''}${(m => (m === 'bao' ? '' : ` mv m-${m}`))(mascotteChoisie())}" data-pose="${pose}">${baoFigure(`bao-${pose}`, pose, tenue, undefined, mascotteChoisie() === 'bao' ? yeuxBao(pose) : '')}</span><span class="mood" aria-hidden="true">${art(m.mood)}</span></button>
      <div class="mascot-bubble">${m.text}${bubbleEnergyHTML(st)}</div>
    </div>`;
}

// L'énergie de Bao, en bas de sa bulle ; un appui ouvre sa fiche
function bubbleEnergyHTML(st) {
  const e = Math.floor(energy());
  return `
    <button class="bubble-energy s-${st.id}" data-act="energy-open" aria-label="${tx('Énergie de Bao : {n} sur {max}, {etat}', { n: e, max: MAX_ENERGY, etat: lower(st.fr) })}">
      <span class="be-label">${tx('Énergie')}</span><span class="energy-bar"><i style="width:${e}%"></i></span><b class="energy-num">${e}</b>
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
    <button class="energy-line s-${st.id}" data-act="energy-open" aria-label="${tx('Énergie de Bao : {n} sur {max}, {etat}', { n: e, max: MAX_ENERGY, etat: lower(st.fr) })}">
      ${withBao ? `<span class="energy-bao" aria-hidden="true">${(p => baoFigure(`bao-${p}`, p))(poseDeBao(st))}</span>` : ''}
      <span class="energy-txt"><b>${tx('Énergie de Bao')}</b><small>${st.fr}</small></span>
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
      <div class="energy-big" aria-hidden="true">${(p => baoFigure(`bao-${p}`, p))(poseDeBao(st))}</div>
      <h2>${tx('Bao est {etat}', { etat: lower(st.fr) })} <span class="hz-inline">${hz(st.hz)}</span></h2>
      <div class="energy-bar big"><i style="width:${Math.floor(e)}%"></i></div>
      <p class="small muted">${tx('Énergie')} ${Math.floor(e)} / ${MAX_ENERGY} · ${full ? tx('au maximum') : tx('pleine forme dans {duree}', { duree: durationText(minutesTo()) })}</p>
      ${st.id === 'dort' ? `<p class="energy-warn">${tx('Tant qu’il dort, les mini-jeux, les scènes et les duels rapportent <b>moitié moins d’XP et de pièces</b>. Apprendre n’est pas touché. Il se réveille dans {duree}.', { duree: durationText(minutesToWake()) })}</p>` : ''}
      <h3 class="section-title">${tx('Le requinquer')}</h3>
      <div class="snacks">${SNACKS.map(sn => `
        <button class="snack" data-act="energy-feed" data-id="${sn.id}" ${full || coins() < sn.price ? 'disabled' : ''}>
          <span class="snack-ic" aria-hidden="true">${art(sn.art)}</span>
          <span class="snack-txt"><b>${sn.fr}</b><small><span class="hz">${hz(sn.hz, sn.py)}</span> · ${sn.gain >= MAX_ENERGY ? tx('toute son énergie') : tx('+{n} d’énergie', { n: sn.gain })}</small></span>
          <span class="snack-price">${coinIcon()} ${sn.price}</span>
        </button>`).join('')}</div>
      <p class="small muted">${tx('Vous avez {pieces} pièces.', { pieces: `${coinIcon()} ${coins()}` })}${full ? ` ${tx('Bao n’a besoin de rien pour l’instant !')}` : ''}
        <button class="link" data-act="shop-open" data-rayon="bao">${tx('Marchander à la boutique')}</button></p>
      <h3 class="section-title">${tx('Ce qui le fatigue')}</h3>
      <ul class="energy-costs">${Object.values(COSTS).map(c => `<li><span>${c.fr}</span><b>−${c.n}</b></li>`).join('')}</ul>
      <p class="small muted">${tx('Le reste ne le fatigue jamais : les révisions, l’entraînement, les brevets, les examens, les histoires, la calligraphie et le volet Voyage sont gratuits. Bao se repose tout seul : il retrouve toute son énergie en 4 heures.')}</p>
    </div>`;
}

/* ---------- Coffre du jour ---------- */

export function chestHTML() {
  if (!chestReady()) return '';
  return `<button class="slim-row chest-card" data-act="chest-open"><span class="chest" aria-hidden="true">${art('coffre')}</span>
    <span>${tx('<b>Coffre du jour</b> · une surprise vous attend')}</span>${icon('play')}</button>`;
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
        <p><b>${tx('Image rare : {nom}', { nom: prize.avatar.fr })}</b><br><span class="hz">${hz(prize.avatar.hz, prize.avatar.py)}</span> ${pinyinHTML(prize.avatar.py)}</p>
        <p class="small muted">${prize.already ? tx('Vous l’aviez déjà : les pièces sont pour vous !') : tx('Elle est maintenant dans vos images de profil.')}</p>` : ''}
      <p class="prize-coins">${coinIcon()} ${tx('+{n} pièces', { n: prize.coins })}</p>
      <button class="btn" data-act="sheet-close">${tx('Merci !')}</button>
    </div>`);
}

export const extrasActions = {
  'energy-open'() { openSheet(energySheetHTML()); },
  'bao-garderobe'() { const p = dernierePose || stageOf().id; openWardrobe(`bao-${p}`, p); },
  'energy-feed'(el) {
    const sn = SNACKS.find(x => x.id === el.dataset.id);
    if (!sn || !feedBao(sn.id)) { toast(tx('Pas assez de pièces… gagnez-en avec la série et l’entraînement !')); return; }
    sfx('chime');
    toast(tx('Bao savoure {snack} : {effet} !', { snack: lower(sn.fr), effet: sn.gain >= MAX_ENERGY ? tx('le voilà en pleine forme') : tx('+{n} d’énergie', { n: sn.gain }) }));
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
      prizeSheet(prize.avatar ? tx('Incroyable !') : tx('Coffre ouvert !'), prize);
      rerender();
      // Le coffre peut aussi cacher un trésor
      rollTrouvaille('coffre');
      setTimeout(flushReveals, 1100);
    }, 450);
  },
};
