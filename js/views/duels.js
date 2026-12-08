// Duels entre amis, en différé : je joue 10 questions, mon ami a 3 jours pour jouer les mêmes.
// Le gagnant reçoit 30 pièces (15 chacun en cas d'égalité). Passe par le serveur (docs/serveur-sauvegarde-duels.sql).
import { WORDS, CORE } from '../data.js';
import { esc, hz, icon, art, load, save, toast, state, rerender, openSheet, closeSheet, shuffle } from '../core.js';
import { isLessonDone } from '../store.js';
import { xp, coins, earnCoins, profile } from '../game.js';
import { UNITS, unitWords } from '../serie.js';
import { syncOn, launchDuel, fetchDuels, playDuel, fetchCards } from '../amis-sync.js';
import { myId, prettyId, friendsList } from './amis.js';
import { makeChoice, speakCurrent } from './quiz.js';
import { victory } from '../fx.js';
import { tx } from '../i18n.js';

const DAYS = 3;
const PRIZE = 30;
const COUNT = 10;
const WMAP = new Map(WORDS.map(w => [w.id, w]));

// Duels connus (copie de ceux du serveur) et duels déjà récompensés ou commencés sur cet appareil
let duels = load('duels', []);
const done = load('duelsFaits', { rewarded: [], started: [] });
const persistDone = () => save('duelsFaits', done);
let syncAt = 0, syncing = false;

// Le pseudo d'un joueur : dans ma liste d'amis, sinon lu sur sa carte en ligne
const names = load('duelsNoms', {});
const nameOf = id => friendsList().find(f => f.i === id)?.n || names[id] || tx('Un ami (n° {id})', { id: prettyId(id) });
const expired = d => Date.now() - Date.parse(d.cree) > DAYS * 86400000;
const hoursLeft = d => Math.max(0, Math.ceil((Date.parse(d.cree) + DAYS * 86400000 - Date.now()) / 3600000));
const leftText = d => { const h = hoursLeft(d); return h > 24 ? tx('encore {n} j', { n: Math.ceil(h / 24) }) : tx('encore {n} h', { n: h }); };
export const duelsOn = () => syncOn() && !!profile();

/* ---------- Synchronisation ---------- */

export async function syncDuels({ force = false } = {}) {
  if (!duelsOn() || syncing || (!force && Date.now() - syncAt < 60000)) return;
  syncing = true;
  try {
    duels = (await fetchDuels(myId())) || [];
    save('duels', duels);
    const unknown = [...new Set(duels.flatMap(d => [d.de, d.a]))].filter(id => id !== myId() && !friendsList().some(f => f.i === id) && !names[id]);
    if (unknown.length) {
      for (const row of (await fetchCards(unknown)) || []) if (row?.carte?.n) names[row.id] = String(row.carte.n).slice(0, 24);
      save('duelsNoms', names);
    }
    syncAt = Date.now();
    settleLaunched();
    if (state.tab === 'accueil' || (state.tab === 'profil' && state.profSec === 'amis')) rerender();
  } catch { syncAt = Date.now(); /* serveur absent ou hors ligne : on réessaiera */ }
  syncing = false;
}

// Mes duels lancés auxquels l'ami a répondu : la récompense, une seule fois
function settleLaunched() {
  const me = myId();
  for (const d of duels) {
    if (d.de !== me || d.score_a === null || done.rewarded.includes(d.id)) continue;
    done.rewarded.push(d.id);
    const who = nameOf(d.a);
    if (d.score_de > d.score_a) { earnCoins(PRIZE, tx('duel gagné')); victory('moyenne'); toast(tx('Duel gagné contre {nom} ({a} à {b}) : +{n} pièces !', { nom: who, a: d.score_de, b: d.score_a, n: PRIZE })); }
    else if (d.score_de === d.score_a) { earnCoins(PRIZE / 2, tx('duel')); toast(tx('Égalité avec {nom} ({a} partout) : +{n} pièces chacun.', { nom: who, a: d.score_de, n: PRIZE / 2 })); }
    else toast(tx('{nom} a gagné votre duel ({a} à {b}). Revanche ?', { nom: who, a: d.score_a, b: d.score_de }));
  }
  persistDone();
}

/* ---------- Questions ---------- */

