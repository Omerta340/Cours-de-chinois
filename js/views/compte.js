// Mon compte, sans serveur : un mot de passe (modifiable) protège une « clé de liaison » chiffrée.
// Pour retrouver sa progression sur un autre appareil, on y colle la clé et on tape le mot de passe.
// Le chiffrement (AES-GCM, clé dérivée du mot de passe par PBKDF2) se fait sur l'appareil : rien ne part sur Internet.
import { $, esc, icon, load, save, toast, openSheet, art } from '../core.js';
import { today } from '../store.js';
import { profile, levelInfo } from '../game.js';
import { myId, prettyId } from './amis.js';

const ITER = 150000;
const MIN = 6;
const te = new TextEncoder(), td = new TextDecoder();
const b64 = bytes => btoa(String.fromCharCode(...bytes));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64url = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64url = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const rand = n => crypto.getRandomValues(new Uint8Array(n));

const account = () => load('compte', null);
let mode = null;      // formulaire ouvert : create, key, change, forgot, link
let lastKey = null;   // dernière clé créée (pour la partager)

async function baseKey(password) {
  return crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
}
async function hashPassword(password, salt) {
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, await baseKey(password), 256);
  return b64(new Uint8Array(bits));
}
async function aesKey(password, salt) {
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, await baseKey(password), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function checkPassword(password) {
  const a = account();
  return !!a && (await hashPassword(password, unb64(a.salt))) === a.hash;
}
async function setPassword(password) {
  const salt = rand(16);
  const a = account() || { id: myId(), created: today() };
  save('compte', { ...a, salt: b64(salt), hash: await hashPassword(password, salt), changed: today() });
}

// Compression (si l'appareil sait le faire) : les clés sont bien plus courtes
async function squeeze(bytes, how) {
  if (typeof CompressionStream === 'undefined') return null;
  const stream = new Blob([bytes]).stream().pipeThrough(how === 'in' ? new CompressionStream('gzip') : new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function makeKey(password) {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith('zhongwen_')) data[k] = localStorage.getItem(k);
  }
  const p = profile();
  const plain = te.encode(JSON.stringify({ app: 'zhongwen', v: 1, id: account().id, name: p?.name || '', lv: levelInfo().lv, date: new Date().toISOString(), data }));
  const zipped = await squeeze(plain, 'in');
  const body = zipped || plain;
  const salt = rand(16), iv = rand(12);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(password, salt), body));
  const out = new Uint8Array(1 + 16 + 12 + cipher.length);
  out[0] = zipped ? 1 : 0; out.set(salt, 1); out.set(iv, 17); out.set(cipher, 29);
  return `ZWK1.${b64url(out)}`;
}

async function openKey(text, password) {
  const m = String(text || '').match(/ZWK1\.([A-Za-z0-9_-]+)/);
  if (!m) throw new Error('format');
  const raw = unb64url(m[1]);
  const salt = raw.slice(1, 17), iv = raw.slice(17, 29), cipher = raw.slice(29);
  let body = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await aesKey(password, salt), cipher));
  if (raw[0] === 1) body = await squeeze(body, 'out');
  const obj = JSON.parse(td.decode(body));
  if (obj.app !== 'zhongwen' || !obj.data) throw new Error('format');
  return obj;
}

/* ---------- Affichage ---------- */

