// Rappel quotidien : appelée chaque heure par pg_cron (docs/serveur-sauvegarde-duels.sql).
// Envoie une notification à ceux dont c'est l'heure et un des jours choisis et qui n'ont pas encore atteint l'objectif du jour.
// Appelée aussi par l'app (bouton « Essayer ») avec { essai: endpoint } : une notification tout de suite, au plus une par minute.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import webpush from 'npm:web-push@3.6.7';

const TEXTES: Record<string, [string, string]> = {
  fr: ['Bao t’attend', 'Quelques minutes de chinois aujourd’hui ? Ta série compte sur toi.'],
  en: ['Bao is waiting', 'A few minutes of Chinese today? Your streak is counting on you.'],
  es: ['Bao te espera', '¿Unos minutos de chino hoy? Tu racha cuenta contigo.'],
  de: ['Bao wartet', 'Heute ein paar Minuten Chinesisch? Deine Serie zählt auf dich.'],
};
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: CORS });

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: cfg } = await db.from('rappel_config').select('nom, valeur');
  const c = Object.fromEntries((cfg ?? []).map(r => [r.nom, r.valeur]));
  webpush.setVapidDetails('https://omerta340.github.io/Cours-de-chinois/', c.vapid_public, c.vapid_private);
  const send = (r: any) => {
    const [title, body] = TEXTES[r.langue] ?? TEXTES.fr;
    return webpush.sendNotification(r.abo, JSON.stringify({ title, body: r.texte || body }), { TTL: 3 * 3600 });
  };
  const body = await req.json().catch(() => ({}));

  // Essai depuis l'app : seulement vers un abonnement connu, au plus une fois par minute
  if (typeof body.essai === 'string') {
    const { data: r } = await db.from('rappels').select('*').eq('endpoint', body.essai).maybeSingle();
    if (!r) return reply({ erreur: 'inconnu' }, 404);
    if (r.essai && Date.now() - Date.parse(r.essai) < 60000) return reply({ erreur: 'attendre' }, 429);
    await db.from('rappels').update({ essai: new Date().toISOString() }).eq('endpoint', r.endpoint);
    try { await send(r); return reply({ ok: true }); } catch (e) { return reply({ erreur: 'envoi', code: e?.statusCode ?? null }, 502); }
  }

  if (!c.cron || req.headers.get('x-cle') !== c.cron) return reply('refusé', 401);
  // shortcut: lit tous les abonnements à chaque passage ; filtrer en SQL au-delà de quelques milliers
  const { data: rows } = await db.from('rappels').select('*');
  const now = Date.now();
  let sent = 0, gone = 0, failed = 0;
  for (const r of rows ?? []) {
    const local = new Date(now - r.decalage * 60000); // heure locale de l'abonné, lue en UTC
    const day = local.toISOString().slice(0, 10);
    const midnight = Date.parse(day + 'T00:00:00Z') + r.decalage * 60000; // minuit local, en vrai temps
    // jours : un bit par jour de la semaine (1 = dimanche, 2 = lundi… 64 = samedi)
    if (local.getUTCHours() !== r.heure || !((r.jours ?? 127) >> local.getUTCDay() & 1) || r.envoye === day || Date.parse(r.vu) >= midnight) continue;
    try {
      await send(r);
      await db.from('rappels').update({ envoye: day }).eq('endpoint', r.endpoint);
      sent++;
    } catch (e) {
      // Abonnement expiré ou retiré par le téléphone : on l'oublie
      if (e?.statusCode === 404 || e?.statusCode === 410) { await db.from('rappels').delete().eq('endpoint', r.endpoint); gone++; } else failed++;
    }
  }
  return reply({ sent, gone, failed });
});
