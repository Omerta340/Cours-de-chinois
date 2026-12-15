// Serveur des amis : mise à jour automatique des progrès de vos amis (service gratuit Supabase).
// Si ces deux cases sont vides, l'app fonctionne sans serveur : les progrès passent alors par les codes d'ami.
// Mise en place : coller dans Supabase docs/serveur-amis.sql, puis docs/serveur-sauvegarde-duels.sql (sauvegarde en ligne et duels).
// Clé publique des notifications du rappel quotidien (la clé privée reste sur le serveur)
export const RAPPEL_CLE = 'BJphEn7nJqzraZ7uECxeiMvnG6JtG3_cBNj1qBexGH89r3OmPqVlRUM4Hl-Y6HfL1A_yL5nUURC8U_BcpemFy_M';
export const AMIS_SERVEUR = {
  url: 'https://nhfxebxpndoagtgeftwx.supabase.co', // l'adresse du projet
  cle: 'sb_publishable_NXlfPMXpq0R2DcYkmvNKqQ_lQBuQL1u', // la clé publique du projet : elle est faite pour être publique
};
