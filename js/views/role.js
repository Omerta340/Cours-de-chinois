// Jeu de rôle « Une journée en Chine » : on choisit ses répliques, les personnages répondent à voix haute.
import { baoFin } from '../bao-fin.js';
import { SCENES } from '../scenes.js';
import { isNew, newTag } from '../data.js';
import { esc, icon, hz, showHz, sayBtn, pinyinHTML, speak, speakThen, settings, load, save, state, rerender, art, glide } from '../core.js';
import { reward, registerFact, countAnswer } from '../game.js';
import { sfx } from '../fx.js';
import { tx } from '../i18n.js';

const results = load('scenes', {}); // { scène: meilleur nombre d'étoiles }
const pros = load('scenesPro', {}); // { scène: true } une fois réussie sans aide (ni pinyin ni traduction)
export const scenesDone = () => Object.keys(results).length;
registerFact('scenes', scenesDone);

// Texte français avec les caractères chinois mis en forme
const frText = s => esc(s).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${showHz(run)}</span>`);

const sceneOf = id => SCENES.find(s => s.id === id);
// Ouverte si la précédente est réussie (ou si elle-même l'est déjà : une scène ajoutée plus tard ne referme rien)
const isOpen = i => i === 0 || !!results[SCENES[i - 1].id] || !!results[SCENES[i].id];
// Une scène récente, ouverte et pas encore jouée (étiquette « Nouveau » sur la tuile du jeu)
export const newScenes = () => SCENES.some((s, i) => isNew(s.id) && isOpen(i) && !results[s.id]);
const starsHTML = n => `<span class="rp-stars" aria-label="${tx('{n} étoile sur 3|{n} étoiles sur 3', { n })}">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}">★</i>`).join('')}</span>`;

/* ---------- La journée (liste des scènes) ---------- */

