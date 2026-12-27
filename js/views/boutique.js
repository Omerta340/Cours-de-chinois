// La boutique (商店) : une vraie page, ouverte par le compteur de pièces en haut de chaque écran.
// Le marchand parle chinois : il accueille, annonce les prix, et l'on peut marchander en retrouvant le prix entendu.
import {
  AVATARS, SKINS, FRAMES, OBJETS, MUSIQUES, equipMusique, currentMusique, unlockHint, coins, coinIcon, avatarHTML, avatarOf, profile, owns, purchase, buyFudai,
  equipAvatar, equipSkin, equipFrame, currentSkin, currentFrame, applySkin, itemCount, boostLeft, haggleOf, setHaggle,
  promoOfDay, wish, setWish, feedBao, countAnswer, gradeOf, levelInfo, spendCoins,
} from '../game.js';
import { GARDEN, gardenOwned, gardenReady, plantGarden, gardenHint, gardenCopies, gardenCopiable, buyGardenCopy, gardenInReserve } from './jardin.js';
import { SNACKS, energy, MAX_ENERGY } from '../energie.js';
import { $, esc, icon, hz, art, pinyinHTML, sayBtn, speak, autoSpeak, shuffle, state, rerender, openSheet, closeSheet, toast, hooks } from '../core.js';
import { energyLineHTML } from './extras.js';
import { musiqueExtrait, extraitJoue } from '../musique.js';
import { sfx, confetti } from '../fx.js';
import { ouverture } from '../ouverture.js';
import { troupier } from '../theatre.js';
import { endroit } from './explorer.js';
import { today } from '../store.js';
import { tx, isFr, lower } from '../i18n.js';

/* ---------- Catalogue ---------- */

// Seuls les articles à vendre : ce qui se débloque autrement reste dans la Collection
const KINDS = {
  snack: { rayon: 'bao', list: () => SNACKS },
  objet: { rayon: 'objets', list: () => OBJETS },
  avatar: { rayon: 'images', list: () => AVATARS.filter(a => a.price > 0 && !a.rare && !a.unlock) },
  skin: { rayon: 'couleurs', list: () => SKINS.filter(s => s.price > 0 && !s.unlock) },
  frame: { rayon: 'cadres', list: () => FRAMES.filter(f => !f.unlock) },
  garden: { rayon: 'jardin', list: () => GARDEN },
  musique: { rayon: 'musiques', list: () => MUSIQUES },
};
const RAYONS = [['bao', tx('Bao')], ['objets', tx('Objets')], ['images', tx('Images')], ['couleurs', tx('Couleurs')], ['cadres', tx('Cadres')], ['jardin', tx('Jardin')], ['musiques', tx('Musiques')]];
const itemOf = (kind, id) => KINDS[kind]?.list().find(x => x.id === id);
const keyOf = (kind, id) => `${kind}:${id}`;
const durable = kind => kind === 'avatar' || kind === 'skin' || kind === 'frame' || kind === 'garden' || kind === 'musique';
const isOwned = (kind, id) => (kind === 'garden' ? gardenOwned(id) : owns(kind, id));
const KIND_FR = { avatar: tx('Image de profil'), skin: tx('Couleur de l’app'), frame: tx('Cadre de profil'), objet: tx('Objet'), snack: tx('Pour Bao'), garden: tx('Pour le jardin'), musique: tx('Musique d’ambiance') };
// Une musique qui se gagne par un exploit et ne s'achète pas
const aGagner = (kind, it) => kind === 'musique' && !!it.unlock && !isOwned(kind, it.id);

/* ---------- Prix : promo du jour (−30 %) et marchandage (−20 %) ---------- */

const round5 = n => Math.max(5, Math.round(n / 5) * 5);
const isPromo = (kind, id) => { const p = promoOfDay(); return !!p && p.kind === kind && p.id === id; };
function priceOf(kind, item) {
  if (isPromo(kind, item.id)) return round5(item.price * 0.7);
  const h = haggleOf(keyOf(kind, item.id));
  return h > 0 ? h : item.price;
}

/* ---------- Les nombres en chinois (pour les prix) ---------- */

