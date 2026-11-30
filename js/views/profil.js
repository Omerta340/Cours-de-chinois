// Registre impérial : profil local (pseudo, image, grade), carte de lettré, sauvegarde de la progression.
import { WORDS } from '../data.js';
import { $, esc, icon, hz, toast, save, pinyinHTML, openSheet, closeSheet, rerender } from '../core.js';
import { isMastered, streak, today } from '../store.js';
import {
  AVATARS, avatarOf, avatarHTML, ownsAvatar, profile, register, renameProfile, equipAvatar, buyAvatar,
  levelInfo, gradeOf, nextGrade, coins, coinIcon, badgeCount, BADGES, brevetCount, sealHTML,
  openShop, setShopTab, shopHTML, xp,
  TITLES, titleOwned, currentTitle, setTitle, unlockHint,
} from '../game.js';

const dayToDate = day => new Date(day * 86400000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/* ---------- Inscription ---------- */

let regAvatar = 'panda';

export function registerCardHTML() {
  const owned = AVATARS.filter(a => ownsAvatar(a.id));
  return `
    <div class="card register-card">
      <div class="register-head">
        <span class="register-scroll" aria-hidden="true">📜</span>
        <div><p class="eyebrow">Registre impérial</p><h3>Inscrivez-vous au registre</h3></div>
      </div>
      <p class="small muted">Choisissez un nom de lettré et une image. Tout reste sur votre iPhone.</p>
      <input class="text-input" id="reg-name" type="text" maxlength="24" placeholder="Votre pseudo (ex. Petit Dragon)" autocomplete="nickname">
      <div class="register-avatars">${owned.map(a => `
        <button class="reg-av ${a.id === regAvatar ? 'on' : ''}" data-act="reg-avatar" data-id="${a.id}" aria-label="${a.fr}">${avatarHTML(a.id)}</button>`).join('')}
      </div>
      <button class="btn wide" data-act="register">${icon('check')} S’inscrire</button>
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
      <p class="small muted">Mes images :</p>
      <div class="register-avatars">${AVATARS.filter(a => ownsAvatar(a.id)).map(a => `
        <button class="reg-av ${a.id === p.avatar ? 'on' : ''}" data-act="profile-avatar" data-id="${a.id}" aria-label="${a.fr}">${avatarHTML(a.id)}</button>`).join('')}
        <button class="reg-av more" data-act="avatar-shop" aria-label="Obtenir d’autres images">${icon('play')}<small>Boutique</small></button>
      </div>

      <h3 class="section-title">Titres</h3>
      <p class="small muted">Gagnez des titres en progressant. Touchez-en un pour le porter sous votre nom.</p>
      <div class="title-list">${TITLES.map(t => titleOwned(t.id)
        ? `<button class="title-chip ${p.title === t.id ? 'on' : ''}" data-act="title-set" data-id="${t.id}"><span class="hz">${hz(t.zh)}</span> ${esc(t.fr)}</button>`
        : `<span class="title-chip locked">${esc(t.fr)} <small>${unlockHint(t.unlock)}</small></span>`).join('')}</div>
      ${p.title ? '<p class="link-row"><button class="link" data-act="title-set" data-id="">Ne porter aucun titre</button></p>' : ''}

      <h3 class="section-title">Sauvegarde</h3>
      <p class="small muted">Votre progression est enregistrée sur cet iPhone. Gardez-en une copie pour la retrouver si vous changez de téléphone ou effacez Safari.</p>
      <div class="row-center">
        <button class="btn small" data-act="backup-export">Sauvegarder ma progression</button>
        <label class="btn small ghost file-btn">Restaurer une sauvegarde<input type="file" accept="application/json,.json" data-input="import" hidden></label>
      </div>
    </div>`;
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
  'title-set'(el) { setTitle(el.dataset.id || null); openCarte(); rerender(); },
  'profile-rename'() {
    const name = $('#profile-name')?.value.trim();
    if (!name) return;
    renameProfile(name);
    openCarte();
    rerender();
    toast('Pseudo modifié.');
  },
  'profile-avatar'(el) { equipAvatar(el.dataset.id); openCarte(); rerender(); },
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
