// Mes amis : chacun envoie son code d'ami (un lien) par message ; le code contient seulement le pseudo,
// l'image et les chiffres de progrès. Avec le serveur des amis (js/config.js), les progrès se mettent ensuite
// à jour tout seuls ; sans lui, il faut que l'ami renvoie son code (ou un encouragement, qui le contient aussi).
import { WORDS, LESSONS } from '../data.js';
import { $, esc, hz, load, save, state, rerender, toast, openSheet, closeSheet, art } from '../core.js';
import { today, streak, isMastered, isLessonDone } from '../store.js';
import { profile, avatarHTML, AVATARS, TITLES, titleOf, levelInfo, gradeOf, sealHTML, xp, badgeCount, brevetCount, unlockFacts, registerFact, refreshUnlocks, currentFrame } from '../game.js';
import { sfx } from '../fx.js';
import { syncOn, publishCard, fetchCards } from '../amis-sync.js';

export const MAX_FRIENDS = 30; // une classe entière, et un classement qui reste lisible

import { duelButtonHTML, duelsSectionHTML, duelsOn } from './duels.js';
import { openCarte } from './profil.js';
import { endroit } from './explorer.js';
import { TRESORS, POSES_GROUPES, COUCHES, tresorOf, favTresor, baoTenue, mascotteArt, mascotteValide } from '../tresors.js';
import { baoFigure } from './tresors.js';
import { poseDeBao } from './extras.js';
import { stageOf } from '../energie.js';
import { tx } from '../i18n.js';
import { gardenShare, cleanGardenView, openFriendGarden } from './jardin.js';
const friends = load('amis', []);
export const friendsList = () => friends;
const persist = () => save('amis', friends);
registerFact('friends', () => friends.length);
let sortKey = load('amisSort', 'x');
let pending = null;     // invitation reçue par lien
let confirmRemove = null;

/* ---------- Mon identifiant et mon code ---------- */

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function myId() {
  let id = load('amiId', null);
  if (!id) {
    const r = crypto.getRandomValues(new Uint8Array(8));
    id = [...r].map(x => ALPHA[x % ALPHA.length]).join('');
    save('amiId', id);
  }
  return id;
}
export const prettyId = id => `${id.slice(0, 4)}-${id.slice(4)}`;

// full : avec le jardin (pour le serveur ; le lien d'invitation reste court)
function myCard(full = false) {
  const p = profile();
  const f = unlockFacts();
  return { v: 1, i: myId(), n: p?.name || tx('Un lettré'), a: p?.avatar || 'panda', t: p?.title || null,
    x: xp(), s: streak(), w: WORDS.filter(isMastered).length, le: LESSONS.filter(l => isLessonDone(l.id)).length,
    b: brevetCount(), g: badgeCount(), j: f.garden || 0, f: f.fetes || 0, d: today(), o: favTresor(), p: poseDeBao(stageOf()), m: mascotteArt(), h: Object.values(baoTenue()).filter(Boolean), ...(full ? { jd: gardenShare() } : {}) };
}

const b64e = str => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const encode = card => b64e(JSON.stringify(card));
const appUrl = () => location.origin + location.pathname;
const myLink = () => `${appUrl()}?ami=${encode(myCard())}`;

// Les codes viennent d'autres personnes : tout est vérifié et borné
const POSES_VALIDES = ['forme', 'las', 'fatigue', 'epuise', 'dort', ...Object.values(POSES_GROUPES).flatMap(l => l.map(([id]) => id))];
// Au plus un accessoire de Bao par couche, et seulement des accessoires qui existent
function cleanTenue(h) {
  const t = {};
  for (const id of Array.isArray(h) ? h.slice(0, 8) : []) {
    const it = TRESORS.find(x => x.id === id && x.fam === 'bao');
    if (it && COUCHES.includes(it.couche) && !t[it.couche]) t[it.couche] = id;
  }
  return t;
}
function clean(o) {
  if (!o || o.v !== 1 || typeof o.i !== 'string' || !/^[A-Z2-9]{8}$/.test(o.i)) return null;
  const num = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  const name = String(o.n ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 24) || tx('Un lettré');
  return {
    i: o.i, n: name,
    a: AVATARS.some(a => a.id === o.a) ? o.a : 'panda',
    t: TITLES.some(t => t.id === o.t) ? o.t : null,
    x: num(o.x, 1e8), s: num(o.s, 1e5), w: num(o.w, 1e5), le: num(o.le, 1e3), b: num(o.b, 1e3),
    g: num(o.g, 1e3), j: num(o.j, 1e3), f: num(o.f, 1e4), d: Math.min(num(o.d, 1e7), today()),
    o: TRESORS.some(t => t.id === o.o) ? o.o : null,
    p: POSES_VALIDES.includes(o.p) ? o.p : null,
    m: mascotteValide(o.m) ? o.m : null,
    h: cleanTenue(o.h),
    jd: cleanGardenView(o.jd),
  };
}
function decode(token) {
  try { return clean(JSON.parse(b64d(token))); } catch { return null; }
}
// Accepte le lien, le message entier ou le code seul (exportée pour tests/logique.mjs)
export function findCard(text) {
  const s = String(text || '');
  const m = s.match(/[?&]ami=([A-Za-z0-9_-]+)/);
  if (m) return decode(m[1]);
  for (const tok of s.match(/[A-Za-z0-9_-]{30,}/g) || []) {
    const c = decode(tok);
    if (c) return c;
  }
  return null;
}