const D = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const DP = ['ling2', 'yi1', 'er4', 'san1', 'si4', 'wu3', 'liu4', 'qi1', 'ba1', 'jiu3'];
export function zhNumber(n) {
  const words = [];
  let w = [];
  const push = (h, p) => w.push([h, p]);
  const close = () => { if (w.length) words.push(w); w = []; };
  const digit = (d, before) => push(D[d], d === 1 && (before === '百' || before === '千') ? 'yi4' : DP[d]);
  const k = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, u = n % 10;
  if (k) { if (k === 2) push('两', 'liang3'); else digit(k, '千'); push('千', 'qian1'); close(); }
  if (h) { if (h === 2) push('两', 'liang3'); else digit(h, '百'); push('百', 'bai3'); close(); }
  else if (k && (t || u)) { push('零', 'ling2'); close(); }
  if (t) { if (!(t === 1 && !k && !h)) digit(t, '十'); push('十', 'shi2'); if (u) digit(u); close(); }
  else {
    if ((k || h) && u && !(words.length && words[words.length - 1][0][0] === '零')) push('零', 'ling2');
    if (u || (!k && !h)) digit(u);
    close();
  }
  return { hz: words.flat().map(x => x[0]).join(''), py: words.map(x => x.map(s => s[1]).join(' ')).join('|') };
}
// « 这个一百二十块。» : ce que dit le marchand
const priceLine = n => { const z = zhNumber(n); return { h: `这个${z.hz}块。`, py: `zhe4 ge5|${z.py}|kuai4.`, fr: tx('Celui-ci, c’est {n} pièces.', { n }) }; };

/* ---------- Le marchand ---------- */

const HELLO = [
  ['欢迎光临！', 'huan1 ying2|guang1 lin2!', tx('Bienvenue dans ma boutique !')],
  ['随便看看！', 'sui2 bian4|kan4 kan5!', tx('Regardez, je vous en prie !')],
  ['你想买什么？', 'ni3|xiang3|mai3|shen2 me5?', tx('Que voulez-vous acheter ?')],
  ['今天有特价！', 'jin1 tian1|you3|te4 jia4!', tx('Aujourd’hui, il y a une promotion !')],
];
const LINES = {
  haggle: ['太贵了？好吧，我给你便宜一点儿。', 'tai4 gui4|le5?|hao3 ba5,|wo3|gei3|ni3|pian2 yi5|yi4 dianr3.', tx('Trop cher ? Bon, je vous fais un petit prix.')],
  deal: ['成交！', 'cheng2 jiao1!', tx('Marché conclu !')],
  no: ['不行，不行！', 'bu4 xing2,|bu4 xing2!', tx('Ah non, pas question !')],
  thanks: ['谢谢惠顾！', 'xie4 xie5|hui4 gu4!', tx('Merci pour votre achat !')],
  promo: ['今天特价！', 'jin1 tian1|te4 jia4!', tx('Prix spécial aujourd’hui !')],
};
const marchand = () => troupier('marchand', 'scene-g'); // le même que dans le dialogue « Au marché »
const paroles = ([h, py, fr], extra = '') => `<div class="merchant-bubble">
      <span class="merchant-zh"><span class="hz">${hz(h, py)}</span>${sayBtn(h)}</span>
      <small>${pinyinHTML(py)}</small>
      <small class="muted">${esc(fr)}</small>${extra}
    </div>`;
const bubble = (l, extra) => `<div class="merchant"><span class="merchant-face" aria-hidden="true">${marchand()}</span>${paroles(l, extra)}</div>`;

/* ---------- Aperçus ---------- */

function previewHTML(kind, it, size = '') {
  if (kind === 'avatar') return avatarHTML(it.id, { size, frame: size === 'big' ? currentFrame() : '' });
  if (kind === 'frame') return avatarHTML(profile()?.avatar || 'panda', { size, frame: it.id });
  if (kind === 'skin') return `<span class="swatch ${size}" style="background:${it.color}"><span class="hz">${hz(it.hz[0])}</span></span>`;
  if (kind === 'musique') return `<span class="garden-seal music-seal ${size}"><span class="hz">${hz(it.hz)}</span></span>`;
  if (kind === 'garden') return `<span class="garden-seal ${size}"><span class="hz">${hz(it.hz)}</span></span>`;
  return `<span class="shop-art ${size}" aria-hidden="true">${art(it.art)}</span>`;
}
// La carte de lettré avec l'image ou le cadre essayé
function miniCarte(kind, it) {
  const p = profile();
  const av = kind === 'avatar' ? it.id : p?.avatar || 'panda';
  const fr = kind === 'frame' ? it.id : currentFrame();
  const gr = gradeOf(levelInfo().lv);
  return `<div class="mini-carte">${avatarHTML(av, { size: 'big', frame: fr })}
    <div><small class="muted">${tx('Sur votre carte')}</small><b>${esc(p?.name || tx('Vous'))}</b><small><span class="hz">${hz(gr.hz)}</span> ${gr.fr}</small></div></div>`;
}

const priceTag = (kind, it) => {
  const p = priceOf(kind, it);
  return `<span class="price">${p < it.price ? `<s>${it.price}</s> ` : ''}${coinIcon()} <b>${p}</b></span>`;
};

/* ---------- La page ---------- */

let rayon = ''; // '' : la boutique entière, sinon le rayon ouvert

