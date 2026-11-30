// Registre impérial : profil local (pseudo, image, grade), carte de lettré, sauvegarde de la progression.
import { WORDS } from '../data.js';
import { $, esc, icon, hz, toast, save, load, state, pinyinHTML, openSheet, closeSheet, rerender, art } from '../core.js';
import { isMastered, streak, today } from '../store.js';
import {
  AVATARS, avatarOf, avatarHTML, ownsAvatar, profile, register, renameProfile, equipAvatar, buyAvatar,
  levelInfo, gradeOf, nextGrade, coins, coinIcon, badgeCount, BADGES, brevetCount, sealHTML,
  openShop, setShopTab, shopHTML, xp,
  TITLES, titleOwned, currentTitle, setTitle, unlockHint,
  SKINS, ownsSkin, currentSkin, equipSkin, hasBadge,
} from '../game.js';
import { GARDEN } from './jardin.js';
import { FETES } from '../fetes.js';
import { accountSectionHTML, openLinkSheet } from './compte.js';
import { myId, prettyId } from './amis.js';
import { evenementsActions } from './evenements.js';

const dayToDate = day => new Date(day * 86400000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/* ---------- Inscription ---------- */

let regAvatar = 'panda';

export function registerCardHTML() {
  const owned = AVATARS.filter(a => ownsAvatar(a.id));
  return `
    <div class="card register-card">
      <div class="register-head">
        <span class="register-scroll" aria-hidden="true">${art('rouleau')}</span>
        <div><p class="eyebrow">Registre impérial</p><h3>Inscrivez-vous au registre</h3></div>
      </div>
      <p class="small muted">Choisissez un nom de lettré et une image. Tout reste sur votre iPhone.</p>
      <input class="text-input" id="reg-name" type="text" maxlength="24" placeholder="Votre pseudo (ex. Petit Dragon)" autocomplete="nickname">
      <div class="register-avatars">${owned.map(a => `
        <button class="reg-av ${a.id === regAvatar ? 'on' : ''}" data-act="reg-avatar" data-id="${a.id}" aria-label="${a.fr}">${avatarHTML(a.id)}</button>`).join('')}
      </div>
      <button class="btn wide" data-act="register">${icon('check')} S’inscrire</button>
      <p class="center small"><button class="link" data-act="acct-open-link">Déjà un compte sur un autre appareil ? Le retrouver ici</button></p>
    </div>`;
}

/* ---------- Carte de profil (accueil) ---------- */

export function profileCardHTML() {
  const p = profile();
  if (!p) return registerCardHTML() + actionChips();
  const { lv, into, need } = levelInfo();
  const gr = gradeOf(lv);
  const nx = nextGrade(lv);
  return `
    <div class="card profile-card">
      <button class="profile-avatar" data-act="open-carte" aria-label="Ma carte de lettré">${avatarHTML(p.avatar, { grade: true })}</button>
      <div class="profile-info">
        <div class="profile-top"><b class="profile-name">${esc(p.name)}</b><span class="lv">Niv. ${lv}</span></div>
        ${currentTitle() ? `<div class="profile-title small">${hz(currentTitle().zh)} ${esc(currentTitle().fr)}</div>` : ''}
        <div class="profile-grade small"><span class="hz">${hz(gr.hz)}</span> ${gr.fr}</div>
        <div class="xp-bar"><i style="width:${Math.round((into / need) * 100)}%"></i></div>
        <div class="profile-sub small muted"><span>${into} / ${need} XP</span>${nx ? `<span>${nx.fr} au niv. ${nx.lv}</span>` : ''}</div>
      </div>
    </div>
    ${actionChips()}`;
}

function actionChips() {
  return `
    <div class="profile-actions">
      <button class="chip" data-act="open-badges"><span class="hz">章</span> Badges <small>${badgeCount()}/${BADGES.length}</small></button>
      <button class="chip" data-act="open-shop" aria-label="Boutique">${coinIcon()} ${coins()}</button>
      <button class="chip" data-act="open-grades"><span class="hz">科</span> Grades</button>
    </div>`;
}

/* ---------- Carte de lettré ---------- */

function carteHTML() {
  const p = profile();
  const { lv } = levelInfo();
  const gr = gradeOf(lv);
  const mastered = WORDS.filter(isMastered).length;
  return `
    <div class="sheet-list">
      <div class="carte">
        <p class="carte-title"><span class="hz">士人名册</span> · Registre des lettrés</p>
        <div class="carte-main">
          ${avatarHTML(p.avatar, { size: 'big', grade: true })}
          <div>
            <h2 class="carte-name">${esc(p.name)}</h2>
            <p class="carte-grade"><span class="hz">${hz(gr.hz, gr.py)}</span> ${gr.fr} · niveau ${lv}</p>
            ${currentTitle() ? `<p class="carte-sub"><span class="hz">${hz(currentTitle().zh)}</span> ${esc(currentTitle().fr)}</p>` : ''}
            <p class="small muted">${pinyinHTML(gr.py)} — ${gr.desc}</p>
            <p class="small muted">Inscrit le ${dayToDate(p.since)}</p>
          </div>
        </div>
        <div class="carte-stats">
          <div><b>${xp()}</b><span>XP</span></div>
          <div><b>${mastered}</b><span>mots maîtrisés</span></div>
          <div><b>${brevetCount()}</b><span>brevets</span></div>
          <div><b>${badgeCount()}</b><span>badges</span></div>
          <div><b>${streak()}</b><span>jours de série</span></div>
        </div>
        <span class="carte-seal" aria-hidden="true">${sealHTML('学士')}</span>
      </div>

      <h3 class="section-title">Mon profil</h3>
      <div class="carte-edit">
        <input class="text-input" id="profile-name" type="text" maxlength="24" value="${esc(p.name)}" aria-label="Pseudo">
        <button class="btn small" data-act="profile-rename">Renommer</button>
      </div>
      ${collectionHTML(p)}

      <h3 class="section-title">Mes amis</h3>
      ${friendsSectionHTML()}

      <h3 class="section-title">Mon compte</h3>
      ${accountSectionHTML()}

      <h3 class="section-title">Sauvegarde</h3>
      <p class="small muted">Votre progression est enregistrée sur cet iPhone. Gardez-en une copie pour la retrouver si vous changez de téléphone ou effacez Safari.</p>
      <div class="row-center">
        <button class="btn small" data-act="backup-export">Sauvegarder ma progression</button>
        <label class="btn small ghost file-btn">Restaurer une sauvegarde<input type="file" accept="application/json,.json" data-input="import" hidden></label>
      </div>
    </div>`;
}

/* ---------- Mes amis : raccourci vers la page des amis ---------- */

function friendsSectionHTML() {
  const n = load('amis', []).length;
  return `
    <div class="card acct">
      <div class="acct-head">
        <span class="acct-ic" aria-hidden="true">${art('amis')}</span>
        <div><b>${n ? `${n} ami${n > 1 ? 's' : ''}` : 'Aucun ami pour l’instant'}</b><br><small class="muted">N° d’ami : <b class="ami-id">${prettyId(myId())}</b></small></div>
      </div>
      <div class="acct-actions"><button class="btn" data-act="coll-amis">Voir mes amis</button></div>
    </div>`;
}

/* ---------- Ma collection : tout ce qui a été débloqué, pour personnaliser son espace ---------- */

let collTab = 'images';

function lockText(item) {
  if (item.unlock) return unlockHint(item.unlock);
  if (item.rare === 'coffre') return `${art('cadeau')} Coffre du jour`;
  if (item.rare === 'fete') return `${art('lanterne')} Pendant une fête`;
  return `${coinIcon()} ${item.price} · boutique`;
}

function collectionHTML(p) {
  const planted = load('garden', {});
  const festivals = Object.keys((load('game', {}).festivals) || {}).length;
  const ownedFetes = FETES.filter(f => ownsAvatar(f.avatar)).length;
  const tabs = [
    ['images', 'Images', AVATARS.filter(a => ownsAvatar(a.id)).length, AVATARS.length],
    ['couleurs', 'Couleurs', SKINS.filter(s => ownsSkin(s.id)).length, SKINS.length],
    ['titres', 'Titres', TITLES.filter(t => titleOwned(t.id)).length, TITLES.length],
    ['badges', 'Badges', badgeCount(), BADGES.length],
    ['jardin', 'Jardin', GARDEN.filter(e => planted[e.id]).length, GARDEN.length],
    ['fetes', 'Fêtes', ownedFetes, FETES.length],
  ];
  let body = '';
  if (collTab === 'images') {
    body = `<p class="small muted">Touchez une image pour la porter.</p>
      <div class="coll-grid">${AVATARS.map(a => ownsAvatar(a.id)
        ? `<button class="coll-item ${a.id === p.avatar ? 'on' : ''}" data-act="profile-avatar" data-id="${a.id}">${avatarHTML(a.id)}<small>${esc(a.fr)}</small></button>`
        : `<div class="coll-item locked">${avatarHTML(a.id)}<small>${esc(a.fr)}</small><em>${lockText(a)}</em></div>`).join('')}</div>
      <button class="btn small ghost" data-act="avatar-shop">${coinIcon()} Ouvrir la boutique</button>`;
  } else if (collTab === 'couleurs') {
    body = `<p class="small muted">La couleur de toute l’app.</p>
      <div class="coll-grid colors">${SKINS.map(s => ownsSkin(s.id)
        ? `<button class="coll-item ${currentSkin() === s.id ? 'on' : ''}" data-act="coll-skin" data-id="${s.id}"><span class="swatch" style="background:${s.color}"><span class="hz">${hz(s.hz[0])}</span></span><small>${esc(s.fr)}</small></button>`
        : `<div class="coll-item locked"><span class="swatch" style="background:${s.color}"><span class="hz">${hz(s.hz[0])}</span></span><small>${esc(s.fr)}</small><em>${lockText(s)}</em></div>`).join('')}</div>`;
  } else if (collTab === 'titres') {
    body = `<p class="small muted">Touchez un titre pour le porter sous votre nom.</p>
      <div class="title-list">${TITLES.map(t => titleOwned(t.id)
        ? `<button class="title-chip ${p.title === t.id ? 'on' : ''}" data-act="title-set" data-id="${t.id}"><span class="hz">${hz(t.zh)}</span> ${esc(t.fr)}</button>`
        : `<span class="title-chip locked">${esc(t.fr)} <small>${unlockHint(t.unlock)}</small></span>`).join('')}</div>
      ${p.title ? '<p class="link-row"><button class="link" data-act="title-set" data-id="">Ne porter aucun titre</button></p>' : ''}`;
  } else if (collTab === 'badges') {
    body = `<div class="badge-grid">${BADGES.map(([id, ch, name, cond]) => `
      <div class="badge ${hasBadge(id) ? 'got' : ''}">${sealHTML(ch, 'round')}<b>${name}</b><small>${cond}</small></div>`).join('')}</div>`;
  } else if (collTab === 'jardin') {
    body = `<div class="coll-list">${GARDEN.map(e => planted[e.id]
      ? `<div class="coll-row"><span class="hz">${hz(e.hz, e.py)}</span><span><b>${esc(e.fr)}</b><br><small>${pinyinHTML(e.py)}</small></span></div>`
      : `<div class="coll-row locked"><span class="garden-q">?</span><span><b>${esc(e.fr)}</b></span></div>`).join('')}</div>
      <button class="btn small" data-act="garden-open">Voir mon jardin</button>`;
  } else {
    body = `<p class="small muted">${festivals} événement${festivals > 1 ? 's' : ''} de fête terminé${festivals > 1 ? 's' : ''}.</p>
      <div class="coll-grid">${FETES.map(f => `
        <div class="coll-item ${ownsAvatar(f.avatar) ? '' : 'locked'}">${avatarHTML(f.avatar)}<small>${esc(f.fr)}</small>${ownsAvatar(f.avatar) ? '' : '<em>Pendant la fête</em>'}</div>`).join('')}</div>
      <button class="btn small" data-act="coll-fetes">${art('lanterne')} Calendrier des fêtes</button>`;
  }
  return `
    <h3 class="section-title">Ma collection</h3>
    <div class="coll" id="collection">
      <div class="coll-tabs" role="tablist">${tabs.map(([id, label, n, total]) => `
        <button class="${collTab === id ? 'on' : ''}" role="tab" aria-selected="${collTab === id}" data-act="coll-tab" data-id="${id}">${label}<small>${n}/${total}</small></button>`).join('')}</div>
      <div class="coll-body">${body}</div>
    </div>`;
}

// Redessine la fiche sans remonter en haut
function refreshCarte() {
  const panel = $('.sheet-panel');
  const y = panel ? panel.scrollTop : 0;
  $('#sheet-content').innerHTML = carteHTML();
  if (panel) panel.scrollTop = y;
}

export function openCarte() {
  if (!profile()) { closeSheet(); rerender(); toast('Inscrivez-vous d’abord au registre (en haut de l’accueil).'); return; }
  openSheet(carteHTML());
}

/* ---------- Sauvegarde / restauration ---------- */

async function exportBackup() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith('zhongwen_')) data[k] = localStorage.getItem(k);
  }
  save('lastBackup', today());
  const json = JSON.stringify({ app: 'zhongwen', version: 1, date: new Date().toISOString(), data });
  const name = `zhongwen-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([json], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Sauvegarde Zhōngwén' });
      return;
    }
  } catch (err) { if (err?.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('Sauvegarde téléchargée.');
}

export function importBackup(input) {
  const f = input.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (obj.app !== 'zhongwen' || !obj.data) throw new Error('format');
      if (!confirm('Remplacer la progression actuelle par cette sauvegarde ?')) return;
      Object.keys(localStorage).filter(k => k.startsWith('zhongwen_')).forEach(k => localStorage.removeItem(k));
      Object.entries(obj.data).forEach(([k, v]) => { if (k.startsWith('zhongwen_')) localStorage.setItem(k, v); });
      location.reload();
    } catch {
      toast('Ce fichier n’est pas une sauvegarde valide de l’app.');
    }
  };
  reader.readAsText(f);
}

/* ---------- Actions ---------- */

export const profilActions = {
  'reg-avatar'(el) {
    regAvatar = el.dataset.id;
    document.querySelectorAll('.register-card .reg-av').forEach(b => b.classList.toggle('on', b === el));
  },
  register() {
    const name = $('#reg-name')?.value.trim();
    if (!name) { toast('Choisissez un pseudo.'); $('#reg-name')?.focus(); return; }
    register(name, regAvatar);
    rerender();
    toast(`Bienvenue au registre impérial, ${name} !`);
  },
  'open-carte'() { openCarte(); },
  'title-set'(el) { setTitle(el.dataset.id || null); refreshCarte(); rerender(); },
  'coll-tab'(el) { collTab = el.dataset.id; refreshCarte(); },
  'coll-skin'(el) { equipSkin(el.dataset.id); refreshCarte(); rerender(); },
  'coll-fetes'() { closeSheet(); evenementsActions['ev-open']({ dataset: {} }); },
  'coll-amis'() {
    closeSheet();
    state.tab = 'accueil'; save('tab', 'accueil');
    state.lesson = null; state.fiche = null; state.rp = null; state.ev = null; state.voyage = null; state.amis = true;
    rerender(false);
    window.scrollTo(0, 0);
  },
  'acct-open-link'() { openLinkSheet(); },
  'profile-rename'() {
    const name = $('#profile-name')?.value.trim();
    if (!name) return;
    renameProfile(name);
    refreshCarte();
    rerender();
    toast('Pseudo modifié.');
  },
  'profile-avatar'(el) { equipAvatar(el.dataset.id); refreshCarte(); rerender(); },
  'avatar-shop'() { setShopTab('avatars'); openShop(); },
  'shop-tab'(el) { setShopTab(el.dataset.id); $('#sheet-content').innerHTML = shopHTML(); },
  'avatar-buy'(el) {
    if (!buyAvatar(el.dataset.id)) { toast('Pas assez de pièces… gagnez de l’expérience !'); return; }
    $('#sheet-content').innerHTML = shopHTML();
    rerender();
    toast(`Nouvelle image : ${avatarOf(el.dataset.id).fr} !`);
  },
  'avatar-equip'(el) { equipAvatar(el.dataset.id); $('#sheet-content').innerHTML = shopHTML(); rerender(); },
  'backup-export'() { exportBackup(); },
};
