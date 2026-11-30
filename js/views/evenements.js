// Événements des fêtes chinoises : le calendrier de l'année et, pendant chaque fête,
// trois missions (les mots, le quiz, les vœux) puis une enveloppe rouge avec une image exclusive.
import { FETES, feteById, currentFete, nextOf, nextFete, frDate, frDay } from '../fetes.js';
import { esc, icon, hz, showHz, sayBtn, pinyinHTML, pinyinText, speak, load, save, state, rerender, toast, art } from '../core.js';
import { reward, claimFestival, festivalClaimed, avatarOf, ownsAvatar, avatarHTML, profile } from '../game.js';
import { sfx, firecrackers } from '../fx.js';
import { prizeSheet } from './extras.js';

// Progression des missions, par fête et par année : { 'lune-2026': { heard: [], quiz: [], wish, m: {} } }
const prog = load('fetesProg', {});
const persist = () => save('fetesProg', prog);
const keyOf = f => `${f.id}-${f.year}`;
const progOf = f => prog[keyOf(f)] || (prog[keyOf(f)] = { heard: [], quiz: [], wish: false, m: {} });
let wrong = {}; // réponses fausses déjà essayées (pendant la visite)

// Texte français avec les caractères chinois mis en forme
const frText = s => esc(s).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${showHz(run)}</span>`);
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const endsText = n => (n <= 0 ? 'dernier jour !' : `encore ${plural(n + 1, 'jour')}`);

function missions(f, p) {
  return [
    { id: 'mots', e: 'livre', title: 'Les mots de la fête', sub: `Écoutez les ${f.words.length} mots`, n: p.heard.length, of: f.words.length },
    { id: 'quiz', e: 'question', title: 'Le quiz de la fête', sub: 'Les traditions et la légende', n: p.quiz.length, of: f.quiz.length },
    { id: 'voeux', e: 'hongbao', title: 'Vos vœux', sub: 'Souhaitez la fête à un proche', n: p.wish ? 1 : 0, of: 1 },
  ].map(m => ({ ...m, done: m.n >= m.of }));
}
const doneCount = f => missions(f, progOf(f)).filter(m => m.done).length;

function checkMission(f, id) {
  const p = progOf(f);
  const m = missions(f, p).find(x => x.id === id);
  if (m.done && !p.m[id]) {
    p.m[id] = true;
    persist();
    setTimeout(() => reward('fete-mission'), 350);
  }
}

// Ordre fixe des réponses (la bonne réponse est la première dans les données)
const order = (qi, n) => [...Array(n).keys()].sort((a, b) => ((a + qi * 3 + 1) % n) - ((b + qi * 3 + 1) % n));

/* ---------- Carte de l'accueil ---------- */

export function feteCardHTML() {
  const f = currentFete();
  if (!f) {
    const n = nextFete();
    if (n && n.inDays <= 30) {
      return `<button class="fete-soon" data-act="ev-open" data-id="${n.id}">${art(n.e)} <span class="hz">${hz(n.hz)}</span> ${esc(n.fr)} : l’événement ouvre ${n.inDays === 1 ? 'demain' : `dans ${n.inDays} jours`}, avec une récompense exclusive ›</button>`;
    }
    return '';
  }
  const done = doneCount(f);
  const claimed = festivalClaimed(f);
  return `
    <div class="card fete-card fete-${f.id}">
      <div class="fete-lanterns" aria-hidden="true">${art(f.e)}</div>
      <p class="eyebrow">Événement en cours · ${endsText(f.endsIn)}</p>
      <h3><span class="hz">${hz(f.hz, f.py)}</span> ${esc(f.fr)}</h3>
      <p class="fete-wish"><span class="hz">${hz(f.wish, f.wishPy)}</span> ${sayBtn(f.wish)}<br><span class="small">${pinyinHTML(f.wishPy)} — ${esc(f.wishFr)}</span></p>
      <div class="ev-mini"><span class="bar"><i style="width:${Math.round((claimed ? 3 : done) / 3 * 100)}%"></i></span>
        <span class="small">${claimed ? '✓ Récompense récupérée' : `Missions ${done} / 3`}</span></div>
      <button class="btn" data-act="ev-open" data-id="${f.id}">${claimed ? 'Revoir l’événement' : done ? 'Continuer l’événement' : `${art('hongbao')} Participer à l’événement`}</button>
    </div>`;
}

/* ---------- Calendrier des fêtes ---------- */

function calendarHTML() {
  const rows = FETES.map(f => ({ f, n: nextOf(f) })).filter(x => x.n).sort((a, b) => a.n.start - b.n.start);
  const owned = FETES.filter(f => ownsAvatar(f.avatar)).length;
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="ev-quit" aria-label="Retour">${icon('back')}</button>
      <div><small class="muted">Culture</small><h2>Fêtes chinoises <span class="hz-inline">${hz('节日')}</span></h2></div>
    </div>
    <p class="muted">Neuf grandes fêtes rythment l’année chinoise. Pendant chacune, un événement s’ouvre ici pour quelques jours : trois missions et une image de profil exclusive à gagner.</p>
    <p class="small ev-count"><b>${owned} / ${FETES.length}</b> images de fête obtenues</p>
    <div class="ev-list">${rows.map(({ f, n }) => `
      <button class="ev-row ${n.current ? 'live' : ''}" data-act="ev-open" data-id="${f.id}">
        <span class="ev-badge fete-${f.id}" aria-hidden="true">${art(f.e)}</span>
        <span class="lesson-meta"><b>${esc(f.fr)}</b>
          <small><span class="hz">${hz(f.hz)}</span> · ${n.current ? '<b class="ev-live">Événement en cours</b>' : `${frDate(n.date)} · ${n.dayIn === 1 ? 'demain' : `dans ${n.dayIn} jours`}`}</small></span>
        <span class="ev-prize ${ownsAvatar(f.avatar) ? 'got' : ''}" title="${esc(avatarOf(f.avatar).fr)}">${art(f.avatar)}${ownsAvatar(f.avatar) ? '<i>✓</i>' : ''}</span>
      </button>`).join('')}</div>
    <p class="small muted center">Les dates suivent le calendrier lunaire : elles changent chaque année.</p>`;
}

