// Mes amis : sans compte ni serveur. Chacun envoie son code d'ami (un lien) par message ;
// le code contient seulement le pseudo, l'image et les chiffres de progrès. Pour voir les nouveaux progrès
// d'un ami, il suffit qu'il renvoie son code (ou un encouragement, qui le contient aussi).
import { WORDS, LESSONS } from '../data.js';
import { $, esc, icon, hz, load, save, state, rerender, toast, openSheet, closeSheet, art } from '../core.js';
import { today, streak, isMastered, isLessonDone } from '../store.js';
import { profile, avatarHTML, AVATARS, TITLES, titleOf, levelInfo, gradeOf, sealHTML, xp, badgeCount, brevetCount, unlockFacts, registerFact, refreshUnlocks } from '../game.js';
import { sfx } from '../fx.js';

export const MAX_FRIENDS = 30; // une classe entière, et un classement qui reste lisible

const friends = load('amis', []);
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

function myCard() {
  const p = profile();
  const f = unlockFacts();
  return { v: 1, i: myId(), n: p?.name || 'Un lettré', a: p?.avatar || 'panda', t: p?.title || null,
    x: xp(), s: streak(), w: WORDS.filter(isMastered).length, le: LESSONS.filter(l => isLessonDone(l.id)).length,
    b: brevetCount(), g: badgeCount(), j: f.garden || 0, f: f.fetes || 0, d: today() };
}

const b64e = str => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const encode = card => b64e(JSON.stringify(card));
const appUrl = () => location.origin + location.pathname;
const myLink = () => `${appUrl()}?ami=${encode(myCard())}`;

// Les codes viennent d'autres personnes : tout est vérifié et borné
function clean(o) {
  if (!o || o.v !== 1 || typeof o.i !== 'string' || !/^[A-Z2-9]{8}$/.test(o.i)) return null;
  const num = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  const name = String(o.n ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 24) || 'Un lettré';
  return {
    i: o.i, n: name,
    a: AVATARS.some(a => a.id === o.a) ? o.a : 'panda',
    t: TITLES.some(t => t.id === o.t) ? o.t : null,
    x: num(o.x, 1e8), s: num(o.s, 1e5), w: num(o.w, 1e5), le: num(o.le, 1e3), b: num(o.b, 1e3),
    g: num(o.g, 1e3), j: num(o.j, 1e3), f: num(o.f, 1e4), d: Math.min(num(o.d, 1e7), today()),
  };
}
function decode(token) {
  try { return clean(JSON.parse(b64d(token))); } catch { return null; }
}
// Accepte le lien, le message entier ou le code seul
function findCard(text) {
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

function addFriend(card) {
  if (card.i === myId()) return { status: 'self' };
  const k = friends.findIndex(f => f.i === card.i);
  if (k >= 0) {
    if (card.d < friends[k].d) return { status: 'old', friend: friends[k] };
    friends[k] = { ...card, added: friends[k].added };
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
    self: 'C’est votre propre code ! Envoyez-le à vos amis, et collez ici le leur.',
    full: `Votre liste est pleine (${MAX_FRIENDS} amis). Retirez un ami pour en ajouter un autre.`,
    old: r.friend ? `Ce code de ${r.friend.n} est plus ancien que celui que vous avez déjà.` : '',
    updated: r.friend ? `Progrès de ${r.friend.n} mis à jour !` : '',
    added: r.friend ? `${r.friend.n} fait maintenant partie de vos amis !` : '',
  }[r.status];
}

const ago = d => { const n = today() - d; return n <= 0 ? 'aujourd’hui' : n === 1 ? 'hier' : `il y a ${n} jours`; };
const lvOf = x => levelInfo(x).lv;
const SORTS = [['x', 'Niveau'], ['s', 'Série'], ['w', 'Mots']];
const valueOf = (c, k) => (k === 'x' ? `niv. ${lvOf(c.x)}` : k === 's' ? `${art('flamme')} ${c.s} j` : `${c.w} mots`);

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
        <span class="lesson-meta"><b>${c.me ? 'Vous' : esc(c.n)}</b><small>${titleLine(c)}${c.me ? '' : ` · <span class="muted">${ago(c.d)}</span>`}</small></span>
        <span class="ami-val">${valueOf(c, sortKey)}</span>
      </button>`).join('')}</div>`;
}

