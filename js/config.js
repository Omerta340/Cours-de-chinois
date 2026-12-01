// Serveur des amis : mise à jour automatique des progrès de vos amis (service gratuit Supabase).
// Tant que ces deux cases sont vides, l'app fonctionne sans serveur : les progrès passent par les codes d'ami.
// Mise en place : voir docs/serveur-amis.sql (le script à coller dans Supabase).
export const AMIS_SERVEUR = {
  url: '', // l'adresse du projet, par exemple https://abcdefghijkl.supabase.co
  cle: '', // la clé « anon public » du projet : elle est faite pour être publique
};