function tileHTML(kind, it) {
  const owned = durable(kind) && isOwned(kind, it.id);
  const on = owned && ((kind === 'avatar' && profile()?.avatar === it.id) || (kind === 'skin' && currentSkin() === it.id) || (kind === 'frame' && currentFrame() === it.id) || (kind === 'musique' && currentMusique() === it.id));
  let status;
  if (on) status = `<span class="tag">${tx('Utilisé')}</span>`;
  else if (owned) status = `<span class="tag own">${kind === 'garden' ? `${tx('Planté')}${gardenCopies(it.id) > 1 ? ` ×${gardenCopies(it.id)}` : ''}` : tx('À vous')}</span>`;
  else if (aGagner(kind, it)) status = `<small class="muted">${unlockHint(it.unlock)}</small>`;
  else if (kind === 'objet' && it.max && itemCount(it.id) >= it.max) status = `<span class="tag own">${itemCount(it.id)} / ${it.max}</span>`;
  else status = priceTag(kind, it);
  const promo = isPromo(kind, it.id);
  const sub = kind === 'snack' ? tx('+{n} d’énergie', { n: it.gain }) : kind === 'objet' && it.max ? tx('Vous en avez {k} / {n}', { k: itemCount(it.id), n: it.max }) : '';
  return `
    <button class="shop-tile ${owned ? 'owned' : ''} ${on ? 'on' : ''} ${coins() < priceOf(kind, it) && !owned ? 'short' : ''} ${aGagner(kind, it) ? 'locked' : ''}" data-act="shop-item" data-kind="${kind}" data-id="${it.id}">
      ${promo ? '<span class="promo-tag hz">特价</span>' : ''}
      ${previewHTML(kind, it)}
      <b>${esc(it.fr)}</b>
      <small class="hz">${hz(it.hz)}</small>
      ${sub ? `<small class="muted">${sub}</small>` : ''}
      ${status}
    </button>`;
}

function rayonHTML() {
  const kind = Object.keys(KINDS).find(k => KINDS[k].rayon === rayon);
  const list = KINDS[kind].list();
  // À vendre d'abord, du moins cher au plus cher ; ce qu'on possède déjà passe en bas
  // (jardin : seulement ce qui est déjà débloqué ; le reste se débloque en progressant)
  const forSale = list.filter(it => !(durable(kind) && isOwned(kind, it.id)) && (kind !== 'garden' || gardenReady(it))).sort((a, b) => (a.unlock ? 1e6 : priceOf(kind, a)) - (b.unlock ? 1e6 : priceOf(kind, b)));
  const lockedGarden = kind === 'garden' ? list.filter(it => !isOwned(kind, it.id) && !gardenReady(it)).length : 0;
  const mine = list.filter(it => durable(kind) && isOwned(kind, it.id));
  const intro = {
    bao: `<p class="muted small">${tx('Bao se fatigue avec les mini-jeux, les scènes, les duels et, un peu, les séries. Offrez-lui de quoi reprendre des forces.')}</p>${energyLineHTML(true)}`,
    objets: `<p class="muted small">${tx('Des objets pour protéger votre série, gagner plus d’XP, ou tenter votre chance.')}</p>`,
    images: `<p class="muted small">${tx('Votre image sur la carte de lettré. Touchez-en une pour l’essayer.')}</p>`,
    couleurs: `<p class="muted small">${tx('La couleur de toute l’app. On peut l’essayer avant de l’acheter.')}</p>`,
    cadres: `<p class="muted small">${tx('Un cadre autour de votre image de profil.')}</p>${currentFrame() ? `<button class="link" data-act="shop-equip" data-kind="frame" data-id="">${tx('Retirer mon cadre')}</button>` : ''}`,
    musiques: `<p class="muted small">${tx('Une musique douce vous accompagne dans toute l’app, plus présente au jardin. Certaines s’achètent, d’autres se gagnent en progressant. Touchez-en une pour l’écouter.')}</p>`,
    jardin: `<p class="muted small">${tx('Les éléments du jardin du lettré que vous avez débloqués en progressant. Une fois achetés, ils y poussent pour toujours.')}</p>`,
  }[rayon];
  return `
    ${intro}
    ${forSale.length ? `<div class="shop-grid2 k-${kind}">${forSale.map(it => tileHTML(kind, it)).join('')}</div>` : lockedGarden ? `<p class="muted center">${tx('Rien à planter pour l’instant : continuez à progresser !')}</p>` : `<p class="muted center">${tx('Vous avez tout ce rayon. Bravo !')}</p>`}
    ${lockedGarden ? `<button class="slim-row" data-act="garden-open">${art('jardin')}<span><b>${tx('{n} élément à débloquer|{n} éléments à débloquer', { n: lockedGarden })}</b> · ${tx('voir les conditions dans le jardin')}</span>${icon('play')}</button>` : ''}
    ${mine.length ? `<h3 class="section-title shop-mine">${tx('Déjà à vous')} <small class="muted">${mine.length}</small></h3>
      <div class="shop-grid2 k-${kind}">${mine.map(it => tileHTML(kind, it)).join('')}</div>` : ''}`;
}