export function viewAmis() {
  const p = profile();
  const mine = myCard();
  const canPaste = !!navigator.clipboard?.readText;
  return `
    <div class="lesson-head">
      <button class="ghost-x" data-act="amis-quit" aria-label="Retour">${icon('back')}</button>
      <div><small class="muted">Jouer ensemble</small><h2>Mes amis <span class="hz-inline">${hz('朋友')}</span></h2></div>
    </div>
    <p class="muted">Ajoutez vos amis avec leur code, comparez vos progrès et encouragez-vous. Pas de compte, pas de serveur : les codes passent simplement par vos messages.</p>

    <div class="card ami-me">
      <p class="eyebrow">Ma carte d’ami</p>
      ${p ? `
        <div class="ami-me-head">${avatarHTML(mine.a, { size: 'big' })}
          <div><b class="ami-me-name">${esc(p.name)}</b><br><span class="small">${titleLine(mine)}</span>
          <br><span class="small muted">Niveau ${lvOf(mine.x)} · ${art('flamme')} ${mine.s} j · ${mine.w} mots</span></div></div>
        <p class="small muted">N° d’ami : <b class="ami-id">${prettyId(mine.i)}</b></p>
        <div class="row-center">
          <button class="btn" data-act="amis-share">${art('envoyer')} Envoyer mon code</button>
          <button class="btn ghost" data-act="amis-copy">Copier</button>
        </div>
        <p class="small muted">Votre code contient seulement votre pseudo, votre image et vos chiffres de progrès.</p>`
      : `<p>Pour avoir un code d’ami, inscrivez-vous d’abord au registre impérial avec un pseudo.</p>
        <button class="btn" data-act="amis-register">M’inscrire</button>`}
    </div>

    <div class="card ami-add">
      <p class="eyebrow">Ajouter un ami</p>
      <ol class="small ami-steps"><li>Envoyez votre code à un ami.</li><li>Il vous envoie le sien.</li><li>Collez son message ci-dessous.</li></ol>
      <textarea class="text-input ami-input" id="ami-code" rows="3" placeholder="Collez ici le message ou le lien reçu" aria-label="Code d’ami"></textarea>
      <div class="row-center">
        ${canPaste ? `<button class="btn ghost" data-act="amis-paste">${art('coller')} Coller</button>` : ''}
        <button class="btn" data-act="amis-add">Ajouter</button>
      </div>
    </div>

    <h3 class="section-title">Classement <span class="muted small">${friends.length} / ${MAX_FRIENDS} amis</span></h3>
    ${friends.length ? rankingHTML() : `<div class="card ami-empty"><span aria-hidden="true">${art('amis')}</span><p>Pas encore d’amis ici. Envoyez votre code pour commencer : le premier ami ajouté fait apparaître un couple de canards mandarins dans votre jardin !</p></div>`}
    ${friends.length ? '<p class="small muted center">Pour voir les nouveaux progrès d’un ami, demandez-lui de vous renvoyer son code.</p>' : ''}`;
}

/* ---------- Fiche d'un ami ---------- */

function compareRow(label, a, b) {
  return `<tr><th scope="row">${label}</th><td class="${a > b ? 'win' : ''}">${a}</td><td class="${b > a ? 'win' : ''}">${b}</td></tr>`;
}

function friendHTML(c) {
  const me = myCard();
  const lv = lvOf(c.x);
  const removing = confirmRemove === c.i;
  return `
    <div class="sheet-body ami-sheet">
      ${avatarHTML(c.a, { size: 'big' })}
      <h2>${esc(c.n)}</h2>
      ${c.t ? `<p class="small">${titleLine(c)}</p>` : ''}
      <div class="ami-grade">${sealHTML(gradeOf(lv).hz)}<span class="small">${esc(gradeOf(lv).fr)} · niveau ${lv}</span></div>
      <p class="small muted">Code reçu ${ago(c.d)} · ami depuis ${ago(c.added).replace('il y a ', '')}</p>
      <table class="ami-compare">
        <thead><tr><th></th><th scope="col">Vous</th><th scope="col">${esc(c.n)}</th></tr></thead>
        <tbody>
          ${compareRow('Niveau', lvOf(me.x), lv)}
          ${compareRow('Série (jours)', me.s, c.s)}
          ${compareRow('Mots maîtrisés', me.w, c.w)}
          ${compareRow('Leçons', me.le, c.le)}
          ${compareRow('Brevets', me.b, c.b)}
          ${compareRow('Badges', me.g, c.g)}
          ${compareRow('Jardin', me.j, c.j)}
          ${compareRow('Fêtes', me.f, c.f)}
        </tbody>
      </table>
      <button class="btn wide" data-act="amis-cheer" data-id="${c.i}">${art('force')} Envoyer un encouragement</button>
      <button class="btn ghost wide" data-act="amis-ask" data-id="${c.i}">${art('revision')} Lui demander son nouveau code</button>
      <button class="link danger-link" data-act="amis-remove" data-id="${c.i}">${removing ? `Confirmer : retirer ${esc(c.n)}` : 'Retirer de mes amis'}</button>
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
      <h2>${self ? 'C’est votre code' : `${esc(c.n)} ${known ? 'vous renvoie son code' : 'vous invite'}`}</h2>
      <p class="small">${titleLine(c)} · niveau ${lvOf(c.x)} · ${art('flamme')} ${c.s} j · ${c.w} mots</p>
      ${self ? '<p class="small muted">Envoyez ce lien à vos amis : ils pourront vous ajouter.</p>'
        : `<button class="btn wide" data-act="amis-accept">${known ? 'Mettre à jour ses progrès' : 'Ajouter comme ami'}</button>
          ${standalone ? '' : `<p class="small muted ami-tip">Vous utilisez l’app installée sur l’écran d’accueil ? Elle ne voit pas les liens ouverts dans Safari : copiez ce code, puis collez-le dans l’app (Explorer › Mes amis).</p>
          <button class="btn ghost wide" data-act="amis-copy-invite">Copier le code</button>`}`}
    </div>`;
}

