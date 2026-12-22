// La série : 16 unités sur la route, puis HSK 3 et HSK 4, chacune en 4 parties.
// Parties 1 à 3 : exercices mélangés sur 4 ou 5 mots. Partie 4 : le brevet de l'unité.
// Tout est enregistré après chaque réponse : on reprend exactement où on s'était arrêté.
import { LESSONS, ROUTE, WORDS, DIALOGUES, GRAMMAR, THEMES, lessonWords } from './data.js';
import { load, save } from './core.js';
import { segment } from './pinyin.js';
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
const BY_HANZI = new Map(WORDS.map(w => [w.hanzi, w]));
export const unitWords = u => (u.mots ? u.mots.split(' ').map(h => BY_HANZI.get(h)) : u.theme ? lessonWords(u).slice(0, UNIT_SIZE) : []);
// Les étapes du parcours : la route, puis une étape par niveau HSK
export const ETAPES = [...new Set(UNITS.map(u => u.hsk || 0))].map(n => UNITS.filter(u => (u.hsk || 0) === n));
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

/* ---------- Ce qui est déjà connu ---------- */

// Les astuces d'une partie (keyParts : la partie de chaque astuce ; par défaut une par partie)
export const partTips = (u, p) => (u.keys || []).filter((k, i) => (u.keyParts?.[i] ?? i) === p);
const upTo = p => [...Array(p + 1).keys()];

// Mots appris dans les unités précédentes, puis dans les parties 0 à p de l'unité
export function knownWords(u, p) {
  return [...UNITS.slice(0, unitIndex(u)).flatMap(unitWords), ...upTo(p).flatMap(i => partWords(u, i))];
}
// Caractères connus : ceux des mots appris et des astuces déjà lues (吗, 呢, 们…)
function knownChars(u, p) {
  const set = new Set(knownWords(u, p).flatMap(w => [...w.hanzi]));
  const tips = [...UNITS.slice(0, unitIndex(u)).flatMap(x => x.keys || []), ...upTo(p).flatMap(i => partTips(u, i))];
  tips.forEach(t => (t.match(/\p{Script=Han}/gu) || []).forEach(c => set.add(c)));
  return set;
}

// Les mots pas encore appris d'une phrase, avec leur traduction (missing : mot absent du vocabulaire)
const glossOf = w => ({ h: w.hanzi, py: w.py, fr: w.fr });
function unknownIn(sent, known) {
  const out = new Map();
  for (const seg of segment(sent.h, sent.py)) {
    if (!seg.hz || [...seg.hz].every(c => known.has(c))) continue;
    const w = BY_HANZI.get(seg.hz);
    if (w) { out.set(w.hanzi, glossOf(w)); continue; }
    // Mot composé (中国人 = 中国 + 人) : on le découpe en mots du vocabulaire, du plus long au plus court
    const chars = [...seg.hz];
    for (let i = 0; i < chars.length;) {
      let j = chars.length;
      while (j > i + 1 && !BY_HANZI.has(chars.slice(i, j).join(''))) j--;
      const part = chars.slice(i, j).join('');
      if (![...part].every(c => known.has(c))) out.set(part, BY_HANZI.has(part) ? glossOf(BY_HANZI.get(part)) : { h: part, missing: true });
      i = j;
    }
  }
  return [...out.values()];
}

// Les phrases de chaque partie : une à comprendre, une à remettre en ordre.
// Elles sont prises dans le dialogue et la grammaire de l'unité, avec le moins possible de mots
// pas encore appris (2 au plus, traduits sous la phrase), et ne reviennent pas d'une partie à l'autre
// (ni, si possible, d'une unité à l'autre).
const sentCache = new Map(); // id de l'unité → { parts, seen : phrases vues jusqu'à cette unité comprise }
export const partSentences = u => sentsOf(u).parts;
function sentsOf(u) {
  if (sentCache.has(u.id)) return sentCache.get(u.id);
  const i = unitIndex(u);
  const earlier = i > 0 ? sentsOf(UNITS[i - 1]).seen : new Set();
  const sents = unitSentences(u).map(s => ({ ...s, words: segment(s.h, s.py) }));
  const used = new Set();
  const out = [0, 1, 2].map(p => {
    const known = knownChars(u, p);
    const mine = new Set(partWords(u, p).flatMap(w => [...w.hanzi]));
    const cands = sents.filter(s => !used.has(s.h)).map(s => {
      const gloss = unknownIn(s, known);
      return { s, gloss, n: gloss.length, old: earlier.has(s.h) ? 1 : 0, hit: [...s.h].some(c => mine.has(c)) ? 1 : 0, len: s.words.length };
    }).filter(x => !x.gloss.some(g => g.missing));
    // Une phrase pas encore vue dans la série, avec le moins de mots inconnus, les mots de la partie, la plus longue
    const best = list => list.sort((a, b) => (a.old - b.old) || (a.n - b.n) || (b.hit - a.hit) || (b.len - a.len))[0] || null;
    const ph = best(cands.filter(x => x.n <= 2 && x.len >= 2));
    if (ph) used.add(ph.s.h);
    const ord = best(cands.filter(x => !used.has(x.s.h) && x.n <= 2 && x.len >= 3 && x.len <= 7));
    if (ord) used.add(ord.s.h);
    const pack = x => x && { ...x.s, gloss: x.gloss };
    return { phrase: pack(ph), ordre: pack(ord) };
  });
  const res = { parts: out, seen: new Set([...earlier, ...used]) };
  sentCache.set(u.id, res);
  return res;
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

/* ---------- Thèmes hors série : 3 parties d'exercices chacun (depuis la Bibliothèque) ---------- */

export const BONUS = THEMES.filter(t => !t.extra && !ROUTE.some(l => l.theme === t.id));
export const bonusOf = id => BONUS.find(t => t.id === id);
export function bonusWords(t, p) {
  const ws = WORDS.filter(w => w.theme === t.id);
  const cut = i => Math.round((ws.length * i) / 3);
  return ws.slice(cut(p), cut(p + 1));
}
const bprog = load('bonus', {});
export const bonusDone = (id, p) => !!bprog[id]?.[p];
export const bonusOpen = (id, p) => p === 0 || bonusDone(id, p - 1);
// Une partie terminée ; renvoie true quand les 3 parties du thème sont faites
export function markBonusDone(id, p) {
  (bprog[id] ||= [false, false, false])[p] = true;
  save('bonus', bprog);
  return [0, 1, 2].every(i => bprog[id][i]);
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
  if (q.h && !q.cours) return `s:${q.h}`; // les phrases des cours par niveau ne sont pas dans « Mes erreurs »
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
