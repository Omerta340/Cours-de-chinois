// Mini-jeux : Paires, Pluie de caractères, Course de tons, Assembleur de caractères, Quel est le sens ? (proverbes),
// Dictée, Comprendre les prix, et trois jeux de cuisine (Lire un menu, Quiz des saveurs, D'où vient ce plat ?).
import { baoFin } from '../bao-fin.js';
import { WORDS, DRILL, TONES, CHENGYU } from '../data.js';
import { PLATS, REGIONS, SAVEURS } from '../cuisine.js';
import { $, esc, icon, hz, shuffle, pick, speak, sayBtn, load, save, toast, contourSVG, pinyinHTML, pinyinText, state, rerender, art, hasRecording, openSheet, closeSheet } from '../core.js';
import { proverbsCollected } from './explorer.js';
import { tonesOf, segment } from '../pinyin.js';
import { sentencePool } from './quiz.js';
import { zhNumber } from './boutique.js';
import { isSeen } from '../store.js';
import { JUMEAUX } from '../jumeaux.js';
import { MESURES, mesureDe, piegesDe } from '../mesure.js';
import { reward, countAnswer } from '../game.js';
import { sfx, buzz } from '../fx.js';
import { challengeButton, challengeResult } from './partage.js';
import { ouvert, seuilDe, prochainHTML } from '../ouvertures.js';
import { tx } from '../i18n.js';

export const GAMES = [
  { id: 'paires', title: tx('Paires'), zh: '配对', icon: 'mahjong', desc: tx('Associez chaque caractère à sa traduction.') },
  { id: 'pluie', title: tx('Pluie de caractères'), zh: '字雨', icon: 'pluie', desc: tx('Touchez le bon caractère avant qu’il ne tombe.') },
  { id: 'course', title: tx('Course de tons'), zh: '声调赛跑', icon: 'chrono', desc: tx('Un maximum de tons justes en 60 secondes.') },
  { id: 'assembleur', title: tx('Assembleur'), zh: '拼字', icon: 'puzzle', desc: tx('Réunissez deux morceaux pour former un caractère.') },
  { id: 'proverbes', title: tx('Quel est le sens ?'), zh: '成语', icon: 'rouleau', desc: tx('Retrouvez le sens des proverbes de votre recueil.') },
  { id: 'dictee', title: tx('Dictée'), zh: '听写', icon: 'ecrire', desc: tx('Écoutez : écrivez le mot en pinyin ou remettez la phrase dans l’ordre.') },
  { id: 'prix', title: tx('Comprendre les prix'), zh: '多少钱', icon: 'piece', desc: tx('Écoutez le prix annoncé et trouvez le bon montant.') },
  { id: 'menu', title: tx('Lire un menu'), zh: '菜单', icon: 'baguettes', desc: tx('Un nom de plat en caractères : de quel plat s’agit-il ?') },
  { id: 'saveurs', title: tx('Quiz des saveurs'), zh: '五味', icon: 'bol', desc: tx('Piquant, sucré, aigre-doux… Quel goût a ce plat ?') },
  { id: 'regions', title: tx('D’où vient ce plat ?'), zh: '八大菜系', icon: 'carte', desc: tx('Retrouvez la région d’origine de chaque plat.') },
  { id: 'sons', title: tx('Lequel avez-vous entendu ?'), zh: '辨音', icon: 'casque', desc: tx('zh ou z, ü ou u, an ou ang, 2e ou 3e ton… Entraînez votre oreille.') },
  { id: 'jumeaux', title: tx('Les jumeaux'), zh: '形近字', icon: 'question', desc: tx('买 ou 卖, 未 ou 末… Trouvez le bon caractère parmi ceux qui se ressemblent.') },
  { id: 'mesure', title: tx('Les mots de mesure'), zh: '量词', icon: 'boulier', desc: tx('一本书, 一只猫, 一杯茶… Trouvez le mot qui sert à compter.') },
  { id: 'clavier', title: tx('Écrire comme les Chinois'), zh: '打字', icon: 'caractere', desc: tx('Tapez le pinyin, puis choisissez le bon caractère, comme sur un téléphone.') },
  { id: 'commande', title: tx('Commander au restaurant'), zh: '点菜', icon: 'serveur', desc: tx('Écoutez la commande du client et trouvez le bon plat.') },
];
// Trois jeux qui vivent ailleurs : le jeu de rôle (S'exercer › Entraînement), les duels (Profil › Amis, lancés aussi d'ici) et les dialogues sans texte (js/views/ecouter.js)
export const MORE = [
  { id: 'role', act: 'rp-open', title: tx('Une journée en Chine'), zh: '中国一日游', icon: 'opera', desc: tx('Le jeu de rôle : dix moments d’une journée à Pékin.') },
  { id: 'duels', act: 'duel-list', title: tx('Duels'), zh: '对战', icon: 'epees', desc: tx('Défiez un ami sur 10 questions.') },
  { id: 'ecouter', act: 'explore', title: tx('Écouter sans lire'), zh: '听对话', icon: 'casque', desc: tx('Un dialogue joué sans texte, puis trois questions.') },
];
// Le jeu des proverbes s'ouvre avec 4 proverbes dans le recueil
const PROV_MIN = 4;
const gameLocked = g => g.id === 'proverbes' && proverbsCollected().length < PROV_MIN;

const best = load('bestScores', {});
const setBest = (id, score, lowerIsBetter = false) => {
  const prev = best[id];
  const better = prev === undefined || (lowerIsBetter ? score < prev : score > prev);
  if (better) { best[id] = score; save('bestScores', best); }
  return better && prev !== undefined;
};

// Mots utilisés : ceux déjà rencontrés, sinon ceux des premiers thèmes
function pool(min = 8, filter = () => true) {
  let p = WORDS.filter(w => isSeen(w) && filter(w));
  if (p.length < min) p = WORDS.filter(w => ['salut', 'gens', 'nombres', 'famille'].includes(w.theme) && filter(w));
  return p;
}
const shortFr = w => w.fr.length <= 22 && !w.fr.includes('(');

/* ---------- Menu ---------- */

function menuHTML() {
  return `
    <section class="hero compact">
      <p class="eyebrow">${tx('游戏 · Mini-jeux')}</p>
      <h2>${tx('Apprendre en s’amusant')}</h2>
      <p>${tx('Des jeux pour réviser autrement. Chaque partie rapporte de l’XP.')}</p>
    </section>
    ${SECTIONS.map(([title, ids]) => [title, ids.filter(id => (jeuDe(id).jeux || [id]).some(ouvert))]).filter(([, ids]) => ids.length).map(([title, ids]) => `<h3 class="ac-sec">${title}</h3>
    <div class="game-grid">${ids.map(jeuDe).map(tileHTML).join('')}</div>`).join('')}${prochainHTML()}`;
}

// Les jeux rangés par ce qu'ils travaillent
const SECTIONS = [
  [tx('Caractères et mots'), ['paires', 'pluie', 'assembleur', 'jumeaux', 'mesure', 'clavier']],
  [tx('Écoute, culture et défis'), ['oreille', 'resto', 'proverbes', 'duels']],
];
// Les jeux qui se ressemblent partagent une carte : une feuille les propose
const GROUPES = [
  { id: 'oreille', title: tx('L’oreille'), zh: '听力', icon: 'casque', desc: tx('Dialogues sans texte, sons proches, tons, dictée et prix : cinq jeux d’écoute.'), jeux: ['ecouter', 'sons', 'course', 'dictee', 'prix'] },
  { id: 'resto', title: tx('Au restaurant'), zh: '餐厅', icon: 'baguettes', desc: tx('Menu, commande, saveurs et régions : quatre jeux autour des plats.'), jeux: ['menu', 'commande', 'saveurs', 'regions'] },
];
const jeuDe = id => [...GAMES, ...MORE, ...GROUPES].find(g => g.id === id);
const recordHTML = id => (best[id] !== undefined ? tx('Record : {v}', { v: id === 'paires' ? `${best[id]} s` : best[id] }) : '');
const groupeHTML = g => `<div class="sheet-list"><h2>${g.title}</h2>${g.jeux.map(jeuDe).map(j => `
    <button class="ex-res" ${ouvert(j.id) ? `data-act="${j.act || 'game-start'}" data-id="${j.id}" data-to="${j.id}"` : 'disabled'}><span class="ex-res-img">${art(j.icon)}</span><span class="ex-res-txt"><b>${j.title}</b>
      <small>${ouvert(j.id) ? [j.desc, recordHTML(j.id)].filter(Boolean).join(' · ') : `${icon('lock')} ${tx('après l’unité {n}', { n: seuilDe(j.id) })}`}</small></span></button>`).join('')}</div>`;
