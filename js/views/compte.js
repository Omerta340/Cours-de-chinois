// Mon compte : un mot de passe (modifiable) protège toute la progression.
// - Sauvegarde en ligne automatique : la progression est chiffrée sur l'appareil puis envoyée au serveur
//   (docs/serveur-sauvegarde-duels.sql). Sur un autre appareil : numéro de compte + mot de passe.
// - Sans Internet : une « clé de liaison » chiffrée, à coller sur l'autre appareil.
// Le chiffrement (AES-GCM, clé dérivée du mot de passe par PBKDF2) se fait sur l'appareil : le serveur ne peut rien lire.
import { $, esc, icon, load, save, toast, openSheet, art, onSave } from '../core.js';
import { today } from '../store.js';
import { profile, levelInfo } from '../game.js';
import { myId, prettyId, forgetFriends } from './amis.js';
import { syncOn, saveBackup, loadBackup, eraseOnline } from '../amis-sync.js';
import { rappelCouper } from '../rappel.js';
import { locale, tx } from '../i18n.js';
import { mailOn, mailSession, sendCode, checkCode, signOut, uploadNow, fetchRemote, unpack, adoptRemote, eraseMail } from '../mail.js';

const ITER = 150000;
const MIN = 8;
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

export async function openKey(text, password) {
  const m = String(text || '').match(/ZW[KC]1\.([A-Za-z0-9_-]+)/);
  if (!m) throw new Error('format');
  const raw = unb64url(m[1]);
  const salt = raw.slice(1, 17), iv = raw.slice(17, 29), cipher = raw.slice(29);
  let body = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await aesKey(password, salt), cipher));
  if (raw[0] === 1) body = await squeeze(body, 'out');
  const obj = JSON.parse(td.decode(body));
  if (obj.app !== 'zhongwen' || !obj.data) throw new Error('format');
  return obj;
}

/* ---------- Sauvegarde en ligne (automatique, chiffrée) ---------- */
// (openKey, enableCloud et sealCloud sont exportées pour tests/logique.mjs)

// zhongwen_cloud : { key : clé de chiffrement (tirée du mot de passe), salt, lecture : jeton pour relire, at, ok, err }
let cloud = load('cloud', null);
export const cloudActive = () => syncOn() && !!account() && !!cloud?.key;

// Jeton de lecture : tiré du numéro de compte et du mot de passe (le même sur tous les appareils)
async function lectureToken(id, password) {
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: te.encode(`zhongwen-lecture:${id}`), iterations: ITER, hash: 'SHA-256' }, await baseKey(password), 256);
  return b64(new Uint8Array(bits));
}
// Active la sauvegarde en ligne (ou la renouvelle après un changement de mot de passe)
export async function enableCloud(password) {
  const salt = rand(16);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, await baseKey(password), 256);
  // maj gardée : un nouveau mot de passe ne donne pas le droit d'écraser la sauvegarde d'un autre appareil
  cloud = { key: b64(new Uint8Array(bits)), salt: b64(salt), lecture: await lectureToken(account().id, password), at: 0, ok: null, maj: cloud?.maj ?? null };
  save('cloud', cloud);
}

// Toute la progression, chiffrée avec la clé du compte (même format qu'une clé de liaison)
export async function sealCloud() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith('zhongwen_')) data[k] = localStorage.getItem(k);
  }
  const p = profile();
  const plain = te.encode(JSON.stringify({ app: 'zhongwen', v: 1, id: account().id, name: p?.name || '', lv: levelInfo().lv, date: new Date().toISOString(), data }));
  const zipped = await squeeze(plain, 'in');
  const body = zipped || plain;
  const key = await crypto.subtle.importKey('raw', unb64(cloud.key), 'AES-GCM', false, ['encrypt']);
  const iv = rand(12);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, body));
  const out = new Uint8Array(1 + 16 + 12 + cipher.length);
  out[0] = zipped ? 1 : 0; out.set(unb64(cloud.salt), 1); out.set(iv, 17); out.set(cipher, 29);
  return `ZWC1.${b64url(out)}`;
}

