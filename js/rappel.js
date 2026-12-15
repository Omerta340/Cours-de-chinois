// Rappel quotidien : une notification à l'heure choisie, si l'objectif du jour n'est pas encore atteint.
// Le serveur (Supabase, fonction rappel-quotidien) envoie ; ici on s'abonne et on dit « ouverte aujourd'hui ».
import { AMIS_SERVEUR, RAPPEL_CLE } from './config.js';
import { load, save, onSave, pinyinText } from './core.js';
import { WORDS } from './data.js';
import { today, goalReached, reviewQueue, isSeen } from './store.js';
import { rpc } from './amis-sync.js';
import { lang, tx } from './i18n.js';

// Sur iPhone, seulement dans l'app ajoutée à l'écran d'accueil (iOS 16.4 et plus)
export const rappelPossible = () => !!(AMIS_SERVEUR.url && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
export const rappelHeure = () => load('rappel', null)?.heure ?? null;
// Jours : un bit par jour (1 = dimanche, 2 = lundi… 64 = samedi), comme getDay()
export const rappelJours = () => load('rappel', null)?.jours ?? 127;

const bytes = b64 => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));

export async function rappelActiver(heure, jours = rappelJours()) {
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('refus');
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(RAPPEL_CLE) }));
  await rpc('rappel_inscrire', { p_abo: sub.toJSON(), p_heure: heure, p_decalage: new Date().getTimezoneOffset(), p_langue: lang, p_jours: jours });
  save('rappel', { heure, jours, endpoint: sub.endpoint });
}

export async function rappelCouper() {
  const r = load('rappel', null);
  localStorage.removeItem('zhongwen_rappel');
  if (!r) return;
  await rpc('rappel_retirer', { p_endpoint: r.endpoint }).catch(() => {});
  await (await navigator.serviceWorker.ready).pushManager.getSubscription().then(s => s?.unsubscribe()).catch(() => {});
}

// À l'ouverture, au retour dans l'app et quand l'objectif du jour est atteint : le serveur reçoit
// le mot à revoir (texte du prochain rappel) et sait si l'objectif est atteint (alors pas de rappel aujourd'hui)
let last = 0, lastDone = false;
const maj = () => {
  const r = load('rappel', null);
  if (!r) return;
  const fait = goalReached(today());
  if (Date.now() - last < 3600000 && fait === lastDone) return;
  last = Date.now(); lastDone = fait;
  const w = reviewQueue()[0] || WORDS.find(isSeen) || WORDS[0];
  const texte = tx('{hz} {py} ({sens}) : tu t’en souviens ?', { hz: w.hanzi, py: pinyinText(w.py), sens: w.fr });
  rpc('rappel_maj', { p_endpoint: r.endpoint, p_decalage: new Date().getTimezoneOffset(), p_texte: texte, p_fait: fait }).catch(() => { last = 0; });
};
export function initRappel() {
  maj();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') maj(); });
  onSave(k => { if (k === 'activity' && !lastDone && goalReached(today())) maj(); });
}

// Bouton « Essayer » : une notification tout de suite (au plus une par minute)
export async function rappelEssai() {
  const r = load('rappel', null);
  if (!r) return;
  last = 0; maj(); // le texte du jour d'abord
  await new Promise(ok => setTimeout(ok, 800));
  const res = await fetch(`${AMIS_SERVEUR.url.replace(/\/+$/, '')}/functions/v1/rappel-quotidien`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: AMIS_SERVEUR.cle }, body: JSON.stringify({ essai: r.endpoint }),
  });
  if (res.status === 429) throw new Error('attendre');
  if (!res.ok) throw new Error('envoi');
}