// La promotion du jour, posée sur le coussin du comptoir
function promoHTML() {
  const p = promoOfDay(), it = p && itemOf(p.kind, p.id);
  if (!it || isOwned(p.kind, p.id)) return '';
  return `<button class="promo-jour" data-act="shop-item" data-kind="${p.kind}" data-id="${p.id}" aria-label="${tx('Promo du jour · −30 %')} : ${esc(it.fr)}">${previewHTML(p.kind, it)}<span class="promo-tag">−30 %</span></button>`;
}

function wishCardHTML(row = false) {
  const w = wish();
  const it = w && itemOf(w.kind, w.id);
  if (!it || isOwned(w.kind, w.id)) return '';
  const p = priceOf(w.kind, it);
  const miss = p - coins();
  const pct = Math.min(100, Math.round((coins() / p) * 100));
  return `
    <button class="${row ? 'slim-row' : 'card'} wish-card ${miss <= 0 ? 'ready' : ''}" data-act="wish-open">
      ${previewHTML(w.kind, it)}
      <span class="wish-txt"><b>${tx('Mon envie : {nom}', { nom: esc(it.fr) })}</b>
        <small>${miss > 0 ? tx('Encore {n} pièce ({k} / {p})|Encore {n} pièces ({k} / {p})', { n: miss, k: coins(), p }) : tx('Vous pouvez l’acheter !')}</small>
        <span class="bar"><i style="width:${pct}%"></i></span></span>
      ${icon('play')}
    </button>`;
}
// Petite ligne sur l'accueil
export const wishRowHTML = () => wishCardHTML(true);
export function boostRowHTML() {
  const left = boostLeft();
  if (!left) return '';
  return `<button class="slim-row boost-row" data-act="shop-open" data-rayon="objets">${art('encens')}
    <span><b>${tx('Encens allumé')}</b> · ${tx('XP × 2 encore {n} min', { n: Math.ceil(left / 60000) })}</span>${icon('play')}</button>`;
}

const EARN = [
  [tx('Une bonne réponse'), '+1'], [tx('Une partie de la série'), '+8'], [tx('Une unité terminée'), '+30'], [tx('Un brevet'), '+60'],
  [tx('Un examen impérial'), '+150'], [tx('Un défi du jour'), '+15'], [tx('Les 3 défis du jour'), '+20'], [tx('L’objectif du jour'), '+10'],
  [tx('Un niveau de plus'), '+25'], [tx('Un badge'), '+50'], [tx('Un trophée (bronze, argent, or)'), '+20 · +50 · +100'],
  [tx('Le coffre du jour'), '10 à 40'], [tx('Un événement de fête'), '+100'], [tx('Mini-jeux, jeu de rôle, histoires'), tx('selon le score')],
];

export function viewBoutique() {
  if (rayon) return `
    <div class="lesson-head"><button class="ghost-x" data-act="shop-rayon" aria-label="${tx('Retour')}">${icon('back')}</button><div><h2>${RAYONS.find(([id]) => id === rayon)[1]}</h2></div></div>
    ${rayonHTML()}`;
  const left = boostLeft(), lanterns = itemCount('lanterne');
  // Le magasin (peint par tools/hd/lieux.js) : le marchand derrière son comptoir, un rayon par sorte d'article
  return `
    <div class="lieu lieu-boutique"><div class="marchand" aria-hidden="true">${marchand()}</div>${paroles(HELLO[today() % HELLO.length])}${promoHTML()}
      ${RAYONS.map(([id, label]) => endroit(`r-${id}`, `data-act="shop-rayon" data-id="${id}"`, label)).join('')}${endroit('r-gagner', 'data-act="shop-gagner"', tx('Gagner des pièces'))}</div>
    ${left || lanterns ? `<div class="shop-purse">
      ${left ? `<span class="small">${art('encens')} ${tx('XP × 2 encore {n} min', { n: Math.ceil(left / 60000) })}</span>` : ''}
      ${lanterns ? `<span class="small">${art('lanterne')} ${tx('{n} lanterne de série|{n} lanternes de série', { n: lanterns })}</span>` : ''}
    </div>` : ''}
    ${wishCardHTML()}`;
}

/* ---------- Fiche d'un article ---------- */

