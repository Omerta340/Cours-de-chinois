// Serveur des amis : mise à jour automatique des progrès de vos amis (service gratuit Supabase).
// Si ces deux cases sont vides, l'app fonctionne sans serveur : les progrès passent alors par les codes d'ami.
// Mise en place : voir docs/serveur-amis.sql (le script à coller dans Supabase).
export const AMIS_SERVEUR = {
  url: 'https://nhfxebxpndoagtgeftwx.supabase.co', // l'adresse du projet
  cle: 'sb_publishable_NXlfPMXpq0R2DcYkmvNKqQ_lQBuQL1u', // la clé publique du projet : elle est faite pour être publique
};