// Envoi : 20 secondes après le dernier changement, au plus une fois par minute, et en quittant l'app
const QUIET = new Set(['cloud', 'amisSync', 'amiPublished', 'duels', 'duelsNoms']); // copies du serveur, qui changent toutes seules
let timer = null, running = false, dirty = false;
const schedule = ms => { clearTimeout(timer); timer = setTimeout(() => backupNow(), ms); };
// replace : remplacer la sauvegarde du serveur même si un autre appareil l'a changée
export async function backupNow({ force = false, replace = false } = {}) {
  if (!cloudActive() || running) return;
  if (!force && !dirty && cloud.ok) return;
  if (!replace && cloud.err === 'conflit') return; // en attente du choix : Récupérer ou Remplacer
  const wait = 60000 - (Date.now() - (cloud.at || 0));
  if (!force && wait > 0) { schedule(wait); return; }
  running = true;
  dirty = false;
  try {
    const maj = await saveBackup(account().id, cloud.lecture, await sealCloud(), replace ? null : cloud.maj);
    cloud = { ...cloud, at: Date.now(), ok: true, err: null, maj };
  } catch (e) {
    dirty = true;
    cloud = { ...cloud, at: Date.now(), ok: false, err: e?.message || 'reseau' };
    if (cloud.err !== 'conflit') schedule(90000);
  }
  save('cloud', cloud);
  running = false;
  redraw();
}
export function initCloud() {
  onSave(key => { if (QUIET.has(key) || !cloudActive()) return; dirty = true; schedule(20000); });
  // À l'ouverture : une sauvegarde si la dernière date de plus de 10 minutes (l'app a pu être fermée avant l'envoi)
  if (cloudActive() && (!cloud.ok || Date.now() - cloud.at > 600000)) { dirty = true; schedule(8000); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dirty) backupNow({ force: true }); });
}

const agoMin = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? tx('à l’instant') : m < 60 ? tx('il y a {n} min', { n: m }) : m < 1440 ? tx('il y a {n} h', { n: Math.round(m / 60) }) : tx('il y a {n} j', { n: Math.round(m / 1440) }); };
function cloudLine() {
  if (!syncOn()) return '';
  if (!cloud?.key) return `
    <div class="acct-form">
      <p class="small"><b>${tx('Sauvegarde en ligne')}</b><br><span class="muted">${tx('Tapez votre mot de passe une fois : ensuite, toute votre progression est sauvegardée automatiquement, chiffrée.')}</span></p>
      ${pw('acct-pass', tx('Mot de passe du compte'))}
      <button class="btn small" data-act="acct-cloud-on">${tx('Activer la sauvegarde en ligne')}</button>
    </div>`;
  const msg = cloud.ok === true ? `${tx('à jour')} · ${agoMin(cloud.at)}`
    : cloud.ok === null ? tx('première sauvegarde en cours…')
    : cloud.err === 'absent' ? tx('en attente : le serveur doit encore être préparé')
    : cloud.err === 'secret' ? tx('refusée : ce compte est sauvegardé depuis un autre appareil')
    : cloud.err === 'conflit' ? tx('en pause : un autre appareil a sauvegardé une progression plus récente')
    : tx('pas de connexion pour l’instant, nouvel essai bientôt');
  if (cloud.err === 'conflit') return `<p class="small acct-cloud ko-text"><span>${tx('<b>Sauvegarde en ligne</b> : {etat}', { etat: msg })}</span>
    <button class="link" data-act="acct-mode" data-mode="link">${tx('Récupérer celle de l’autre appareil')}</button>
    <button class="link" data-act="acct-cloud-replace">${tx('La remplacer par celle-ci')}</button></p>`;
  return `<p class="small acct-cloud ${cloud.ok === false ? 'ko-text' : ''}"><span>${tx('<b>Sauvegarde en ligne</b> : {etat}', { etat: msg })}</span>
    <button class="link" data-act="acct-cloud-now">${tx('Sauvegarder maintenant')}</button></p>`;
}

/* ---------- Affichage ---------- */

