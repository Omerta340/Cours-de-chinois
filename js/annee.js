// L'année en chinois : ce que garde le journal d'activité, mois par mois, et la carte de l'Accueil (du 15 décembre au 20 janvier).
// L'image à partager est dessinée par js/views/annee.js, chargé à l'ouverture.
import { WORDS } from './data.js';
import { load, save, hz, icon } from './core.js';
import { today, isSeen, activityOn, hardWords } from './store.js';
import { tx } from './i18n.js';

const jourDe = (an, mois, j) => Date.UTC(an, mois, j) / 86400000;
const vus = () => WORDS.filter(isSeen).length;

// Les jours actifs de chaque mois, la plus longue suite de jours, le meilleur mois
export function bilan(an, fin = today(), actif = activityOn) {
  const mois = [];
  let jours = 0, n = 0, ok = 0, suite = 0, serie = 0;
  for (let m = 0; m < 12; m++) {
    const L = [];
    for (let d = jourDe(an, m, 1); d < jourDe(an, m + 1, 1) && d <= fin; d++) {
      const a = actif(d);
      L.push(a.n > 0); n += a.n; ok += a.ok;
      if (a.n > 0) { jours++; serie = Math.max(serie, ++suite); } else suite = 0;
    }
    mois.push(L);
  }
  const f = mois.map(L => L.filter(Boolean).length);
  return { an, mois, jours, n, ok, serie, meilleur: f.indexOf(Math.max(...f)) };
}

// Les douze rameaux de l'arbre : un par mois quand l'année est entière, sinon les jours depuis le premier jour d'étude, partagés en douze
export function rameaux({ mois }) {
  if (mois[0].includes(true)) return { L: mois, parMois: true };
  const jours = mois.flat().slice(mois.flat().indexOf(true)), n = jours.length;
  return { L: Array.from({ length: 12 }, (_, i) => jours.slice(Math.round(i * n / 12), Math.round((i + 1) * n / 12))), parMois: false };
}

// Au premier jour d'une nouvelle année : les mots de l'année finie sont gardés, le compte repart
export function trackYear() {
  const an = new Date(today() * 86400000).getUTCFullYear(), cur = load('annee', null);
  if (cur?.an === an) return;
  const avant = cur || (bilan(an - 1).jours ? { an: an - 1, mots: 0 } : null); // l'app n'avait pas encore de compte
  if (avant?.an === an - 1) save('anneeFinie', { an: an - 1, mots: vus() - avant.mots, dur: hardWords(1)[0]?.id });
  save('annee', { an, mots: avant ? vus() : 0 });
}
export function motsDe(an) {
  const f = load('anneeFinie', null), cur = load('annee', null);
  return f?.an === an ? f : { mots: vus() - (cur?.an === an ? cur.mots : 0), dur: hardWords(1)[0]?.id };
}

export function anneeDuMoment(jour = today()) {
  const d = new Date(jour * 86400000), m = d.getUTCMonth(), j = d.getUTCDate();
  return m === 11 && j >= 15 ? d.getUTCFullYear() : m === 0 && j <= 20 ? d.getUTCFullYear() - 1 : 0;
}
// lue : la carte passe derrière les nouveautés une fois ouverte
export function anneeCardHTML(lue) {
  const an = anneeDuMoment();
  if (!an || (load('anneeLue', 0) === an) !== lue) return '';
  const { jours } = bilan(an);
  if (jours < 3) return '';
  return `
    <button class="card next-lesson week-card" data-act="annee-open">
      <span class="lesson-seal"><span class="hz">${hz('年')}</span></span>
      <span class="lesson-meta"><small>${tx('Votre année {an} en chinois', { an })}</small><b>${tx('{n} jour, {n} fleur sur votre prunier|{n} jours, {n} fleurs sur votre prunier', { n: jours })}</b></span>
      <span class="go">${icon('play')}</span>
    </button>`;
}

/* Le prunier : douze rameaux, de janvier (en bas à gauche) à décembre (en haut à droite), dans un carré de 1080. [x, y, largeur] */
export const TRONC = [[700, 1100, 92], [655, 1010, 80], [560, 925, 66], [520, 840, 60], [575, 745, 50], [590, 660, 45], [515, 560, 38], [505, 480, 34], [565, 390, 27], [570, 310, 22], [520, 230, 16], [530, 140, 10], [560, 40, 4]];
export const RAMEAUX = [
  [[555, 960, 30], [440, 935, 21], [330, 925, 15], [215, 880, 9], [130, 872, 6], [55, 820, 2.4]], [[640, 985, 28], [740, 950, 19], [840, 942, 13], [925, 900, 8], [1025, 830, 2.4]],
  [[540, 850, 28], [430, 800, 18], [310, 790, 12], [210, 742, 7], [70, 690, 2.4]], [[560, 800, 26], [680, 795, 17], [790, 750, 11], [900, 738, 7], [1020, 670, 2.4]],
  [[580, 700, 24], [450, 670, 16], [330, 622, 10], [210, 612, 6], [85, 540, 2.4]], [[590, 650, 22], [700, 622, 15], [815, 612, 9], [905, 565, 6], [1010, 510, 2.4]],
  [[520, 550, 20], [410, 505, 13], [300, 496, 8], [205, 440, 5], [110, 385, 2.2]], [[512, 520, 20], [640, 490, 13], [760, 482, 8], [870, 420, 5], [985, 360, 2.2]],
  [[540, 420, 16], [430, 372, 11], [330, 362, 7], [240, 300, 4.6], [150, 245, 2]], [[568, 365, 15], [670, 345, 10], [775, 300, 6.6], [860, 288, 4.4], [950, 215, 2]],
  [[545, 270, 12], [450, 225, 8], [365, 215, 5], [290, 160, 3.4], [215, 105, 1.8]], [[528, 215, 11], [625, 190, 7], [715, 145, 4.6], [790, 132, 3.2], [875, 70, 1.8]],
];
