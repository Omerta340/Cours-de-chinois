// Onglet « Apprendre » : la série d'unités, et les parties d'exercices mélangés.
import { afficheHTML, OU } from '../theatre.js';
import { WORDS, CORE, TONES, DRILL, SANDHI, DIALOGUES } from '../data.js';
import { esc, icon, hz, shuffle, pick, isHan, state, rerender, openSheet, closeSheet, glide, toast, art, sealOf, load, save } from '../core.js';
import { tonesOf } from '../pinyin.js';
import { isLessonDone, isSeen, levelOf, reviewQueue, nextNewWords, today, toneMixup } from '../store.js';
import { canPractiseSpeaking, canAnalyse } from '../speech.js';
import {
  UNITS, ETAPES, unitOf, unitIndex, brevetIdOf, unitWords, partWords, unitSentences, partDone, unitOpen, partOpen,
  partTips, knownWords, partSentences,
  partsDone, unitsDone, markPartDone, markBrevetTried, nextStep, saveRun, loadRun, clearRun,
  errorCount, errorKeys, ERR_MIN, placementOffered, placeUpTo, setPlacementDone,
  bonusOf, bonusWords, bonusOpen, bonusDone, markBonusDone,
} from '../serie.js';
import { makeChoice, orderable, orderQuestion, sentencePool, SCENES, sessionHTML, speakCurrent, finish } from './quiz.js';
import { buildSession, BREVETS, brevetsActions } from './brevets.js';
import { reward, xp, coins } from '../game.js';
import { CITIES, cityImg, villeVive } from './carte.js';
import { energyLineHTML } from './extras.js';
import { nouveautesHTML } from '../ouvertures.js';
import { rappelPossible, rappelHeure } from '../rappel.js';
import { tx } from '../i18n.js';
import { lieuHTML } from './explorer.js';
import { baoFigure } from './tresors.js';

const WMAP = new Map(WORDS.map(w => [w.id, w]));
const PART_NAMES_TONES = [tx('Les 4 tons'), tx('Le ton neutre'), tx('Quand les tons changent')];

/* ---------- Construction des parties ---------- */

function runOf(questions, serie, extra = {}) {
  return {
    mode: 'mix', diff: 'facile', questions, pool: CORE, base: questions.filter(q => !q.info).length,
    pos: 0, score: 0, errors: [], combo: 0, lives: null, over: false, ended: false, xp0: xp(), coins0: coins(),
    serie, ...extra,
  };
}

// Question à choix (3 réponses, pinyin affiché) : les mauvaises réponses sont des mots déjà appris.
// Tout au début de la série, il en manque : on complète avec les autres mots de la partie (spare).
function choice(w, known, mode, spare = []) {
  if (mode === 'hanzi-py' && !/[1-4]/.test(w.py)) mode = 'hanzi-fr';
  let item = makeChoice(w, known, mode, 3, { distinct: 'pool' });
  if (item.options.length < 3 && spare.length) item = makeChoice(w, [...known, ...spare.filter(x => !known.includes(x))], mode, 3, { distinct: 'pool' });
  return { ...item, mode, fresh: false };
}

// Comprendre une phrase : sa traduction parmi d'autres (gloss : les mots pas encore appris, traduits)
function phraseItem(sent, others) {
  const fr = [...new Set(shuffle(others).map(o => o.fr).filter(f => f !== sent.fr))];
  if (fr.length < 2) fr.push(...shuffle(sentencePool()).map(o => o.fr).filter(f => f !== sent.fr && !fr.includes(f)).slice(0, 2));
  return { mode: 'phrase', h: sent.h, py: sent.py, fr: sent.fr, gloss: sent.gloss || [], options: shuffle([sent.fr, ...fr.slice(0, 2)]), picked: null };
}