const pw = (id, label, auto = 'current-password') => `<input class="text-input" id="${id}" type="password" ${auto === 'new-password' ? `minlength="${MIN}"` : ''} autocomplete="${auto}" placeholder="${label}" aria-label="${label}">`;
const dayText = d => new Date(d * 86400000).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function linkForm() {
  const keyForm = `
      <p class="small"><b>${syncOn() ? tx('Sans Internet : avec une clé de liaison') : tx('Lier cet appareil à mon compte')}</b><br><span class="muted">${tx('Collez la clé de liaison créée sur votre autre appareil (ou choisissez son fichier), puis tapez votre mot de passe.')}</span></p>
      <textarea class="text-input" id="acct-key" rows="3" placeholder="ZWK1.…" aria-label="${tx('Clé de liaison')}"></textarea>
      <label class="btn small ghost file-btn">${tx('Choisir le fichier de la clé')}<input type="file" accept=".txt,.zwk,text/plain" data-input="acct-file" hidden></label>
      ${pw('acct-pass2', tx('Mot de passe du compte'))}
      <div class="row-center"><button class="btn ${syncOn() ? 'ghost' : ''}" data-act="acct-link">${tx('Lier cet appareil')}</button></div>`;
  return `
    <div class="acct-form">
      ${syncOn() ? `
        <p class="small"><b>${tx('Retrouver ma progression')}</b><br><span class="muted">${tx('Tapez votre numéro de compte (Réglages › Compte sur l’autre appareil) et votre mot de passe.')}</span></p>
        <input class="text-input" id="acct-id" autocomplete="username" autocapitalize="characters" placeholder="${tx('Numéro de compte (ABCD-2345)')}" aria-label="${tx('Numéro de compte')}">
        ${pw('acct-pass', tx('Mot de passe du compte'))}
        <div class="row-center"><button class="btn" data-act="acct-fetch">${tx('Récupérer ma progression')}</button></div>
        <details class="acct-more"><summary class="small">${tx('Sans Internet : avec une clé de liaison')}</summary>${keyForm.replace(/<p class="small"><b>Sans Internet : avec une clé de liaison<\/b><br>/, '<p class="small">')}</details>` : keyForm}
      <p class="small ko-text">${tx('Attention : la progression actuelle de cet appareil sera remplacée par celle du compte.')}</p>
      <button class="link" data-act="acct-mode" data-mode="">${tx('Annuler')}</button>
    </div>`;
}

