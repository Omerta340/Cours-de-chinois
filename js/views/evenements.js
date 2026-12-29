// Événements des fêtes chinoises : le calendrier de l'année et, pendant chaque fête,
// trois missions (les mots, le quiz, les vœux) puis une enveloppe rouge avec une image exclusive.
import { FETES, feteById, currentFete, nouvelAn, nextOf, nextFete, frDate, frDay } from '../fetes.js';
import { esc, icon, hz, showHz, sayBtn, pinyinHTML, pinyinText, speak, load, save, state, rerender, toast, art } from '../core.js';
import { reward, claimFestival, festivalClaimed, avatarOf, ownsAvatar, avatarHTML, profile } from '../game.js';
import { sfx, firecrackers } from '../fx.js';
import { ouverture } from '../ouverture.js';
import { prizeSheet } from './extras.js';
import { tx } from '../i18n.js';

// Progression des missions, par fête et par année : { 'lune-2026': { heard: [], quiz: [], wish, m: {} } }
const prog = load('fetesProg', {});
const persist = () => save('fetesProg', prog);
const keyOf = f => `${f.id}-${f.year}`;
const progOf = f => prog[keyOf(f)] || (prog[keyOf(f)] = { heard: [], quiz: [], wish: false, m: {} });
let wrong = {}; // réponses fausses déjà essayées (pendant la visite)