/* ---------- Page d'une fête ---------- */

function wordsHTML(f, p, live) {
  return `<div class="ev-words">${f.words.map((w, i) => {
    const heard = live && p.heard.includes(i);
    return `<button class="ev-word ${heard ? 'heard' : ''}" data-act="${live ? 'ev-word' : 'say'}" data-i="${i}" data-say="${esc(w[0])}">
      <span class="hz">${hz(w[0], w[1])}</span>
      <span class="ev-word-txt"><span class="small">${pinyinHTML(w[1])}</span><span class="small muted">${esc(w[2])}</span></span>
      <span class="ev-word-ic" aria-hidden="true">${heard ? icon('check') : icon('sound')}</span>
    </button>`;
  }).join('')}</div>`;
}

function quizHTML(f, p) {
  return `<div class="story-quiz">${f.quiz.map((q, qi) => {
    const ok = p.quiz.includes(qi);
    const tried = wrong[qi] || [];
    return `
      <div class="story-q">
        <b>${qi + 1}. ${frText(q.q)}</b>
        <div class="story-choices">${order(qi, q.o.length).map(oi => {
          const cls = ok && oi === 0 ? 'right' : tried.includes(oi) ? 'wrong' : '';
          return `<button class="opt small-opt ${cls}" data-act="ev-ans" data-q="${qi}" data-o="${oi}" ${ok || tried.includes(oi) ? 'disabled' : ''}>${frText(q.o[oi])}</button>`;
        }).join('')}</div>
        ${ok ? `<p class="small ok-text">✓ ${frText(q.why)}</p>` : tried.length ? '<p class="small muted">Pas tout à fait… essayez une autre réponse.</p>' : ''}
      </div>`;
  }).join('')}</div>`;
}

function missionCard(m, body) {
  return `
    <div class="card ev-mission ${m.done ? "complete" : ""}">
      <div class="ev-m-head">
        <span class="ev-m-e" aria-hidden="true">${art(m.e)}</span>
        <div class="lesson-meta"><b>${m.title}</b><small>${m.sub}${m.of > 1 ? ` · ${m.n} / ${m.of}` : ''}</small></div>
        ${m.done ? `<span class="ev-m-ok">${icon('check')}</span>` : ''}
      </div>
      ${body}
    </div>`;
}

