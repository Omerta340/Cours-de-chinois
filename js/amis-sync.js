// Mise à jour automatique des amis, sauvegarde en ligne et duels, par un petit serveur gratuit (Supabase).
// Chaque joueur publie sa carte d'ami (pseudo, image, chiffres de progrès) sous son numéro d'ami ;
// un secret, gardé sur l'appareil, empêche quiconque d'autre de la modifier.
// On lit ensuite les cartes de ses amis à partir de leurs numéros.
import { AMIS_SERVEUR } from './config.js';
import { load, save } from './core.js';

export const syncOn = () => !!(AMIS_SERVEUR.url && AMIS_SERVEUR.cle);

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
export function secret() {
  let s = load('amiSecret', null);
  if (!s) {
    s = [...crypto.getRandomValues(new Uint8Array(24))].map(x => ALPHA[x % ALPHA.length]).join('');
    save('amiSecret', s);
  }
  return s;
}

export async function rpc(name, body, keepalive = false) {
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
    // secret : mauvais secret ; absent : le script du serveur n'est pas encore installé ; indisponible : duel expiré ou déjà joué
    // conflit : un autre appareil a sauvegardé entre-temps ; essais : trop de mots de passe faux pour ce compte
    if (!res.ok) throw new Error(/secret/i.test(text) ? 'secret' : /indisponible/.test(text) ? 'indisponible' : /conflit/.test(text) ? 'conflit' : /essais/.test(text) ? 'essais' : res.status === 404 || /PGRST202|Could not find the function/.test(text) ? 'absent' : `serveur ${res.status}`);
    return text ? JSON.parse(text) : null;
  } finally {
    clearTimeout(timer);
  }
}

// Publie ma carte (créée la première fois, mise à jour ensuite)
export const publishCard = (card, keepalive = false) => rpc('publier_carte', { p_id: card.i, p_secret: secret(), p_carte: card }, keepalive);
// Les cartes de mes amis : [{ id, carte, maj }]
// Efface du serveur ma carte, mes duels et ma sauvegarde
export const eraseOnline = id => rpc('effacer', { p_id: id, p_secret: secret() });
export const fetchCards = ids => (ids.length ? rpc('lire_cartes', { p_ids: ids.slice(0, 50) }) : Promise.resolve([]));

/* ---------- Sauvegarde en ligne (docs/serveur-sauvegarde-duels.sql) ---------- */

// La progression arrive déjà chiffrée ; lecture : jeton tiré du mot de passe
// maj : date de la dernière sauvegarde connue (le serveur refuse s'il a plus récent) ; null pour remplacer. Rend la nouvelle date.
export const saveBackup = (id, lecture, donnees, maj) => rpc('sauver', { p_id: id, p_secret: secret(), p_lecture: lecture, p_donnees: donnees, p_maj: maj ?? null });
export const loadBackup = (id, lecture) => rpc('recuperer', { p_id: id, p_lecture: lecture }).then(rows => rows?.[0] || null);

/* ---------- Duels ---------- */

export const launchDuel = (de, a, questions, score) => rpc('lancer_duel', { p_de: de, p_secret: secret(), p_a: a, p_questions: questions, p_score: score });
export const fetchDuels = id => rpc('mes_duels', { p_id: id, p_secret: secret() });
export const playDuel = (duel, id, score) => rpc('jouer_duel', { p_duel: duel, p_id: id, p_secret: secret(), p_score: score });
