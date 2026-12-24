// Jeu de rôle « Une journée en Chine » : on choisit ses répliques, les personnages répondent à voix haute.
import { baoFin } from '../bao-fin.js';
import { SCENES } from '../scenes.js';
import { isNew, newTag } from '../data.js';
import { esc, icon, hz, showHz, sayBtn, pinyinHTML, load, save, state, rerender, art } from '../core.js';
import { ouvreTheatre, dit, panneau, opts } from '../theatre.js';
import { reward, registerFact, countAnswer } from '../game.js';
import { sfx } from '../fx.js';
import { tx } from '../i18n.js';

const results = load('scenes', {}); // { scène: meilleur nombre d'étoiles }
const pros = load('scenesPro', {}); // { scène: true } une fois réussie sans aide (ni pinyin ni traduction)
export const scenesDone = () => Object.keys(results).length;
registerFact('scenes', scenesDone);

// Texte français avec les caractères chinois mis en forme
const frText = s => esc(s).replace(/\p{Script=Han}+/gu, run => `<span class="hz">${showHz(run)}</span>`);

// Qui joue le personnage de chaque scène (js/theatre.js, TROUPE)
const QUI = { hotel: 'accueil', hotelsoir: 'accueil', marche: 'marchand', pharmacie: 'pharmacienne', restaurant: 'serveur', taxi: 'chauffeur', vetements: 'vendeuse', the: 'mamie', gare: 'guichetiere', diner: 'wang' };

const sceneOf = id => SCENES.find(s => s.id === id);
// Ouverte si la précédente est réussie (ou si elle-même l'est déjà : une scène ajoutée plus tard ne referme rien)
const isOpen = i => i === 0 || !!results[SCENES[i - 1].id] || !!results[SCENES[i].id];
// Une scène récente, ouverte et pas encore jouée (étiquette « Nouveau » sur la tuile du jeu)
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

/* ---------- Une scène : jouée au théâtre (js/theatre.js), les réponses dans le panneau du bas ---------- */

const etoiles = r => (r.mistakes === 0 ? 3 : r.mistakes <= 2 ? 2 : 1);

function choixHTML(r, node, sc) {
  return `
    ${r.note ? `<div class="rp-note">${art('ampoule')} ${frText(r.note)}</div>` : ''}
    ${r.oops ? `<div class="rp-oops">${art('reflexion')} ${frText(r.oops)} <b>${tx('Essayez une autre réponse.')}</b></div>` : ''}
    ${r.node === 'start' && !r.tried.length ? `<p class="muted small rp-intro">${esc(sc.intro)}${r.pro ? ` <b>${tx('Sans aide : ni pinyin ni traduction. Écoutez bien !')}</b>` : ''}</p>` : ''}
    <p class="eyebrow">${tx('Votre réponse')}</p>
    <div class="rp-choices">${node.choices.map((c, k) => {
      const used = r.tried.includes(k);
      return `<button class="rp-choice ${used ? 'used' : ''}" data-act="rp-choose" data-k="${k}" ${used ? 'disabled' : ''}>
          <span class="hz">${r.pro ? hz(c.h) : hz(c.h, c.py)}</span>
          ${r.pro ? '' : `${opts.py ? `<span class="small">${pinyinHTML(c.py)}</span>` : ''}
          <span class="small muted">${esc(c.fr)}</span>`}
        </button>`;
    }).join('')}</div>
    ${!r.pro && results[sc.id] && r.node === 'start' && !r.tried.length ? `<p class="center"><button class="link small" data-act="rp-start" data-id="${sc.id}" data-pro="1">${tx('Rejouer sans aide')}</button></p>` : ''}`;
}