function boxInner() {
  const a = account();
  if (!a) {
    if (mode === 'create') return `
      <div class="acct-form">
        <p class="small muted">${tx('Choisissez un mot de passe d’au moins {n} caractères. Notez-le bien : il chiffre votre progression, personne ne pourra le retrouver pour vous.', { n: MIN })}</p>
        ${pw('acct-new', tx('Mot de passe'), 'new-password')}${pw('acct-new2', tx('Confirmer le mot de passe'), 'new-password')}
        <div class="row-center"><button class="btn" data-act="acct-create">${tx('Créer mon compte')}</button><button class="link" data-act="acct-mode" data-mode="">${tx('Annuler')}</button></div>
      </div>`;
    if (mode === 'link') return linkForm();
    return `
      <p class="small">${syncOn() ? tx('Un compte protégé par un mot de passe sauvegarde automatiquement toute votre progression en ligne, chiffrée. Sur un autre appareil (nouveau téléphone, iPad, ou l’app installée après Safari), votre numéro de compte et votre mot de passe suffisent.') : tx('Un compte protégé par un mot de passe vous permet de retrouver toute votre progression sur un autre appareil (nouveau téléphone, iPad…).')}</p>
      <div class="row-center">
        <button class="btn" data-act="acct-mode" data-mode="create">${icon('check')} ${tx('Créer mon compte')}</button>
        <button class="btn ghost" data-act="acct-mode" data-mode="link">${tx('J’ai déjà un compte')}</button>
      </div>`;
  }
  const head = `
    <div class="acct-head">
      <span class="acct-ic" aria-hidden="true">${art('coffre')}</span>
      <div><b>${tx('Compte n° {id}', { id: prettyId(a.id) })}</b><br><small class="muted">${tx('Créé le {date}', { date: dayText(a.created) })}${a.changed && a.changed !== a.created ? ` · ${tx('mot de passe changé le {date}', { date: dayText(a.changed) })}` : ''}</small></div>
    </div>`;
  if (mode === 'key') return `${head}
    <div class="acct-form">
      ${lastKey ? `
        <p class="small ok-text"><b>${tx('Clé de liaison prête !')}</b></p>
        <p class="small">${tx('Sur l’autre appareil : ouvrez l’app › Réglages › Compte › « J’ai déjà un compte », collez la clé et tapez votre mot de passe.')}</p>
        <div class="row-center"><button class="btn" data-act="acct-share">${art('envoyer')} ${tx('Envoyer la clé')}</button><button class="btn ghost" data-act="acct-copy">${tx('Copier')}</button></div>
        <p class="small muted">${tx('La clé contient votre progression d’aujourd’hui, chiffrée : sans le mot de passe, elle est illisible. Pour transférer de nouveaux progrès plus tard, créez une nouvelle clé.')}</p>
        <button class="link" data-act="acct-mode" data-mode="">${tx('Terminé')}</button>` : `
        <p class="small">${tx('Tapez votre mot de passe pour créer une clé de liaison.')}</p>
        ${pw('acct-pass', tx('Mot de passe'))}
        <div class="row-center"><button class="btn" data-act="acct-key">${tx('Créer la clé')}</button><button class="link" data-act="acct-mode" data-mode="">${tx('Annuler')}</button></div>`}
    </div>`;
  if (mode === 'change') return `${head}
    <div class="acct-form">
      ${pw('acct-old', tx('Mot de passe actuel'))}${pw('acct-new', tx('Nouveau mot de passe'), 'new-password')}${pw('acct-new2', tx('Confirmer le nouveau mot de passe'), 'new-password')}
      <div class="row-center"><button class="btn" data-act="acct-change">${tx('Changer le mot de passe')}</button><button class="link" data-act="acct-mode" data-mode="">${tx('Annuler')}</button></div>
    </div>`;
  if (mode === 'forgot') return `${head}
    <div class="acct-form">
      <p class="small">${syncOn() ? tx('Personne ne peut retrouver votre mot de passe. Votre progression reste bien sur cet appareil : vous pouvez choisir un nouveau mot de passe. Les clés de liaison déjà créées ne fonctionneront plus, et la sauvegarde en ligne sera refaite avec le nouveau.') : tx('Personne ne peut retrouver votre mot de passe. Votre progression reste bien sur cet appareil : vous pouvez choisir un nouveau mot de passe. Les clés de liaison déjà créées ne fonctionneront plus.')}</p>
      ${pw('acct-new', tx('Nouveau mot de passe'), 'new-password')}${pw('acct-new2', tx('Confirmer le mot de passe'), 'new-password')}
      <div class="row-center"><button class="btn" data-act="acct-reset">${tx('Choisir ce mot de passe')}</button><button class="link" data-act="acct-mode" data-mode="">${tx('Annuler')}</button></div>
    </div>`;
  if (mode === 'link') return head + linkForm();
  return `${head}
    ${cloudLine()}
    <div class="acct-actions">
      <button class="btn ${cloudActive() ? 'ghost' : ''}" data-act="acct-mode" data-mode="key">${art('envoyer')} ${cloudActive() ? tx('Clé de liaison (sans Internet)') : tx('Lier un autre appareil')}</button>
      <button class="btn ghost" data-act="acct-mode" data-mode="change">${tx('Changer le mot de passe')}</button>
      <button class="link" data-act="acct-mode" data-mode="link">${tx('Récupérer un compte sur cet appareil')}</button>
      <button class="link" data-act="acct-mode" data-mode="forgot">${tx('Mot de passe oublié ?')}</button>
    </div>`;
}

/* ---------- Récupération par e-mail (js/mail.js) ---------- */

let mailStep = null, mailAddr = '';
function mailInner() {
  const m = mailSession();
  if (!m) {
    if (mailStep === 'code') return `
      <p class="small">${tx('Un code à 6 chiffres vient d’être envoyé à {mail}. Tapez-le ici (pensez aux courriers indésirables).', { mail: `<b>${esc(mailAddr)}</b>` })}</p>
      <input class="text-input" id="mail-code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="${tx('Code reçu par e-mail')}" aria-label="${tx('Code reçu par e-mail')}">
      <div class="row-center"><button class="btn" data-act="mail-check">${tx('Valider')}</button><button class="link" data-act="mail-mode" data-mode="">${tx('Annuler')}</button></div>`;
    return `
      <p class="small"><b>${tx('Récupération par e-mail')}</b><br><span class="muted">${tx('Ajoutez votre e-mail : si vous perdez votre téléphone ou votre mot de passe, un code reçu par e-mail vous rend votre progression. Elle est alors lisible par le serveur (non chiffrée avec un mot de passe).')}</span></p>
      <input class="text-input" id="mail-addr" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="${tx('Votre adresse e-mail')}" aria-label="${tx('Votre adresse e-mail')}" value="${esc(mailAddr)}">
      <div class="row-center"><button class="btn" data-act="mail-send">${tx('Recevoir un code')}</button></div>
      <button class="link" data-act="set-open" data-cat="confidentialite">${tx('Que devient mon e-mail ?')}</button>`;
  }
  if (m.err === 'conflit') return `
    <p class="small ko-text"><b>${tx('Récupération par e-mail')}</b> : ${esc(m.email)}<br>${tx('en pause : un autre appareil a sauvegardé une progression plus récente')}</p>
    <div class="acct-actions">
      <button class="btn ghost" data-act="mail-restore">${tx('Récupérer celle de l’autre appareil')}</button>
      <button class="link" data-act="mail-replace">${tx('La remplacer par celle-ci')}</button>
    </div>`;
  const msg = m.err === 'session' ? tx('connexion expirée : reconnectez-vous') : m.err ? tx('pas de connexion pour l’instant, nouvel essai bientôt') : m.at ? `${tx('à jour')} · ${agoMin(m.at)}` : tx('première sauvegarde en cours…');
  return `
    <p class="small ${m.err ? 'ko-text' : ''}"><b>${tx('Récupération par e-mail')}</b> : ${esc(m.email)}<br><span class="muted">${msg}</span></p>
    <div class="acct-actions">
      <button class="btn ghost" data-act="mail-now">${tx('Sauvegarder maintenant')}</button>
      <button class="link" data-act="mail-restore">${tx('Récupérer ma progression')}</button>
      <button class="link" data-act="mail-out">${tx('Retirer cet e-mail de cet appareil')}</button>
    </div>`;
}
const mailBox = () => (mailOn() ? `<div class="card acct" id="mail-box">${mailInner()}</div>` : '');