// Les mots des unités finies par vous deux (au moins ceux de « Saluer »)
function duelPool(friend) {
  const mine = UNITS.filter(u => isLessonDone(u.id)).length;
  const k = Math.max(2, Math.min(mine, friend?.le ?? mine));
  return UNITS.slice(0, k).flatMap(unitWords);
}
const MODES = ['hanzi-fr', 'fr-hanzi', 'audio-hanzi', 'py-hanzi'];
function newQuestions(friend) {
  const pool = duelPool(friend);
  return shuffle(pool).slice(0, COUNT).map((w, i) => {
    const m = MODES[i % MODES.length];
    const q = makeChoice(w, pool, m, 4, { distinct: 'pool' });
    return { w: w.id, m, o: q.options.map(o => o.id) };
  });
}
// Questions enregistrées → questions jouables (les mêmes réponses, dans le même ordre)
// (le duel vient du serveur : n'importe qui peut en envoyer un mal formé)
function expand(list) {
  if (!Array.isArray(list)) return [];
  return list.map(q => {
    if (!Array.isArray(q?.o)) return null;
    const word = WMAP.get(q.w);
    const options = q.o.map(id => WMAP.get(id)).filter(Boolean);
    return word && options.includes(word) ? { word, options, picked: null, mode: q.m, fresh: false } : null;
  }).filter(Boolean);
}

function start(questions, duel) {
  const qs = expand(questions);
  if (!qs.length) { toast(tx('Ce duel utilise des mots inconnus de cette version de l’app : mettez-la à jour.')); return; }
  closeSheet();
  state.tab = 'quiz';
  state.quizSec = 'entrainement';
  state.quiz.session = {
    mode: 'mix', diff: 'normal', questions: qs, pool: CORE, base: qs.length, pos: 0, score: 0, errors: [], combo: 0,
    lives: null, over: false, ended: false, xp0: xp(), coins0: coins(), noRetry: true, noHints: true, duel: { ...duel, compact: questions, status: null },
  };
  rerender(false);
  window.scrollTo(0, 0);
  setTimeout(() => speakCurrent(state.quiz.session), 250);
}

/* ---------- Fin d'un duel ---------- */

// Appelé à la fin de la partie (quiz.js) : on envoie le score
export async function onDuelEnd(s) {
  const d = s.duel;
  if (d.status) return;
  d.status = 'sending';
  try {
    if (d.role === 'de') {
      await launchDuel(myId(), d.friend, { v: 1, q: d.compact }, s.score);
      d.status = 'sent';
    } else {
      await playDuel(d.id, myId(), s.score);
      d.status = 'sent';
      done.rewarded.push(d.id);
      persistDone();
      if (s.score > d.score_de) { earnCoins(PRIZE, tx('duel gagné')); victory('moyenne'); }
      else if (s.score === d.score_de) earnCoins(PRIZE / 2, 'duel');
    }
    syncDuels({ force: true });
  } catch (e) {
    d.status = e?.message === 'indisponible' ? 'late' : e?.message === 'absent' ? 'absent' : 'error';
  }
  if (state.quiz.session === s) rerender();
}

export function duelResultHTML(s) {
  const d = s.duel;
  const who = esc(d.name);
  if (d.status === 'sending' || !d.status) return `<p class="muted">${tx('Envoi du résultat…')}</p>`;
  if (d.status === 'absent') return `<p class="ko-text">${tx('Le serveur n’est pas encore prêt pour les duels : le résultat n’a pas pu partir.')}</p>`;
  if (d.status === 'late') return `<p class="ko-text">${tx('Trop tard : ce duel a expiré, ou il a déjà été joué.')}</p>`;
  if (d.status === 'error') return `<p class="ko-text">${tx('Pas de connexion : le résultat n’est pas parti.')}</p><button class="btn small" data-act="duel-resend">${tx('Réessayer')}</button>`;
  if (d.role === 'de') return `<p class="pass">${art('envoyer')} ${tx('Défi envoyé à {nom} ! Il a {n} jours pour faire mieux que {score} / {total}.', { nom: who, n: DAYS, score: s.score, total: s.questions.length })}</p>`;
  const mine = s.score, theirs = d.score_de;
  return mine > theirs ? `<p class="pass">${art('medaille1')} ${tx('Vous gagnez {a} à {b} contre {nom} : +{n} pièces !', { a: mine, b: theirs, nom: who, n: PRIZE })}</p>`
    : mine === theirs ? `<p class="pass">${tx('Égalité avec {nom}, {a} partout : +{n} pièces chacun.', { nom: who, a: mine, n: PRIZE / 2 })}</p>`
    : `<p class="muted">${tx('{nom} gagne {a} à {b}. Lancez-lui une revanche !', { nom: who, a: theirs, b: mine })}</p>`;
}
export const duelSessionOpts = s => ({ onQuit: 'duel-quit', onRestart: 'duel-list', restartLabel: tx('Mes duels'), restartIcon: 'play', extraResult: duelResultHTML(s) });

/* ---------- Affichage ---------- */