function dayHTML() {
  const done = scenesDone();
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="rp-quit" aria-label="${tx('Retour')}">${icon('back')}</button>
      <div><small class="muted">${tx('Jeu de rôle')}</small><h2>${tx('Une journée en Chine')} <span class="hz-inline">${hz('中国一日游')}</span></h2></div>
    </div>
    <p class="muted">${tx('Dix moments d’une journée à Pékin. Choisissez vos répliques : les personnages vous répondent à voix haute, et la suite dépend de vos choix.')}</p>
    <div class="rp-day">${SCENES.map((s, i) => {
      const open = isOpen(i);
      const best = results[s.id];
      return `
        <button class="rp-stop sky-${s.sky} ${open ? '' : 'locked'} ${best ? 'done' : ''}" data-act="rp-start" data-id="${s.id}" ${open ? '' : 'aria-disabled="true"'}>
          <span class="rp-time">${s.time}</span>
          <span class="rp-decor" aria-hidden="true">${art(s.decor)}</span>
          <span class="lesson-meta"><b>${s.title}${open && !best && isNew(s.id) ? newTag() : ''}</b><small><span class="hz">${hz(s.zh)}</span> · ${esc(s.npc.fr)}${pros[s.id] ? ` · ${tx('Sans aide')} ✓` : ''}</small></span>
          ${best ? starsHTML(best) : open ? `<span class="go">${icon('play')}</span>` : `<span class="rp-lock">${icon('lock')}</span>`}
        </button>`;
    }).join('')}</div>
    <p class="muted small center">${tx('{k} / {n} scènes réussies · terminez une scène pour débloquer la suivante.', { k: done, n: SCENES.length })}</p>`;
}

/* ---------- Une scène ---------- */

function lineHTML(l, i, last) {
  if (l.who === 'note') return `<div class="rp-note">${art('ampoule')} ${frText(l.text)}</div>`;
  if (l.who === 'oops') return `<div class="rp-oops">${art('reflexion')} ${frText(l.text)} <b>${tx('Essayez une autre réponse.')}</b></div>`;
  const me = l.who === 'me';
  const sc = sceneOf(state.rp.id);
  const pro = state.rp.pro;
  const showFr = me || state.rp.fr || l.reveal;
  return `
    <div class="rp-line ${me ? 'me' : 'npc'} ${l.wrong ? 'wrong' : ''} ${last ? 'fresh' : ''}">
      ${me ? '' : `<span class="rp-face" aria-hidden="true">${art(sc.npc.e)}</span>`}
      <div class="bubble">
        <div class="bubble-zh"><span class="hz">${pro ? hz(l.h) : hz(l.h, l.py)}</span>${sayBtn(l.h)}</div>
        ${pro ? '' : `<div class="small">${pinyinHTML(l.py)}</div>
        ${showFr ? `<div class="bubble-fr muted small">${esc(l.fr)}</div>`
          : `<button class="link small rp-reveal" data-act="rp-reveal" data-i="${i}">${tx('Traduire')}</button>`}`}
      </div>
    </div>`;
}

function sceneHTML() {
  const r = state.rp;
  const sc = sceneOf(r.id);
  const node = sc.nodes[r.node];
  const finished = !!node.end;
  const choices = finished ? '' : `
    <div class="rp-choices">
      <p class="eyebrow">${tx('Votre réponse')}</p>
      ${node.choices.map((c, k) => {
        const used = r.tried.includes(k);
        return `<button class="rp-choice ${used ? 'used' : ''}" data-act="rp-choose" data-k="${k}" ${used ? 'disabled' : ''}>
          <span class="hz">${r.pro ? hz(c.h) : hz(c.h, c.py)}</span>
          ${r.pro ? '' : `<span class="small">${pinyinHTML(c.py)}</span>
          <span class="small muted">${esc(c.fr)}</span>`}
        </button>`;
      }).join('')}
    </div>`;
  const stars = r.mistakes === 0 ? 3 : r.mistakes <= 2 ? 2 : 1;
  const idx = SCENES.indexOf(sc);
  const nextScene = SCENES[idx + 1];
  const end = finished ? `
    <div class="card done rp-end">
      <div class="done-emoji">${art(sc.decor)}</div>
      <h3>${r.pro ? tx('Réussie sans aide !') : tx('Scène réussie !')}</h3>
      ${starsHTML(stars)}
      <p class="small muted">${r.mistakes ? tx('{n} réponse maladroite.|{n} réponses maladroites.', { n: r.mistakes }) : tx('Aucune maladresse : parfait !')}</p>
      <h4 class="rp-learn-title">${tx('Phrases à retenir')}</h4>
      <div class="rp-learn">${r.log.filter(l => l.who === 'me' && !l.wrong).map(l => `
        <div class="sentence"><div><span class="hz">${hz(l.h, l.py)}</span><br>${pinyinHTML(l.py)}<br><span class="muted small">${esc(l.fr)}</span></div>${sayBtn(l.h)}</div>`).join('')}</div>
      <div class="row-center">
        ${nextScene ? `<button class="btn" data-act="rp-start" data-id="${nextScene.id}">${icon('play')} ${tx('Scène suivante : {titre}', { titre: nextScene.title })}</button>` : ''}
        <button class="btn ghost" data-act="rp-start" data-id="${sc.id}">${icon('redo')} ${tx('Rejouer')}</button>
        <button class="btn ghost" data-act="rp-start" data-id="${sc.id}" data-pro="1">${tx('Rejouer sans aide')}</button>
      </div>
      <button class="link" data-act="rp-day">${tx('Toute la journée')}</button>
    </div>` : '';
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="rp-day" aria-label="${tx('Retour à la journée')}">${icon('back')}</button>
      <div><small class="muted">${sc.time} · ${tx('Une journée en Chine')}</small><h2>${sc.title} <span class="hz-inline">${hz(sc.zh)}</span></h2></div>
    </div>
    <div class="rp-stage sky-${sc.sky}">
      <span class="rp-stage-decor" aria-hidden="true">${art(sc.decor)}</span>
      <span class="rp-stage-npc" aria-hidden="true">${art(sc.npc.e)}</span>
      <div class="rp-stage-text"><b><span class="hz">${hz(sc.npc.zh, sc.npc.py)}</span> ${pinyinHTML(sc.npc.py)}</b><small>${esc(sc.npc.fr)}</small></div>
      ${r.pro ? `<span class="rp-fr-toggle small rp-pro-label">${tx('Sans aide')}</span>`
        : `<label class="rp-fr-toggle small"><input type="checkbox" data-act="rp-fr" ${r.fr ? 'checked' : ''}> ${tx('Traductions')}</label>`}
    </div>
    <p class="muted small rp-intro">${esc(sc.intro)}${r.pro ? ` <b>${tx('Sans aide : ni pinyin ni traduction. Écoutez bien !')}</b>` : ''}</p>
    ${!r.pro && results[sc.id] && r.node === 'start' && !r.tried.length ? `<p class="center"><button class="link small" data-act="rp-start" data-id="${sc.id}" data-pro="1">${tx('Rejouer sans aide')}</button></p>` : ''}
    <div class="rp-chat">${r.log.map((l, i) => lineHTML(l, i, i === r.log.length - 1)).join('')}</div>
    ${choices}${end}`;
}