/* ---------- Liste ---------- */

// Chiffres comparés d'une carte à l'autre
const STATS = ['x', 's', 'w', 'le', 'b', 'g', 'j', 'f'];
const sameCard = (a, b) => STATS.every(k => a[k] === b[k]) && a.n === b.n && a.a === b.a && a.t === b.t;
const levelUps = [];
// Nouvelle carte d'un ami : on garde les anciens chiffres pour montrer ce qui a changé
function applyCard(k, card, extra = {}) {
  const old = friends[k];
  if (sameCard(card, old)) { friends[k] = { ...old, d: Math.max(old.d, card.d), jd: card.jd || old.jd, p: card.p, m: card.m, h: card.h, ...extra }; return false; }
  friends[k] = { ...card, jd: card.jd || old.jd, added: old.added, prev: Object.fromEntries(STATS.map(key => [key, old[key]])), seen: false, ...extra };
  if (lvOf(card.x) > lvOf(old.x)) levelUps.push(tx('{nom} monte au niveau {n} !', { nom: card.n, n: lvOf(card.x) }));
  return true;
}
function announceLevelUps() {
  if (!levelUps.length) return;
  toast(levelUps.length > 2 ? tx('{n} amis ont changé de niveau !', { n: levelUps.length }) : levelUps.join(' '));
  sfx('chime');
  levelUps.length = 0;
}

function addFriend(card) {
  if (card.i === myId()) return { status: 'self' };
  const k = friends.findIndex(f => f.i === card.i);
  if (k >= 0) {
    if (card.d < friends[k].d) return { status: 'old', friend: friends[k] };
    applyCard(k, card);
    persist();
    return { status: 'updated', friend: friends[k] };
  }
  if (friends.length >= MAX_FRIENDS) return { status: 'full' };
  const friend = { ...card, added: today() };
  friends.push(friend);
  persist();
  refreshUnlocks();
  return { status: 'added', friend };
}

function addMessage(r) {
  return {
    self: tx('C’est votre propre code ! Envoyez-le à vos amis, et collez ici le leur.'),
    full: tx('Votre liste est pleine ({n} amis). Retirez un ami pour en ajouter un autre.', { n: MAX_FRIENDS }),
    old: r.friend ? tx('Ce code de {nom} est plus ancien que celui que vous avez déjà.', { nom: r.friend.n }) : '',
    updated: r.friend ? (levelUps.length ? levelUps.splice(0).join(' ') : tx('Progrès de {nom} mis à jour !', { nom: r.friend.n })) : '',
    added: r.friend ? tx('{nom} fait maintenant partie de vos amis !', { nom: r.friend.n }) : '',
  }[r.status];
}

/* ---------- Mise à jour automatique (serveur des amis) ---------- */

let syncing = false;
let sync = load('amisSync', { at: 0, ok: null });
let published = load('amiPublished', '');

// Publie ma carte si elle a changé depuis la dernière fois. Elle ne part pas tant qu'on n'a ni ouvert la page Amis (visite) ni ajouté d'ami.
export async function publishMine({ force = false, keepalive = false, visite = false } = {}) {
  if (!syncOn() || !profile() || !(visite || published || friends.length)) return;
  const card = myCard(true);
  const key = JSON.stringify({ ...card, d: 0 });
  if (key === published && !force) return;
  await publishCard(card, keepalive);
  published = key;
  save('amiPublished', key);
}

