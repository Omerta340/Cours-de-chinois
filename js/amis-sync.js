// Mise à jour automatique des amis, par un petit serveur gratuit (Supabase).
// Chaque joueur publie sa carte d'ami (pseudo, image, chiffres de progrès) sous son numéro d'ami ;
// un secret, gardé sur l'appareil, empêche quiconque d'autre de la modifier.
// On lit ensuite les cartes de ses amis à partir de leurs numéros.
import { AMIS_SERVEUR } from './config.js';
import { load, save } from './core.js';

export const syncOn = () => !!(AMIS_SERVEUR.url && AMIS_SERVEUR.cle);

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
function secret() {
  let s = load('amiSecret', null);
  if (!s) {
    s = [...crypto.getRandomValues(new Uint8Array(24))].map(x => ALPHA[x % ALPHA.length]).join('');
    save('amiSecret', s);
  }
  return s;
}

async function rpc(name, body, keepalive = false) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(`${AMIS_SERVEUR.url.replace(/\/+$/, '')}/rest/v1/rpc/${name}`, {
      method: 'POST',
      signal: ctrl.signal,
      keepalive, // la requête part même si l'app passe en arrière-plan
      // (une ancienne clé « anon » s'envoie aussi en Authorization ; une clé « publishable » seulement en apikey)
      headers: { apikey: AMIS_SERVEUR.cle, ...(AMIS_SERVEUR.cle.startsWith('eyJ') ? { Authorization: `Bearer ${AMIS_SERVEUR.cle}` } : {}), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) throw new Error(/secret/i.test(text) ? 'secret' : `serveur ${res.status}`);
    return text ? JSON.parse(text) : null;
  } finally {
    clearTimeout(timer);
  }
}

// Publie ma carte (créée la première fois, mise à jour ensuite)
export const publishCard = (card, keepalive = false) => rpc('publier_carte', { p_id: card.i, p_secret: secret(), p_carte: card }, keepalive);
// Les cartes de mes amis : [{ id, carte, maj }]
export const fetchCards = ids => (ids.length ? rpc('lire_cartes', { p_ids: ids.slice(0, 50) }) : Promise.resolve([]));
