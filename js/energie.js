// Énergie de Bao le panda : les quiz, mini-jeux, scènes et brevets le fatiguent, il récupère tout seul avec le temps.
// Quand il dort, on peut continuer à apprendre, mais on gagne moitié moins d'XP et de pièces.
import { load, save } from './core.js';

export const MAX_ENERGY = 100;
const FULL_MS = 4 * 3600 * 1000; // de 0 à 100 en 4 heures (25 par heure)

// Ce que coûte une activité terminée (les révisions, histoires, la calligraphie et le volet Voyage sont gratuits)
export const COSTS = {
  lecon: { n: 5, fr: 'Une partie de la série' },
  quiz: { n: 10, fr: 'Un entraînement' },
  jeu: { n: 10, fr: 'Une partie de mini-jeu' },
  scene: { n: 10, fr: 'Une scène du jeu de rôle' },
  brevet: { n: 15, fr: 'Un brevet' },
  exam: { n: 20, fr: 'Un examen impérial' },
};

// De quoi le requinquer, contre des pièces
export const SNACKS = [
  { id: 'the', art: 'theiere', hz: '茶', py: 'cha2', fr: 'Une tasse de thé', gain: 25, price: 15 },
  { id: 'jiaozi', art: 'raviolis', hz: '饺子', py: 'jiao3 zi5', fr: 'Des raviolis', gain: 40, price: 22 },
  { id: 'yuebing', art: 'gateau', hz: '月饼', py: 'yue4 bing3', fr: 'Un gâteau de lune', gain: 60, price: 30 },
  { id: 'bambou', art: 'bambou', hz: '竹子', py: 'zhu2 zi5', fr: 'Une botte de bambou', gain: 100, price: 40 },
];

// Les étapes de la fatigue, de la pleine forme au sommeil
export const STAGES = [
  { id: 'forme', min: 75, fr: 'En pleine forme', hz: '精神很好' },
  { id: 'las', min: 50, fr: 'Un peu fatigué', hz: '有点儿累' },
  { id: 'fatigue', min: 25, fr: 'Fatigué', hz: '累了' },
  { id: 'epuise', min: 10, fr: 'Épuisé', hz: '很累' },
  { id: 'dort', min: 0, fr: 'Endormi', hz: '睡着了' },
];

let st = load('energie', null) || { e: MAX_ENERGY, t: Date.now() };

export function energy() {
  const e = st.e + ((Date.now() - st.t) / FULL_MS) * MAX_ENERGY;
  return Math.max(0, Math.min(MAX_ENERGY, e));
}
function set(e) {
  st = { e: Math.max(0, Math.min(MAX_ENERGY, e)), t: Date.now() };
  save('energie', st);
}

export const stageOf = (e = energy()) => STAGES.find(s => e >= s.min);
export const asleep = () => stageOf().id === 'dort';

// Fatigue Bao ; renvoie la nouvelle étape si elle a changé
export function spendEnergy(n) {
  const before = stageOf();
  set(energy() - n);
  const after = stageOf();
  return after !== before ? after : null;
}
export const addEnergy = n => set(energy() + n);

// Minutes avant d'atteindre un niveau d'énergie (par défaut : le maximum)
export const minutesTo = (n = MAX_ENERGY) => Math.max(0, Math.ceil(((n - energy()) / MAX_ENERGY) * FULL_MS / 60000));
// Minutes avant que Bao se réveille
export const minutesToWake = () => minutesTo(STAGES.find(s => s.id === 'epuise').min);
export function durationText(min) {
  if (min <= 0) return 'maintenant';
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`;
}