// Compte supprimé : plus rien à republier avant le redémarrage de l'app
export function forgetFriends() { friends.length = 0; published = ''; }

export async function syncFriends({ force = false, visite = false } = {}) {
  if (!syncOn() || syncing) return;
  // Après une erreur, on attend une minute avant de réessayer (sauf « Actualiser »)
  if (!force && sync.ok === false && Date.now() - sync.at < 60000) return;
  syncing = true;
  let show = false;
  try {
    await publishMine({ force, visite });
    // Les cartes de mes amis : au plus une fois par minute, sauf « Actualiser »
    if (force || sync.ok !== true || Date.now() - sync.at >= 60000) {
      let changed = false;
      for (const row of (await fetchCards(friends.map(f => f.i))) || []) {
        const card = clean(row?.carte);
        const k = card && card.i === row.id ? friends.findIndex(f => f.i === card.i) : -1;
        if (k >= 0 && applyCard(k, card, { maj: row.maj, auto: true })) changed = true;
      }
      persist();
      sync = { at: Date.now(), ok: true };
      if (changed) announceLevelUps();
      show = true;
    }
  } catch (e) {
    sync = { at: Date.now(), ok: false, err: e?.message === 'secret' ? 'secret' : 'reseau' };
    show = true;
  }
  save('amisSync', sync);
  syncing = false;
  if (show && state.tab === 'profil' && state.profSec === 'amis') rerender();
}

const agoTime = t => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? tx('à l’instant') : m < 60 ? tx('il y a {n} min', { n: m }) : m < 1440 ? tx('il y a {n} h', { n: Math.round(m / 60) }) : tx('il y a {n} j', { n: Math.round(m / 1440) });
};
function syncLineHTML() {
  if (!syncOn()) return `<p class="small muted center">${tx('Pour voir les nouveaux progrès d’un ami, demandez-lui de vous renvoyer son code.')}</p>`;
  const status = syncing ? tx('Mise à jour en cours…')
    : sync.ok === false ? (sync.err === 'secret' ? tx('Votre numéro d’ami est déjà utilisé sur un autre appareil.') : tx('Pas de connexion : nouvel essai bientôt.'))
    : sync.at ? tx('Mis à jour {quand}', { quand: agoTime(sync.at) }) : tx('Bientôt mis à jour');
  return `<div class="sync-line small"><span>${art('revision')} <b>${tx('Mise à jour automatique')}</b> · ${status}</span>
    <button class="link" data-act="amis-sync">${tx('Actualiser')}</button></div>`;
}

const ago = d => { const n = today() - d; return n <= 0 ? tx('aujourd’hui') : n === 1 ? tx('hier') : tx('il y a {n} jours', { n }); };
const since = d => { const n = today() - d; return n <= 0 ? tx('ami depuis aujourd’hui') : n === 1 ? tx('ami depuis hier') : tx('ami depuis {n} jours', { n }); };
const lvOf = x => levelInfo(x).lv;
const SORTS = [['x', tx('Niveau')], ['s', tx('Série')], ['w', tx('Mots')]];
const valueOf = (c, k) => (k === 'x' ? tx('niv. {n}', { n: lvOf(c.x) }) : k === 's' ? `${art('flamme')} ${tx('{n} j', { n: c.s })}` : tx('{n} mots', { n: c.w }));

function titleLine(c) {
  const t = c.t && titleOf(c.t);
  return t ? `<span class="hz">${hz(t.zh)}</span> ${esc(t.fr)}` : esc(gradeOf(lvOf(c.x)).fr);
}

function rankingHTML() {
  const me = { ...myCard(), me: true };
  const rows = [me, ...friends].sort((a, b) => b[sortKey] - a[sortKey] || b.x - a.x);
  const medal = i => (i < 3 ? art(`medaille${i + 1}`) : `${i + 1}`);
  return `
    <div class="seg compact amis-sort">${SORTS.map(([k, label]) => `<button class="${sortKey === k ? 'on' : ''}" data-act="amis-sort" data-k="${k}">${label}</button>`).join('')}</div>
    <div class="amis-list">${rows.map((c, i) => `
      <button class="ami-row ${c.me ? 'me' : ''}" ${c.me ? 'disabled' : `data-act="amis-open" data-id="${c.i}"`}>
        <span class="ami-rank">${medal(i)}</span>
        ${avatarHTML(c.a)}
        <span class="lesson-meta"><b>${c.me ? tx('Vous') : esc(c.n)}</b><small>${titleLine(c)}${c.me ? '' : ` · <span class="muted">${ago(c.d)}</span>`}</small></span>
        <span class="ami-val">${valueOf(c, sortKey)}${!c.me && c.prev && !c.seen && lvOf(c.x) > lvOf(c.prev.x) ? `<em class="ami-up">↑ ${tx('niv. {n}', { n: lvOf(c.x) })}</em>` : !c.me && c.prev && !c.seen && c[sortKey] > c.prev[sortKey] ? '<em class="ami-up">↑</em>' : ''}</span>
      </button>`).join('')}</div>`;
}

