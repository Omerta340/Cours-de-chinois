// Progression : répétition espacée, activité du jour, statistiques.
import { WORDS, LESSONS } from './data.js';
import { load, save, settings } from './core.js';

export const today = () => {
  const d = new Date();
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
};

// Intervalle (en jours) avant la prochaine révision, selon le niveau du mot
const INTERVALS = [0, 1, 2, 4, 7, 15, 30];

/* ---------- Mots : niveau + date de prochaine révision ---------- */

const progress = load('progress', {});
for (const [k, v] of Object.entries(progress)) {
  if (typeof v === 'number') progress[k] = { l: v, d: today() }; // ancien format
}

export const levelOf = w => progress[w.id]?.l || 0;
export const isMastered = w => levelOf(w) >= 3;
export const isSeen = w => !!progress[w.id];

export function review(w, ok) {
  const t = today();
  if (!progress[w.id]) countNew();
  const e = progress[w.id] || { l: 0, d: t };
  // x : erreurs « en cours » (une bonne réponse en efface une) ; à 2 et plus, le mot est difficile
  if (!ok) e.x = (e.x || 0) + 1; else if (e.x) e.x--;
  // Un mot difficile revient vite : au plus l'intervalle du niveau 1, tant qu'il reste difficile
  if (ok) { e.l = Math.min(e.l + 1, 6); e.d = t + INTERVALS[e.x >= 2 ? Math.min(e.l, 1) : e.l]; } else { e.l = 0; e.d = t; }
  progress[w.id] = e;
  save('progress', progress);
  logActivity(ok);
}

// Ajouté à la main (ex. un plat de la cuisine) : à réviser dès aujourd'hui, sans compter dans les nouveaux mots du jour
export function addToReview(w) {
  if (progress[w.id]) return false;
  progress[w.id] = { l: 0, d: today() };
  save('progress', progress);
  return true;
}

// Mes mots difficiles : les plus souvent ratés en ce moment, les pires d'abord
export const hardWords = (n = 40) => WORDS.filter(w => (progress[w.id]?.x || 0) >= 2).sort((a, b) => progress[b.id].x - progress[a.id].x).slice(0, n);

export const dueWords = () => WORDS.filter(w => progress[w.id] && progress[w.id].d <= today());

function newLog() {
  const log = load('newlog', { day: 0, n: 0 });
  return log.day === today() ? log : { day: today(), n: 0 };
}
function countNew() { const log = newLog(); log.n++; save('newlog', log); }
export const newLeftToday = () => Math.max(0, settings.newPerDay - newLog().n);
// Les nouveaux mots des révisions viennent des unités terminées (au-delà des 15 mots vus dans la série)
export const nextNewWords = () => {
  const themes = new Set(LESSONS.filter(l => l.theme && lessonsDone[l.id]).flatMap(l => [l.theme, ...(l.plus || [])]));
  return WORDS.filter(w => !progress[w.id] && themes.has(w.theme)).slice(0, newLeftToday());
};

export function reviewQueue() {
  // Les mots difficiles d'abord, puis les moins bien connus
  const hard = w => ((progress[w.id].x || 0) >= 2 ? 0 : 1);
  const due = dueWords().sort((a, b) => hard(a) - hard(b) || levelOf(a) - levelOf(b));
  return [...due, ...nextNewWords()];
}

/* ---------- Activité quotidienne et série ---------- */

const activity = load('activity', {}); // { jour: { n: réponses, ok: bonnes réponses, g: objectif du jour } }
// Chaque jour passé garde l'objectif de l'époque : changer l'objectif ne casse pas la série
{
  const t = today(); let stamped = false;
  for (const [d, a] of Object.entries(activity)) if (+d < t && a.g == null) { a.g = settings.goal; stamped = true; }
  if (stamped) save('activity', activity);
}

export function logActivity(ok) {
  const t = today();
  const a = activity[t] || { n: 0, ok: 0 };
  a.n++;
  if (ok) a.ok++;
  a.g = settings.goal;
  activity[t] = a;
  save('activity', activity);
}

export const todayCount = () => activity[today()]?.n || 0;
// Réponses d'un jour donné : { n, ok }
export const activityOn = d => activity[d] || { n: 0, ok: 0 };
export const goalOf = day => (day === today() ? settings.goal : activity[day]?.g ?? settings.goal);
export const goalReached = day => (activity[day]?.n || 0) >= goalOf(day);

// Jours protégés par une lanterne de série (boutique) : la série continue sans eux
const protectedDays = new Set(load('frozen', []));
export const dayKept = d => goalReached(d) || protectedDays.has(d);
export const isProtected = d => protectedDays.has(d);
export function protectDay(d) {
  protectedDays.add(d);
  save('frozen', [...protectedDays].filter(x => x > today() - 400));
}

export function streak() {
  let d = today();
  if (!goalReached(d)) d--; // la série d'aujourd'hui n'est pas encore perdue
  let n = 0;
  while (dayKept(d)) { if (goalReached(d)) n++; d--; }
  return n;
}

export function lastDays(count = 7) {
  const t = today();
  return Array.from({ length: count }, (_, i) => {
    const day = t - (count - 1 - i);
    return { day, n: activity[day]?.n || 0, reached: goalReached(day) };
  });
}

export function totals() {
  let n = 0, ok = 0;
  for (const a of Object.values(activity)) { n += a.n; ok += a.ok; }
  return { n, ok };
}

/* ---------- Tons confondus (exercice d'écoute) ---------- */

const toneStats = load('tones', {}); // clé "entendu-répondu" → nombre

export function countTone(actual, picked) {
  const k = `${actual}-${picked}`;
  toneStats[k] = (toneStats[k] || 0) + 1;
  save('tones', toneStats);
}
export function logTone(actual, picked) { countTone(actual, picked); logActivity(actual === picked); }
export const toneCount = (actual, picked) => toneStats[`${actual}-${picked}`] || 0;
// Les deux tons les plus confondus, dans un sens ou dans l'autre. C'est la part d'erreurs qui compte : une confusion corrigée finit par sortir.
export function toneMixup() {
  let pire = null;
  for (let a = 1; a <= 4; a++) for (let b = a + 1; b <= 4; b++) {
    const faux = toneCount(a, b) + toneCount(b, a), part = faux / (faux + toneCount(a, a) + toneCount(b, b));
    if (faux >= 2 && part >= 0.15 && !(pire?.part >= part)) pire = { a, b, part };
  }
  return pire;
}

/* ---------- Leçons terminées ---------- */

const lessonsDone = load('lessons', {});
export const isLessonDone = id => !!lessonsDone[id];
export function completeLesson(id) {
  if (lessonsDone[id]) return false;
  lessonsDone[id] = true;
  save('lessons', lessonsDone);
  const stamps = load('passeport', {}); // le tampon du passeport : le jour où la ville est atteinte
  stamps[id] = today();
  save('passeport', stamps);
  return true;
}

// Réponses et bonnes réponses des `count` derniers jours (pour les graphiques)
export function dayStats(count) {
  const t = today();
  return Array.from({ length: count }, (_, i) => {
    const day = t - (count - 1 - i);
    const a = activity[day] || { n: 0, ok: 0 };
    return { day, n: a.n, ok: a.ok };
  });
}