// Lien reçu (?ami=…)
export function readFriendLink() {
  try {
    const raw = new URLSearchParams(location.search).get('ami');
    if (!raw) return;
    history.replaceState(null, '', appUrl());
    const card = decode(raw);
    if (!card) { setTimeout(() => toast('Ce lien d’ami est incomplet ou abîmé.'), 700); return; }
    pending = { card, raw };
    setTimeout(() => openSheet(inviteHTML(card)), 700);
  } catch { /* lien invalide */ }
}

/* ---------- Partage ---------- */

async function share(text) {
  try {
    if (navigator.share) { await navigator.share({ text }); return true; }
    await navigator.clipboard.writeText(text);
    toast('Copié : collez-le dans un message !');
    return true;
  } catch (e) {
    if (e?.name !== 'AbortError') toast('Partage impossible sur cet appareil.');
    return false;
  }
}
const inviteText = () => `🤝 Ajoute-moi comme ami sur Zhōngwén, l’app pour apprendre le chinois ! Je suis ${profile()?.name || 'un lettré'}.\nOuvre ce lien, ou copie ce message et colle-le dans Explorer › Mes amis :\n${myLink()}`;
const friendOf = id => friends.find(f => f.i === id);

export const amisActions = {
  'amis-open'(el) {
    const c = friendOf(el.dataset.id);
    if (!c) return;
    confirmRemove = null;
    openSheet(friendHTML(c));
  },
  'amis-quit'() { state.amis = null; rerender(false); },
  'amis-register'() { state.amis = null; state.homeSec = 'jour'; save('homeSec', 'jour'); rerender(false); window.scrollTo(0, 0); },
  'amis-share'() { if (profile()) share(inviteText()); },
  async 'amis-copy'() {
    try { await navigator.clipboard.writeText(inviteText()); toast('Code copié : collez-le dans un message à votre ami.'); }
    catch { toast('Copie impossible : utilisez « Envoyer mon code ».'); }
  },
  async 'amis-paste'() {
    try { const t = await navigator.clipboard.readText(); const box = $('#ami-code'); if (box) box.value = t; }
    catch { toast('Collez le message dans la case (appui long › Coller).'); }
  },
  'amis-add'() {
    const box = $('#ami-code');
    const card = findCard(box?.value);
    if (!card) { sfx('ko'); toast('Code non reconnu : collez le message ou le lien complet reçu de votre ami.'); return; }
    const r = addFriend(card);
    toast(addMessage(r));
    if (r.status === 'added' || r.status === 'updated') {
      sfx('chime');
      if (box) box.value = '';
      rerender();
      if (r.status === 'added') setTimeout(() => openSheet(`
        <div class="sheet-body ami-sheet">
          <div class="prize-burst" aria-hidden="true">${art('fete')}</div>
          ${avatarHTML(r.friend.a, { size: 'big' })}
          <h2>${esc(r.friend.n)} est votre ami !</h2>
          <p class="small muted">Pour qu’il vous ajoute aussi, envoyez-lui votre code en retour.</p>
          ${profile() ? `<button class="btn wide" data-act="amis-share">${art('envoyer')} Envoyer mon code</button>` : ''}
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
      state.tab = 'accueil'; save('tab', 'accueil');
      state.lesson = null; state.fiche = null; state.rp = null; state.ev = null; state.voyage = null; state.amis = true;
      closeSheet();
      rerender(false);
      window.scrollTo(0, 0);
    }
  },
  async 'amis-copy-invite'() {
    if (!pending) return;
    try { await navigator.clipboard.writeText(`${appUrl()}?ami=${pending.raw}`); toast('Code copié : collez-le dans l’app, dans Explorer › Mes amis.'); }
    catch { toast('Copie impossible.'); }
  },
  'amis-sort'(el) { sortKey = el.dataset.k; save('amisSort', sortKey); rerender(); },
  'amis-cheer'(el) {
    const c = friendOf(el.dataset.id);
    if (!c) return;
    share(`加油！(jiāyóu) Courage ${c.n}, continue comme ça ! 💪 — ${profile()?.name || 'ton ami'}\nMes derniers progrès sur Zhōngwén (à coller dans Explorer › Mes amis) :\n${myLink()}`);
  },
  'amis-ask'(el) {
    const c = friendOf(el.dataset.id);
    if (!c) return;
    share(`Salut ${c.n} ! Renvoie-moi ton code d’ami Zhōngwén (Explorer › Mes amis › Envoyer mon code) pour que je voie tes progrès. Voici les miens :\n${myLink()}`);
  },
  'amis-remove'(el) {
    const c = friendOf(el.dataset.id);
    if (!c) return;
    if (confirmRemove !== c.i) { confirmRemove = c.i; $('#sheet-content').innerHTML = friendHTML(c); return; }
    friends.splice(friends.indexOf(c), 1);
    persist();
    confirmRemove = null;
    closeSheet();
    toast(`${c.n} a été retiré de vos amis.`);
    rerender();
  },
};