// Le pavillon de thé : ma mascotte derrière la table, les quatre amis de tête sur les tabourets (tools/hd/lieux.js)
const pavillonHTML = () => `<div class="lieu lieu-pavillon">
    <div class="terrasse">
      <img class="vie v-l1" src="art/lieux/v-lanterne.webp" alt=""><img class="vie v-l2" src="art/lieux/v-lanterne.webp" alt="">
      <span class="rl-grue" aria-hidden="true"><b></b></span>
      ${friends.length ? '<img class="vie v-canards" src="art/hd/b/canardm-corps.webp" alt=""><img class="vie v-canards v-cane" src="art/hd/b/canardf-corps.webp" alt="">' : ''}
      <span class="ami-hote" aria-hidden="true">${baoFigure(poseDeBao(stageOf()))}</span>
      ${[...friends].sort((a, b) => b.x - a.x).slice(0, 4).map(c => `<button class="ami-assis" data-act="amis-open" data-id="${c.i}"><span class="lieu-bao">${baoFigure(c.p || 'forme', c.h || {}, c.m || 'bao', true)}</span><span class="lieu-nom"><b>${esc(c.n)}</b></span></button>`).join('')}
      <img class="v-table" src="art/lieux/v-table.webp" alt=""><img class="vie v-f4" src="art/lieux/v-vapeur.webp" alt=""><img class="vie v-f4 v-bis" src="art/lieux/v-vapeur.webp" alt="">
    </div>
    ${endroit('a-carte', `data-act="${profile() ? 'amis-carte' : 'amis-register'}" data-to="a-carte"`, tx('Ma carte d’ami'))}${endroit('a-ajout', 'data-act="amis-ajout" data-to="a-ajout"', tx('Ajouter un ami'))}${endroit('a-aide', 'data-act="amis-aide" data-to="a-aide"', tx('Comment ça marche ?'))}
  </div>`;

function carteAmiHTML() {
  const mine = myCard();
  return `
    <div class="sheet-body ami-sheet">
      <h2>${tx('Ma carte d’ami')}</h2>
      ${avatarHTML(mine.a, { size: 'big', frame: currentFrame() })}
      <p><b class="ami-me-name">${esc(mine.n)}</b><br><span class="small">${titleLine(mine)}</span>
        <br><span class="small muted">${tx('Niveau {n}', { n: lvOf(mine.x) })} · ${art('flamme')} ${tx('{n} j', { n: mine.s })} · ${tx('{n} mots', { n: mine.w })}</span></p>
      <p class="small muted">${tx('N° d’ami :')} <b class="ami-id">${prettyId(mine.i)}</b></p>
      <button class="btn wide" data-act="amis-share">${art('envoyer')} ${tx('Envoyer mon code')}</button>
      <button class="btn ghost wide" data-act="amis-copy">${tx('Copier')}</button>
    </div>`;
}

const ajoutHTML = () => `
    <div class="sheet-body ami-sheet">
      <h2>${tx('Ajouter un ami')}</h2>
      <ol class="small ami-steps"><li>${tx('Envoyez votre code à un ami.')}</li><li>${tx('Il vous envoie le sien.')}</li><li>${tx('Collez son message ci-dessous.')}</li></ol>
      <textarea class="text-input ami-input" id="ami-code" rows="3" placeholder="${tx('Collez ici le message ou le lien reçu')}" aria-label="${tx('Code d’ami')}"></textarea>
      ${navigator.clipboard?.readText ? `<button class="btn ghost wide" data-act="amis-paste">${art('coller')} ${tx('Coller')}</button>` : ''}
      <button class="btn wide" data-act="amis-add">${tx('Ajouter')}</button>
    </div>`;