function itemSheetHTML(kind, id) {
  const it = itemOf(kind, id);
  const base = it.price;
  const p = priceOf(kind, it);
  const promo = isPromo(kind, id);
  const h = haggleOf(keyOf(kind, id));
  const owned = durable(kind) && isOwned(kind, id);
  const full = kind === 'snack' && energy() >= MAX_ENERGY - 0.5;
  const maxed = kind === 'objet' && it.max && itemCount(id) >= it.max;
  const line = promo ? [`${LINES.promo[0]}${priceLine(p).h.replace('这个', '')}`, `${LINES.promo[1]}|${zhNumber(p).py}|kuai4.`, tx('Prix spécial aujourd’hui : {n} pièces.', { n: p })] : (() => { const l = priceLine(p); return [l.h, l.py, l.fr]; })();
  const on = (kind === 'avatar' && profile()?.avatar === id) || (kind === 'skin' && currentSkin() === id) || (kind === 'frame' && currentFrame() === id) || (kind === 'musique' && currentMusique() === id);
  const isWish = wish()?.kind === kind && wish()?.id === id;
  let actions;
  if (owned && kind === 'garden') {
    // On peut en planter d'autres (sauf ce qui a une seule place possible), jusqu'à MAX_EX
    const n = gardenCopies(id);
    actions = `<p class="small ok-text">${n > 1 ? tx('Vous en avez {n}.', { n }) : tx('Il pousse déjà dans votre jardin.')}</p>
      ${gardenCopiable(id) ? `<button class="btn wide" data-act="shop-buy" data-kind="garden" data-id="${id}" ${coins() < p ? 'disabled' : ''}>${tx('En planter un de plus')} · ${coinIcon()} ${p}</button>
        ${coins() < p ? `<p class="small muted center">${tx('Il vous manque {n} pièces.', { n: p - coins() })}</p>` : ''}` : ''}
      <button class="btn ghost" data-act="garden-open">${art('jardin')} ${tx('Voir mon jardin')}</button>`;
  } else if (owned) {
    actions = on ? `<span class="tag">${tx('Utilisé')}</span>` : `<button class="btn" data-act="shop-equip" data-kind="${kind}" data-id="${id}">${icon('check')} ${tx('Utiliser')}</button>`;
  } else if (aGagner(kind, it)) {
    actions = `<p class="small muted">${tx('Elle se gagne, elle ne s’achète pas.')} ${unlockHint(it.unlock)}</p>`;
  } else if (kind === 'garden' && !gardenReady(it)) {
    actions = `<p class="small muted">${tx('Pour le débloquer : {cond}.', { cond: gardenHint(it) })}</p>`;
  } else {
    const short = coins() < p;
    actions = `
      <button class="btn wide" data-act="shop-buy" data-kind="${kind}" data-id="${id}" ${short || full || maxed ? 'disabled' : ''}>
        ${kind === 'snack' ? tx('Offrir à Bao') : kind === 'garden' ? tx('Planter') : tx('Acheter')} · ${coinIcon()} ${p}</button>
      ${short ? `<p class="small muted center">${tx('Il vous manque {n} pièces.', { n: p - coins() })}</p>` : ''}
      ${full ? `<p class="small muted center">${tx('Bao est en pleine forme : il n’a besoin de rien pour l’instant.')}</p>` : ''}
      ${maxed ? `<p class="small muted center">${tx('Vous en avez déjà {n} : c’est le maximum.', { n: it.max })}</p>` : ''}
      <div class="row-center">
        ${!promo && h === undefined ? `<button class="btn ghost" data-act="shop-haggle" data-kind="${kind}" data-id="${id}">${art('piece')} ${tx('Marchander')}</button>` : ''}
        ${kind === 'skin' ? `<button class="btn ghost" data-act="shop-try" data-id="${id}">${tx('Essayer')}</button>` : ''}
        ${durable(kind) ? `<button class="btn ghost ${isWish ? 'on' : ''}" data-act="shop-wish" data-kind="${kind}" data-id="${id}">${isWish ? tx('♥ Mon envie') : tx('♡ Mon envie')}</button>` : ''}
      </div>
      ${h === 0 ? `<p class="small muted center">${tx('Le marchand ne baissera plus son prix aujourd’hui.')}</p>` : ''}
      ${h > 0 ? `<p class="small ok-text center">${tx('Prix marchandé : {n} au lieu de {base}.', { n: h, base })}</p>` : ''}`;
  }
  return `
    <div class="sheet-body item-sheet">
      <p class="eyebrow">${KIND_FR[kind]}</p>
      ${kind === 'avatar' || kind === 'frame' ? miniCarte(kind, it) : previewHTML(kind, it, 'big')}
      <h2>${esc(it.fr)}</h2>
      <p class="item-zh"><span class="hz">${hz(it.hz, it.py)}</span> ${it.py ? pinyinHTML(it.py) : ''} ${sayBtn(it.hz)}</p>
      ${it.desc ? `<p class="small">${esc(it.desc)}</p>` : ''}
      ${kind === 'snack' ? `<p class="small">${tx('Rend <b>{effet}</b> à Bao.', { effet: it.gain >= MAX_ENERGY ? tx('toute son énergie') : tx('{n} d’énergie', { n: it.gain }) })}</p>` : ''}
      ${kind === 'garden' && gardenReady(it) && !owned ? `<p class="small">${tx('Débloqué : vous avez réussi à {cond}.', { cond: isFr ? gardenHint(it).replace(/^(\S+)/, w => ({ terminez: 'terminer', maîtrisez: 'maîtriser', reconnaissez: 'reconnaître', faites: 'faire', tracez: 'tracer', atteignez: 'atteindre', réussissez: 'réussir', encadrez: 'encadrer', obtenez: 'obtenir', essayez: 'essayer', lisez: 'lire', ajoutez: 'ajouter', plantez: 'planter' }[w] || w)) : gardenHint(it) })}</p>` : ''}
      ${kind === 'musique' ? `<button class="btn ghost" data-act="musique-extrait" data-id="${id}">${extraitJoue(id) ? tx('Arrêter l’extrait') : tx('Écouter un extrait')}</button>` : ''}
      ${owned || aGagner(kind, it) ? '' : `${bubble(line)}<p class="item-price">${priceTag(kind, it)}${promo ? ` <span class="small ok-text">${tx('promo du jour')}</span>` : ''}</p>`}
      ${actions}
    </div>`;
}