// Une syllabe à reconnaître à l'oreille
function drillItems(n, filter = () => true) {
  return shuffle(DRILL.filter(d => filter(tonesOf(d[1])[0]))).slice(0, n).map(([h, py]) => ({
    mode: 'drill', word: { id: `drill|${h}`, hanzi: h, py, fr: tx('Quel est le ton ?') }, tone: tonesOf(py)[0], picked: null,
  }));
}
// Retrouver le bon ton écrit d'une syllabe
function tonePyItems(n) {
  const pseudo = DRILL.map(([h, py]) => ({ id: `drill|${h}`, hanzi: h, py, fr: tx('Quel est le ton ?') }));
  return shuffle(pseudo).slice(0, n).map(w => ({ ...makeChoice(w, pseudo, 'hanzi-py', 3), mode: 'hanzi-py', fresh: false }));
}
// Même son, autre ton : les mots qui ne diffèrent que par le ton (买 mǎi « acheter » / 卖 mài « vendre »…)
const soundOf = w => w.py.replace(/\|/g, ' ').replace(/[1-5]/g, '').trim();
const tonesSeq = w => w.py.replace(/[^1-5]/g, '');
const SOUNDS = new Map();
CORE.forEach(w => { if (/[1-4]/.test(w.py)) SOUNDS.set(soundOf(w), [...(SOUNDS.get(soundOf(w)) || []), w]); });
const twinsOf = w => (SOUNDS.get(soundOf(w)) || []).filter(o => o.hanzi !== w.hanzi && tonesSeq(o) !== tonesSeq(w));
// On entend l'un des deux mots et on choisit lequel (de préférence avec un « jumeau » déjà appris)
function pairItem(w, known = []) {
  const twins = twinsOf(w);
  if (!twins.length) return null;
  const mates = twins.filter(o => known.includes(o));
  return { mode: 'paire', word: w, options: shuffle([w, pick(mates.length ? mates : twins)]), picked: null, fresh: false };
}
// Écouter et répéter une phrase du dialogue de l'unité, avec la courbe de la voix (pas notée, comme le tracé)
function repeatItem(u) {
  const lines = (DIALOGUES[u.dialogue]?.lines || []).filter(([, , py]) => { const n = tonesOf(py).length; return n >= 3 && n <= 7; });
  if (!lines.length) return null;
  const [, h, py, fr] = pick(lines);
  const bare = py.replace(/[!?.,;:！？。，、…«»"]/g, '').replace(/\s+/g, ' ').trim();
  return { mode: 'parler', phrase: true, info: true, word: { id: `phrase|${h}`, hanzi: h, py: bare, fr }, ok: null, heard: '', tries: 0 };
}
// Unité des tons : des paires courantes, hors vocabulaire (elles n'entrent pas dans les révisions)
const PAIRES_TONS = [['买', '卖'], ['书', '树'], ['小', '笑'], ['西', '洗'], ['花', '画'], ['请', '晴'], ['东', '懂']];
// flou : les deux tons à opposer (ceux que la personne confond), avec des mots déjà vus si possible
function tonePairItems(n, flou) {
  const paires = flou ? [...SOUNDS.values()].flatMap(L => L.flatMap(x => twinsOf(x).filter(y => tonesSeq(x) === String(flou.a) && tonesSeq(y) === String(flou.b)).map(y => [x, y])))
    : PAIRES_TONS.map(pair => pair.map(h => WORDS.find(w => w.hanzi === h)));
  const vus = p => p.filter(isSeen).length;
  return shuffle(paires).sort((p, q) => (flou ? vus(q) - vus(p) : 0)).slice(0, n).map(pair => {
    const [a, b] = pair.map(w => ({ id: `drill|paire|${w.hanzi}`, hanzi: w.hanzi, py: w.py, fr: w.fr }));
    const w = pick([a, b]);
    return { mode: 'paire', word: w, options: shuffle([a, b]), picked: null, fresh: false };
  });
}
const sandhiTip = sd => ({ mode: 'savoir', title: sd.title, text: sd.rule, ex: [sd.ex[0][0], sd.ex[0][2], sd.ex[0][3]], info: true });

function tonesPart(u, p) {
  if (p === 0) {
    return [
      { mode: 'savoir', text: u.intro, info: true },
      { mode: 'tonintro', tone: 1, info: true }, { mode: 'tonintro', tone: 2, info: true },
      ...drillItems(2, t => t <= 2),
      { mode: 'tonintro', tone: 3, info: true }, { mode: 'tonintro', tone: 4, info: true },
      ...drillItems(4),
    ];
  }
  if (p === 1) {
    return [
      { mode: 'tonintro', tone: 5, info: true },
      { mode: 'savoir', text: tx('Les tons s’écrivent aussi sur le pinyin : ā (1er), á (2e), ǎ (3e), à (4e). Le ton neutre ne porte pas d’accent.'), info: true },
      ...drillItems(4).flatMap((d, i) => [d, ...tonePyItems(1)]),
      { mode: 'savoir', text: tx('En chinois, le ton change le sens du mot : mǎi (买) veut dire « acheter », mài (卖) « vendre ». Écoutez bien !'), info: true },
      ...tonePairItems(2),
    ];
  }
  return [
    sandhiTip(SANDHI[0]), ...drillItems(3), ...tonePyItems(2),
    sandhiTip(SANDHI[1]), ...drillItems(2), ...tonePyItems(1),
  ];
}

function wordsPart(u, p) {
  const N = partWords(u, p);
  const known = knownWords(u, p);
  const before = known.filter(w => !N.includes(w));
  const q = [];
  // Les mots arrivent deux par deux : on les découvre, puis on s'exerce aussitôt
  // (les mauvaises réponses : des mots déjà appris, jamais un mot encore inconnu)
  const modes = ['hanzi-fr', 'audio-hanzi', 'fr-hanzi', 'py-hanzi', 'hanzi-fr'];
  for (let i = 0; i < N.length; i += 2) {
    const pair = N.slice(i, i + 2);
    pair.forEach(w => q.push({ mode: 'decouvrir', word: w, info: true }));
    const seen = [...before, ...N.slice(0, i + 2)];
    pair.forEach((w, k) => q.push(choice(w, seen, modes[i + k], N)));
  }
  // Les astuces de la partie, une fois ses mots appris
  partTips(u, p).forEach(text => q.push({ mode: 'savoir', text, info: true }));
  // Puis le ton d'un mot, une phrase à comprendre, une phrase à remettre en ordre
  const toned = shuffle(N).find(w => /[1-4]/.test(w.py));
  if (toned) q.push(choice(toned, known, 'hanzi-py'));
  // Même son, autre ton : un mot de la partie (sinon déjà appris) et son « jumeau »
  const twin = shuffle(N).find(w => twinsOf(w).length) || shuffle(known).find(w => twinsOf(w).length);
  if (twin) q.push(pairItem(twin, known));
  const { phrase, ordre } = partSentences(u)[p];
  if (phrase) q.push(phraseItem(phrase, unitSentences(u)));
  if (ordre) q.push(orderQuestion(ordre));
  // Dernière partie : un mot des parties précédentes, à l'oreille
  if (p === 2) {
    const prev = [...partWords(u, 0), ...partWords(u, 1)];
    if (prev.length) q.push(choice(pick(prev), known, 'audio-hanzi'));
  }
  // Dernière partie : répéter une phrase du dialogue (si le micro est là)
  if (p === 2 && canPractiseSpeaking) { const r = repeatItem(u); if (r) q.push(r); }
  // Prononcer (partie 2, si le micro est là) ou tracer un caractère
  const single = N.find(w => [...w.hanzi].length === 1) || N[0];
  if (p === 1 && canPractiseSpeaking) {
    const w = N.find(x => [...x.hanzi].length <= 3) || N[0];
    q.push({ mode: 'parler', word: w, ok: null, heard: '', tries: 0 });
  } else if (single) {
    q.push({ mode: 'tracer', word: single, ch: [...single.hanzi].find(isHan), info: true, done: false });
  }
  return q;
}

const labelOf = (u, p) => `${tx('Unité {n}', { n: unitIndex(u) + 1 })} · ${p === 3 ? tx('Brevet') : tx('Partie {n}', { n: p + 1 })}`;

function buildPart(u, p) {
  if (p === 3) {
    const def = BREVETS.find(b => b.id === brevetIdOf(u));
    const s = buildSession(def, 'brevet', u.theme ? unitWords(u) : null);
    s.serie = { kind: 'brevet', unit: u.id, part: 3, label: labelOf(u, 3) };
    return s;
  }
  const qs = u.kind === 'tones' ? tonesPart(u, p) : wordsPart(u, p);
  // pool : les mots connus, pour les questions reposées après une erreur
  return runOf(qs, { kind: 'part', unit: u.id, part: p, label: labelOf(u, p) }, { pool: u.theme ? knownWords(u, p) : CORE });
}

// Thème hors série : mêmes exercices que la série, sur une dizaine de mots par partie
function bonusPart(t, p) {
  const N = bonusWords(t, p);
  const mine = [0, 1, 2].filter(i => i <= p).flatMap(i => bonusWords(t, i));
  const known = [...new Set([...WORDS.filter(isSeen), ...mine])];
  const before = known.filter(w => !N.includes(w));
  const q = [];
  const modes = ['hanzi-fr', 'audio-hanzi', 'fr-hanzi', 'py-hanzi'];
  for (let i = 0; i < N.length; i += 2) {
    const pair = N.slice(i, i + 2);
    pair.forEach(w => q.push({ mode: 'decouvrir', word: w, info: true }));
    const seen = [...before, ...N.slice(0, i + 2)];
    pair.forEach((w, k) => q.push(choice(w, seen, modes[(i + k) % modes.length], N)));
  }
  const toned = shuffle(N).find(w => /[1-4]/.test(w.py));
  if (toned) q.push(choice(toned, known, 'hanzi-py'));
  if (p > 0) q.push(choice(pick(mine.filter(w => !N.includes(w))), known, 'audio-hanzi'));
  const single = N.find(w => [...w.hanzi].length === 1) || N[0];
  if (single) q.push({ mode: 'tracer', word: single, ch: [...single.hanzi].find(isHan), info: true, done: false });
  return { q, known };
}
function buildBonus(t, p) {
  const { q, known } = bonusPart(t, p);
  return runOf(q, { kind: 'bonus', theme: t.id, part: p, label: `${t.name} · ${tx('Partie {n}', { n: p + 1 })}`, seal: sealOf(t.id) }, { pool: known });
}

// Mauvaises réponses : des mots déjà vus (du même thème s'il y en a assez)
const seenOf = (w, seen) => { const t = seen.filter(x => x.theme === w.theme); return t.length >= 4 ? t : seen; };
// Mes erreurs : les mots et phrases ratés récemment
function erreursItems(keys, seen) {
  const all = [...UNITS.flatMap(unitSentences), ...sentencePool()];
  const modes = ['hanzi-fr', 'audio-hanzi', 'fr-hanzi'];
  return keys.map((k, i) => {
    if (k.startsWith('s:')) {
      const sent = all.find(x => x.h === k.slice(2));
      if (!sent) return null;
      const ord = orderable(sent);
      return ord ? orderQuestion(ord) : phraseItem(sent, all);
    }
    const w = WMAP.get(k);
    return w ? choice(w, seenOf(w, seen), modes[i % 3]) : null;
  }).filter(Boolean);
}
function buildErreurs() {
  const seen = WORDS.filter(isSeen);
  return runOf(erreursItems(errorKeys().slice(0, 10), seen), { kind: 'erreurs', label: tx('Mes erreurs') }, { pool: seen.length >= 4 ? seen : CORE });
}

/* ---------- La séance du jour : une dizaine de minutes, préparées d'après la progression ---------- */

// Au programme : les mots à revoir (les plus fragiles d'abord), les erreurs récentes, et la suite du parcours (sinon quelques nouveaux mots)
function planSeance() {
  const n = nextStep(), part = n && n.p < 3 ? n : null, seen = WORDS.filter(isSeen), err = errorKeys().slice(0, 4), libre = w => !err.includes(w.id);
  let revoir = reviewQueue().filter(w => isSeen(w) && libre(w)).slice(0, part ? 8 : 14);
  if (revoir.length < 4) revoir = [...revoir, ...shuffle(seen.filter(w => libre(w) && !revoir.includes(w))).sort((a, b) => levelOf(a) - levelOf(b))].slice(0, 4);
  return { part, seen, err, revoir, neufs: part ? [] : nextNewWords().slice(0, 4), debut: !seen.length && !partsDone(UNITS[0]), scene: sceneDuJour() };
}
// Pour finir, deux séances sur trois : un dialogue des dernières unités terminées, le moins réussi d'abord, à écouter sans texte ou à dire avec la voix
function sceneDuJour() {
  const outil = [null, 'ecouter', canAnalyse ? 'ensemble' : 'ecouter'][(today() + seancesDuJour()) % 3];
  if (!outil) return null;
  const notes = load(SCENES[outil].notes, {}), note = u => notes[u.dialogue] ?? -1;
  const u = UNITS.filter(x => isLessonDone(x.id) && OU[x.dialogue]).slice(-6).reverse().sort((a, b) => note(a) - note(b))[0];
  return u ? { mode: 'scene', outil, id: u.dialogue, info: true } : null;
}
// Plus un mot est su, plus on le demande de façon difficile : le sens, puis l'oreille, puis le retrouver soi-même
const MODES_NIVEAU = ['hanzi-fr', 'hanzi-fr', 'audio-hanzi', 'py-hanzi', 'fr-hanzi', 'audio-hanzi', 'fr-hanzi'];
function buildSeance() {
  const { part, seen, err, revoir, neufs, debut, scene } = planSeance(), suite = part ? buildPart(part.u, part.p).questions : neufs.flatMap(w => [{ mode: 'decouvrir', word: w, info: true }, choice(w, seen, 'hanzi-fr', neufs)]);
  const jumeaux = shuffle(seen.filter(w => twinsOf(w).length)).slice(0, 2).map(w => pairItem(w, seen)), voix = [];
  if (canPractiseSpeaking && !debut && !suite.some(q => q.mode === 'parler')) {
    const w = revoir.find(x => [...x.hanzi].length <= 3), u = pick(UNITS.filter(x => isLessonDone(x.id) && DIALOGUES[x.dialogue]));
    if (w) voix.push({ mode: 'parler', word: w, ok: null, heard: '', tries: 0 });
    if (u) voix.push(repeatItem(u));
  }
  const flou = toneMixup();
  const oreille = flou ? [tx('Les tons que vous confondez'), shuffle([...tonePairItems(2, flou), ...[flou.a, flou.b].flatMap(t => drillItems(1, x => x === t))])]
    : [tx('L’oreille'), [...jumeaux, ...tonePairItems(2 - jumeaux.length)]];
  const temps = debut ? [[tx('Nouveauté'), suite]] : [
    [tx('Échauffement'), revoir.length ? revoir.map(w => choice(w, seenOf(w, seen), MODES_NIVEAU[levelOf(w)], CORE)) : drillItems(3)],
    oreille,
    [tx('Nouveauté'), suite],
    [tx('Mes erreurs'), erreursItems(err, seen)],
    [tx('À voix haute'), voix],
    [tx('Pour finir'), [scene]],
  ];
  return runOf(temps.flatMap(([etape, L]) => L.filter(Boolean).map(q => ({ ...q, etape }))), { kind: 'seance', label: tx('Séance du jour'), seal: '课', neuf: part && { unit: part.u.id, part: part.p } }, { pool: seen.length >= 4 ? seen : CORE });
}
export const seancesDuJour = () => { const s = load('seance', {}); return s.d === today() ? s.n : 0; };

// La carte de l'Accueil : un seul gros bouton (une partie commencée passe d'abord)
export function seanceCardHTML() {
  const run = currentRun(), n = nextStep(), faites = seancesDuJour(), c = CITIES.find(x => x[0] === n?.u.id) || CITIES[today() % CITIES.length];
  if (faites && !run) return `
    <div class="card seance faite">
      <p class="eyebrow">${icon('check')} ${tx('Séance du jour terminée')}</p>
      <p class="small muted">${tx('Bravo ! À demain, ou continuez si le cœur vous en dit.')}</p>
      <div class="row-center">${n?.p === 3 ? `<button class="btn small" data-act="serie-continue">${tx('Passer le brevet « {titre} »', { titre: esc(n.u.title) })}</button>` : ''}
        <button class="btn small ghost" data-act="seance-start">${icon('redo')} ${tx('Encore une séance')}</button></div>
    </div>`;
  const photo = `<span class="next-photo" style="background-image:url(${cityImg(c[0])})">${villeVive(c[0])}<span class="city-pin-over"><span class="hz">${hz(c[1])}</span><i>${esc(c[3])}</i></span></span>`;
  if (run) return `
    <div class="card seance">${photo}
      <p class="eyebrow">${esc(run.serie.label)}</p><span class="bar"><i style="width:${Math.round((run.pos / run.questions.length) * 100)}%"></i></span>
      <button class="btn wide" data-act="serie-resume">${icon('play')} ${tx('Reprendre')}</button>
    </div>`;
  const { part, err, revoir, neufs, debut, scene } = planSeance(), min = (scene ? 2 : 0) + Math.max(3, Math.round((debut ? 18 : revoir.length + err.length + neufs.length * 2 + 4 + (part ? 18 : 0)) / 3.6)); // une question : 16 secondes environ
  const programme = [!debut && revoir.length && tx('{n} mot à revoir|{n} mots à revoir', { n: revoir.length }), err.length && tx('{n} erreur à corriger|{n} erreurs à corriger', { n: err.length }), !debut && tx('écoute'), !debut && canPractiseSpeaking && tx('oral'), neufs.length && tx('{n} nouveau mot|{n} nouveaux mots', { n: neufs.length }), scene && tx('un dialogue')].filter(Boolean);
  return `
    <div class="card seance">${photo}
      <p class="eyebrow">${tx('Séance du jour')} · ${tx('environ {n} min', { n: min })}</p>
      <h3>${part ? `${esc(part.u.title)} — ${tx('Partie {n}', { n: part.p + 1 })}` : tx('On consolide')}</h3>
      ${programme.length ? `<p class="small muted">${programme.join(' · ')}</p>` : ''}
      <button class="btn wide" data-act="seance-start">${icon('play')} ${debut ? tx('Commencer') : tx('Commencer ma séance')}</button>
    </div>`;
}

// Test de placement : 2 questions par unité, dans l'ordre ; la première erreur arrête le test
function buildPlacement() {
  const qs = drillItems(2).map(d => ({ ...d, unit: 0 }));
  UNITS.forEach((u, i) => {
    if (!u.theme) return;
    const ws = unitWords(u);
    shuffle(ws).slice(0, 2).forEach(w => qs.push({ ...makeChoice(w, ws, 'hanzi-fr', 4, { distinct: true }), mode: 'hanzi-fr', unit: i }));
  });
  return runOf(qs, { kind: 'placement', label: tx('Test de placement') }, { diff: 'normal', noRetry: true, noHints: true });
}

/* ---------- Fin d'une partie ---------- */

export function onSerieEnd(s) {
  const k = s.serie.kind;
  clearRun();
  const suite = k === 'part' ? s.serie : s.serie.neuf; // la partie du parcours, seule ou dans une séance
  if (k === 'seance') save('seance', { d: today(), n: seancesDuJour() + 1 });
  if (suite) {
    reward('part');
    s.unitDone = markPartDone(unitOf(suite.unit), suite.part);
    if (s.unitDone) setTimeout(() => reward('lesson'), 400);
  } else if (k === 'bonus') {
    reward('part');
    s.bonusAll = markBonusDone(s.serie.theme, s.serie.part);
  } else if (k === 'placement') {
    s.placed = s.stopAt ?? UNITS.length;
    if (s.placed > 0) placeUpTo(s.placed); else setPlacementDone();
  }
}

/* ---------- Partie en cours ---------- */

// La partie en cours, retrouvée après une fermeture de l'app
export function currentRun() {
  if (state.run === undefined) state.run = loadRun();
  return state.run && !state.run.ended ? state.run : null;
}

function startRun(s) {
  if (!s.questions.length) { toast(tx('Rien à travailler pour l’instant.')); return; }
  state.run = s;
  state.runOpen = true;
  state.tab = 'apprendre';
  if (s.serie.kind === 'brevet') markBrevetTried(unitOf(s.serie.unit));
  saveRun(s);
  closeSheet();
  rerender(false);
  window.scrollTo(0, 0);
  setTimeout(() => speakCurrent(s), 250);
}

// Fin de séance : le rappel quotidien est proposé tant qu'aucune heure n'est choisie ni refusée
function rappelOffreHTML() {
  if (!rappelPossible() || rappelHeure() !== null || Notification.permission === 'denied' || load('rappelNon', false)) return '';
  return `
    <div class="card rappel-offre">
      <p><b>${tx('On se retrouve demain ?')}</b><br><span class="muted small">${tx('Bao vous envoie un mot à revoir, seulement si l’objectif du jour n’est pas atteint.')}</span></p>
      <div class="row-center">${[8, 12, 19].map(h => `<button class="btn small" data-act="rappel-offre" data-h="${h}">${tx('{h} h', { h })}</button>`).join('')}
        <button class="btn small ghost" data-act="rappel-offre" data-h="">${tx('Non merci')}</button></div>
    </div>`;
}

function runHTML(s) {
  const k = s.serie.kind;
  const over = s.pos >= s.questions.length;
  if (over) finish(s);
  let opts = { onQuit: 'serie-quit', onRestart: 'serie-continue', restartLabel: tx('Continuer'), restartIcon: 'play' };
  if (over && (k === 'part' || k === 'seance')) {
    const u = unitOf((s.serie.neuf || s.serie).unit);
    opts.extraResult = s.unitDone
      ? `<p class="pass">${art('lanterne')} ${tx('Unité « {titre} » terminée ! Dernière étape : son brevet.', { titre: esc(u.title) })}</p>${nouveautesHTML()}`
      : `<p class="pass">${art('lanterne')} ${k === 'seance' ? tx('Séance du jour terminée') : tx('Partie terminée, elle est enregistrée.')}</p>`;
    opts.extraResult += rappelOffreHTML();
    if (k === 'seance') opts = nextStep()?.p === 3 ? { ...opts, restartLabel: tx('Passer le brevet') } : { ...opts, onRestart: 'seance-start', restartLabel: tx('Encore une séance'), restartIcon: 'redo' };
  } else if (over && k === 'bonus') {
    const t = bonusOf(s.serie.theme);
    opts.extraResult = s.bonusAll ? `<p class="pass">${art('lanterne')} ${tx('Thème « {titre} » terminé ! Ses mots reviendront dans vos révisions.', { titre: esc(t.name) })}</p>`
      : `<p class="pass">${art('lanterne')} ${tx('Partie terminée, elle est enregistrée.')}</p>`;
    opts = { ...opts, onRestart: 'bonus-continue', restartLabel: s.serie.part < 2 ? tx('Partie suivante') : tx('Retour au thème') };
  } else if (over && k === 'brevet' && !s.exam.pass) {
    opts = { ...opts, onRestart: 'serie-retry', restartLabel: tx('Repasser'), restartIcon: 'redo' };
  } else if (over && k === 'erreurs') {
    opts = errorCount() ? { ...opts, onRestart: 'serie-erreurs', restartLabel: tx('Encore'), restartIcon: 'redo' } : { ...opts };
    opts.extraResult = `<p class="muted">${errorCount() ? tx('Encore {n} erreur à retravailler.|Encore {n} erreurs à retravailler.', { n: errorCount() }) : tx('Toutes vos erreurs sont corrigées, bravo !')}</p>`;
  } else if (over && k === 'placement') {
    const n = s.placed;
    opts.extraResult = n >= UNITS.length
      ? `<p class="pass">${tx('Impressionnant : toutes les unités sont validées ! Il vous reste leurs brevets.')}</p>`
      : n ? `<p class="pass">${tx('Les unités 1 à {n} sont validées. Vous commencez à l’unité {suiv} : « {titre} ».', { n, suiv: n + 1, titre: esc(UNITS[n].title) })}</p>`
        : `<p class="muted">${tx('Pas de souci : vous commencez au début, avec les tons.')}</p>`;
    opts.restartLabel = tx('Commencer');
  }
  return sessionHTML(s, opts);
}

/* ---------- Cartes (aussi sur l'accueil) ---------- */

const dots = (u, cls = '') => `<span class="unit-dots ${cls}">${[0, 1, 2, 3].map(p => `<i class="${partDone(u, p) ? 'on' : ''}"></i>`).join('')}</span>`;

export function nextCardHTML() {
  const run = currentRun();
  if (run) {
    const total = run.questions.length;
    const u = run.serie.unit ? unitOf(run.serie.unit) : null;
    return `
      <button class="card next-lesson resume" data-act="serie-resume">
        <span class="lesson-seal next-seal"><span class="hz">${hz(u ? u.zh[0] : run.serie.seal || '错')}</span></span>
        <span class="lesson-meta"><small>${tx('Reprendre')} · ${esc(run.serie.label)}</small><b>${u ? esc(u.title) : esc(run.serie.label)}</b>
          <span class="bar"><i style="width:${Math.round((run.pos / total) * 100)}%"></i></span></span>
        <span class="go">${icon('play')}</span>
      </button>`;
  }
  const n = nextStep();
  if (!n) {
    return `<div class="card next-lesson done-all"><span class="lesson-seal">${icon('check')}</span>
      <span class="lesson-meta"><small>${tx('Série terminée')}</small><b>${tx('Toutes les unités et leurs brevets !')}</b></span></div>`;
  }
  const i = unitIndex(n.u);
  const started = unitsDone() || partsDone(UNITS[0]);
  const c = CITIES.find(x => x[0] === n.u.id);
  return `
    <button class="card next-lesson ${c ? 'photo' : ''}" data-act="part-start" data-id="${n.u.id}" data-p="${n.p}">
      ${c ? `<span class="next-photo" style="background-image:url(${cityImg(c[0])})">${villeVive(c[0])}<span class="city-pin-over"><span class="hz">${hz(c[1])}</span><i>${esc(c[3])}</i></span></span>` : ''}
      <span class="lesson-seal next-seal"><span class="hz">${hz(n.u.zh[0])}</span></span>
      <span class="lesson-meta"><small>${started ? tx('Continuer') : tx('Commencez ici')} · ${tx('Unité {n} / {total}', { n: i + 1, total: unitIndex(ETAPES.find(e => e.includes(n.u)).at(-1)) + 1 })}</small>
        <b>${esc(n.u.title)} — ${n.p === 3 ? tx('Brevet') : tx('Partie {n}', { n: n.p + 1 })}</b>${dots(n.u)}</span>
      <span class="go">${icon('play')}</span>
    </button>`;
}

export function placementCardHTML() {
  if (!placementOffered() || currentRun()) return '';
  return `
    <div class="card placement">
      <p>${tx('<b>Vous connaissez déjà un peu le chinois ?</b><br>')}<span class="small muted">${tx('Un test de quelques minutes valide directement les unités que vous maîtrisez.')}</span></p>
      <div class="row-center">
        <button class="btn small" data-act="serie-placement">${tx('Faire le test')}</button>
        <button class="btn small ghost" data-act="placement-skip">${tx('Non merci')}</button>
      </div>
    </div>`;
}

export function erreursCardHTML() {
  const n = errorCount();
  if (n < ERR_MIN || currentRun()?.serie.kind === 'erreurs') return '';
  return `
    <button class="card next-lesson erreurs-card" data-act="serie-erreurs">
      <span class="lesson-seal"><span class="hz">${hz('错')}</span></span>
      <span class="lesson-meta"><small>${tx('Mes erreurs')}</small><b>${tx('{n} mot ou phrase à retravailler|{n} mots ou phrases à retravailler', { n })}</b></span>
      <span class="go">${icon('redo')}</span>
    </button>`;
}

/* ---------- Le chemin des unités ---------- */

function partRowHTML(u, p, isNext) {
  const done = partDone(u, p);
  const open = partOpen(u, p);
  let sub;
  if (p === 3) sub = done ? tx('Obtenu · voir le diplôme') : tx('{n} questions · 70 % pour l’obtenir', { n: u.kind === 'tones' ? 12 : 15 });
  else if (u.kind === 'tones') sub = PART_NAMES_TONES[p];
  else sub = `<span class="hz">${partWords(u, p).map(w => hz(w.hanzi)).join(' · ')}</span>`;
  return `
    <button class="part-row ${done ? 'is-done' : ''} ${open ? '' : 'locked'} ${isNext ? 'next' : ''}" data-act="part-start" data-id="${u.id}" data-p="${p}">
      <span class="part-ic">${done ? icon('check') : open ? icon('play') : icon('lock')}</span>
      <span class="part-txt"><b>${p === 3 ? tx('Brevet de l’unité') : tx('Partie {n}', { n: p + 1 })}</b><small>${sub}</small></span>
    </button>`;
}

// Le grand rouleau : un tronçon peint par unité (art/rouleau/, tools/hd/rouleau.js). Il est à l'encre grise et prend ses couleurs à mesure qu'on avance.
const RL = 390, RH = 250, CHEMIN = 'M117 -4C117 44 74 78 82 118C92 170 273 158 273 254'; // la même route que sur les images
const SAISON_HSK = { 3: '春', 4: '夏', 5: '秋', 6: '冬' };
export const tronconArt = u => `art/rouleau/${u.hsk ? `hsk${u.hsk}-${ETAPES.find(e => e.includes(u)).indexOf(u) % 4}` : u.id}.webp`;
const couleur = u => (isLessonDone(u.id) ? 1 : partsDone(u) / 4); // 0 : encre grise, 1 : toutes ses couleurs
const encre = f => `grayscale(${(1 - f).toFixed(2)}) opacity(${(0.62 + 0.38 * f).toFixed(2)})`;

// Le paysage vit : rides sur l'eau, une nappe de brume de temps en temps, une paire de grues qui traverse
const AU_BORD_DE_L_EAU = ['saluer', 'compter', 'famille', 'temps', 'manger', 'lieux', 'verbes', 'questions', 'couleurs', 'loisirs'];
const paysage = (u, i) => `${(u.hsk ? /-[03]\./.test(tronconArt(u)) : AU_BORD_DE_L_EAU.includes(u.id)) ? '<i class="rl-rides"></i>' : ''}${i % 3 === 1 ? '<i class="rl-brume"></i>' : ''}${i % 5 === 2 ? '<i class="rl-grue"><b></b></i><i class="rl-grue deux"><b></b></i>' : ''}`;

function tronconHTML(u, next) {
  const i = unitIndex(u), done = isLessonDone(u.id), open = unitOpen(u), ici = next?.u === u, f = couleur(u), c = CITIES.find(x => x[0] === u.id);
  const etat = done ? tx('terminée') : open ? '' : tx('verrouillée');
  return `
    <div class="rl-u ${done ? 'is-done' : ''} ${open ? '' : 'ferme'} ${i % 2 ? 'inv' : ''}" id="unit-${u.id}">
      <img class="rl-peint" src="${tronconArt(u)}" alt="" width="${RL}" height="${RH}" loading="lazy" ${f < 1 ? `style="filter:${encre(f)}"` : ''}>${paysage(u, i)}
      ${c ? `<span class="rl-ville" aria-hidden="true">${hz(c[1])}</span>` : ''}
      ${u.hsk && ETAPES.find(e => e[0] === u) ? `<h3 class="rl-titre"><span class="hz">${hz(SAISON_HSK[u.hsk])}</span> HSK ${u.hsk}</h3>` : ''}
      <button class="rl-etape" data-act="unit-open" data-id="${u.id}" aria-label="${tx('Unité {n}', { n: i + 1 })} : ${esc(u.title)}${etat ? `, ${etat}` : ''}">
        ${ici ? '' : `<span class="lesson-seal">${done ? icon('check') : open ? `<span class="hz">${hz(u.zh[0])}</span>` : icon('lock')}</span>`}
        <span class="rl-nom"><small>${tx('Unité {n}', { n: i + 1 })} · <span class="hz">${hz(u.zh)}</span></small><b>${esc(u.title)}</b>${open && !done ? dots(u) : ''}</span>
      </button>
      ${ici ? `<button class="rl-ici" data-act="part-start" data-id="${u.id}" data-p="${next.p}">
        <span class="rl-bao">${baoFigure('salut')}</span>
        <span class="rl-bulle"><b>${unitsDone() || partsDone(UNITS[0]) ? tx('Continuer') : tx('Commencez ici')}</b><small>${next.p === 3 ? tx('Brevet') : tx('Partie {n}', { n: next.p + 1 })}</small></span>
      </button>` : ''}
    </div>`;
}

// Une unité, touchée sur le rouleau : sa ville, ses parties, sa scène
function ouvreUnite(id) {
  const u = unitOf(id), next = nextStep(), c = CITIES.find(x => x[0] === id);
  openSheet(`<div class="sheet-body unite">
    ${c ? `<button class="next-photo" data-act="city-open" data-id="${id}" style="background-image:url(${cityImg(id)})">${villeVive(id)}<span class="city-pin-over"><span class="hz">${hz(c[1])}</span><i>${esc(c[3])} ›</i></span></button>` : ''}
    <p class="small muted">${tx('Unité {n}', { n: unitIndex(u) + 1 })}</p>
    <h2>${esc(u.title)} <span class="hz-inline">${hz(u.zh)}</span></h2>
    <p class="small muted">${esc(u.intro)}</p>
    ${[0, 1, 2, 3].map(p => partRowHTML(u, p, next && next.u === u && next.p === p)).join('')}
    ${afficheHTML(u.dialogue)}
  </div>`);
}

// Après l'affichage : on arrive devant Bao ; et si on a avancé depuis la dernière fois, il marche jusqu'à la nouvelle étape pendant que le paysage prend ses couleurs
export function poseRouleau(arrivee) {
  const moi = document.querySelector('.rl-ici'), li = moi?.closest('.rl-u');
  if (!li) return;
  if (arrivee) window.scrollTo(0, Math.max(0, li.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.36));
  const u = unitOf(moi.dataset.id), i = unitIndex(u), vu = load('rouleau', null), avant = vu && unitOf(vu[0]);
  save('rouleau', [u.id, couleur(u)]);
  if (!avant || (avant === u && vu[1] === couleur(u)) || unitIndex(avant) > i || glide() === 'auto') return;
  for (let k = unitIndex(avant); k <= i; k++) {
    const f = couleur(UNITS[k]), f0 = UNITS[k] === avant ? vu[1] : 0;
    const gris = f > f0 && document.querySelector(`#unit-${UNITS[k].id} .rl-peint`);
    if (!gris) continue;
    // Les couleurs se répandent depuis l'étape, par une tache d'encre qui grandit
    const peint = gris.cloneNode(), taille = t => ({ webkitMaskSize: `${t}% auto`, maskSize: `${t}% auto` });
    gris.style.filter = encre(f0); peint.classList.add('se-repand'); gris.after(peint);
    peint.animate([taille(0), taille(150), taille(900)], { duration: 3000, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}).then(() => { gris.style.filter = f < 1 ? encre(f) : ''; peint.remove(); });
  }
  if (avant === u) return;
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), z = li.offsetWidth / RL; p.setAttribute('d', CHEMIN);
  const T = p.getTotalLength(), ligne = (n, t) => { const q = p.getPointAtLength(t); return [n % 2 ? RL - q.x : q.x, q.y + (n - i) * RH]; }; // n : numéro du tronçon
  let etape = 0; while (p.getPointAtLength(etape).y < 128) etape += 2;
  const pas = []; for (let t = etape; t < T; t += 14) pas.push(ligne(i - 1, t)); for (let t = 0; t < etape; t += 14) pas.push(ligne(i, t));
  const [x1, y1] = ligne(i, etape); pas.push([x1, y1]);
  moi.classList.add('marche');
  moi.animate(pas.map(([x, y]) => ({ transform: `translate(${((x - x1) * z).toFixed(1)}px,${((y - y1) * z).toFixed(1)}px)` })), { duration: 3600, easing: 'ease-in-out' }).finished.catch(() => {}).then(() => moi.classList.remove('marche'));
}

export function viewApprendre() {
  const run = currentRun() || (state.run?.ended ? state.run : null);
  if (run && state.runOpen) { state.coursSec = 'parcours'; return runHTML(run); }
  const outils = state.coursSec === 'outils';
  const sub = `<div class="subnav"><div class="seg">
    <button class="${outils ? '' : 'on'}" data-act="cours-sec" data-id="parcours">${tx('Le parcours')}</button>
    <button class="${outils ? 'on' : ''}" data-act="cours-sec" data-id="outils">${tx('Mots et règles')}</button>
  </div></div>`;
  if (outils) return sub + lieuHTML('cabinet', 'outils');
  const next = nextStep();
  // La route de Pékin à Harbin (16 unités), puis une saison par niveau HSK : le compteur suit l'étape en cours, la suivante apparaît quand on y arrive
  const vues = ETAPES.filter(e => unitOpen(e[0])), etape = vues.at(-1), hsk = etape[0].hsk, suite = ETAPES[vues.length];
  const done = etape.filter(u => isLessonDone(u.id)).length;
  return `${sub}
    <div class="serie-head">
      <div class="serie-count"><b>${done} / ${etape.length}</b><small>${hsk ? tx('unités HSK {h}', { h: hsk }) : tx('unités')}</small></div>
      <div class="bar"><i style="width:${(done / etape.length) * 100}%"></i></div>
    </div>
    ${energyLineHTML()}
    ${!next || (run && !run.serie.unit) ? nextCardHTML() : ''}${placementCardHTML()}${erreursCardHTML()}
    <div class="rl">${vues.flat().map(u => tronconHTML(u, next)).join('')}
      ${suite ? `<p class="rl-suite">${tx('Ensuite : {n} unités HSK {h}.', { n: suite.length, h: suite[0].hsk })}</p>` : ''}
    </div>`;
}

/* ---------- Actions ---------- */

export const serieActions = {
  'part-start'(el) {
    const u = unitOf(el.dataset.id);
    const p = Number(el.dataset.p);
    if (!u) return;
    if (!partOpen(u, p)) {
      toast(unitOpen(u) ? tx('Terminez d’abord la partie précédente.') : tx('Terminez d’abord l’unité précédente.'));
      return;
    }
    if (p === 3 && partDone(u, 3)) { brevetsActions.diploma({ dataset: { id: brevetIdOf(u) } }); return; }
    const run = currentRun();
    if (run && run.pos > 0 && !(run.serie.unit === u.id && run.serie.part === p)) {
      if (!confirm(tx('Abandonner la partie en cours ({nom}) ?', { nom: run.serie.label }))) return;
    }
    if (run && run.serie.unit === u.id && run.serie.part === p) { state.runOpen = true; state.tab = 'apprendre'; rerender(false); window.scrollTo(0, 0); setTimeout(() => speakCurrent(run), 250); return; }
    startRun(buildPart(u, p));
  },
  'serie-resume'() {
    const run = currentRun();
    if (!run) { rerender(); return; }
    state.runOpen = true;
    state.tab = 'apprendre';
    rerender(false);
    window.scrollTo(0, 0);
    setTimeout(() => speakCurrent(run), 250);
  },
  'serie-quit'() {
    const bonus = state.run?.serie?.kind === 'bonus' ? state.run.serie.theme : null;
    if (bonus) { state.tab = 'mots'; state.vocabTheme = bonus; }
    if (state.run?.serie?.kind === 'seance') state.tab = 'accueil';
    if (state.run?.ended) state.run = null;
    else if (state.run) toast(tx('Partie gardée : vous la reprendrez où vous vous êtes arrêté.'));
    state.runOpen = false;
    rerender(false);
  },
  'serie-continue'() {
    state.run = null;
    const n = nextStep();
    if (!n) { state.runOpen = false; rerender(false); return; }
    startRun(buildPart(n.u, n.p));
  },
  'serie-retry'() {
    const s = state.run;
    if (!s) return;
    startRun(buildPart(unitOf(s.serie.unit), s.serie.part));
  },
  'serie-erreurs'() { startRun(buildErreurs()); },
  'seance-start'() { startRun(buildSeance()); },
  'bonus-start'(el) {
    const t = bonusOf(el.dataset.id);
    const p = Number(el.dataset.p);
    if (!t) return;
    if (!bonusOpen(t.id, p)) { toast(tx('Terminez d’abord la partie précédente.')); return; }
    const run = currentRun();
    const same = run && run.serie.kind === 'bonus' && run.serie.theme === t.id && run.serie.part === p;
    if (same) { state.runOpen = true; state.tab = 'apprendre'; rerender(false); window.scrollTo(0, 0); setTimeout(() => speakCurrent(run), 250); return; }
    if (run && run.pos > 0 && !confirm(tx('Abandonner la partie en cours ({nom}) ?', { nom: run.serie.label }))) return;
    startRun(buildBonus(t, p));
  },
  'bonus-continue'() {
    const s = state.run;
    const t = bonusOf(s?.serie.theme);
    state.run = null;
    if (t && s.serie.part < 2) { startRun(buildBonus(t, s.serie.part + 1)); return; }
    state.runOpen = false;
    if (t) { state.tab = 'mots'; state.vocabTheme = t.id; }
    rerender(false);
  },
  'serie-placement'() { startRun(buildPlacement()); },
  'placement-skip'() { setPlacementDone(); rerender(); },
  'unit-open'(el) {
    if (!unitOpen(unitOf(el.dataset.id))) {
      toast(placementOffered() ? tx('Terminez l’unité précédente, ou faites le test de placement.') : tx('Terminez d’abord l’unité précédente.'));
      return;
    }
    ouvreUnite(el.dataset.id);
  },
};