const aideHTML = () => `
    <div class="sheet-body ami-sheet">
      <h2>${tx('Comment ça marche ?')}</h2>
      <p>${syncOn()
      ? tx('Ajoutez vos amis une seule fois avec leur code : ensuite, leurs progrès se mettent à jour tout seuls. Comparez-vous et encouragez-vous !')
      : tx('Ajoutez vos amis avec leur code, comparez vos progrès et encouragez-vous. Pas de compte, pas de serveur : les codes passent simplement par vos messages.')}</p>
      <p class="small muted">${syncOn() ? tx('Votre pseudo, votre image et vos chiffres de progrès sont aussi publiés en ligne, pour vos amis seulement (ils ne sont lisibles qu’avec votre numéro d’ami).') : tx('Votre code contient seulement votre pseudo, votre image et vos chiffres de progrès.')}</p>
    </div>`;

// Page des amis, affichée dans Profil › Amis
export function viewAmis() {
  if (syncOn()) setTimeout(() => syncFriends({ visite: true }), 0);
  return pavillonHTML() + (friends.length ? `
    <h3 class="section-title">${tx('Classement')} <span class="muted small">${tx('{k} / {n} amis', { k: friends.length, n: MAX_FRIENDS })}</span></h3>
    ${rankingHTML()}${duelsSectionHTML()}` : `
    <div class="card locked-panel">
      <p>${profile() ? tx('Pas encore d’amis ici. Envoyez votre code pour commencer : le premier ami ajouté fait apparaître un couple de canards mandarins dans votre jardin !') : tx('Pour avoir un code d’ami, inscrivez-vous d’abord au registre impérial avec un pseudo.')}</p>
      ${profile() ? `<button class="btn" data-act="amis-share">${art('envoyer')} ${tx('Envoyer mon code')}</button>` : `<button class="btn" data-act="amis-register">${tx('M’inscrire')}</button>`}
    </div>`) + (friends.length || sync.err === 'secret' ? syncLineHTML() : '');
}

/* ---------- Fiche d'un ami ---------- */

function compareRow(label, a, b, before) {
  const delta = before !== undefined && b > before ? ` <em class="ami-up">+${b - before}</em>` : '';
  return `<tr><th scope="row">${label}</th><td class="${a > b ? 'win' : ''}">${a}</td><td class="${b > a ? 'win' : ''}">${b}${delta}</td></tr>`;
}

function friendHTML(c) {
  const me = myCard();
  const lv = lvOf(c.x);
  const removing = confirmRemove === c.i;
  return `
    <div class="sheet-body ami-sheet">
      <div class="ami-head">${avatarHTML(c.a, { size: 'big' })}<span class="ami-bao" aria-hidden="true">${(po => baoFigure(po, c.h || {}, c.m || 'bao'))(c.p || 'forme')}</span></div>
      <h2>${esc(c.n)}</h2>
      ${c.t ? `<p class="small">${titleLine(c)}</p>` : ''}
      <div class="ami-grade">${sealHTML(gradeOf(lv).hz)}<span class="small">${esc(gradeOf(lv).fr)} · ${tx('niveau {n}', { n: lv })}</span></div>
      ${c.o ? `<div class="carte-tresor r-${tresorOf(c.o).rar}"><span class="tr-pic"><img src="art/tresors/${c.o}.webp" alt=""><i class="tr-glint" aria-hidden="true"></i></span><span><small>${tx('Son trésor exposé')}</small><b>${esc(tresorOf(c.o).fr)}</b></span></div>` : ''}
      <p class="small muted">${c.auto && c.maj ? tx('Mis à jour automatiquement {quand}', { quand: agoTime(Date.parse(c.maj)) }) : tx('Code reçu {quand}', { quand: ago(c.d) })} · ${since(c.added)}</p>
      ${c.prev ? `<p class="small ami-delta-note">${tx('En vert : ses progrès depuis la mise à jour précédente.')}</p>` : ''}
      <table class="ami-compare">
        <thead><tr><th></th><th scope="col">${tx('Vous')}</th><th scope="col">${esc(c.n)}</th></tr></thead>
        <tbody>
          ${compareRow(tx('Niveau'), lvOf(me.x), lv, c.prev && lvOf(c.prev.x))}
          ${compareRow(tx('Série (jours)'), me.s, c.s, c.prev?.s)}
          ${compareRow(tx('Mots maîtrisés'), me.w, c.w, c.prev?.w)}
          ${compareRow(tx('Unités'), me.le, c.le, c.prev?.le)}
          ${compareRow(tx('Brevets'), me.b, c.b, c.prev?.b)}
          ${compareRow(tx('Badges'), me.g, c.g, c.prev?.g)}
          ${compareRow(tx('Jardin'), me.j, c.j, c.prev?.j)}
          ${compareRow(tx('Fêtes'), me.f, c.f, c.prev?.f)}
        </tbody>
      </table>
      ${c.jd?.ids.length ? `<button class="btn ghost wide" data-act="ami-jardin" data-id="${c.i}">${art('jardin')} ${tx('Visiter son jardin')}</button>` : ''}
      ${duelButtonHTML(c)}
      <button class="btn ${duelsOn() && c.auto ? 'ghost' : ''} wide" data-act="amis-cheer" data-id="${c.i}">${art('force')} ${tx('Envoyer un encouragement')}</button>
      ${syncOn() && c.auto ? '' : `<button class="btn ghost wide" data-act="amis-ask" data-id="${c.i}">${art('revision')} ${tx('Lui demander son nouveau code')}</button>
      ${syncOn() ? `<p class="small muted">${tx('Ses progrès se mettront à jour tout seuls dès qu’il aura la dernière version de l’app.')}</p>` : ''}`}
      <button class="link danger-link" data-act="amis-remove" data-id="${c.i}">${removing ? tx('Confirmer : retirer {nom}', { nom: esc(c.n) }) : tx('Retirer de mes amis')}</button>
    </div>`;
}

