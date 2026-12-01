// La série : 16 unités (une par leçon), chacune en 4 parties.
// Parties 1 à 3 : exercices mélangés sur 4 ou 5 mots. Partie 4 : le brevet de l'unité.
// Tout est enregistré après chaque réponse : on reprend exactement où on s'était arrêté.
import { LESSONS, WORDS, DIALOGUES, GRAMMAR } from './data.js';
import { load, save } from './core.js';
import { isLessonDone, completeLesson } from './store.js';
import { brevetOf } from './game.js';

export const UNITS = LESSONS;
export const PARTS = 4; // 3 parties d'exercices + le brevet
export const unitOf = id => UNITS.find(u => u.id === id);
export const unitIndex = u => UNITS.indexOf(u);
export const brevetIdOf = u => (u.kind === 'tones' ? 'b-tons' : `b-${u.theme}`);

/* ---------- Mots de chaque partie ---------- */

// Les 15 premiers mots du thème, répartis en 3 parties (les autres arrivent ensuite dans les révisions)
export const UNIT_SIZE = 15;
export const unitWords = u => (u.theme ? WORDS.filter(w => w.theme === u.theme).slice(0, UNIT_SIZE) : []);
export function partWords(u, p) {
  const ws = unitWords(u);
  const cut = i => Math.round((ws.length * i) / 3);
  return ws.slice(cut(p), cut(p + 1));
}

// Phrases de l'unité : son dialogue et ses exemples de grammaire
export function unitSentences(u) {
  const d = DIALOGUES[u.dialogue];
  return [
    ...(d ? d.lines.map(([, h, py, fr]) => ({ h, py, fr })) : []),
    ...(u.grammar || []).flatMap(i => GRAMMAR[i].ex.map(([h, py, fr]) => ({ h, py, fr }))),
  ];
}

/* ---------- Progression ---------- */

const prog = load('serie', { parts: {}, tried: {} });
prog.parts ||= {};
prog.tried ||= {};
const persist = () => save('serie', prog);

export function partDone(u, p) {
  if (p === PARTS - 1) return !!brevetOf(brevetIdOf(u));
  // Une leçon déjà terminée (ancienne version de l'app, ou test de placement) vaut ses 3 parties
  return !!prog.parts[u.id]?.[p] || isLessonDone(u.id);
}
export const unitOpen = u => unitIndex(u) === 0 || isLessonDone(UNITS[unitIndex(u) - 1].id);
export const partOpen = (u, p) => unitOpen(u) && (p === 0 || partDone(u, p - 1));
export const partsDone = u => [0, 1, 2, 3].filter(p => partDone(u, p)).length;
export const unitsDone = () => UNITS.filter(u => isLessonDone(u.id)).length;

// Une partie terminée ; renvoie true quand l'unité vient d'être terminée (ses 3 parties d'exercices)
export function markPartDone(u, p) {
  (prog.parts[u.id] ||= [false, false, false])[p] = true;
  persist();
  return [0, 1, 2].every(i => partDone(u, i)) && completeLesson(u.id);
}
export function markBrevetTried(u) { prog.tried[u.id] = true; persist(); }

// Prochaine étape conseillée : { u, p } (ou null quand toute la série est faite)
export function nextStep() {
  const cur = UNITS.find(u => !isLessonDone(u.id));
  const prev = cur ? UNITS[unitIndex(cur) - 1] : UNITS[UNITS.length - 1];
  // Le brevet de l'unité qu'on vient de finir, s'il n'a pas encore été tenté
  if (prev && isLessonDone(prev.id) && !partDone(prev, 3) && !prog.tried[prev.id]) return { u: prev, p: 3 };
  if (cur) return { u: cur, p: [0, 1, 2].find(p => !partDone(cur, p)) ?? 0 };
  const noBrevet = UNITS.find(u => !partDone(u, 3));
  return noBrevet ? { u: noBrevet, p: 3 } : null;
}

/* ---------- Partie en cours (sauvegardée après chaque réponse) ---------- */

const WMAP = new Map(WORDS.map(w => [w.id, w]));

// Les mots sont remplacés par leur identifiant ; les « faux mots » (syllabes des tons) sont gardés à part
export function saveRun(s) {
  if (!s?.serie) return;
  if (s.ended) { clearRun(); return; }
  const extra = {};
  const json = JSON.stringify(s, (k, v) => {
    if (v && typeof v === 'object' && typeof v.id === 'string' && 'hanzi' in v) {
      if (!WMAP.has(v.id)) extra[v.id] = v;
      return { $w: v.id };
    }
    return v;
  });
  save('serieRun', { json, extra });
}
export function loadRun() {
  const r = load('serieRun', null);
  if (!r) return null;
  try {
    const extra = {};
    for (const [id, w] of Object.entries(r.extra || {})) extra[id] = { ...w };
    const s = JSON.parse(r.json, (k, v) => (v && typeof v === 'object' && v.$w ? (WMAP.get(v.$w) || extra[v.$w] || null) : v));
    // Réglages qui ne doivent pas survivre à une fermeture de l'app
    s.questions.forEach(q => { delete q.listening; });
    return s;
  } catch { clearRun(); return null; }
}
export const clearRun = () => { try { localStorage.removeItem('zhongwen_serieRun'); } catch { /* rien */ } };

/* ---------- Mes erreurs ---------- */

// Mots (identifiant) et phrases (« s: » + caractères) ratés récemment, du plus récent au plus ancien
let errs = load('erreurs', []);
const saveErrs = () => save('erreurs', errs);
export const ERR_MIN = 5;
export const errorCount = () => errs.length;
export const errorKeys = () => [...errs];
export function noteError(key) {
  if (!key) return;
  errs = [key, ...errs.filter(k => k !== key)].slice(0, 40);
  saveErrs();
}
export function clearError(key) {
  if (!errs.includes(key)) return;
  errs = errs.filter(k => k !== key);
  saveErrs();
}
// Clé d'une question : le mot (vrai mot du vocabulaire) ou la phrase
export function errorKey(q) {
  if (q.word && WMAP.has(q.word.id)) return q.word.id;
  if (q.h) return `s:${q.h}`;
  return null;
}

/* ---------- Test de placement ---------- */

export const placementDone = () => load('placement', false);
export const setPlacementDone = () => save('placement', true);
// Proposé aux débutants qui n'ont pas encore beaucoup avancé
export const placementOffered = () => !placementDone() && unitsDone() < 3;
export function placeUpTo(n) {
  // Les n premières unités sont validées (sans brevet : on peut toujours le passer ensuite)
  // Leurs brevets restent à passer, mais la suite conseillée est bien l'unité suivante
  UNITS.slice(0, n).forEach(u => { completeLesson(u.id); prog.tried[u.id] = true; });
  persist();
  setPlacementDone();
}