function finHTML(r, sc) {
  const nextScene = SCENES[SCENES.indexOf(sc) + 1];
  return `
    <div class="done rp-end">
      <h3>${r.pro ? tx('Réussie sans aide !') : tx('Scène réussie !')}</h3>
      ${starsHTML(etoiles(r))}
      <p class="small muted">${r.mistakes ? tx('{n} réponse maladroite.|{n} réponses maladroites.', { n: r.mistakes }) : tx('Aucune maladresse : parfait !')}</p>
      <div class="row-center">
        ${nextScene ? `<button class="btn" data-act="rp-start" data-id="${nextScene.id}">${icon('play')} ${tx('Scène suivante : {titre}', { titre: nextScene.title })}</button>` : ''}
        <button class="btn ghost" data-act="rp-start" data-id="${sc.id}">${icon('redo')} ${tx('Rejouer')}</button>
        <button class="btn ghost" data-act="rp-start" data-id="${sc.id}" data-pro="1">${tx('Rejouer sans aide')}</button>
      </div>
      <h4 class="rp-learn-title">${tx('Phrases à retenir')}</h4>
      <div class="rp-learn">${r.dites.map(l => `
        <div class="sentence"><div><span class="hz">${hz(l.h, l.py)}</span><br>${pinyinHTML(l.py)}<br><span class="muted small">${esc(l.fr)}</span></div>${sayBtn(l.h)}</div>`).join('')}</div>
      <button class="link" data-act="th-ferme">${tx('Toute la journée')}</button>
    </div>`;
}

export const viewRole = dayHTML;

/* ---------- Déroulement ---------- */

// Le personnage parle ; ensuite, à vous (ou la fin de la scène). gene : votre réponse l'a troublé
function ilDit(r, sc, l, gene) {
  panneau(`<p class="th-ecoute muted small center">${icon('sound')} ${esc(sc.npc.fr)} · <span class="hz">${hz(sc.npc.zh, sc.npc.py)}</span></p>`);
  dit('d', QUI[sc.id], l, () => {
    if (state.rp !== r) return;
    const node = sc.nodes[r.node];
    r.attend = !node.end;
    if (node.end) finishScene(sc);
    panneau(node.end ? finHTML(r, sc) : choixHTML(r, node, sc));
  }, { gene, aide: !r.pro });
}

function finishScene(sc) {
  const r = state.rp;
  const stars = etoiles(r);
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
  'rp-start'(el) {
    const i = SCENES.findIndex(s => s.id === el.dataset.id);
    if (i < 0) return;
    if (!isOpen(i)) { sfx('ko'); return; }
    const sc = SCENES[i], { say, note } = sc.nodes.start, r = { id: sc.id, node: 'start', tried: [], dites: [], note, oops: '', mistakes: 0, pro: el.dataset.pro === '1' && !!results[sc.id] };
    state.rp = r;
    ouvreTheatre({ lieu: sc.id, gauche: 'moi', droite: QUI[sc.id], titre: sc.title, sous: `${sc.time} · <span class="hz">${hz(sc.zh)}</span>`, aide: !r.pro,
      ferme() { if (state.rp === r) { state.rp = { id: null }; rerender(false); } },
      change() { if (r.attend) panneau(choixHTML(r, sc.nodes[r.node], sc)); } });
    ilDit(r, sc, say);
  },
  'rp-choose'(el) {
    const r = state.rp, sc = sceneOf(r.id), node = sc.nodes[r.node], c = node.choices?.[Number(el.dataset.k)];
    if (!c || node.end) return;
    countAnswer(!!c.go);
    sfx(c.go ? 'ok' : 'ko');
    if (c.go) { r.node = c.go; r.tried = []; r.oops = ''; r.note = sc.nodes[c.go].note; r.dites.push(c); }
    else { r.mistakes++; r.tried.push(Number(el.dataset.k)); r.oops = c.oops; r.note = ''; }
    r.attend = false;
    panneau('');
    // On entend sa propre réplique, puis celle du personnage
    dit('g', 'moi', [c.h, c.py, c.fr], () => { if (state.rp === r) ilDit(r, sc, c.go ? sc.nodes[c.go].say : c.reply, !c.go); }, { aide: !r.pro });
  },
};