function inviteHTML(c) {
  const self = c.i === myId();
  const known = friends.some(f => f.i === c.i);
  const standalone = navigator.standalone || window.matchMedia?.('(display-mode: standalone)').matches;
  return `
    <div class="sheet-body ami-sheet">
      <div class="prize-burst" aria-hidden="true">${art('amis')}</div>
      ${avatarHTML(c.a, { size: 'big' })}
      <h2>${self ? tx('C’est votre code') : `${esc(c.n)} ${known ? tx('vous renvoie son code') : tx('vous invite')}`}</h2>
      <p class="small">${titleLine(c)} · ${tx('niveau {n}', { n: lvOf(c.x) })} · ${art('flamme')} ${tx('{n} j', { n: c.s })} · ${tx('{n} mots', { n: c.w })}</p>
      ${self ? `<p class="small muted">${tx('Envoyez ce lien à vos amis : ils pourront vous ajouter.')}</p>`
        : `<button class="btn wide" data-act="amis-accept">${known ? tx('Mettre à jour ses progrès') : tx('Ajouter comme ami')}</button>
          ${standalone ? '' : `<p class="small muted ami-tip">${tx('Vous utilisez l’app installée sur l’écran d’accueil ? Elle ne voit pas les liens ouverts dans Safari : copiez ce code, puis collez-le dans l’app (Profil › Amis).')}</p>
          <button class="btn ghost wide" data-act="amis-copy-invite">${tx('Copier le code')}</button>`}`}
    </div>`;
}

// Lien reçu (?ami=…)
export function readFriendLink() {
  try {
    const raw = new URLSearchParams(location.search).get('ami');
    if (!raw) return;
    history.replaceState(null, '', appUrl());
    const card = decode(raw);
    if (!card) { setTimeout(() => toast(tx('Ce lien d’ami est incomplet ou abîmé.')), 700); return; }
    pending = { card, raw };
    setTimeout(() => openSheet(inviteHTML(card)), 700);
  } catch { /* lien invalide */ }
}

/* ---------- Partage ---------- */

async function share(text) {
  try {
    if (navigator.share) { await navigator.share({ text }); return true; }
    await navigator.clipboard.writeText(text);
    toast(tx('Copié : collez-le dans un message !'));
    return true;
  } catch (e) {
    if (e?.name !== 'AbortError') toast(tx('Partage impossible sur cet appareil.'));
    return false;
  }
}
const inviteText = () => `${tx('🤝 Ajoute-moi comme ami sur Zhōngwén, l’app pour apprendre le chinois ! Je suis {nom}.', { nom: profile()?.name || tx('un lettré') })}\n${tx('Ouvre ce lien, ou copie ce message et colle-le dans Profil › Amis :')}\n${myLink()}`;
const friendOf = id => friends.find(f => f.i === id);