const pw = (id, label, auto = 'current-password') => `<input class="text-input" id="${id}" type="password" minlength="${MIN}" autocomplete="${auto}" placeholder="${label}" aria-label="${label}">`;
const dayText = d => new Date(d * 86400000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function linkForm() {
  return `
    <div class="acct-form">
      <p class="small"><b>Lier cet appareil à mon compte</b><br><span class="muted">Collez la clé de liaison créée sur votre autre appareil (ou choisissez son fichier), puis tapez votre mot de passe.</span></p>
      <textarea class="text-input" id="acct-key" rows="3" placeholder="ZWK1.…" aria-label="Clé de liaison"></textarea>
      <label class="btn small ghost file-btn">Choisir le fichier de la clé<input type="file" accept=".txt,.zwk,text/plain" data-input="acct-file" hidden></label>
      ${pw('acct-pass', 'Mot de passe du compte')}
      <p class="small ko-text">Attention : la progression actuelle de cet appareil sera remplacée par celle du compte.</p>
      <div class="row-center"><button class="btn" data-act="acct-link">Lier cet appareil</button><button class="link" data-act="acct-mode" data-mode="">Annuler</button></div>
    </div>`;
}

function boxInner() {
  const a = account();
  if (!a) {
    if (mode === 'create') return `
      <div class="acct-form">
        <p class="small muted">Choisissez un mot de passe d’au moins ${MIN} caractères. Notez-le bien : sans serveur, personne ne pourra le retrouver pour vous.</p>
        ${pw('acct-new', 'Mot de passe', 'new-password')}${pw('acct-new2', 'Confirmer le mot de passe', 'new-password')}
        <div class="row-center"><button class="btn" data-act="acct-create">Créer mon compte</button><button class="link" data-act="acct-mode" data-mode="">Annuler</button></div>
      </div>`;
    if (mode === 'link') return linkForm();
    return `
      <p class="small">Un compte protégé par un mot de passe vous permet de retrouver toute votre progression sur un autre appareil (nouveau téléphone, iPad…).</p>
      <div class="row-center">
        <button class="btn" data-act="acct-mode" data-mode="create">${icon('check')} Créer mon compte</button>
        <button class="btn ghost" data-act="acct-mode" data-mode="link">J’ai déjà un compte</button>
      </div>`;
  }
  const head = `
    <div class="acct-head">
      <span class="acct-ic" aria-hidden="true">${art('coffre')}</span>
      <div><b>Compte n° ${prettyId(a.id)}</b><br><small class="muted">Créé le ${dayText(a.created)}${a.changed && a.changed !== a.created ? ` · mot de passe changé le ${dayText(a.changed)}` : ''}</small></div>
    </div>`;
  if (mode === 'key') return `${head}
    <div class="acct-form">
      ${lastKey ? `
        <p class="small ok-text"><b>Clé de liaison prête !</b></p>
        <p class="small">Sur l’autre appareil : ouvrez l’app › Profil › Mon compte › « J’ai déjà un compte », collez la clé et tapez votre mot de passe.</p>
        <div class="row-center"><button class="btn" data-act="acct-share">${art('envoyer')} Envoyer la clé</button><button class="btn ghost" data-act="acct-copy">Copier</button></div>
        <p class="small muted">La clé contient votre progression d’aujourd’hui, chiffrée : sans le mot de passe, elle est illisible. Pour transférer de nouveaux progrès plus tard, créez une nouvelle clé.</p>
        <button class="link" data-act="acct-mode" data-mode="">Terminé</button>` : `
        <p class="small">Tapez votre mot de passe pour créer une clé de liaison.</p>
        ${pw('acct-pass', 'Mot de passe')}
        <div class="row-center"><button class="btn" data-act="acct-key">Créer la clé</button><button class="link" data-act="acct-mode" data-mode="">Annuler</button></div>`}
    </div>`;
  if (mode === 'change') return `${head}
    <div class="acct-form">
      ${pw('acct-old', 'Mot de passe actuel')}${pw('acct-new', 'Nouveau mot de passe', 'new-password')}${pw('acct-new2', 'Confirmer le nouveau mot de passe', 'new-password')}
      <div class="row-center"><button class="btn" data-act="acct-change">Changer le mot de passe</button><button class="link" data-act="acct-mode" data-mode="">Annuler</button></div>
    </div>`;
  if (mode === 'forgot') return `${head}
    <div class="acct-form">
      <p class="small">Sans serveur, personne ne peut retrouver votre mot de passe. Votre progression reste bien sur cet appareil : vous pouvez choisir un nouveau mot de passe. Les clés de liaison déjà créées ne fonctionneront plus.</p>
      ${pw('acct-new', 'Nouveau mot de passe', 'new-password')}${pw('acct-new2', 'Confirmer le mot de passe', 'new-password')}
      <div class="row-center"><button class="btn" data-act="acct-reset">Choisir ce mot de passe</button><button class="link" data-act="acct-mode" data-mode="">Annuler</button></div>
    </div>`;
  if (mode === 'link') return head + linkForm();
  return `${head}
    <div class="acct-actions">
      <button class="btn" data-act="acct-mode" data-mode="key">${art('envoyer')} Lier un autre appareil</button>
      <button class="btn ghost" data-act="acct-mode" data-mode="change">Changer le mot de passe</button>
      <button class="link" data-act="acct-mode" data-mode="link">Récupérer un compte sur cet appareil</button>
      <button class="link" data-act="acct-mode" data-mode="forgot">Mot de passe oublié ?</button>
    </div>`;
}

export function accountSectionHTML() {
  return `<div class="card acct" id="compte-box">${boxInner()}</div>`;
}
const redraw = () => { const box = $('#compte-box'); if (box) box.innerHTML = boxInner(); };

// Depuis l'inscription (nouvel appareil) : lier directement
export function openLinkSheet() {
  mode = 'link';
  openSheet(`<div class="sheet-list"><h2>Retrouver mon compte</h2>${accountSectionHTML()}</div>`);
}

/* ---------- Actions ---------- */

const val = id => $(`#${id}`)?.value || '';
async function newPasswordOK() {
  const a = val('acct-new'), b = val('acct-new2');
  if (a.length < MIN) { toast(`Le mot de passe doit faire au moins ${MIN} caractères.`); return null; }
  if (a !== b) { toast('Les deux mots de passe ne sont pas identiques.'); return null; }
  return a;
}

export async function readKeyFile(input) {
  const f = input.files?.[0];
  if (!f) return;
  const text = await f.text();
  const box = $('#acct-key');
  if (box) box.value = text.trim();
}

export const compteActions = {
  'acct-mode'(el) { mode = el.dataset.mode || null; lastKey = null; redraw(); },
  async 'acct-create'() {
    const p = await newPasswordOK();
    if (!p) return;
    await setPassword(p);
    mode = null;
    redraw();
    toast('Compte créé ! Vous pouvez maintenant lier un autre appareil.');
  },
  async 'acct-key'() {
    const p = val('acct-pass');
    if (!(await checkPassword(p))) { toast('Mot de passe incorrect.'); return; }
    toast('Création de la clé…');
    lastKey = await makeKey(p);
    redraw();
  },
  async 'acct-share'() {
    if (!lastKey) return;
    const name = `zhongwen-cle-${new Date().toISOString().slice(0, 10)}.txt`;
    const file = new File([lastKey], name, { type: 'text/plain' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Clé de liaison Zhōngwén' }); return; }
      if (navigator.share && lastKey.length < 60000) { await navigator.share({ text: lastKey }); return; }
    } catch (e) { if (e?.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    toast('Clé enregistrée dans un fichier.');
  },
  async 'acct-copy'() {
    try { await navigator.clipboard.writeText(lastKey); toast('Clé copiée.'); } catch { toast('Copie impossible : utilisez « Envoyer la clé ».'); }
  },
  async 'acct-change'() {
    if (!(await checkPassword(val('acct-old')))) { toast('Mot de passe actuel incorrect.'); return; }
    const p = await newPasswordOK();
    if (!p) return;
    await setPassword(p);
    mode = null;
    redraw();
    toast('Mot de passe changé. Les anciennes clés restent protégées par l’ancien mot de passe.');
  },
  async 'acct-reset'() {
    const p = await newPasswordOK();
    if (!p) return;
    await setPassword(p);
    mode = null;
    redraw();
    toast('Nouveau mot de passe enregistré.');
  },
  async 'acct-link'() {
    let obj;
    try { obj = await openKey(val('acct-key'), val('acct-pass')); }
    catch (e) { toast(e?.message === 'format' ? 'Clé non reconnue : collez la clé complète (elle commence par ZWK1.).' : 'Mot de passe incorrect, ou clé abîmée.'); return; }
    const who = `${obj.name || 'ce compte'} (niveau ${obj.lv || '?'}, clé du ${new Date(obj.date).toLocaleDateString('fr-FR')})`;
    if (!confirm(`Remplacer la progression de cet appareil par celle de ${who} ?`)) return;
    Object.keys(localStorage).filter(k => k.startsWith('zhongwen_')).forEach(k => localStorage.removeItem(k));
    Object.entries(obj.data).forEach(([k, v]) => { if (k.startsWith('zhongwen_')) localStorage.setItem(k, v); });
    location.reload();
  },
};