export function viewRole() {
  return state.rp.id ? sceneHTML() : dayHTML();
}

/* ---------- Déroulement ---------- */

function npcSays(sc, nodeId) {
  const nd = sc.nodes[nodeId];
  state.rp.node = nodeId;
  state.rp.tried = [];
  state.rp.log.push({ who: 'npc', h: nd.say[0], py: nd.say[1], fr: nd.say[2] });
  if (nd.note) state.rp.log.push({ who: 'note', text: nd.note });
}

function scrollToEnd() {
  setTimeout(() => {
    const target = document.querySelector('.rp-end') || document.querySelector('.rp-choices');
    target?.scrollIntoView({ behavior: glide(), block: target.classList.contains('rp-end') ? 'start' : 'end' });
  }, 60);
}

function finishScene(sc) {
  const r = state.rp;
  const stars = r.mistakes === 0 ? 3 : r.mistakes <= 2 ? 2 : 1;
  baoFin(stars / 3);
  const first = !results[sc.id];
  if (!results[sc.id] || stars > results[sc.id]) { results[sc.id] = stars; save('scenes', results); }
  if (r.pro && !pros[sc.id]) { pros[sc.id] = true; save('scenesPro', pros); }
  // Sans aide : 30 XP de plus
  reward('scene', { xp: 20 + stars * 15 + (first ? 20 : 0) + (r.pro ? 30 : 0) });
}

export const roleActions = {
  'rp-open'() { state.ev = null; state.hist = null; state.rp = { id: null }; state.pageTab = state.tab; rerender(false); window.scrollTo(0, 0); },
  'rp-quit'() { state.rp = null; rerender(false); },
  'rp-day'() { state.rp = { id: null }; rerender(false); window.scrollTo(0, 0); },
  'rp-start'(el) {
    const i = SCENES.findIndex(s => s.id === el.dataset.id);
    if (i < 0) return;
    if (!isOpen(i)) { sfx('ko'); return; }
    const sc = SCENES[i];
    state.rp = { id: sc.id, node: 'start', log: [], tried: [], mistakes: 0, fr: load('rpFr', false), pro: el.dataset.pro === '1' && !!results[sc.id] };
    npcSays(sc, 'start');
    rerender(false);
    window.scrollTo(0, 0);
    speak(sc.nodes.start.say[0]);
  },
  'rp-reveal'(el) { const l = state.rp.log[Number(el.dataset.i)]; if (l) l.reveal = true; rerender(); },
  'rp-fr'(el) { state.rp.fr = el.checked; save('rpFr', el.checked); rerender(); },
  'rp-choose'(el) {
    const r = state.rp;
    const sc = sceneOf(r.id);
    const node = sc.nodes[r.node];
    const c = node.choices[Number(el.dataset.k)];
    if (!c || node.end) return;
    r.log.push({ who: 'me', h: c.h, py: c.py, fr: c.fr, wrong: !c.go });
    let answer;
    countAnswer(!!c.go);
    if (c.go) {
      sfx('ok');
      npcSays(sc, c.go);
      answer = sc.nodes[c.go].say[0];
      if (sc.nodes[c.go].end) finishScene(sc);
    } else {
      sfx('ko');
      r.mistakes++;
      r.tried.push(Number(el.dataset.k));
      r.log.push({ who: 'npc', h: c.reply[0], py: c.reply[1], fr: c.reply[2] });
      r.log.push({ who: 'oops', text: c.oops });
      answer = c.reply[0];
    }
    rerender();
    scrollToEnd();
    // On entend sa propre réplique, puis celle du personnage
    if (settings.autoplay !== false) speakThen(c.h, () => speak(answer));
  },
};