export function accountSectionHTML() {
  return `<div class="card acct" id="compte-box">${boxInner()}</div>${mailBox()}`;
}
const redraw = () => { const box = $('#compte-box'); if (box) box.innerHTML = boxInner(); const mb = $('#mail-box'); if (mb) mb.innerHTML = mailInner(); };

// Depuis l'inscription (nouvel appareil) : lier directement
export function openLinkSheet() {
  mode = 'link';
  openSheet(`<div class="sheet-list"><h2>${tx('Retrouver mon compte')}</h2>${accountSectionHTML()}</div>`);
}

/* ---------- Actions ---------- */

const val = id => $(`#${id}`)?.value || '';
async function newPasswordOK() {
  const a = val('acct-new'), b = val('acct-new2');
  if (a.length < MIN) { toast(tx('Le mot de passe doit faire au moins {n} caractères.', { n: MIN })); return null; }
  if (a !== b) { toast(tx('Les deux mots de passe ne sont pas identiques.')); return null; }
  return a;
}

export async function readKeyFile(input) {
  const f = input.files?.[0];
  if (!f) return;
  const text = await f.text();
  const box = $('#acct-key');
  if (box) box.value = text.trim();
}

// Remplace la progression de cet appareil par celle du compte
function restore(obj, who, asked = false) {
  if (!asked && !confirm(tx('Remplacer la progression de cet appareil par celle de {qui} ?', { qui: who }))) return;
  running = true; clearTimeout(timer); // plus aucun envoi : il partirait avec la clé de l'ancien compte
  // Propres à cet appareil : la session e-mail et l'abonnement au rappel restent ceux d'ici
  const keep = ['zhongwen_mailSess', 'zhongwen_rappel'].map(k => [k, localStorage.getItem(k)]);
  Object.keys(localStorage).filter(k => k.startsWith('zhongwen_')).forEach(k => localStorage.removeItem(k));
  Object.entries(obj.data).forEach(([k, v]) => { if (k.startsWith('zhongwen_')) localStorage.setItem(k, v); });
  keep.forEach(([k, v]) => (v ? localStorage.setItem(k, v) : localStorage.removeItem(k)));
  location.reload();
}

const mailErr = e => toast(e?.message === 'limite' ? tx('Trop d’envois : réessayez dans quelques minutes.') : e?.message === 'code' ? tx('Code incorrect ou expiré.') : e?.message === 'refus' ? tx('Adresse refusée par le serveur.') : tx('Pas de connexion : réessayez dans un moment.'));
const mailWho = row => tx('la sauvegarde du {date}', { date: new Date(row.maj).toLocaleDateString(locale) });