function eventHTML(id) {
  const base = feteById(id);
  const cur = currentFete();
  const live = cur && cur.id === id ? cur : null;
  const n = nextOf(base);
  const f = live || base;
  const av = avatarOf(base.avatar);
  const p = live ? progOf(live) : { heard: [], quiz: [], wish: false, m: {} };
  const ms = missions(f, p);
  const done = ms.filter(m => m.done).length;
  const claimed = live && festivalClaimed(live);
  const when = live ? `Événement en cours · ${endsText(live.endsIn)}`
    : n ? `Le ${frDate(n.date)} · événement du ${frDay(n.start)} au ${frDay(n.end)}` : '';

  const reward = live ? `
    <div class="card ev-reward ${done === 3 && !claimed ? 'ready' : ''}">
      ${avatarHTML(av.id, { size: 'big' })}
      <div class="ev-reward-txt"><p class="eyebrow">Récompense exclusive</p><b>${esc(av.fr)}</b> <span class="hz">${hz(av.hz, av.py)}</span>
        <p class="small muted">Image de profil de fête, 100 pièces et 60 XP${ownsAvatar(av.id) && !claimed ? ' (vous avez déjà l’image : les pièces et l’XP restent à gagner)' : ''}.</p></div>
      ${claimed ? '<p class="ok-text ev-claimed">✓ Récompense récupérée. Rendez-vous à la prochaine fête !</p>'
        : done === 3 ? `<button class="btn wide" data-act="ev-claim">${art('hongbao')} Ouvrir l’enveloppe rouge</button>`
        : `<p class="small muted">Terminez les 3 missions pour ouvrir l’enveloppe rouge (${done} / 3).</p>`}
    </div>` : '';

  const body = live ? `
    <h3 class="section-title">Missions <span class="muted small">${done} / 3</span></h3>
    ${missionCard(ms[0], wordsHTML(f, p, true))}
    ${missionCard(ms[1], quizHTML(f, p))}
    ${missionCard(ms[2], `
      <p class="ev-wish-big"><span class="hz">${hz(f.wish, f.wishPy)}</span> ${sayBtn(f.wish)}</p>
      <p class="small center">${pinyinHTML(f.wishPy)} — ${esc(f.wishFr)}</p>
      <button class="btn wide" data-act="ev-wish">${ms[2].done ? 'Envoyer à quelqu’un d’autre' : `${art('lettre')} Envoyer mes vœux`}</button>`)}
    ${reward}` : `
    <div class="card ev-soon">
      <p><b>${n ? `L’événement ouvrira le ${frDay(n.start)}, ${n.inDays === 1 ? 'demain' : `dans ${n.inDays} jours`}.` : 'Événement terminé.'}</b></p>
      <p class="small muted">Revenez à ce moment-là pour les missions et la récompense : ${art(av.id)} <b>${esc(av.fr)}</b>, une image de profil exclusive${ownsAvatar(av.id) ? ' (déjà obtenue)' : ''}.</p>
    </div>
    <h3 class="section-title">Les mots de la fête</h3>
    <p class="small muted">Un avant-goût : touchez un mot pour l’écouter.</p>
    ${wordsHTML(f, p, false)}`;

  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="ev-cal" aria-label="Toutes les fêtes">${icon('back')}</button>
      <div><small class="muted">Fêtes chinoises</small><h2>${esc(f.fr)} <span class="hz-inline">${hz(f.hz)}</span></h2></div>
    </div>
    <div class="card fete-card fete-${f.id} ev-banner">
      <div class="fete-lanterns" aria-hidden="true">${art(f.e)}</div>
      <p class="eyebrow">${when}</p>
      <h3><span class="hz">${hz(f.hz, f.py)}</span> ${pinyinHTML(f.py)}</h3>
      <p class="fete-wish"><span class="hz">${hz(f.wish, f.wishPy)}</span> ${sayBtn(f.wish)}<br><span class="small">${pinyinHTML(f.wishPy)} — ${esc(f.wishFr)}</span></p>
    </div>
    <div class="card ev-story">
      <h3>La fête</h3>
      <p>${frText(f.text)}</p>
      <h3>La légende</h3>
      <p class="small">${frText(f.legend)}</p>
    </div>
    ${body}`;
}

export function viewEvents() {
  return state.ev.id ? eventHTML(state.ev.id) : calendarHTML();
}

/* ---------- Actions ---------- */

const liveFete = () => { const f = currentFete(); return f && state.ev?.id === f.id ? f : null; };

export const evenementsActions = {
  'ev-open'(el) { state.tab = 'accueil'; save('tab', 'accueil'); state.lesson = null; state.fiche = null; state.rp = null; state.amis = null; state.voyage = null; state.ev = { id: el.dataset.id || null }; wrong = {}; rerender(false); window.scrollTo(0, 0); },
  'ev-cal'() { state.ev = { id: null }; rerender(false); window.scrollTo(0, 0); },
  'ev-quit'() { state.ev = null; rerender(false); },
  'ev-word'(el) {
    const f = liveFete();
    if (!f) return;
    const i = Number(el.dataset.i);
    speak(f.words[i][0]);
    const p = progOf(f);
    if (!p.heard.includes(i)) { p.heard.push(i); persist(); checkMission(f, 'mots'); rerender(); }
  },
  'ev-ans'(el) {
    const f = liveFete();
    if (!f) return;
    const qi = Number(el.dataset.q), oi = Number(el.dataset.o);
    const p = progOf(f);
    if (p.quiz.includes(qi)) return;
    if (oi === 0) { sfx('ok'); p.quiz.push(qi); persist(); checkMission(f, 'quiz'); }
    else { sfx('ko'); (wrong[qi] ||= []).push(oi); }
    rerender();
  },
  async 'ev-wish'() {
    const f = liveFete();
    if (!f) return;
    const name = profile()?.name;
    const url = location.origin + location.pathname;
    const text = `${showHz(f.wish)} (${pinyinText(f.wishPy)}) — ${f.wishFr}${name ? `\n${name}` : ''}\n🏮 J’apprends le chinois avec Zhōngwén : ${url}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast('Vœux copiés : collez-les dans un message !'); }
    } catch (e) {
      if (e?.name === 'AbortError') return; // partage annulé : la mission n'est pas validée
      toast('Partage impossible sur cet appareil.');
      return;
    }
    const p = progOf(f);
    if (!p.wish) { p.wish = true; persist(); checkMission(f, 'voeux'); rerender(); }
  },
  'ev-claim'() {
    const f = liveFete();
    if (!f || doneCount(f) < 3) return;
    const prize = claimFestival(f);
    if (!prize) return;
    firecrackers();
    prizeSheet(f.wishFr, prize);
    rerender();
  },
};