export const amisActions = {
  'amis-open'(el) {
    const c = friendOf(el.dataset.id);
    if (!c) return;
    confirmRemove = null;
    openSheet(friendHTML(c));
    // Les nouveautés sont vues : la flèche du classement disparaît
    if (!c.seen) { c.seen = true; persist(); rerender(); }
  },
  'ami-jardin'(el) { openFriendGarden(friendOf(el.dataset.id)); },
  'amis-sync'() { syncFriends({ force: true }); rerender(); },
  'amis-carte'() { openSheet(carteAmiHTML()); },
  'amis-ajout'() { openSheet(ajoutHTML()); },
  'amis-aide'() { openSheet(aideHTML()); },
  'amis-register'() { openCarte('moi'); },
  'amis-share'() { if (profile()) share(inviteText()); },
  async 'amis-copy'() {
    try { await navigator.clipboard.writeText(inviteText()); toast(tx('Code copié : collez-le dans un message à votre ami.')); }
    catch { toast(tx('Copie impossible : utilisez « Envoyer mon code ».')); }
  },
  async 'amis-paste'() {
    try { const t = await navigator.clipboard.readText(); const box = $('#ami-code'); if (box) box.value = t; }
    catch { toast(tx('Collez le message dans la case (appui long › Coller).')); }
  },
  'amis-add'() {
    const box = $('#ami-code');
    const card = findCard(box?.value);
    if (!card) { sfx('ko'); toast(tx('Code non reconnu : collez le message ou le lien complet reçu de votre ami.')); return; }
    const r = addFriend(card);
    toast(addMessage(r));
    if (r.status === 'added' || r.status === 'updated') {
      sfx('chime');
      closeSheet();
      rerender();
      if (r.status === 'added') setTimeout(() => openSheet(`
        <div class="sheet-body ami-sheet">
          <div class="prize-burst" aria-hidden="true">${art('fete')}</div>
          ${avatarHTML(r.friend.a, { size: 'big' })}
          <h2>${tx('{nom} est votre ami !', { nom: esc(r.friend.n) })}</h2>
          <p class="small muted">${tx('Pour qu’il vous ajoute aussi, envoyez-lui votre code en retour.')}</p>
          ${profile() ? `<button class="btn wide" data-act="amis-share">${art('envoyer')} ${tx('Envoyer mon code')}</button>` : ''}
        </div>`), 400);
    } else sfx('ko');
  },
  'amis-accept'() {
    if (!pending) return;
    const r = addFriend(pending.card);
    toast(addMessage(r));
    if (r.status === 'added' || r.status === 'updated') {
      sfx('chime');
      pending = null;
      state.tab = 'profil';
      state.profSec = 'amis'; save('profSec', 'amis');
      closeSheet();
      rerender(false);
      window.scrollTo(0, 0);
    }
  },
  async 'amis-copy-invite'() {
    if (!pending) return;
    try { await navigator.clipboard.writeText(`${appUrl()}?ami=${pending.raw}`); toast(tx('Code copié : collez-le dans l’app, dans Profil › Amis.')); }
    catch { toast(tx('Copie impossible.')); }
  },
  'amis-sort'(el) { sortKey = el.dataset.k; save('amisSort', sortKey); rerender(); },
  'amis-cheer'(el) {
    const c = friendOf(el.dataset.id);
    if (!c) return;
    share(`${tx('加油！(jiāyóu) Courage {nom}, continue comme ça ! 💪 — {moi}', { nom: c.n, moi: profile()?.name || tx('ton ami') })}\n${tx('Mes derniers progrès sur Zhōngwén (à coller dans Profil › Amis) :')}\n${myLink()}`);
  },
  'amis-ask'(el) {
    const c = friendOf(el.dataset.id);
    if (!c) return;
    share(`${tx('Salut {nom} ! Renvoie-moi ton code d’ami Zhōngwén (Profil › Amis › Envoyer mon code) pour que je voie tes progrès. Voici les miens :', { nom: c.n })}\n${myLink()}`);
  },
  'amis-remove'(el) {
    const c = friendOf(el.dataset.id);
    if (!c) return;
    if (confirmRemove !== c.i) { confirmRemove = c.i; $('#sheet-content').innerHTML = friendHTML(c); return; }
    friends.splice(friends.indexOf(c), 1);
    persist();
    confirmRemove = null;
    closeSheet();
    toast(tx('{nom} a été retiré de vos amis.', { nom: c.n }));
    rerender();
  },
};