let current = null;
function openItem(kind, id, speakPrice = true) {
  const it = itemOf(kind, id);
  if (!it) return;
  current = { kind, id };
  openSheet(itemSheetHTML(kind, id));
  if (speakPrice && !(durable(kind) && isOwned(kind, id)) && !aGagner(kind, it)) {
    const p = priceOf(kind, it);
    autoSpeak(isPromo(kind, id) ? `今天特价！${zhNumber(p).hz}块。` : priceLine(p).h);
  }
}
const refreshSheet = () => { if (current && $('#sheet').classList.contains('open') && $('.item-sheet')) $('#sheet-content').innerHTML = itemSheetHTML(current.kind, current.id); };

/* ---------- Marchander ---------- */

let haggle = null;
function offerOptions(n) {
  // Chiffres inversés (95 → 59) seulement s'ils restent un vrai prix (pas 90 → 9)
  const swap = n % 10 ? Number(String(n).split('').reverse().join('')) : 0;
  const cands = [n + 5, n - 5, n + 10, n - 10, n + 20, n - 20, swap, n + 100, n - 100].filter(x => x >= 5 && x !== n);
  return shuffle([n, ...shuffle([...new Set(cands)]).slice(0, 3)]);
}
function haggleHTML() {
  const { kind, id, offer, options, picked } = haggle;
  const it = itemOf(kind, id);
  const z = zhNumber(offer);
  const say = `${z.hz}块，怎么样？`;
  const answered = picked !== null;
  const ok = picked === offer;
  const opts = options.map(n => `<button class="opt ${answered && n === offer ? 'right' : answered && n === picked ? 'wrong' : ''}" data-act="shop-haggle-pick" data-n="${n}" ${answered ? 'disabled' : ''}>
    <span>${coinIcon()} ${n}</span></button>`).join('');
  return `
    <div class="sheet-body haggle">
      <p class="eyebrow">${tx('Marchander')} · ${esc(it.fr)}</p>
      ${bubble(answered ? (ok ? LINES.deal : LINES.no) : LINES.haggle)}
      <div class="card prompt">
        <button class="play-big" data-act="say" data-say="${esc(say)}" aria-label="${tx('Écouter le marchand')}">${icon('sound')}</button>
        <span class="muted">${answered ? `<span class="hz big">${hz(say, `${z.py}|kuai4,|zen3 me5 yang4?`)}</span><br>${pinyinHTML(`${z.py}|kuai4,|zen3 me5 yang4?`)}<br><span class="small">${tx('« {n} pièces, ça vous va ? »', { n: offer })}</span>` : tx('Quel prix vous propose-t-il ?')}</span>
      </div>
      <div class="opts text">${opts}</div>
      ${answered ? `<p class="center ${ok ? 'ok-text' : ''}"><b>${ok ? tx('Vous payez {n} au lieu de {prix} !', { n: offer, prix: it.price }) : tx('Il avait dit {n}. Le prix reste {prix}.', { n: offer, prix: it.price })}</b></p>
        <button class="btn wide" data-act="shop-item" data-kind="${kind}" data-id="${id}" data-quiet="1">${tx('Retour à l’article')}</button>` : ''}
    </div>`;
}

/* ---------- Essayer une couleur ---------- */

