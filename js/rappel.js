// Rappel quotidien : une notification à l'heure choisie, si l'app n'a pas été ouverte ce jour-là.
// Le serveur (Supabase, fonction rappel-quotidien) envoie ; ici on s'abonne et on dit « ouverte aujourd'hui ».
import { AMIS_SERVEUR, RAPPEL_CLE } from './config.js';
import { load, save } from './core.js';
import { rpc } from './amis-sync.js';
import { lang } from './i18n.js';

// Sur iPhone, seulement dans l'app ajoutée à l'écran d'accueil (iOS 16.4 et plus)
export const rappelPossible = () => !!(AMIS_SERVEUR.url && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
export const rappelHeure = () => load('rappel', null)?.heure ?? null;

const bytes = b64 => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));

export async function rappelActiver(heure) {
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('refus');
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(RAPPEL_CLE) }));
  await rpc('rappel_inscrire', { p_abo: sub.toJSON(), p_heure: heure, p_decalage: new Date().getTimezoneOffset(), p_langue: lang });
  save('rappel', { heure, endpoint: sub.endpoint });
}

export async function rappelCouper() {
  const r = load('rappel', null);
  localStorage.removeItem('zhongwen_rappel');
  if (!r) return;
  await rpc('rappel_retirer', { p_endpoint: r.endpoint }).catch(() => {});
  await (await navigator.serviceWorker.ready).pushManager.getSubscription().then(s => s?.unsubscribe()).catch(() => {});
}

// À l'ouverture et au retour dans l'app (au plus une fois par heure) : pas de rappel aujourd'hui
let last = 0;
const seen = () => {
  const r = load('rappel', null);
  if (!r || Date.now() - last < 3600000) return;
  last = Date.now();
  rpc('rappel_vu', { p_endpoint: r.endpoint, p_decalage: new Date().getTimezoneOffset() }).catch(() => { last = 0; });
};
export function initRappel() {
  seen();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') seen(); });
}
