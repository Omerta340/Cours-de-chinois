// Récupération par e-mail : un code à 6 chiffres envoyé par Supabase (Auth) ouvre une session ; la progression
// est copiée dans la table « sauvegardes_mail » (docs/serveur-sauvegarde-duels.sql), lisible seulement par son propriétaire.
// Contrairement à la sauvegarde par mot de passe, elle n'est pas chiffrée avec un mot de passe : c'est ce qui permet de la retrouver.
import { AMIS_SERVEUR as S } from './config.js';
import { load, save, onSave } from './core.js';

export const mailOn = () => !!(S.url && S.cle);
export const mailSession = () => load('mailSess', null);

async function call(path, { body, token, method = 'POST', headers } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(`${S.url.replace(/\/+$/, '')}${path}`, {
      method, signal: ctrl.signal, body: body ? JSON.stringify(body) : undefined,
      headers: { apikey: S.cle, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    });
    const text = await res.text();
    if (!res.ok) throw new Error(res.status === 429 || /rate limit|after \d+ seconds/i.test(text) ? 'limite' : res.status === 400 || res.status === 401 || res.status === 403 || res.status === 422 ? (/invalid|expired|otp/i.test(text) ? 'code' : 'refus') : `serveur ${res.status}`);
    return text ? JSON.parse(text) : null;
  } finally { clearTimeout(timer); }
}

const keepSession = (r, email) => save('mailSess', { access: r.access_token, refresh: r.refresh_token, exp: Date.now() + (r.expires_in || 3600) * 1000, uid: r.user.id, email: r.user.email || email, at: mailSession()?.at || 0 });

export const sendCode = email => call('/auth/v1/otp', { body: { email, create_user: true } });
export async function checkCode(email, code) { keepSession(await call('/auth/v1/verify', { body: { type: 'email', email, token: code } }), email); }
export const signOut = () => save('mailSess', null);

async function token() {
  const s = mailSession();
  if (!s) throw new Error('session');
  if (s.exp - Date.now() > 60000) return s.access;
  try { keepSession(await call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: s.refresh } }), s.email); } catch (e) {
    if (e.message === 'refus' || e.message === 'code') { signOut(); throw new Error('session'); }
    throw e;
  }
  return mailSession().access;
}

/* ---------- Bao en ligne (supabase/functions/bao) ---------- */

// Renvoie la réponse de Bao, ou { erreur: 'session' | 'limite' | 'refus' | 'ia' | 'reseau' }
export async function demandeBao(body) {
  try {
    const res = await fetch(`${S.url.replace(/\/+$/, '')}/functions/v1/bao`, {
      method: 'POST', signal: AbortSignal.timeout(130000), body: JSON.stringify(body),
      headers: { apikey: S.cle, 'Content-Type': 'application/json', Authorization: `Bearer ${await token()}` },
    });
    const r = await res.json();
    if (r.erreur === 'session') signOut();
    return res.ok || r.erreur ? r : { erreur: 'ia' };
  } catch (e) { return { erreur: e.message === 'session' ? 'session' : 'reseau' }; }
}

/* ---------- La progression, en un seul texte ---------- */

const SKIP = new Set(['cloud', 'mailSess', 'rappel', 'amisSync', 'amiPublished', 'duels', 'duelsNoms']); // propres à l'appareil ou recopiés du serveur
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const stream = async (bytes, tr) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(tr)).arrayBuffer());

export async function pack() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith('zhongwen_') && !SKIP.has(k.slice(9))) data[k] = localStorage.getItem(k);
  }
  const plain = new TextEncoder().encode(JSON.stringify({ app: 'zhongwen', v: 1, date: new Date().toISOString(), data }));
  return typeof CompressionStream === 'undefined' ? `J${b64(plain)}` : `G${b64(await stream(plain, new CompressionStream('gzip')))}`;
}
export async function unpack(text) {
  let bytes = Uint8Array.from(atob(text.slice(1)), c => c.charCodeAt(0));
  if (text[0] === 'G') bytes = await stream(bytes, new DecompressionStream('gzip'));
  const obj = JSON.parse(new TextDecoder().decode(bytes));
  if (obj.app !== 'zhongwen' || !obj.data) throw new Error('format');
  return obj;
}

/* ---------- Serveur ---------- */

let running = false, dirty = false, timer = null;
// replace : écraser la sauvegarde même si un autre appareil en a fait une plus récente
export async function uploadNow({ replace = false } = {}) {
  if (!mailSession() || running) return;
  if (!replace && mailSession().err === 'conflit') return; // en attente du choix : Récupérer ou Remplacer
  running = true; dirty = false;
  try {
    const t = await token();
    // Un autre appareil a sauvegardé depuis notre dernier envoi ou reprise : on ne l'écrase pas sans demander
    const known = mailSession().maj;
    if (!replace && known) {
      const rows = await call('/rest/v1/sauvegardes_mail?select=maj', { token: t, method: 'GET' });
      if (rows?.[0] && Date.parse(rows[0].maj) !== Date.parse(known)) throw new Error('conflit'); // « différent » et non « plus récent » : les horloges des appareils peuvent différer
    }
    const donnees = await pack();
    const maj = new Date().toISOString();
    await call('/rest/v1/sauvegardes_mail?on_conflict=user_id', { token: t, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { user_id: mailSession().uid, donnees, maj } });
    save('mailSess', { ...mailSession(), at: Date.now(), err: null, maj });
  } catch (e) {
    dirty = true;
    if (mailSession()) save('mailSess', { ...mailSession(), err: e.message });
    if (e.message !== 'session' && e.message !== 'conflit') timer = setTimeout(uploadNow, 90000);
  }
  running = false;
}
// Avant de reprendre une sauvegarde : l'appareil retient sa date, ses prochains envois la remplacent sans conflit
export const adoptRemote = row => save('mailSess', { ...mailSession(), maj: row.maj, err: null });
export async function fetchRemote() {
  const rows = await call('/rest/v1/sauvegardes_mail?select=donnees,maj', { token: await token(), method: 'GET' });
  return rows?.[0] || null;
}

// Envoi automatique : 30 secondes après le dernier changement, et en quittant l'app
export function initMail() {
  onSave(key => {
    if (!mailSession() || SKIP.has(key)) return;
    dirty = true; clearTimeout(timer); timer = setTimeout(uploadNow, 30000);
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dirty) uploadNow(); });
}