export const compteActions = {
  'mail-mode'(el) { mailStep = el.dataset.mode || null; redraw(); },
  async 'mail-send'() {
    const mail = val('mail-addr').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { toast(tx('Adresse e-mail invalide.')); return; }
    mailAddr = mail;
    try { await sendCode(mail); mailStep = 'code'; redraw(); } catch (e) { mailErr(e); }
  },
  async 'mail-check'() {
    const code = val('mail-code').replace(/\D/g, '');
    if (code.length < 6) { toast(tx('Tapez les 6 chiffres reçus par e-mail.')); return; }
    try {
      await checkCode(mailAddr, code);
      mailStep = null;
      const row = await fetchRemote();
      // Une sauvegarde existe déjà pour cet e-mail : on propose de la reprendre ; sinon cet appareil devient la sauvegarde
      if (row && confirm(tx('Une sauvegarde existe pour cet e-mail ({qui}). OK : remplacer la progression de cet appareil par elle. Annuler : garder cet appareil et remplacer la sauvegarde en ligne.', { qui: mailWho(row) }))) {
        adoptRemote(row);
        restore(await unpack(row.donnees), mailWho(row), true);
        return;
      }
      await uploadNow({ replace: true });
      toast(tx('E-mail enregistré. Votre progression est sauvegardée.'));
    } catch (e) { mailErr(e); }
    redraw();
  },
  async 'mail-now'() { toast(tx('Sauvegarde en cours…')); await uploadNow(); redraw(); },
  async 'mail-restore'() {
    try {
      const row = await fetchRemote();
      if (!row) { toast(tx('Aucune sauvegarde pour cet e-mail.')); return; }
      const obj = await unpack(row.donnees);
      if (!confirm(tx('Remplacer la progression de cet appareil par celle de {qui} ?', { qui: mailWho(row) }))) return;
      adoptRemote(row);
      restore(obj, mailWho(row), true);
    } catch (e) { mailErr(e); }
  },
  async 'mail-replace'() {
    if (!confirm(tx('Remplacer la sauvegarde en ligne par la progression de cet appareil ? Celle de l’autre appareil sera perdue.'))) return;
    await uploadNow({ replace: true }); redraw();
  },
  'mail-out'() { if (confirm(tx('Retirer l’e-mail de cet appareil ? La sauvegarde en ligne reste disponible avec votre e-mail.'))) { signOut(); mailStep = null; redraw(); } },
  // Tout ce qui est en ligne est effacé ; la progression reste sur cet appareil
  async 'acct-erase'(el) {
    if (!confirm(tx('Supprimer votre compte et tout ce qui est en ligne ? Sauvegardes, carte d’ami, duels, rappel et e-mail seront effacés pour toujours. Votre progression reste sur cet appareil.')
      + (mailSession() ? '' : `\n\n${tx('Vous aviez donné votre e-mail ? Reconnectez-le d’abord dans Réglages › Compte, sinon il ne sera pas effacé.')}`))) return;
    el.disabled = true;
    try {
      if (mailSession()) await eraseMail();
      for (const id of new Set([myId(), account()?.id || myId()])) await eraseOnline(id);
    } catch (e) {
      el.disabled = false;
      toast(e?.message === 'session' ? tx('Reconnectez d’abord votre e-mail dans Réglages › Compte, puis réessayez.')
        : e?.message === 'secret' ? tx('Ce compte appartient à un autre appareil : supprimez-le depuis celui-là.') : tx('Pas de connexion : réessayez dans un moment.'));
      return;
    }
    await rappelCouper();
    running = true; clearTimeout(timer); cloud = null; forgetFriends(); // rien ne repart pendant le redémarrage
    ['compte', 'cloud', 'mailSess', 'amis', 'amiId', 'amiSecret', 'amiPublished', 'amisSync', 'duels', 'duelsFaits', 'duelsNoms'].forEach(k => localStorage.removeItem('zhongwen_' + k));
    toast(tx('C’est effacé. Votre progression est toujours là.'));
    setTimeout(() => location.reload(), 1500);
  },
  'acct-mode'(el) { mode = el.dataset.mode || null; lastKey = null; redraw(); },
  async 'acct-create'() {
    const p = await newPasswordOK();
    if (!p) return;
    await setPassword(p);
    if (syncOn()) await enableCloud(p);
    mode = null;
    redraw();
    toast(syncOn() ? tx('Compte créé ! Votre progression est maintenant sauvegardée en ligne.') : tx('Compte créé ! Vous pouvez maintenant lier un autre appareil.'));
    backupNow({ force: true });
  },
  async 'acct-cloud-on'() {
    const p = val('acct-pass');
    if (!(await checkPassword(p))) { toast(tx('Mot de passe incorrect.')); return; }
    await enableCloud(p);
    redraw();
    toast(tx('Sauvegarde en ligne activée.'));
    backupNow({ force: true });
  },
  'acct-cloud-now'() { backupNow({ force: true }); toast(tx('Sauvegarde en cours…')); },
  'acct-cloud-replace'() {
    if (!confirm(tx('Remplacer la sauvegarde en ligne par la progression de cet appareil ? Celle de l’autre appareil sera perdue.'))) return;
    backupNow({ force: true, replace: true });
  },
  async 'acct-fetch'() {
    const id = val('acct-id').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const p = val('acct-pass');
    if (!/^[A-Z2-9]{8}$/.test(id)) { toast(tx('Le numéro de compte a 8 lettres et chiffres, comme ABCD-2345.')); return; }
    if (!p) { toast(tx('Tapez votre mot de passe.')); return; }
    toast(tx('Recherche de votre sauvegarde…'));
    let row;
    try { row = await loadBackup(id, await lectureToken(id, p)); } catch (e) {
      toast(e?.message === 'absent' ? tx('Le serveur n’est pas encore prêt pour la sauvegarde en ligne.') : e?.message === 'essais' ? tx('Trop d’essais pour ce compte : réessayez dans une heure.') : tx('Pas de connexion : réessayez dans un moment.'));
      return;
    }
    if (!row) { toast(tx('Aucune sauvegarde pour ce numéro et ce mot de passe.')); return; }
    let obj;
    try { obj = await openKey(row.donnees, p); } catch { toast(tx('Sauvegarde illisible avec ce mot de passe.')); return; }
    // L'appareil reprend la date de cette sauvegarde : ses prochains envois la remplacent sans conflit
    try { obj.data.zhongwen_cloud = JSON.stringify({ ...JSON.parse(obj.data.zhongwen_cloud), maj: row.maj, err: null }); } catch {}
    restore(obj, tx('{nom} (niveau {n}, sauvegardée le {date})', { nom: obj.name || tx('ce compte'), n: obj.lv || '?', date: new Date(row.maj).toLocaleDateString(locale) }));
  },
  async 'acct-key'() {
    const p = val('acct-pass');
    if (!(await checkPassword(p))) { toast(tx('Mot de passe incorrect.')); return; }
    toast(tx('Création de la clé…'));
    lastKey = await makeKey(p);
    redraw();
  },
  async 'acct-share'() {
    if (!lastKey) return;
    const name = `zhongwen-cle-${new Date().toISOString().slice(0, 10)}.txt`;
    const file = new File([lastKey], name, { type: 'text/plain' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: tx('Clé de liaison Zhōngwén') }); return; }
      if (navigator.share && lastKey.length < 60000) { await navigator.share({ text: lastKey }); return; }
    } catch (e) { if (e?.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    toast(tx('Clé enregistrée dans un fichier.'));
  },
  async 'acct-copy'() {
    try { await navigator.clipboard.writeText(lastKey); toast(tx('Clé copiée.')); } catch { toast(tx('Copie impossible : utilisez « Envoyer la clé ».')); }
  },
  async 'acct-change'() {
    if (!(await checkPassword(val('acct-old')))) { toast(tx('Mot de passe actuel incorrect.')); return; }
    const p = await newPasswordOK();
    if (!p) return;
    await setPassword(p);
    if (syncOn() && cloud?.key) await enableCloud(p);
    mode = null;
    redraw();
    toast(tx('Mot de passe changé. Les anciennes clés restent protégées par l’ancien mot de passe.'));
    backupNow({ force: true });
  },
  async 'acct-reset'() {
    const p = await newPasswordOK();
    if (!p) return;
    await setPassword(p);
    if (syncOn() && cloud?.key) await enableCloud(p);
    mode = null;
    redraw();
    toast(tx('Nouveau mot de passe enregistré.'));
    backupNow({ force: true });
  },
  async 'acct-link'() {
    let obj;
    try { obj = await openKey(val('acct-key'), val('acct-pass2') || val('acct-pass')); }
    catch (e) { toast(e?.message === 'format' ? tx('Clé non reconnue : collez la clé complète (elle commence par ZWK1.).') : tx('Mot de passe incorrect, ou clé abîmée.')); return; }
    restore(obj, tx('{nom} (niveau {n}, clé du {date})', { nom: obj.name || tx('ce compte'), n: obj.lv || '?', date: new Date(obj.date).toLocaleDateString(locale) }));
  },
};