const incoming = () => duels.filter(d => d.a === myId() && d.score_a === null && !expired(d) && !done.started.includes(d.id));

// Accueil : les défis reçus
export function duelCardsHTML() {
  if (!duelsOn()) return '';
  return incoming().slice(0, 2).map(d => `
    <button class="card next-lesson duel-card" data-act="duel-play" data-id="${d.id}">
      <span class="lesson-seal"><span class="hz">${hz('斗')}</span></span>
      <span class="lesson-meta"><small>${tx('Duel')} · ${leftText(d)}</small><b>${tx('{nom} vous défie !', { nom: esc(nameOf(d.de)) })}</b></span>
      <span class="go">${icon('play')}</span>
    </button>`).join('');
}

function duelRow(d) {
  const me = myId();
  const mineFirst = d.de === me;
  const other = esc(nameOf(mineFirst ? d.a : d.de));
  const my = mineFirst ? d.score_de : d.score_a, their = mineFirst ? d.score_a : d.score_de;
  let state_;
  if (d.score_a === null) {
    state_ = expired(d) ? tx('expiré, sans réponse')
      : mineFirst ? `${tx('en attente de sa réponse')} · ${leftText(d)}` : `${tx('à jouer')} · ${leftText(d)}`;
  } else state_ = my > their ? tx('gagné {a} à {b}', { a: my, b: their }) : my === their ? tx('égalité {a} partout', { a: my }) : tx('perdu {a} à {b}', { a: my, b: their });
  const playable = !mineFirst && d.score_a === null && !expired(d) && !done.started.includes(d.id);
  return `<button class="slim-row duel-row" ${playable ? `data-act="duel-play" data-id="${d.id}"` : 'disabled'}>
    ${art(d.score_a !== null && my > their ? 'medaille1' : 'chrono')}
    <span><b>${mineFirst ? tx('Vous → {nom}', { nom: other }) : tx('{nom} → vous', { nom: other })}</b><br><small>${state_}</small></span>${playable ? icon('play') : ''}</button>`;
}

// Profil › Amis : la liste des duels
export function duelsSectionHTML() {
  if (!duelsOn()) return '';
  return `
    <h3 class="section-title">${tx('Duels')} <span class="muted small">${tx('10 questions · {n} jours pour répondre · {p} pièces au gagnant', { n: DAYS, p: PRIZE })}</span></h3>
    ${duels.length ? `<div class="slim-list">${duels.slice(0, 10).map(duelRow).join('')}</div>`
      : `<p class="small muted">${tx('Ouvrez la fiche d’un ami et touchez « Lancer un duel ».')}</p>`}`;
}

// Fiche d'un ami : le bouton du duel
export function duelButtonHTML(friend) {
  if (!duelsOn() || !friend.auto) return '';
  const waiting = duels.some(d => d.de === myId() && d.a === friend.i && d.score_a === null && !expired(d));
  return waiting
    ? `<p class="small muted center">${tx('Duel en cours : {nom} n’a pas encore répondu.', { nom: esc(friend.n) })}</p>`
    : `<button class="btn wide" data-act="duel-new" data-id="${friend.i}">${art('chrono')} ${tx('Lancer un duel')}</button>`;
}

export const duelsActions = {
  'duel-new'(el) {
    const friend = friendsList().find(f => f.i === el.dataset.id);
    if (!friend) return;
    start(newQuestions(friend), { role: 'de', friend: friend.i, name: friend.n });
  },
  'duel-play'(el) {
    const d = duels.find(x => x.id === el.dataset.id);
    if (!d || expired(d)) { toast(tx('Ce duel a expiré.')); return; }
    // Une seule tentative : le duel est marqué commencé dès l'ouverture
    done.started.push(d.id);
    persistDone();
    start(d.questions?.q || [], { role: 'a', id: d.id, friend: d.de, name: nameOf(d.de), score_de: d.score_de });
  },
  'duel-resend'() {
    const s = state.quiz.session;
    if (!s?.duel) return;
    s.duel.status = null;
    onDuelEnd(s);
    rerender();
  },
  // Quitter en cours de partie : un défi reçu est rendu avec le score atteint
  'duel-quit'() {
    const s = state.quiz.session;
    if (s?.duel && !s.ended && s.duel.role === 'a' && s.pos > 0) { s.ended = true; onDuelEnd(s); toast(tx('Duel rendu avec votre score actuel.')); }
    state.quiz.session = null;
    rerender(false);
  },
  'duel-list'() {
    state.quiz.session = null;
    state.tab = 'profil';
    state.profSec = 'amis';
    save('profSec', 'amis');
    rerender(false);
    window.scrollTo(0, 0);
  },
};