function showTryBar(id) {
  const sk = itemOf('skin', id);
  let bar = $('#try-bar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'try-bar'; bar.className = 'try-bar'; document.body.appendChild(bar); }
  const p = priceOf('skin', sk);
  bar.innerHTML = `<span>${tx('Aperçu : <b>{nom}</b>', { nom: esc(sk.fr) })}</span>
    <button class="btn small" data-act="shop-buy" data-kind="skin" data-id="${id}" ${coins() < p ? 'disabled' : ''}>${coinIcon()} ${p}</button>
    <button class="btn small ghost" data-act="shop-try-stop">${tx('Annuler')}</button>`;
}
function stopTry() { state.trySkin = null; $('#try-bar')?.remove(); applySkin(); }

/* ---------- Ouvrir la boutique ---------- */

export function openBoutique(r, item) {
  rayon = RAYONS.some(([id]) => id === r) ? r : '';
  if (item?.kind) rayon = KINDS[item.kind].rayon;
  closeSheet();
  if (state.tab !== 'boutique') state.shopFrom = state.tab;
  state.tab = 'boutique';
  rerender(false);
  window.scrollTo(0, 0);
  if (item?.kind) setTimeout(() => openItem(item.kind, item.id), 150);
}
hooks.openShop = openBoutique;

function celebrate(kind, it) {
  sfx('coin'); confetti({ count: 50 });
  openSheet(`
    <div class="sheet-body item-sheet bought">
      ${bubble(LINES.thanks)}
      ${kind === 'avatar' || kind === 'frame' ? miniCarte(kind, it) : previewHTML(kind, it, 'big')}
      <h2>${tx('{nom} est à vous !', { nom: esc(it.fr) })}</h2>
      <p class="small muted">${kind === 'garden' ? (gardenInReserve(it.id) ? tx('Il vous attend dans la réserve du jardin : posez-le où vous voulez.') : tx('Désormais dans votre jardin du lettré, pour toujours.')) : kind === 'skin' ? tx('L’app porte maintenant cette couleur.') : kind === 'avatar' ? tx('C’est maintenant votre image de profil.') : kind === 'musique' ? tx('Elle vous accompagne maintenant dans toute l’app.') : kind === 'frame' ? tx('Votre image porte maintenant ce cadre.') : kind === 'objet' && it.id === 'lanterne' ? tx('Vous avez {n} lanterne : votre série est protégée.|Vous avez {n} lanternes : votre série est protégée.', { n: itemCount('lanterne') }) : tx('Encens allumé : XP × 2 pendant 30 minutes.')}</p>
      ${kind === 'garden' ? `<button class="btn" data-act="garden-open"${gardenInReserve(it.id) ? ' data-edit="1"' : ''}>${art('jardin')} ${gardenInReserve(it.id) ? tx('Le poser dans mon jardin') : tx('Voir mon jardin')}</button>` : `<button class="btn" data-act="sheet-close">${tx('Merci !')}</button>`}
    </div>`);
  autoSpeak(LINES.thanks[0]);
}

function fudaiSheet(prize) {
  const it = prize.item;
  const what = prize.kind === 'coins' ? `${coinIcon()} ${tx('{n} pièces', { n: prize.coins })}` : `${KIND_FR[prize.kind]} : <b>${esc(it.fr)}</b>`;
  openSheet(`
    <div class="sheet-body item-sheet fudai-prize">
      <div class="fudai-open" aria-hidden="true">${art('fudai')}</div>
      <h2><span class="hz">${hz('恭喜！')}</span> ${tx('Félicitations !')}</h2>
      ${prize.kind === 'coins' ? `<p>${tx('Vous avez déjà tout ce que contient le sac : il était rempli de pièces !')}</p>` : previewHTML(prize.kind, it, 'big')}
      <p>${what}${prize.rare ? ` <span class="tag rare-tag">${tx('rare')}</span>` : ''}</p>
      ${prize.kind !== 'coins' ? `<button class="btn" data-act="shop-equip" data-kind="${prize.kind}" data-id="${it.id}">${icon('check')} ${tx('Utiliser maintenant')}</button>` : ''}
      <button class="btn ghost" data-act="sheet-close">${tx('Merci !')}</button>
    </div>`);
}

/* ---------- Actions ---------- */

export const boutiqueActions = {
  'shop-open'(el) { openBoutique(el?.dataset?.rayon); },
  'shop-back'() { stopTryIfNeeded(); state.tab = state.shopFrom || 'accueil'; rerender(false); window.scrollTo(0, 0); },
  'shop-rayon'(el) { rayon = el.dataset.id || ''; rerender(false); window.scrollTo(0, 0); },
  'shop-gagner'() { openSheet(`<div class="sheet-list earn"><h2>${tx('Comment gagner des pièces ?')}</h2><ul>${EARN.map(([what, n]) => `<li><span>${what}</span><b>${n}</b></li>`).join('')}</ul></div>`); },
  'shop-item'(el) { openItem(el.dataset.kind, el.dataset.id, !el.dataset.quiet); },
  'wish-open'() { const w = wish(); if (w) openBoutique(null, w); },
  async 'shop-buy'(el) {
    const { kind, id } = el.dataset;
    const it = itemOf(kind, id);
    if (!it) return;
    const p = priceOf(kind, it);
    if (coins() < p) { toast(tx('Il vous manque {n} pièces.', { n: p - coins() })); return; }
    const key = keyOf(kind, id);
    if (kind === 'snack') {
      if (energy() >= MAX_ENERGY - 0.5) { toast(tx('Bao est en pleine forme : il n’a besoin de rien.')); return; }
      if (!feedBao(id, p)) return;
      if (haggleOf(key) > 0) setHaggle(key, -1);
      sfx('chime');
      toast(tx('Bao savoure {snack} : {effet} !', { snack: lower(it.fr), effet: it.gain >= MAX_ENERGY ? tx('le voilà en pleine forme') : tx('+{n} d’énergie', { n: it.gain }) }));
      closeSheet(); rerender(); return;
    }
    if (kind === 'garden') {
      const encore = gardenOwned(id);
      if ((encore ? !gardenCopiable(id) : !gardenReady(it)) || !spendCoins(p)) return;
      if (encore) buyGardenCopy(id); else plantGarden(id);
      if (haggleOf(key) > 0) setHaggle(key, -1);
      rerender();
      celebrate(kind, it);
      return;
    }
    if (kind === 'objet' && id === 'fudai') {
      const prize = buyFudai(p);
      if (!prize) return;
      if (haggleOf(key) > 0) setHaggle(key, -1);
      await ouverture('sac', prize.coins);
      sfx('chime'); confetti({ count: 70 });
      rerender();
      fudaiSheet(prize);
      return;
    }
    if (!purchase(kind, id, p)) { toast(tx('Achat impossible.')); return; }
    if (!durable(kind) && haggleOf(key) > 0) setHaggle(key, -1);
    if (kind === 'skin' && state.trySkin) { state.trySkin = null; $('#try-bar')?.remove(); }
    rerender();
    celebrate(kind, it);
  },
  'shop-equip'(el) {
    const { kind, id } = el.dataset;
    if (kind === 'avatar') equipAvatar(id);
    else if (kind === 'skin') equipSkin(id);
    else if (kind === 'frame') equipFrame(id);
    else if (kind === 'musique') equipMusique(id);
    if (kind === 'skin') { state.trySkin = null; $('#try-bar')?.remove(); }
    if ($('.fudai-prize')) closeSheet(); else refreshSheet();
    rerender();
  },
  'shop-wish'(el) {
    const { kind, id } = el.dataset;
    const w = wish();
    setWish(w?.kind === kind && w?.id === id ? null : { kind, id });
    toast(wish() ? tx('Ajouté comme « Mon envie » : l’accueil vous dira quand vous pourrez l’acheter.') : tx('Retiré de « Mon envie ».'));
    refreshSheet();
    rerender();
  },
  'shop-try'(el) {
    state.trySkin = el.dataset.id;
    document.documentElement.dataset.skin = el.dataset.id;
    closeSheet();
    showTryBar(el.dataset.id);
  },
  'shop-try-stop'() { stopTry(); },
  'musique-extrait'(el) { musiqueExtrait(el.dataset.id); refreshSheet(); },
  'shop-haggle'(el) {
    const { kind, id } = el.dataset;
    const it = itemOf(kind, id);
    const offer = round5(it.price * 0.8);
    haggle = { kind, id, offer, options: offerOptions(offer), picked: null };
    $('#sheet-content').innerHTML = haggleHTML();
    // Le marchand parle, puis annonce son nouveau prix
    speak(LINES.haggle[0]);
    setTimeout(() => { if (haggle && haggle.picked === null) speak(`${zhNumber(offer).hz}块，怎么样？`); }, 2600);
  },
  'shop-haggle-pick'(el) {
    if (!haggle || haggle.picked !== null) return;
    haggle.picked = Number(el.dataset.n);
    const ok = haggle.picked === haggle.offer;
    countAnswer(ok);
    setHaggle(keyOf(haggle.kind, haggle.id), ok ? haggle.offer : 0);
    sfx(ok ? 'ok' : 'ko');
    if (ok) confetti({ count: 30 });
    $('#sheet-content').innerHTML = haggleHTML();
    speak(ok ? LINES.deal[0] : LINES.no[0]);
    rerender();
  },
};
function stopTryIfNeeded() { if (state.trySkin) stopTry(); }