function tileHTML(g) {
  if (g.act || g.jeux) return `
      <button class="game-tile g-${g.id}" data-act="${g.act || 'game-groupe'}" data-id="${g.id}">
        <span class="game-icon">${art(g.icon)}</span>
        <b>${g.title}</b>
        <span class="hz-inline">${hz(g.zh)}</span>
        <small>${g.desc}</small>
      </button>`;
  return `
      <button class="game-tile g-${g.id} ${gameLocked(g) ? 'locked' : ''}" data-act="game-start" data-id="${g.id}">
        <span class="game-icon">${art(g.icon)}</span>
        <b>${g.title}</b>
        <span class="hz-inline">${hz(g.zh)}</span>
        <small>${gameLocked(g) ? tx('Dès {n} proverbes dans votre recueil ({k} / {n})', { n: PROV_MIN, k: proverbsCollected().length }) : g.desc}</small>
        ${best[g.id] !== undefined ? `<span class="game-best">${recordHTML(g.id)}</span>` : ''}
      </button>`;
}

function topHTML(title, extra = '') {
  return `
    <div class="game-top">
      <button class="ghost-x" data-act="game-quit" aria-label="${tx('Quitter')}">${icon('close')}</button>
      <b>${title}</b>
      <span class="game-stats">${extra}</span>
    </div>`;
}

function endHTML(g, lines, score) {
  return `
    <div class="card done game-end">
      <div class="done-emoji">${art(g.emoji || 'lanterne')}</div>
      ${lines}
      ${challengeResult(g.id, score)}
      <div class="row-center">
        <button class="btn" data-act="game-start" data-id="${g.id}">${icon('redo')} ${tx('Rejouer')}</button>
        ${score ? challengeButton(g.id, score) : ''}
      </div>
      <button class="link" data-act="game-quit">${tx('Autres jeux')}</button>
    </div>`;
}

/* =========================================================
   1. Paires (memory)
   ========================================================= */

function startPaires() {
  const words = shuffle(pool(6, shortFr)).slice(0, 6);
  const cards = shuffle(words.flatMap((w, i) => [{ pair: i, side: 'hz', w }, { pair: i, side: 'fr', w }]));
  state.game = { id: 'paires', cards, open: [], found: new Set(), moves: 0, start: Date.now(), lock: false, end: null };
}

function pairesHTML(g) {
  if (g.end) {
    const record = g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : '';
    return topHTML(tx('Paires')) + endHTML(g, `<h3>${tx('Toutes les paires trouvées !')}</h3>
      <p><b>${g.end} s</b> · ${tx('{n} essai|{n} essais', { n: g.moves })}</p>${record}`, g.end);
  }
  return `${topHTML(tx('Paires'), `<span id="pair-time">0 s</span> · ${tx('{n} essai|{n} essais', { n: g.moves })}`)}
    <p class="muted small center">${tx('Retournez deux cartes : un caractère et sa traduction.')}</p>
    <div class="memory">${g.cards.map((c, i) => {
      const shown = g.open.includes(i) || g.found.has(c.pair);
      return `<button class="mem-card ${shown ? 'shown' : ''} ${g.found.has(c.pair) ? 'found' : ''}" data-act="mem-flip" data-i="${i}">
        <span class="mem-back"><span class="hz">${hz('龙')}</span></span>
        <span class="mem-front">${c.side === 'hz' ? `<span class="hz">${hz(c.w.hanzi)}</span><small class="mem-py">${pinyinHTML(c.w.py)}</small>` : `<span class="mem-fr">${esc(c.w.fr)}</span>`}</span>
      </button>`;
    }).join('')}</div>`;
}

function tickPaires() {
  const g = state.game;
  if (!g || g.id !== 'paires' || g.end) return;
  const el = $('#pair-time');
  if (!el) return;
  el.textContent = `${Math.floor((Date.now() - g.start) / 1000)} s`;
  setTimeout(tickPaires, 500);
}

function flipCard(i) {
  const g = state.game;
  const c = g.cards[i];
  if (g.lock || g.open.includes(i) || g.found.has(c.pair)) return;
  g.open.push(i);
  sfx('flip');
  if (c.side === 'hz') speak(c.w.hanzi);
  if (g.open.length === 2) {
    g.moves++;
    const [a, b] = g.open.map(k => g.cards[k]);
    if (a.pair === b.pair) {
      g.found.add(a.pair);
      sfx('ok');
      countAnswer(true);
      g.open = [];
      if (g.found.size === g.cards.length / 2) {
        g.end = Math.round((Date.now() - g.start) / 1000);
        g.newBest = setBest('paires', g.end, true);
        baoFin(g.end <= 45 ? 1 : g.end <= 90 ? 0.8 : 0.6, g.newBest);
        reward('game', { id: 'paires', xp: Math.max(20, 70 - g.end) });
      }
    } else {
      g.lock = true;
      sfx('ko');
      setTimeout(() => { g.open = []; g.lock = false; rerender(); }, 850);
    }
  }
  rerender();
}

/* =========================================================
   2. Pluie de caractères
   ========================================================= */

let rainFrame = null;

function startPluie() {
  state.game = { id: 'pluie', score: 0, lives: 5, round: null, end: false, words: pool(8, shortFr) };
}

function newRainRound() {
  const g = state.game;
  const target = pick(g.words);
  // Au début, 3 caractères seulement ; 4 ensuite
  const others = shuffle(g.words.filter(w => w.hanzi !== target.hanzi && w.fr !== target.fr && ![...w.hanzi].some(c => target.hanzi.includes(c)))).slice(0, g.score < 6 ? 2 : 3);
  const lanes = shuffle([0, 1, 2, 3]);
  g.round = {
    target,
    drops: shuffle([target, ...others]).map((w, k) => ({ w, lane: lanes[k], y: -60 - Math.random() * 120 })),
    speed: Math.min(165, 48 + g.score * 4),
    last: performance.now(),
  };
}

