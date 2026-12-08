// Énergie de Bao le panda : les mini-jeux, les scènes du jeu de rôle et les duels le fatiguent (les parties de série, un peu), il récupère tout seul avec le temps.
// Le reste d'Apprendre ne le fatigue jamais (révisions, entraînement, brevets, examens).
// Quand il dort, les jeux rapportent moitié moins d'XP et de pièces ; apprendre n'est pas touché.
import { load, save } from './core.js';
import { tx } from './i18n.js';

export const MAX_ENERGY = 100;
const FULL_MS = 4 * 3600 * 1000; // de 0 à 100 en 4 heures (25 par heure)

// Ce que coûte un jeu terminé (une partie de série coûte peu ; le reste d'Apprendre est gratuit)
export const COSTS = {
  serie: { n: 3, fr: tx('Une partie de la série') },
  jeu: { n: 10, fr: tx('Une partie de mini-jeu') },
  scene: { n: 10, fr: tx('Une scène du jeu de rôle') },
  duel: { n: 10, fr: tx('Un duel entre amis') },
};

// De quoi le requinquer, contre des pièces
export const SNACKS = [
  { id: 'the', art: 'theiere', hz: '茶', py: 'cha2', fr: tx('Une tasse de thé'), gain: 25, price: 15 },
  { id: 'jiaozi', art: 'raviolis', hz: '饺子', py: 'jiao3 zi5', fr: tx('Des raviolis'), gain: 40, price: 22 },
  { id: 'yuebing', art: 'gateau', hz: '月饼', py: 'yue4 bing3', fr: tx('Un gâteau de lune'), gain: 60, price: 30 },
  { id: 'bambou', art: 'bambou', hz: '竹子', py: 'zhu2 zi5', fr: tx('Une botte de bambou'), gain: 100, price: 40 },
];

// Les étapes de la fatigue, de la pleine forme au sommeil
export const STAGES = [
  { id: 'forme', min: 75, fr: tx('En pleine forme'), hz: '精神很好' },
  { id: 'las', min: 50, fr: tx('Un peu fatigué'), hz: '有点儿累' },
  { id: 'fatigue', min: 25, fr: tx('Fatigué'), hz: '累了' },
  { id: 'epuise', min: 10, fr: tx('Épuisé'), hz: '很累' },
  { id: 'dort', min: 0, fr: tx('Endormi'), hz: '睡着了' },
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
  if (min <= 0) return tx('maintenant');
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`;
}
