// Rappel quotidien : appelée chaque heure par pg_cron (docs/serveur-sauvegarde-duels.sql).
// Envoie une notification à ceux dont c'est l'heure choisie et qui n'ont pas encore ouvert l'app aujourd'hui.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import webpush from 'npm:web-push@3.6.7';

const TEXTES: Record<string, [string, string]> = {
  fr: ['Bao t’attend', 'Quelques minutes de chinois aujourd’hui ? Ta série compte sur toi.'],
  en: ['Bao is waiting', 'A few minutes of Chinese today? Your streak is counting on you.'],
  es: ['Bao te espera', '¿Unos minutos de chino hoy? Tu racha cuenta contigo.'],
  de: ['Bao wartet', 'Heute ein paar Minuten Chinesisch? Deine Serie zählt auf dich.'],
};

Deno.serve(async req => {
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: cfg } = await db.from('rappel_config').select('nom, valeur');
  const c = Object.fromEntries((cfg ?? []).map(r => [r.nom, r.valeur]));
  if (!c.cron || req.headers.get('x-cle') !== c.cron) return new Response('refusé', { status: 401 });
  webpush.setVapidDetails('https://omerta340.github.io/Cours-de-chinois/', c.vapid_public, c.vapid_private);

  // shortcut: lit tous les abonnements à chaque passage ; filtrer en SQL au-delà de quelques milliers
  const { data: rows } = await db.from('rappels').select('*');
  const now = Date.now();
  let sent = 0, gone = 0, failed = 0;
  for (const r of rows ?? []) {
    const local = new Date(now - r.decalage * 60000); // heure locale de l'abonné, lue en UTC
    const day = local.toISOString().slice(0, 10);
    const midnight = Date.parse(day + 'T00:00:00Z') + r.decalage * 60000; // minuit local, en vrai temps
    if (local.getUTCHours() !== r.heure || r.envoye === day || Date.parse(r.vu) >= midnight) continue;
    const [title, body] = TEXTES[r.langue] ?? TEXTES.fr;
    try {
      await webpush.sendNotification(r.abo, JSON.stringify({ title, body }), { TTL: 3 * 3600 });
      await db.from('rappels').update({ envoye: day }).eq('endpoint', r.endpoint);
      sent++;
    } catch (e) {
      // Abonnement expiré ou retiré par le téléphone : on l'oublie
      if (e?.statusCode === 404 || e?.statusCode === 410) { await db.from('rappels').delete().eq('endpoint', r.endpoint); gone++; } else failed++;
    }
  }
  return Response.json({ sent, gone, failed });
});