function pluieHTML(g) {
  if (g.end) {
    return topHTML(tx('Pluie de caractères')) + endHTML(g, `<h3>${tx('Fin de l’averse !')}</h3>
      <p>${tx('<b>{n}</b> caractère attrapé|<b>{n}</b> caractères attrapés', { n: g.score })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  return `${topHTML(tx('Pluie de caractères'), `<span id="rain-score">${g.score}</span> · <span id="rain-lives">${art('lanterne').repeat(g.lives)}</span>`)}
    <div class="rain-target"><small>${tx('Touchez')}</small><b id="rain-word"></b></div>
    <div class="rain-field" id="rain-field"></div>`;
}

function drawRain() {
  const g = state.game;
  const field = $('#rain-field');
  if (!g || g.id !== 'pluie' || g.end || !field) { rainFrame = null; return; }
  const r = g.round;
  const now = performance.now();
  const dt = Math.min(0.05, (now - r.last) / 1000);
  r.last = now;
  const h = field.clientHeight;
  $('#rain-word').textContent = r.target.fr;
  if (!field.children.length) {
    field.innerHTML = r.drops.map((d, k) => `<button class="drop" data-act="rain-hit" data-k="${k}" style="left:${d.lane * 25}%"><span class="hz">${hz(d.w.hanzi)}</span><small class="drop-py">${pinyinText(d.w.py)}</small></button>`).join('');
  }
  let missed = false;
  r.drops.forEach((d, k) => {
    d.y += r.speed * dt;
    const el = field.children[k];
    if (el) el.style.transform = `translateY(${d.y}px)`;
    if (d.w === r.target && d.y > h - 56) missed = true;
  });
  if (missed) { loseLife(tx('C’était {hz}', { hz: r.target.hanzi })); return; }
  rainFrame = requestAnimationFrame(drawRain);
}

function nextRain() {
  newRainRound();
  const field = $('#rain-field');
  if (field) field.innerHTML = '';
  cancelAnimationFrame(rainFrame);
  rainFrame = requestAnimationFrame(drawRain);
}

function loseLife(msg) {
  const g = state.game;
  g.lives--;
  sfx('ko'); buzz([30, 40, 30]);
  countAnswer(false);
  toast(msg);
  $('#rain-lives') && ($('#rain-lives').innerHTML = art('lanterne').repeat(Math.max(0, g.lives)));
  $('#rain-field')?.classList.add('shake');
  setTimeout(() => $('#rain-field')?.classList.remove('shake'), 400);
  if (g.lives <= 0) {
    g.end = true;
    g.newBest = setBest('pluie', g.score);
    baoFin(g.score ? null : 0, g.newBest);
    if (g.score) reward('game', { id: 'pluie', xp: 10 + g.score * 4 });
    rerender();
    return;
  }
  nextRain();
}

function hitRain(k) {
  const g = state.game;
  const d = g.round.drops[k];
  if (!d) return;
  if (d.w === g.round.target) {
    g.score++;
    sfx('ok');
    countAnswer(true);
    speak(d.w.hanzi);
    $('#rain-score').textContent = g.score;
    const el = $('#rain-field').children[k];
    el.classList.add('pop');
    setTimeout(nextRain, 180);
  } else {
    loseLife(tx('Non : {hz} veut dire « {sens} »', { hz: d.w.hanzi, sens: d.w.fr }));
  }
}

/* =========================================================
   3. Course de tons
   ========================================================= */

const RACE_TIME = 60;

function startCourse() {
  state.game = { id: 'course', score: 0, errors: 0, start: null, end: false, cur: null, feedback: null };
}

function nextTone() {
  const g = state.game;
  let d;
  do { d = pick(DRILL); } while (g.cur && d[0] === g.cur.hz);
  g.cur = { hz: d[0], py: d[1], tone: tonesOf(d[1])[0] };
  g.feedback = null;
  speak(g.cur.hz);
}

function courseHTML(g) {
  if (g.end) {
    return topHTML(tx('Course de tons')) + endHTML(g, `<h3>${tx('Temps écoulé !')}</h3>
      <p>${tx('<b>{n}</b> tons justes', { n: g.score })} · ${tx('{n} erreur|{n} erreurs', { n: g.errors })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  if (!g.start) {
    return `${topHTML(tx('Course de tons'))}
      <div class="card done">
        <div class="done-emoji">${art('chrono')}</div>
        <h3>${tx('60 secondes')}</h3>
        <p class="muted">${tx('Écoutez la syllabe et touchez son ton, le plus vite possible.')}</p>
        <button class="btn" data-act="race-go">${icon('play')} ${tx('Partez !')}</button>
      </div>`;
  }
  const fb = g.feedback;
  return `${topHTML(tx('Course de tons'), `<b id="race-score">${g.score}</b> ${tx('pts')}`)}
    <div class="timer race-timer"><i style="animation-duration:${RACE_TIME}s; animation-delay:-${(Date.now() - g.start) / 1000}s"></i></div>
    <div class="race-center">
      <button class="play-big" data-act="race-replay" aria-label="${tx('Réécouter')}">${icon('sound')}</button>
      <p class="race-fb ${fb ? (fb.ok ? 'ok-text' : 'ko-text') : 'muted'}">${fb ? (fb.ok ? tx('Juste !') : tx('{hz} : ton {n}', { hz: fb.hz, n: fb.tone })) : tx('Quel ton entendez-vous ?')}</p>
    </div>
    <div class="drill-opts race-opts">${[1, 2, 3, 4].map(n => `
      <button class="drill-opt t${n}" data-act="race-answer" data-n="${n}">${contourSVG(TONES[n - 1].contour, n)}<span>${n}</span></button>`).join('')}
    </div>`;
}

function raceClock() {
  const g = state.game;
  if (!g || g.id !== 'course' || g.end || !g.start) return;
  if (Date.now() - g.start >= RACE_TIME * 1000) {
    g.end = true;
    g.newBest = setBest('course', g.score);
    baoFin(g.score ? null : 0, g.newBest);
    if (g.score) reward('game', { id: 'course', xp: 10 + g.score * 3 });
    rerender();
    return;
  }
  setTimeout(raceClock, 250);
}

/* =========================================================
   4. Assembleur de caractères
   ========================================================= */

const PUZZLES = [
  ['休', 'xiu1', tx('se reposer'), ['亻', '木'], tx('une personne adossée à un arbre')],
  ['好', 'hao3', tx('bien, bon'), ['女', '子'], tx('une mère et son enfant')],
  ['明', 'ming2', 'lumineux', ['日', '月'], tx('le soleil et la lune')],
  ['林', 'lin2', 'bosquet', ['木', '木'], tx('deux arbres')],
  ['男', 'nan2', 'homme', ['田', '力'], tx('la force aux champs')],
  ['安', 'an1', tx('paix, calme'), ['宀', '女'], tx('une femme sous un toit')],
  ['字', 'zi4', tx('caractère'), ['宀', '子'], tx('un enfant sous un toit, qui apprend')],
  ['妈', 'ma1', 'maman', ['女', '马'], 'femme (sens) + mǎ (son)'],
  ['吗', 'ma5', tx('particule de question'), ['口', '马'], 'bouche (sens) + mǎ (son)'],
  ['们', 'men5', tx('marque du pluriel'), ['亻', '门'], tx('personne (sens) + mén (son)')],
  ['饭', 'fan4', 'repas', ['饣', '反'], 'nourriture (sens) + fǎn (son)'],
  ['请', 'qing3', 'inviter', ['讠', '青'], 'parole (sens) + qīng (son)'],
  ['清', 'qing1', tx('clair, limpide'), ['氵', '青'], 'eau (sens) + qīng (son)'],
  ['晴', 'qing2', tx('ensoleillé'), ['日', '青'], 'soleil (sens) + qīng (son)'],
  ['情', 'qing2', 'sentiment', ['忄', '青'], tx('cœur (sens) + qīng (son)')],
  ['河', 'he2', tx('rivière'), ['氵', '可'], 'eau (sens) + kě (son)'],
  ['她', 'ta1', 'elle', ['女', '也'], 'femme + 也'],
  ['他', 'ta1', 'il', ['亻', '也'], 'personne + 也'],
  ['从', 'cong2', 'suivre', ['人', '人'], tx('une personne qui en suit une autre')],
  ['看', 'kan4', 'regarder', ['手', '目'], tx('la main en visière sur l’œil')],
];
const PARTS = [...new Set(PUZZLES.flatMap(p => p[3]))];

function startAssembleur() {
  state.game = { id: 'assembleur', list: shuffle(PUZZLES).slice(0, 8), pos: 0, picked: [], tray: null, score: 0, errors: 0, solved: false, end: false };
  newTray();
}

function newTray() {
  const g = state.game;
  const [, , , parts] = g.list[g.pos];
  const extra = shuffle(PARTS.filter(p => !parts.includes(p))).slice(0, 4 - parts.length);
  g.tray = shuffle([...parts, ...extra]).map((p, k) => ({ p, k }));
  g.picked = [];
  g.solved = false;
  g.wrong = false;
}

function assembleurHTML(g) {
  if (g.end) {
    return topHTML(tx('Assembleur')) + endHTML(g, `<h3>${tx('Bravo, maître calligraphe !')}</h3>
      <p>${tx('<b>{k}</b> / {n} caractères du premier coup', { k: g.score, n: g.list.length })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  const [ch, py, fr, parts, how] = g.list[g.pos];
  const slots = parts.map((_, i) => {
    const t = g.picked[i];
    return `<span class="asm-slot ${t ? 'filled' : ''}">${t ? `<span class="hz">${hz(t.p)}</span>` : ''}</span>`;
  }).join('<span class="asm-plus">+</span>');
  return `${topHTML(tx('Assembleur'), `${g.pos + 1} / ${g.list.length}`)}
    <div class="card asm-target">
      <small class="muted">${tx('Formez le caractère qui veut dire')}</small>
      <b>« ${esc(fr)} »</b>
      <span>${pinyinHTML(py)}</span>
      ${g.missed && !g.solved ? `<span class="small asm-hint">${art('ampoule')} ${tx('Indice : {txt}', { txt: esc(how) })}</span>` : ''}
    </div>
    <div class="asm-board ${g.wrong ? 'shake' : ''} ${g.solved ? 'solved' : ''}">
      ${g.solved ? `<span class="hz asm-result">${hz(ch, py)}</span>` : slots}
    </div>
    ${g.solved ? `
      <p class="center"><b>${parts.join(' + ')} = ${ch}</b><br><span class="muted small">${esc(how)}</span></p>
      <button class="btn wide" data-act="asm-next">${g.pos + 1 < g.list.length ? tx('Suivant') : tx('Voir le résultat')}</button>` : `
      <div class="asm-tray">${g.tray.map(t => `
        <button class="asm-piece ${g.picked.includes(t) ? 'used' : ''}" data-act="asm-pick" data-k="${t.k}" ${g.picked.includes(t) ? 'disabled' : ''}><span class="hz">${hz(t.p)}</span></button>`).join('')}
      </div>
      <p class="center"><button class="link" data-act="asm-clear">${tx('Effacer')}</button></p>`}`;
}

function pickPiece(k) {
  const g = state.game;
  const [ch, , , parts] = g.list[g.pos];
  const t = g.tray.find(x => x.k === k);
  if (!t || g.picked.includes(t) || g.solved) return;
  g.picked.push(t);
  g.wrong = false;
  if (g.picked.length === parts.length) {
    const ok = [...g.picked.map(x => x.p)].sort().join() === [...parts].sort().join();
    if (ok) {
      g.solved = true;
      sfx('ok');
      countAnswer(true);
      if (!g.missed) g.score++;
      speak(ch);
    } else {
      g.wrong = true;
      sfx('ko');
      countAnswer(false);
      g.missed = true;
      g.errors++;
      setTimeout(() => { if (state.game === g) { g.picked = []; rerender(); } }, 700);
    }
  }
  rerender();
}

/* =========================================================
   5. Quel est le sens ? (proverbes du recueil)
   ========================================================= */

function startProverbes() {
  const mine = proverbsCollected();
  const all = CHENGYU.map((_, k) => k);
  const list = shuffle(mine).slice(0, 8).map(i => ({ i, options: shuffle([i, ...shuffle(all.filter(k => k !== i)).slice(0, 3)]), picked: null }));
  state.game = { id: 'proverbes', emoji: 'rouleau', list, pos: 0, score: 0, end: false };
}

function proverbesHTML(g) {
  if (g.end) {
    return topHTML(tx('Quel est le sens ?')) + endHTML(g, `<h3>${g.score === g.list.length ? tx('Un vrai lettré !') : tx('Bien joué !')}</h3>
      <p>${tx('<b>{k}</b> / {n} proverbes compris', { k: g.score, n: g.list.length })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  const q = g.list[g.pos];
  const [h, py, , litt] = CHENGYU[q.i];
  const answered = q.picked !== null;
  const opts = q.options.map(k => {
    const cls = answered && k === q.i ? 'right' : answered && k === q.picked ? 'wrong' : '';
    return `<button class="opt ${cls}" data-act="prov-pick" data-k="${k}" ${answered ? 'disabled' : ''}><span>${esc(CHENGYU[k][2])}</span></button>`;
  }).join('');
  return `${topHTML(tx('Quel est le sens ?'), `${g.pos + 1} / ${g.list.length}`)}
    <p class="eyebrow center">${tx('Que veut dire ce proverbe ?')}</p>
    <div class="card prompt small-prompt">
      <span class="hz big">${hz(h, py)}</span>
      <span>${pinyinHTML(py)}</span>
      ${sayBtn(h)}
    </div>
    <div class="opts text">${opts}</div>
    ${answered ? `
      <div class="quiz-fb ${q.picked === q.i ? 'ok' : 'ko'} column"><b>${q.picked === q.i ? tx('Bravo !') : tx('Presque…')}</b><span class="small">${tx('Mot à mot : « {txt} »', { txt: esc(litt) })}</span></div>
      <button class="btn wide" data-act="prov-next">${g.pos + 1 < g.list.length ? tx('Suivant') : tx('Voir le résultat')}</button>` : ''}`;
}

/* =========================================================
   6. Dictée : un mot à écrire en pinyin, une phrase à remettre dans l'ordre
   ========================================================= */

// Lettres seules (sans tons ni espaces), ü accepté sous la forme ü, v ou u
const letters = s => s.toLowerCase().replace(/ü|u:/g, 'v').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z]/g, '').replace(/v/g, 'u');
// Les tons tapés (chiffres ou accents), s'il y en a
function typedTones(s) {
  const digits = s.match(/[1-5]/g);
  if (digits) return digits.map(Number);
  const marks = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
  const t = []; for (const ch of s.normalize('NFD')) if (marks[ch]) t.push(marks[ch]);
  return t.length ? t : null;
}

function startDictee() {
  const words = shuffle(pool(8, w => [...w.hanzi].length <= 3 && /[1-4]/.test(w.py) && hasRecording(w.hanzi)));
  const sents = shuffle(sentencePool().filter(x => x.words.length <= 6 && hasRecording(x.h)));
  const list = [];
  for (let k = 0; k < 8; k++) {
    const sent = k % 2 === 1 ? sents.pop() : null;
    if (sent) {
      const ids = sent.words.map((_, i) => i);
      let order = shuffle(ids);
      for (let j = 0; j < 5 && order.join() === ids.join(); j++) order = shuffle(ids);
      list.push({ kind: 'phrase', ...sent, order, picked: [], ok: null });
    } else if (words.length) list.push({ kind: 'mot', w: words.pop(), typed: '', ok: null });
  }
  state.game = { id: 'dictee', emoji: 'ecrire', list, pos: 0, score: 0, end: false };
  setTimeout(sayDictee, 400);
}
function sayDictee() {
  const g = state.game;
  if (g?.id !== 'dictee' || g.end) return;
  const q = g.list[g.pos];
  speak(q.kind === 'mot' ? q.w.hanzi : q.h);
}

function dicteeHTML(g) {
  if (g.end) {
    return topHTML(tx('Dictée')) + endHTML(g, `<h3>${g.score === g.list.length ? tx('Une oreille parfaite !') : tx('Bien écouté !')}</h3>
      <p>${tx('<b>{k}</b> / {n} justes', { k: g.score, n: g.list.length })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  const q = g.list[g.pos];
  const done = q.ok !== null;
  const replay = `<button class="play-big" data-act="dict-say" aria-label="${tx('Réécouter')}">${icon('sound')}</button>`;
  const next = done ? `<button class="btn wide" data-act="dict-next">${g.pos + 1 < g.list.length ? tx('Suivant') : tx('Voir le résultat')}</button>` : '';
  let body;
  if (q.kind === 'mot') {
    const tones = done && q.tonesOk !== null ? `<span class="small">${q.tonesOk ? tx('Et les tons sont justes !') : tx('Attention aux tons.')}</span>` : '';
    body = `
      <p class="eyebrow center">${tx('Écrivez ce mot en pinyin')}</p>
      <div class="card prompt small-prompt">${replay}<span class="muted small">${tx('Les tons sont facultatifs : « ni hao », « ni3 hao3 » ou « nǐ hǎo ».')}</span></div>
      <div class="dict-row">
        <input id="dict-input" class="text-input" value="${esc(q.typed)}" ${done ? 'disabled' : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="pinyin" aria-label="${tx('Pinyin entendu')}">
        ${done ? '' : `<button class="btn" data-act="dict-check">${tx('Vérifier')}</button>`}
      </div>
      ${done ? `<div class="quiz-fb ${q.ok ? 'ok' : 'ko'} column"><b>${q.ok ? tx('Bravo !') : tx('C’était :')}</b>
        <span class="hz big">${hz(q.w.hanzi, q.w.py)}</span><span>${pinyinHTML(q.w.py)} · ${esc(q.w.fr)}</span>${tones}</div>${next}` : ''}`;
  } else {
    const chip = i => `<span class="hz">${hz(q.words[i].hz)}</span><small>${esc(q.words[i].py)}</small>`;
    const answer = q.picked.length
      ? q.picked.map((i, k) => `<button class="word-chip" data-act="dict-unpick" data-k="${k}" ${done ? 'disabled' : ''}>${chip(i)}</button>`).join('')
      : `<span class="muted small">${tx('Touchez les mots dans l’ordre entendu')}</span>`;
    const rest = q.order.filter(i => !q.picked.includes(i)).map(i => `<button class="word-chip" data-act="dict-pick" data-i="${i}">${chip(i)}</button>`).join('');
    body = `
      <p class="eyebrow center">${tx('Remettez la phrase entendue dans l’ordre')}</p>
      <div class="card prompt small-prompt">${replay}</div>
      <div class="answer-zone ${done ? (q.ok ? 'ok' : 'ko') : ''}">${answer}</div>
      ${done ? `<div class="quiz-fb ${q.ok ? 'ok' : 'ko'} column"><b>${q.ok ? tx('Bravo !') : tx('La phrase :')}</b>
        <span class="hz big">${hz(q.h, q.py)}</span><span>${pinyinHTML(q.py)}</span><span class="small">${esc(q.fr)}</span></div>${next}`
        : `<div class="chip-pool">${rest}</div>${q.picked.length === q.words.length ? `<button class="btn wide" data-act="dict-check">${tx('Vérifier')}</button>` : ''}`}`;
  }
  return `${topHTML(tx('Dictée'), `${g.pos + 1} / ${g.list.length}`)}${body}`;
}

function checkDictee() {
  const g = state.game;
  const q = g?.list[g.pos];
  if (!q || q.ok !== null) return;
  if (q.kind === 'mot') {
    q.typed = $('#dict-input')?.value || '';
    if (!letters(q.typed)) { toast(tx('Écrivez ce que vous avez entendu.')); return; }
    q.ok = letters(q.typed) === letters(q.w.py);
    const t = typedTones(q.typed);
    q.tonesOk = q.ok && t ? t.join() === tonesOf(q.w.py).join() : null;
  } else {
    if (q.picked.length !== q.words.length) return;
    q.ok = q.picked.map(i => q.words[i].hz).join('') === q.words.map(x => x.hz).join('');
  }
  if (q.ok) g.score++;
  sfx(q.ok ? 'ok' : 'ko');
  countAnswer(q.ok);
  rerender();
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'dict-input') { e.preventDefault(); checkDictee(); } });

/* =========================================================
   7. Comprendre les prix : un prix entendu, le bon montant à trouver
   ========================================================= */

// « 两 » remplace « 二 » devant le mot de mesure 块
export const zhPrice = v => {
  const n = Math.floor(v), z = n === 2 ? { hz: '两', py: 'liang3' } : zhNumber(n);
  return v % 1 ? { hz: `${z.hz}块五`, py: `${z.py}|kuai4|wu3` } : { hz: `${z.hz}块`, py: `${z.py}|kuai4` };
};
const fmtPrice = v => `${Math.floor(v)}${v % 1 ? ',5' : ''} ¥`;
const rnd = (a, b, step = 1) => a + step * Math.floor(Math.random() * (Math.floor((b - a) / step) + 1));

function priceOptions(v) {
  const n = Math.floor(v), half = v % 1 !== 0;
  const near = [];
  if (half) near.push(n, n + 1, v + 1, v - 1, v + 10, n + 0.5 === v ? n * 10 + 5 : 0);
  else if (n <= 100) {
    const t = Math.floor(n / 10), u = n % 10;
    if (t && u && t !== u) near.push(u * 10 + t);       // 35 ↔ 53
    if (n > 10 && n < 20) near.push(u * 10);             // 十四 ↔ 四十
    if (u === 0 && t > 1 && t < 10) near.push(10 + t);   // 四十 ↔ 十四
    near.push(n + 10, n - 10, n + 1, n - 1, n + 2);
  } else {
    const r = n % 100, h = n - r;
    if (r && r < 10) near.push(h + r * 10);               // 一百零五 ↔ 一百五十
    if (r && r % 10 === 0) near.push(h + r / 10);         // 一百五十 ↔ 一百零五
    near.push(n + 100, n - 100, n + 50, n - 50, n + 5, n - 5);
  }
  const cands = [...new Set(near)].filter(x => x > 0 && x !== v && x < 1000);
  return shuffle([v, ...cands.slice(0, 2), ...shuffle(cands.slice(2)).slice(0, 3)].slice(0, 4));
}

function startPrix() {
  const vals = [];
  while (vals.length < 3) { const v = Math.random() < 0.35 ? rnd(1, 20) + 0.5 : rnd(1, 20); if (!vals.includes(v)) vals.push(v); }
  while (vals.length < 7) { const v = rnd(21, 100); if (!vals.includes(v)) vals.push(v); }
  while (vals.length < 10) { const v = rnd(105, 995, 5); if (!vals.includes(v)) vals.push(v); }
  state.game = { id: 'prix', emoji: 'piece', list: vals.map(v => ({ v, options: priceOptions(v), picked: null })), pos: 0, score: 0, end: false };
  setTimeout(sayPrix, 400);
}
function sayPrix() { const g = state.game; if (g?.id === 'prix' && !g.end) speak(zhPrice(g.list[g.pos].v).hz); }

function prixHTML(g) {
  if (g.end) {
    return topHTML(tx('Comprendre les prix')) + endHTML(g, `<h3>${g.score === g.list.length ? tx('Prêt pour le marché !') : tx('Bien joué !')}</h3>
      <p>${tx('<b>{k}</b> / {n} prix compris', { k: g.score, n: g.list.length })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  const q = g.list[g.pos];
  const answered = q.picked !== null;
  const z = zhPrice(q.v);
  const n = Math.floor(q.v);
  const tip = n === 2 || (n >= 200 && n < 300) ? tx('两 (liǎng) remplace 二 devant 块 et devant 百.')
    : n > 100 && n % 100 && n % 100 < 10 ? tx('零 (líng) marque le zéro du milieu : 一百零五 = 105.')
    : q.v % 1 ? tx('块五 : « et cinquante » (五毛). 三块五 = 3,50 ¥.')
    : n > 10 && n < 20 ? tx('De 11 à 19, on dit 十 puis l’unité : 十四 = 14 (et 四十 = 40).') : '';
  const opts = q.options.map(v => {
    const cls = answered && v === q.v ? 'right' : answered && v === q.picked ? 'wrong' : '';
    return `<button class="opt ${cls}" data-act="prix-pick" data-v="${v}" ${answered ? 'disabled' : ''}><span>${fmtPrice(v)}</span></button>`;
  }).join('');
  return `${topHTML(tx('Comprendre les prix'), `${g.pos + 1} / ${g.list.length}`)}
    <p class="eyebrow center">${tx('Combien coûte-t-il ?')}</p>
    <div class="card prompt small-prompt"><button class="play-big" data-act="prix-say" aria-label="${tx('Réécouter le prix')}">${icon('sound')}</button>
      ${answered ? `<span class="hz big">${hz(z.hz, z.py)}</span><span>${pinyinHTML(z.py)}</span>` : `<span class="muted small">${tx('Le marchand annonce son prix')}</span>`}</div>
    <div class="opts text">${opts}</div>
    ${answered ? `${tip ? `<p class="small center muted">${tip}</p>` : ''}
      <button class="btn wide" data-act="prix-next">${g.pos + 1 < g.list.length ? tx('Suivant') : tx('Voir le résultat')}</button>` : ''}`;
}

/* =========================================================
   8. Cuisine : lire un menu, quiz des saveurs, d'où vient ce plat ?
   ========================================================= */

const flavourOf = p => SAVEURS.find(s => s.plats.includes(p.id));
const platOf = id => PLATS.find(p => p.id === id);
// La bonne réponse et les réponses possibles de chaque jeu
const CUI = {
  menu: { right: p => p.id, pool: () => PLATS.map(p => p.id), title: () => tx('Lire un menu'), q: () => tx('Quel est ce plat ?') },
  saveurs: { right: p => flavourOf(p).hz, pool: () => SAVEURS.map(s => s.hz), title: () => tx('Quiz des saveurs'), q: () => tx('Quel goût domine ?') },
  regions: { right: p => p.region, pool: () => REGIONS.map(r => r.id), title: () => tx('D’où vient ce plat ?'), q: () => tx('De quelle région vient-il ?') },
  commande: { right: p => p.id, pool: () => PLATS.map(p => p.id), title: () => tx('Commander au restaurant'), q: () => tx('Quel plat le client commande-t-il ?') },
};
// La phrase de commande du client (我要一份…), en voix naturelle
function sayOrder() { const g = state.game; if (g?.id === 'commande' && !g.end) speak(platOf(g.list[g.pos].p).order[0]); }

function startCuisine(id) {
  const c = CUI[id];
  const list = shuffle(id === 'saveurs' ? PLATS.filter(flavourOf) : PLATS).slice(0, 8).map(p => {
    const right = c.right(p);
    return { p: p.id, right, options: shuffle([right, ...shuffle(c.pool().filter(x => x !== right)).slice(0, 3)]), picked: null };
  });
  state.game = { id, emoji: 'baguettes', list, pos: 0, score: 0, end: false };
  if (id === 'commande') setTimeout(sayOrder, 400);
}

function cuiLabel(id, v) {
  if (id === 'menu' || id === 'commande') return esc(platOf(v).fr);
  const x = id === 'saveurs' ? SAVEURS.find(s => s.hz === v) : REGIONS.find(r => r.id === v);
  return `<span class="hz">${hz(x.hz)}</span> ${esc(x.fr)}`;
}

function cuisineHTML(g) {
  const c = CUI[g.id];
  if (g.end) {
    return topHTML(c.title()) + endHTML(g, `<h3>${g.score === g.list.length ? tx('Un vrai gourmet !') : tx('Bien joué !')}</h3>
      <p>${tx('<b>{k}</b> / {n} bonnes réponses', { k: g.score, n: g.list.length })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  const q = g.list[g.pos];
  const p = platOf(q.p);
  const answered = q.picked !== null;
  const shown = g.id !== 'menu' || answered; // au menu, on ne lit que les caractères
  const opts = q.options.map(v => {
    const cls = answered && v === q.right ? 'right' : answered && v === q.picked ? 'wrong' : '';
    return `<button class="opt ${cls}" data-act="cuq-pick" data-v="${v}" ${answered ? 'disabled' : ''}><span>${cuiLabel(g.id, v)}</span></button>`;
  }).join('');
  const why = g.id === 'regions' ? REGIONS.find(r => r.id === p.region).line : p.line;
  return `${topHTML(c.title(), `${g.pos + 1} / ${g.list.length}`)}
    <p class="eyebrow center">${c.q()}</p>
    ${g.id === 'commande' ? `<div class="card prompt small-prompt cuq-prompt">
      <button class="play-big" data-act="cuq-say" aria-label="${tx('Réécouter la commande')}">${icon('sound')}</button>
      ${answered ? `<img class="cuq-img" src="art/recits/${p.id}.webp" alt=""><span class="hz">${hz(p.order[0], p.order[1])}</span><span class="cuq-py">${pinyinHTML(p.order[1])}</span><b>${esc(p.fr)}</b>`
        : `<span class="muted small">${tx('Le client passe sa commande')}</span>`}
    </div>` : `<div class="card prompt small-prompt cuq-prompt ${g.id === 'menu' ? 'cuq-menu' : ''}">
      ${shown ? `<img class="cuq-img" src="art/recits/${p.id}.webp" alt="">` : ''}
      <span class="hz big">${hz(p.hz)}</span>
      ${shown ? `<span class="cuq-py">${pinyinHTML(p.py)} ${sayBtn(p.hz)}</span>${g.id !== 'menu' ? `<b>${esc(p.fr)}</b>` : ''}` : ''}
    </div>`}
    <div class="opts text cuq-opts">${opts}</div>
    ${answered ? `
      <div class="quiz-fb ${q.picked === q.right ? 'ok' : 'ko'} column"><b>${q.picked === q.right ? tx('Bravo !') : tx('Presque…')}</b><span class="small">${esc(why)}</span></div>
      <button class="btn wide" data-act="cuq-next">${g.pos + 1 < g.list.length ? tx('Suivant') : tx('Voir le résultat')}</button>` : ''}`;
}

/* =========================================================
   9. Lequel avez-vous entendu ? Deux syllabes proches, une seule entendue
   ========================================================= */

// Les sons que l'oreille française confond le plus
const TIP_RETRO = () => tx('zh, ch, sh, r : la langue se recourbe vers l’arrière. z, c, s : la langue reste derrière les dents.');
const TIP_NASAL = () => tx('-n : la langue touche le haut des dents. -ng : le son vient du fond, la bouche reste ouverte.');
const TIP_SOUFFLE = () => tx('p, t, k : avec un souffle d’air. b, d, g : sans souffle, presque comme p, t, k en français.');
const SONS = [
  ['找', 'zhao3', '早', 'zao3', TIP_RETRO],
  ['是', 'shi4', '四', 'si4', TIP_RETRO],
  ['出', 'chu1', '粗', 'cu1', TIP_RETRO],
  ['七', 'qi1', '吃', 'chi1', () => tx('q : « tch » langue à plat, contre les dents du bas. ch : « tch » langue recourbée.')],
  ['西', 'xi1', '师', 'shi1', () => tx('x : entre « s » et « ch », langue à plat. sh : « ch » langue recourbée.')],
  ['鸡', 'ji1', '知', 'zhi1', () => tx('j : « dj » langue à plat. zh : « dj » langue recourbée.')],
  ['绿', 'lv4', '路', 'lu4', () => tx('ü se dit comme le « u » français ; u se dit « ou ».')],
  ['女', 'nv3', '努', 'nu3', () => tx('ü se dit comme le « u » français ; u se dit « ou ».')],
  ['半', 'ban4', '棒', 'bang4', TIP_NASAL],
  ['饭', 'fan4', '放', 'fang4', TIP_NASAL],
  ['身', 'shen1', '生', 'sheng1', TIP_NASAL],
  ['心', 'xin1', '星', 'xing1', TIP_NASAL],
  ['爸', 'ba4', '怕', 'pa4', TIP_SOUFFLE],
  ['肚', 'du4', '兔', 'tu4', TIP_SOUFFLE],
  ['哥', 'ge1', '科', 'ke1', TIP_SOUFFLE],
  ['多', 'duo1', '都', 'dou1', () => tx('uo se dit « ouo » ; ou se dit « o-ou », comme « go » en anglais.')],
  ['日', 'ri4', '力', 'li4', () => tx('r : proche du « j » de « jour », langue recourbée ; l : comme en français.')],
  ['麻', 'ma2', '马', 'ma3', () => tx('2e ton : monte, comme une question. 3e ton : descend tout bas, puis remonte.')],
  ['汤', 'tang1', '糖', 'tang2', () => tx('1er ton : haut et plat. 2e ton : monte, comme une question.')],
  ['买', 'mai3', '卖', 'mai4', () => tx('3e ton : très bas. 4e ton : tombe d’un coup, comme un ordre.')],
];
export const SONS_TEXTES = SONS.flatMap(p => [[p[0], p[1]], [p[2], p[3]]]);

function startSons() {
  const list = shuffle(SONS).slice(0, 10).map(p => ({ p, k: Math.random() < 0.5 ? 0 : 2, picked: null }));
  state.game = { id: 'sons', emoji: 'casque', list, pos: 0, score: 0, end: false };
  setTimeout(saySons, 400);
}
function saySons() { const g = state.game; if (g?.id === 'sons' && !g.end) { const q = g.list[g.pos]; speak(q.p[q.k]); } }

function sonsHTML(g) {
  if (g.end) {
    return topHTML(tx('Lequel avez-vous entendu ?')) + endHTML(g, `<h3>${g.score === g.list.length ? tx('Une oreille parfaite !') : tx('Bien écouté !')}</h3>
      <p>${tx('<b>{k}</b> / {n} justes', { k: g.score, n: g.list.length })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  const q = g.list[g.pos];
  const answered = q.picked !== null;
  const opts = [0, 2].map(k => {
    const cls = answered && k === q.k ? 'right' : answered && k === q.picked ? 'wrong' : '';
    return `<button class="opt sons-opt ${cls}" data-act="sons-pick" data-k="${k}" ${answered ? 'disabled' : ''}>
      <span class="hz big">${hz(q.p[k])}</span><span>${pinyinHTML(q.p[k + 1])}</span></button>`;
  }).join('');
  return `${topHTML(tx('Lequel avez-vous entendu ?'), `${g.pos + 1} / ${g.list.length}`)}
    <p class="eyebrow center">${tx('Écoutez bien, puis touchez la syllabe entendue')}</p>
    <div class="card prompt small-prompt"><button class="play-big" data-act="sons-say" aria-label="${tx('Réécouter')}">${icon('sound')}</button></div>
    <div class="opts sons-opts">${opts}</div>
    ${answered ? `
      <div class="quiz-fb ${q.picked === q.k ? 'ok' : 'ko'} column"><b>${q.picked === q.k ? tx('Bravo !') : tx('Presque…')}</b>
        <span class="small">${q.p[4]()}</span>
        <span class="row-center small">${tx('Comparez :')} ${[0, 2].map(k => `${sayBtn(q.p[k])} ${pinyinHTML(q.p[k + 1])}`).join(' ')}</span></div>
      <button class="btn wide" data-act="sons-next">${g.pos + 1 < g.list.length ? tx('Suivant') : tx('Voir le résultat')}</button>` : ''}`;
}

/* =========================================================
   9 bis. Les jumeaux : un mot à compléter, parmi des caractères qui se ressemblent
   ========================================================= */

// Un mot court qui contient ce caractère (et aucun de ses jumeaux) : déjà vu, sinon un mot simple
function motAvec(c, groupe) {
  const l = WORDS.filter(w => w.hanzi.includes(c) && [...w.hanzi].length <= 3 && shortFr(w) && !groupe.some(x => x !== c && w.hanzi.includes(x)));
  return pick(l.filter(isSeen)) || pick(l.filter(w => !w.lv)) || pick(l);
}
export function startJumeaux() {
  const list = shuffle(JUMEAUX).map(([cs, note]) => {
    const groupe = [...cs], c = pick(groupe.filter(x => motAvec(x, groupe)));
    return c && { c, w: motAvec(c, groupe), note, opts: shuffle(groupe), picked: null };
  }).filter(Boolean).slice(0, 10);
  state.game = { id: 'jumeaux', emoji: 'question', list, pos: 0, score: 0, end: false };
}

// Un mot de mesure par question, jamais deux fois le même ; les noms déjà vus d'abord
export function startMesure() {
  const list = shuffle(MESURES).map(m => {
    const l = WORDS.filter(w => mesureDe(w)?.c === m[0]), n = pick(l.filter(isSeen)) || pick(l.filter(w => !w.lv)) || pick(l);
    if (!n) return null;
    const { c, usage, zh, zhPy } = mesureDe(n);
    return { c, w: { hanzi: zh, py: zhPy, fr: n.fr }, avant: n.py, note: `<span class="hz">${hz(c)}</span> : ${usage}`, opts: shuffle([c, ...shuffle(piegesDe(n)).slice(0, 3)]), picked: null, vu: isSeen(n) || !n.lv };
  }).filter(Boolean).sort((a, b) => b.vu - a.vu).slice(0, 10);
  state.game = { id: 'mesure', emoji: 'boulier', list, pos: 0, score: 0, end: false };
}

// L'écran des jumeaux et des mots de mesure : un mot à trou, quelques caractères au choix
function trouHTML(g) {
  const { title } = jeuDe(g.id);
  if (g.end) {
    return topHTML(title) + endHTML(g, `<h3>${g.score === g.list.length ? tx('Un œil de lynx !') : tx('Bien joué !')}</h3>
      <p>${tx('<b>{k}</b> / {n} justes', { k: g.score, n: g.list.length })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  const q = g.list[g.pos], fait = q.picked !== null;
  return `${topHTML(title, `${g.pos + 1} / ${g.list.length}`)}
    <p class="eyebrow center">${g.id === 'mesure' ? tx('Quel mot de mesure ?') : tx('Quel caractère complète ce mot ?')}</p>
    <div class="card prompt small-prompt">
      <div class="hz big">${fait ? hz(q.w.hanzi, q.w.py) : hz(q.w.hanzi.replaceAll(q.c, '□'))}</div>
      <div>${pinyinHTML(fait ? q.w.py : q.avant || q.w.py)}</div><div>${esc(q.w.fr)}</div>
    </div>
    <div class="opts sons-opts">${q.opts.map(c => `<button class="opt sons-opt ${fait && c === q.c ? 'right' : fait && c === q.picked ? 'wrong' : ''}" data-act="jum-pick" data-c="${c}" ${fait ? 'disabled' : ''}><span class="hz big">${hz(c)}</span></button>`).join('')}</div>
    ${fait ? `
      <div class="quiz-fb ${q.picked === q.c ? 'ok' : 'ko'} column"><b>${q.picked === q.c ? tx('Bravo !') : tx('Presque…')}</b><span class="small">${q.note}</span></div>
      <button class="btn wide" data-act="jum-next">${g.pos + 1 < g.list.length ? tx('Suivant') : tx('Voir le résultat')}</button>` : ''}`;
}

/* =========================================================
   10. Écrire comme les Chinois : pinyin tapé sans les tons, puis choix du bon caractère (clavier de téléphone)
   ========================================================= */

let lexique = null;
// Les mots de base et ceux déjà vus (un par écriture), avec leur pinyin en lettres seules ; refait à chaque partie
const imeLex = () => (lexique ||= [...new Map(WORDS.filter(w => [...w.hanzi].length <= 4 && (!w.lv || isSeen(w))).map(w => [w.hanzi, w])).values()]
  .map(w => ({ w, k: letters(w.py) })));
// Candidats proposés pour les lettres tapées : d'abord les pinyins exacts, puis les plus courts qui commencent pareil
export function imeCandidates(typed, max = 8) {
  const t = letters(typed);
  if (!t) return [];
  return imeLex().filter(x => x.k.startsWith(t)).sort((a, b) => (b.k === t) - (a.k === t) || a.k.length - b.k.length).slice(0, max).map(x => x.w);
}

function startClavier() {
  lexique = null;
  const words = shuffle(pool(8, w => [...w.hanzi].length <= 3 && /[1-4]/.test(w.py) && shortFr(w)));
  state.game = { id: 'clavier', emoji: 'caractere', list: words.slice(0, 8).map(w => ({ w, typed: '', picked: null })), pos: 0, score: 0, end: false };
}
const imeCandsHTML = q => {
  const c = imeCandidates(q.typed);
  return c.length ? c.map(w => `<button class="ime-cand" data-act="ime-pick" data-h="${esc(w.hanzi)}"><span class="hz">${hz(w.hanzi)}</span></button>`).join('')
    : `<span class="muted small">${q.typed ? tx('Aucun mot ne commence ainsi.') : tx('Les caractères proposés s’affichent ici.')}</span>`;
};

function clavierHTML(g) {
  if (g.end) {
    return topHTML(tx('Écrire comme les Chinois')) + endHTML(g, `<h3>${g.score === g.list.length ? tx('Vous écrivez comme un Chinois !') : tx('Bien joué !')}</h3>
      <p>${tx('<b>{k}</b> / {n} justes', { k: g.score, n: g.list.length })}</p>${g.newBest ? `<p class="pass">${tx('Nouveau record !')}</p>` : ''}`, g.score);
  }
  const q = g.list[g.pos];
  const done = q.picked !== null;
  const ok = q.picked === q.w.hanzi;
  const chosen = done && !ok ? WORDS.find(w => w.hanzi === q.picked) : null;
  return `${topHTML(tx('Écrire comme les Chinois'), `${g.pos + 1} / ${g.list.length}`)}
    <p class="eyebrow center">${tx('Écrivez ce mot en chinois')}</p>
    <div class="card prompt small-prompt"><b class="fr-big">${esc(q.w.fr)}</b>${sayBtn(q.w.hanzi)}</div>
    <p class="small center muted">${tx('Tapez le pinyin sans les tons (ü s’écrit v), puis choisissez le bon caractère, comme sur un téléphone en Chine.')}</p>
    <div class="ime-box">
      <input id="ime-input" class="text-input" value="${esc(q.typed)}" ${done ? 'disabled' : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="pinyin" aria-label="${tx('Pinyin')}">
      <div class="ime-cands" id="ime-cands">${done ? '' : imeCandsHTML(q)}</div>
    </div>
    ${done ? `
      <div class="quiz-fb ${ok ? 'ok' : 'ko'} column"><b>${ok ? tx('Bravo !') : tx('C’était :')}</b>
        <span class="hz big">${hz(q.w.hanzi, q.w.py)}</span><span>${pinyinHTML(q.w.py)} · ${esc(q.w.fr)}</span>
        ${chosen ? `<span class="small">${tx('Vous avez choisi {h} : {fr}', { h: `<span class="hz">${hz(chosen.hanzi)}</span>`, fr: esc(chosen.fr) })}</span>` : ''}</div>
      <button class="btn wide" data-act="ime-next">${g.pos + 1 < g.list.length ? tx('Suivant') : tx('Voir le résultat')}</button>` : ''}`;
}
document.addEventListener('input', e => {
  const g = state.game;
  if (e.target.id !== 'ime-input' || g?.id !== 'clavier') return;
  const q = g.list[g.pos];
  q.typed = e.target.value;
  const box = $('#ime-cands');
  if (box) box.innerHTML = imeCandsHTML(q);
});

/* ---------- Vue et actions ---------- */

export function viewJeux() {
  const g = state.game;
  if (!g) return menuHTML();
  if (g.id === 'paires') return pairesHTML(g);
  if (g.id === 'pluie') {
    // Retour sur l'onglet en pleine partie : on relance l'animation
    if (!g.end) setTimeout(() => { if (!rainFrame && state.game === g) { if (!g.round) newRainRound(); g.round.last = performance.now(); rainFrame = requestAnimationFrame(drawRain); } }, 0);
    return pluieHTML(g);
  }
  if (g.id === 'paires' && !g.end) setTimeout(tickPaires, 300);
  if (g.id === 'course') return courseHTML(g);
  if (g.id === 'proverbes') return proverbesHTML(g);
  if (g.id === 'dictee') return dicteeHTML(g);
  if (g.id === 'prix') return prixHTML(g);
  if (g.id === 'sons') return sonsHTML(g);
  if (g.id === 'jumeaux' || g.id === 'mesure') return trouHTML(g);
  if (g.id === 'clavier') return clavierHTML(g);
  if (CUI[g.id]) return cuisineHTML(g);
  return assembleurHTML(g);
}

const STARTERS = { jumeaux: startJumeaux, mesure: startMesure, paires: startPaires, pluie: startPluie, course: startCourse, assembleur: startAssembleur, proverbes: startProverbes, dictee: startDictee, prix: startPrix, sons: startSons, clavier: startClavier,
  menu: () => startCuisine('menu'), saveurs: () => startCuisine('saveurs'), regions: () => startCuisine('regions'), commande: () => startCuisine('commande') };
// Lancer un jeu depuis un autre écran (le recueil de proverbes)
export function startGame(id) { cancelAnimationFrame(rainFrame); STARTERS[id](); }

export const jeuxActions = {
  'game-start'(el) {
    closeSheet(); // venu d'une carte qui regroupe plusieurs jeux
    if (gameLocked({ id: el.dataset.id })) { toast(tx('Ouvrez le proverbe du jour sur l’Accueil chaque jour : dès 4 proverbes dans votre recueil, ce jeu s’ouvre.')); return; }
    cancelAnimationFrame(rainFrame);
    STARTERS[el.dataset.id]();
    rerender(false);
    if (el.dataset.id === 'paires') setTimeout(tickPaires, 500);
    if (el.dataset.id === 'pluie') { rainFrame = null; newRainRound(); rainFrame = requestAnimationFrame(drawRain); }
  },
  'game-groupe'(el) { openSheet(groupeHTML(jeuDe(el.dataset.id))); },
  'game-quit'() { cancelAnimationFrame(rainFrame); rainFrame = null; state.game = null; rerender(false); },
  'mem-flip'(el) { flipCard(Number(el.dataset.i)); },
  'rain-hit'(el) { hitRain(Number(el.dataset.k)); },
  'race-go'() { state.game.start = Date.now(); nextTone(); rerender(); raceClock(); },
  'race-replay'() { speak(state.game.cur.hz); },
  'race-answer'(el) {
    const g = state.game;
    if (!g.cur || g.end) return;
    const n = Number(el.dataset.n);
    const ok = n === g.cur.tone;
    if (ok) g.score++; else g.errors++;
    sfx(ok ? 'ok' : 'ko');
    countAnswer(ok, { tone: { actual: g.cur.tone, picked: n } });
    const fb = { ok, hz: g.cur.hz, tone: g.cur.tone };
    nextTone();
    g.feedback = fb;
    rerender();
  },
  'asm-pick'(el) { pickPiece(Number(el.dataset.k)); },
  'asm-clear'() { state.game.picked = []; rerender(); },
  'asm-next'() {
    const g = state.game;
    g.pos++;
    g.missed = false;
    if (g.pos >= g.list.length) {
      g.end = true;
      g.newBest = setBest('assembleur', g.score);
      baoFin(g.score / g.list.length, g.newBest);
      reward('game', { id: 'assembleur', xp: 10 + g.score * 6 });
    } else newTray();
    rerender(false);
  },
  'prov-pick'(el) {
    const g = state.game;
    const q = g?.list[g.pos];
    if (!q || q.picked !== null) return;
    q.picked = Number(el.dataset.k);
    const ok = q.picked === q.i;
    if (ok) g.score++;
    sfx(ok ? 'ok' : 'ko');
    countAnswer(ok);
    speak(CHENGYU[q.i][0]);
    rerender();
  },
  'dict-say'() { sayDictee(); },
  'dict-pick'(el) { const q = state.game?.list[state.game.pos]; if (!q || q.ok !== null) return; q.picked.push(Number(el.dataset.i)); rerender(); },
  'dict-unpick'(el) { const q = state.game?.list[state.game.pos]; if (!q || q.ok !== null) return; q.picked.splice(Number(el.dataset.k), 1); rerender(); },
  'dict-check'() { checkDictee(); },
  'dict-next'() {
    const g = state.game;
    if (!g) return;
    if (g.pos + 1 < g.list.length) { g.pos++; setTimeout(sayDictee, 250); }
    else {
      g.end = true;
      g.newBest = setBest('dictee', g.score);
      baoFin(g.score / g.list.length, g.newBest);
      if (g.score) reward('game', { id: 'dictee', xp: 10 + g.score * 6 });
    }
    rerender(false);
    window.scrollTo(0, 0);
  },
  'prix-say'() { sayPrix(); },
  'sons-say'() { saySons(); },
  'sons-pick'(el) {
    const g = state.game;
    const q = g?.list[g.pos];
    if (!q || q.picked !== null) return;
    q.picked = Number(el.dataset.k);
    const ok = q.picked === q.k;
    if (ok) g.score++;
    sfx(ok ? 'ok' : 'ko');
    countAnswer(ok);
    rerender();
  },
  'sons-next'() {
    const g = state.game;
    if (!g) return;
    if (g.pos + 1 < g.list.length) { g.pos++; setTimeout(saySons, 250); }
    else {
      g.end = true;
      g.newBest = setBest('sons', g.score);
      baoFin(g.score / g.list.length, g.newBest);
      if (g.score) reward('game', { id: 'sons', xp: 10 + g.score * 4 });
    }
    rerender(false);
    window.scrollTo(0, 0);
  },
  'jum-pick'(el) {
    const g = state.game, q = g?.list[g.pos];
    if (!q || q.picked !== null) return;
    q.picked = el.dataset.c;
    const ok = q.picked === q.c;
    if (ok) g.score++;
    sfx(ok ? 'ok' : 'ko');
    countAnswer(ok);
    speak(q.w.hanzi);
    rerender();
  },
  'jum-next'() {
    const g = state.game;
    if (!g) return;
    if (g.pos + 1 < g.list.length) g.pos++;
    else {
      g.end = true;
      g.newBest = setBest(g.id, g.score);
      baoFin(g.score / g.list.length, g.newBest);
      if (g.score) reward('game', { id: g.id, xp: 10 + g.score * 4 });
    }
    rerender(false);
    window.scrollTo(0, 0);
  },
  'ime-pick'(el) {
    const g = state.game;
    const q = g?.list[g.pos];
    if (!q || q.picked !== null) return;
    q.picked = el.dataset.h;
    const ok = q.picked === q.w.hanzi;
    if (ok) g.score++;
    sfx(ok ? 'ok' : 'ko');
    countAnswer(ok);
    speak(q.w.hanzi);
    rerender();
  },
  'ime-next'() {
    const g = state.game;
    if (!g) return;
    if (g.pos + 1 < g.list.length) g.pos++;
    else {
      g.end = true;
      g.newBest = setBest('clavier', g.score);
      baoFin(g.score / g.list.length, g.newBest);
      if (g.score) reward('game', { id: 'clavier', xp: 10 + g.score * 6 });
    }
    rerender(false);
    window.scrollTo(0, 0);
    if (!g.end) setTimeout(() => $('#ime-input')?.focus(), 50);
  },
  'cuq-pick'(el) {
    const g = state.game;
    const q = g?.list[g.pos];
    if (!q || q.picked !== null) return;
    q.picked = el.dataset.v;
    const ok = q.picked === q.right;
    if (ok) g.score++;
    sfx(ok ? 'ok' : 'ko');
    countAnswer(ok);
    speak(platOf(q.p).hz);
    rerender();
  },
  'cuq-say'() { sayOrder(); },
  'cuq-next'() {
    const g = state.game;
    if (!g) return;
    if (g.pos + 1 < g.list.length) { g.pos++; setTimeout(sayOrder, 250); }
    else {
      g.end = true;
      g.newBest = setBest(g.id, g.score);
      baoFin(g.score / g.list.length, g.newBest);
      if (g.score) reward('game', { id: g.id, xp: 10 + g.score * 5 });
    }
    rerender(false);
    window.scrollTo(0, 0);
  },
  'prix-pick'(el) {
    const g = state.game;
    const q = g?.list[g.pos];
    if (!q || q.picked !== null) return;
    q.picked = Number(el.dataset.v);
    const ok = q.picked === q.v;
    if (ok) g.score++;
    sfx(ok ? 'ok' : 'ko');
    countAnswer(ok);
    rerender();
  },
  'prix-next'() {
    const g = state.game;
    if (!g) return;
    if (g.pos + 1 < g.list.length) { g.pos++; setTimeout(sayPrix, 250); }
    else {
      g.end = true;
      g.newBest = setBest('prix', g.score);
      baoFin(g.score / g.list.length, g.newBest);
      if (g.score) reward('game', { id: 'prix', xp: 10 + g.score * 5 });
    }
    rerender(false);
    window.scrollTo(0, 0);
  },
  'prov-next'() {
    const g = state.game;
    if (!g) return;
    if (g.pos + 1 < g.list.length) g.pos++;
    else {
      g.end = true;
      g.newBest = setBest('proverbes', g.score);
      baoFin(g.score / g.list.length, g.newBest);
      if (g.score) reward('game', { id: 'proverbes', xp: 10 + g.score * 5 });
    }
    rerender(false);
    window.scrollTo(0, 0);
  },
};