// Texte français avec les caractères chinois mis en forme
const frText = s => esc(s).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${showHz(run)}</span>`);
const endsText = n => (n <= 0 ? tx('dernier jour !') : tx('encore {n} jour|encore {n} jours', { n: n + 1 }));
const inDaysText = d => (d === 1 ? tx('demain') : tx('dans {n} jours', { n: d }));

function missions(f, p) {
  return [
    { id: 'mots', e: 'livre', title: tx('Les mots de la fête'), sub: tx('Écoutez les {n} mots', { n: f.words.length }), n: p.heard.length, of: f.words.length },
    { id: 'quiz', e: 'question', title: tx('Le quiz de la fête'), sub: tx('Les traditions et la légende'), n: p.quiz.length, of: f.quiz.length },
    { id: 'voeux', e: 'hongbao', title: tx('Vos vœux'), sub: tx('Souhaitez la fête à un proche'), n: p.wish ? 1 : 0, of: 1 },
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

// Le grand Nouvel An : la carte reste tant qu'une porte attend (calendrier : views/nouvelan.js)
export function nouvelAnCardHTML() {
  const na = nouvelAn();
  if (!na?.ouvert) return '';
  const jour = Math.min(na.j, 14) + 8, k = jour - (load('nouvelan', {})[na.an] || []).length;
  return k > 0 ? naCarte(tx('Le grand Nouvel An · jour {k} sur {n}', { k: jour, n: 22 }), tx('Une nouvelle porte vous attend|{n} portes vous attendent', { n: k })) : '';
}
const naCarte = (petit, titre) => `
    <button class="card next-lesson week-card" data-act="na-open">
      <span class="lesson-seal"><span class="hz">${hz('福')}</span></span>
      <span class="lesson-meta"><small>${petit}</small><b>${titre}</b></span>
      <span class="go">${icon('play')}</span>
    </button>`;

export function feteCardHTML() {
  const f = currentFete();
  if (!f) {
    const n = nextFete();
    if (n && n.inDays <= 30) {
      return `<button class="fete-soon" data-act="ev-open" data-id="${n.id}">${art(n.e)} <span class="hz">${hz(n.hz)}</span> ${tx('{fete} : l’événement ouvre {quand}, avec une récompense exclusive ›', { fete: esc(n.fr), quand: inDaysText(n.inDays) })}</button>`;
    }
    return '';
  }
  const done = doneCount(f);
  const claimed = festivalClaimed(f);
  return `
    <div class="card fete-card fete-${f.id}">
      <div class="fete-lanterns" aria-hidden="true">${art(f.e)}</div>
      <p class="eyebrow">${tx('Événement en cours')} · ${endsText(f.endsIn)}</p>
      <h3><span class="hz">${hz(f.hz, f.py)}</span> ${esc(f.fr)}</h3>
      <p class="fete-wish"><span class="hz">${hz(f.wish, f.wishPy)}</span> ${sayBtn(f.wish)}<br><span class="small">${pinyinHTML(f.wishPy)} — ${esc(f.wishFr)}</span></p>
      <div class="ev-mini"><span class="bar"><i style="width:${Math.round((claimed ? 3 : done) / 3 * 100)}%"></i></span>
        <span class="small">${claimed ? tx('✓ Récompense récupérée') : `${tx('Missions')} ${done} / 3`}</span></div>
      <button class="btn" data-act="ev-open" data-id="${f.id}">${claimed ? tx('Revoir l’événement') : done ? tx('Continuer l’événement') : `${art('hongbao')} ${tx('Participer à l’événement')}`}</button>
    </div>`;
}

/* ---------- Calendrier des fêtes ---------- */

function calendarHTML() {
  const rows = FETES.map((f, i) => ({ f, i, n: nextOf(f) })).filter(x => x.n).sort((a, b) => a.n.start - b.n.start);
  const [proche] = rows;
  const owned = FETES.filter(f => ownsAvatar(f.avatar)).length;
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="ev-quit" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div><small class="muted">${tx('Culture')}</small><h2>${tx('Fêtes chinoises')} <span class="hz-inline">${hz('节日')}</span></h2></div>
    </div>
    <p class="muted">${tx('Neuf grandes fêtes rythment l’année chinoise. Pendant chacune, un événement s’ouvre ici pour quelques jours : trois missions et une image de profil exclusive à gagner.')}</p>
    <p class="small ev-count">${tx('<b>{k} / {n}</b> images de fête obtenues', { k: owned, n: FETES.length })}</p>
    ${proche ? `<div class="roue">
      <span class="roue-cadre"><img class="roue-disque" src="art/lieux/roue.webp" alt="" style="--r:${-40 * proche.i}deg"></span>
      ${rows.map(({ f, i, n }, k) => {
        const a = (i - proche.i) * Math.PI / 4.5;
        return `<button class="roue-fete ${k ? '' : 'proche'}" data-act="ev-open" data-id="${f.id}" style="--k:${k};left:${50 + 36.4 * Math.sin(a)}%;top:${50 - 36.4 * Math.cos(a)}%" title="${frDate(n.date)}">
          <span class="ev-badge fete-${f.id}" aria-hidden="true">${art(f.e)}${ownsAvatar(f.avatar) ? '<i>✓</i>' : ''}</span><b>${esc(f.fr)}</b></button>`;
      }).join('')}
      <button class="roue-moyeu" data-act="ev-open" data-id="${proche.f.id}">
        <small>${proche.n.current ? tx('Événement en cours') : tx('Prochaine fête')}</small><span class="hz">${hz(proche.f.hz)}</span><b>${frDay(proche.n.day)}</b>${proche.n.current ? '' : `<small>${inDaysText(proche.n.dayIn)}</small>`}</button>
    </div>` : ''}
    <p class="small muted center">${tx('Les dates suivent le calendrier lunaire : elles changent chaque année.')}</p>`;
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
        ${ok ? `<p class="small ok-text">✓ ${frText(q.why)}</p>` : tried.length ? `<p class="small muted">${tx('Pas tout à fait… essayez une autre réponse.')}</p>` : ''}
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
  const when = live ? `${tx('Événement en cours')} · ${endsText(live.endsIn)}`
    : n ? tx('Le {date} · événement du {debut} au {fin}', { date: frDate(n.date), debut: frDay(n.start), fin: frDay(n.end) }) : '';

  const reward = live ? `
    <div class="card ev-reward ${done === 3 && !claimed ? 'ready' : ''}">
      ${avatarHTML(av.id, { size: 'big' })}
      <div class="ev-reward-txt"><p class="eyebrow">${tx('Récompense exclusive')}</p><b>${esc(av.fr)}</b> <span class="hz">${hz(av.hz, av.py)}</span>
        <p class="small muted">${tx('Image de profil de fête, 100 pièces et 60 XP')}${ownsAvatar(av.id) && !claimed ? ` ${tx('(vous avez déjà l’image : les pièces et l’XP restent à gagner)')}` : ''}.</p></div>
      ${claimed ? `<p class="ok-text ev-claimed">${tx('✓ Récompense récupérée. Rendez-vous à la prochaine fête !')}</p>`
        : done === 3 ? `<button class="btn wide" data-act="ev-claim">${art('hongbao')} ${tx('Ouvrir l’enveloppe rouge')}</button>`
        : `<p class="small muted">${tx('Terminez les 3 missions pour ouvrir l’enveloppe rouge ({k} / 3).', { k: done })}</p>`}
    </div>` : '';

  const body = live ? `
    <h3 class="section-title">${tx('Missions')} <span class="muted small">${done} / 3</span></h3>
    ${missionCard(ms[0], wordsHTML(f, p, true))}
    ${missionCard(ms[1], quizHTML(f, p))}
    ${missionCard(ms[2], `
      <p class="ev-wish-big"><span class="hz">${hz(f.wish, f.wishPy)}</span> ${sayBtn(f.wish)}</p>
      <p class="small center">${pinyinHTML(f.wishPy)} — ${esc(f.wishFr)}</p>
      <button class="btn wide" data-act="ev-wish">${ms[2].done ? tx('Envoyer à quelqu’un d’autre') : `${art('lettre')} ${tx('Envoyer mes vœux')}`}</button>`)}
    ${reward}` : `
    <div class="card ev-soon">
      <p><b>${n ? tx('L’événement ouvrira le {date}, {quand}.', { date: frDay(n.start), quand: inDaysText(n.inDays) }) : tx('Événement terminé.')}</b></p>
      <p class="small muted">${tx('Revenez à ce moment-là pour les missions et la récompense :')} ${art(av.id)} ${tx('<b>{nom}</b>, une image de profil exclusive', { nom: esc(av.fr) })}${ownsAvatar(av.id) ? ` ${tx('(déjà obtenue)')}` : ''}.</p>
    </div>
    <h3 class="section-title">${tx('Les mots de la fête')}</h3>
    <p class="small muted">${tx('Un avant-goût : touchez un mot pour l’écouter.')}</p>
    ${wordsHTML(f, p, false)}`;

  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="ev-cal" aria-label="${tx('Toutes les fêtes')}">${icon('back')}</button>
      <div><small class="muted">${tx('Fêtes chinoises')}</small><h2>${esc(f.fr)} <span class="hz-inline">${hz(f.hz)}</span></h2></div>
    </div>
    <div class="card fete-card fete-${f.id} ev-banner">
      <div class="fete-lanterns" aria-hidden="true">${art(f.e)}</div>
      <p class="eyebrow">${when}</p>
      <h3><span class="hz">${hz(f.hz, f.py)}</span> ${pinyinHTML(f.py)}</h3>
      <p class="fete-wish"><span class="hz">${hz(f.wish, f.wishPy)}</span> ${sayBtn(f.wish)}<br><span class="small">${pinyinHTML(f.wishPy)} — ${esc(f.wishFr)}</span></p>
    </div>
    <div class="card ev-story">
      <h3>${tx('La fête')}</h3>
      <p>${frText(f.text)}</p>
      <h3>${tx('La légende')}</h3>
      <p class="small">${frText(f.legend)}</p>
    </div>
    ${f.id === 'nouvelan' ? naCarte(tx('Une porte par jour, jusqu’aux Lanternes'), tx('Le grand Nouvel An')) : ''}
    ${body}`;
}

export function viewEvents() {
  return state.ev.id ? eventHTML(state.ev.id) : calendarHTML();
}

/* ---------- Actions ---------- */

const liveFete = () => { const f = currentFete(); return f && state.ev?.id === f.id ? f : null; };

export const evenementsActions = {
  'ev-open'(el) { state.rp = null; state.hist = null; state.ev = { id: el.dataset.id || null }; state.pageTab = state.tab; wrong = {}; rerender(false); window.scrollTo(0, 0); },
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
    const text = `${showHz(f.wish)} (${pinyinText(f.wishPy)}) — ${f.wishFr}${name ? `\n${name}` : ''}\n🏮 ${tx('J’apprends le chinois avec Zhōngwén : {url}', { url })}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast(tx('Vœux copiés : collez-les dans un message !')); }
    } catch (e) {
      if (e?.name === 'AbortError') return; // partage annulé : la mission n'est pas validée
      toast(tx('Partage impossible sur cet appareil.'));
      return;
    }
    const p = progOf(f);
    if (!p.wish) { p.wish = true; persist(); checkMission(f, 'voeux'); rerender(); }
  },
  async 'ev-claim'() {
    const f = liveFete();
    if (!f || doneCount(f) < 3) return;
    const prize = claimFestival(f);
    if (!prize) return;
    await ouverture('enveloppe', prize.coins);
    firecrackers();
    prizeSheet(f.wishFr, prize);
    rerender();
  },
};
