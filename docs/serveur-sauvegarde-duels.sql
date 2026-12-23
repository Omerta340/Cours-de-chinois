-- Sauvegarde en ligne et duels entre amis (Zhōngwén) : à coller une fois dans Supabase › SQL Editor, puis « Run ».
-- À faire après docs/serveur-amis.sql (les duels utilisent le secret des cartes d'ami).
--
-- Sauvegarde : la progression est chiffrée sur le téléphone avec le mot de passe du compte.
-- Le serveur ne garde qu'un bloc illisible ; pour le relire, il faut un jeton tiré du mot de passe.
-- Duels : un joueur lance 10 questions à un ami, qui a 3 jours pour jouer les mêmes.
-- Comme pour les cartes, aucun accès direct aux tables : tout passe par les fonctions ci-dessous.

create extension if not exists pgcrypto with schema extensions;

/* ---------- Sauvegardes ---------- */

create table if not exists public.sauvegardes (
  id text primary key check (id ~ '^[A-Z2-9]{8}$'),
  donnees text not null,          -- progression chiffrée (AES-GCM) : illisible sans le mot de passe
  ecriture_hash text not null,    -- secret du téléphone, pour mettre à jour
  lecture_hash text not null,     -- jeton tiré du mot de passe, pour récupérer
  maj timestamptz not null default now()
);
alter table public.sauvegardes enable row level security;
revoke all on public.sauvegardes from anon, authenticated;

-- Essais de mot de passe ratés (récupération) : au plus 10 par heure et par compte
alter table public.sauvegardes add column if not exists echecs int not null default 0;
alter table public.sauvegardes add column if not exists echec_debut timestamptz;

-- Enregistrer (ou mettre à jour) sa sauvegarde. p_maj : date de la dernière sauvegarde connue de l'appareil ;
-- si le serveur a plus récent (un autre appareil a sauvegardé), refus « conflit ». p_maj vide : on remplace.
-- Rend la date de la sauvegarde enregistrée.
drop function if exists public.sauver(text, text, text, text);
create or replace function public.sauver(p_id text, p_secret text, p_lecture text, p_donnees text, p_maj timestamptz default null)
returns timestamptz
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  h text;
  m timestamptz;
begin
  if p_id !~ '^[A-Z2-9]{8}$' or length(p_secret) < 16 or length(p_lecture) < 16 or length(p_donnees) > 2000000 then
    raise exception 'sauvegarde invalide';
  end if;
  select s.ecriture_hash, s.maj into h, m from public.sauvegardes s where s.id = p_id for update;
  if h is null then
    insert into public.sauvegardes (id, donnees, ecriture_hash, lecture_hash)
    values (p_id, p_donnees, crypt(p_secret, gen_salt('bf')), crypt(p_lecture, gen_salt('bf')))
    returning maj into m;
  elsif h = crypt(p_secret, h) then
    if p_maj is not null and m <> p_maj then raise exception 'conflit'; end if;
    update public.sauvegardes s
    set donnees = p_donnees, lecture_hash = crypt(p_lecture, gen_salt('bf')), maj = now()
    where s.id = p_id
    returning s.maj into m;
  else
    raise exception 'secret incorrect';
  end if;
  return m;
end;
$$;

-- Récupérer sa sauvegarde : numéro de compte + jeton tiré du mot de passe.
-- Après 10 jetons faux en une heure, le compte refuse les essais jusqu'à la fin de l'heure.
create or replace function public.recuperer(p_id text, p_lecture text)
returns table (donnees text, maj timestamptz)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  s public.sauvegardes;
  recent boolean;
begin
  select * into s from public.sauvegardes x where x.id = p_id for update;
  if not found then return; end if;
  recent := coalesce(s.echec_debut > now() - interval '1 hour', false);
  if recent and s.echecs >= 10 then raise exception 'trop d''essais'; end if;
  if s.lecture_hash = crypt(p_lecture, s.lecture_hash) then
    if s.echecs > 0 then update public.sauvegardes x set echecs = 0 where x.id = p_id; end if;
    return query select s.donnees, s.maj;
  else
    update public.sauvegardes x
    set echecs = case when recent then x.echecs + 1 else 1 end,
        echec_debut = case when recent then x.echec_debut else now() end
    where x.id = p_id;
  end if;
end;
$$;

/* ---------- Duels ---------- */

create table if not exists public.duels (
  id uuid primary key default gen_random_uuid(),
  de text not null check (de ~ '^[A-Z2-9]{8}$'),
  a text not null check (a ~ '^[A-Z2-9]{8}$'),
  questions jsonb not null,
  score_de int not null,
  score_a int,
  cree timestamptz not null default now(),
  joue timestamptz
);
create index if not exists duels_de on public.duels (de);
create index if not exists duels_a on public.duels (a);
alter table public.duels enable row level security;
revoke all on public.duels from anon, authenticated;

-- Le secret d'un joueur est celui de sa carte d'ami (fonction interne)
create or replace function public.secret_ok(p_id text, p_secret text)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (select 1 from public.cartes c where c.id = p_id and c.secret_hash = crypt(p_secret, c.secret_hash));
$$;
-- Fonction interne : Supabase donne d'office l'exécution à anon et authenticated, on la leur retire
revoke all on function public.secret_ok(text, text) from public, anon, authenticated;

-- Lancer un duel, avec son propre score
create or replace function public.lancer_duel(p_de text, p_secret text, p_a text, p_questions jsonb, p_score int)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  nid uuid;
begin
  if not public.secret_ok(p_de, p_secret) then raise exception 'secret incorrect'; end if;
  if p_a !~ '^[A-Z2-9]{8}$' or p_a = p_de or pg_column_size(p_questions) > 8000 or p_score not between 0 and 20 then
    raise exception 'duel invalide';
  end if;
  if (select count(*) from public.duels d where d.de = p_de and d.cree > now() - interval '1 day') >= 20 then
    raise exception 'trop de duels';
  end if;
  insert into public.duels (de, a, questions, score_de) values (p_de, p_a, p_questions, p_score) returning id into nid;
  return nid;
end;
$$;

-- Mes duels des deux dernières semaines (lancés ou reçus)
create or replace function public.mes_duels(p_id text, p_secret text)
returns table (id uuid, de text, a text, questions jsonb, score_de int, score_a int, cree timestamptz, joue timestamptz)
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
begin
  if not public.secret_ok(p_id, p_secret) then raise exception 'secret incorrect'; end if;
  return query
    select d.id, d.de, d.a, d.questions, d.score_de, d.score_a, d.cree, d.joue
    from public.duels d
    where (d.de = p_id or d.a = p_id) and d.cree > now() - interval '14 days'
    order by d.cree desc
    limit 30;
end;
$$;

-- Jouer un duel reçu (dans les 3 jours)
create or replace function public.jouer_duel(p_duel uuid, p_id text, p_secret text, p_score int)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.secret_ok(p_id, p_secret) then raise exception 'secret incorrect'; end if;
  if p_score not between 0 and 20 then raise exception 'duel invalide'; end if;
  update public.duels d set score_a = p_score, joue = now()
  where d.id = p_duel and d.a = p_id and d.score_a is null and d.cree > now() - interval '3 days';
  if not found then raise exception 'duel indisponible'; end if;
end;
$$;

revoke all on function public.sauver(text, text, text, text) from public;
revoke all on function public.recuperer(text, text) from public;
revoke all on function public.lancer_duel(text, text, text, jsonb, int) from public;
revoke all on function public.mes_duels(text, text) from public;
revoke all on function public.jouer_duel(uuid, text, text, int) from public;
grant execute on function public.sauver(text, text, text, text) to anon;
grant execute on function public.recuperer(text, text) to anon;
grant execute on function public.lancer_duel(text, text, text, jsonb, int) to anon;
grant execute on function public.mes_duels(text, text) to anon;
grant execute on function public.jouer_duel(uuid, text, text, int) to anon;

-- Récupération par e-mail (Supabase Auth, code à 6 chiffres) : la progression, lisible seulement par son propriétaire.
-- Prérequis : Authentication › Email Templates › « Magic Link » et « Confirm signup » doivent contenir {{ .Token }} ;
-- pour envoyer à tout le monde, configurer un SMTP personnalisé (Authentication › Emails › SMTP Settings).
create table if not exists public.sauvegardes_mail (
  user_id uuid primary key references auth.users(id) on delete cascade,
  donnees text not null check (length(donnees) < 6000000),
  maj timestamptz not null default now()
);
alter table public.sauvegardes_mail enable row level security;
revoke all on public.sauvegardes_mail from anon;
grant select, insert, update on public.sauvegardes_mail to authenticated;
create policy sm_lire on public.sauvegardes_mail for select to authenticated using ((select auth.uid()) = user_id);
create policy sm_creer on public.sauvegardes_mail for insert to authenticated with check ((select auth.uid()) = user_id);
create policy sm_maj on public.sauvegardes_mail for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ============================================================================
-- Rappel quotidien par notification (js/rappel.js, supabase/functions/rappel-quotidien)
-- Prérequis : déployer la fonction rappel-quotidien (sans vérification JWT : elle vérifie elle-même l'en-tête x-cle),
-- puis remplir rappel_config avec vapid_public (la même que RAPPEL_CLE dans js/config.js), vapid_private et cron (texte au hasard).
-- ============================================================================
create table if not exists public.rappels (
  endpoint text primary key check (length(endpoint) < 1000 and endpoint like 'https://%'),
  abo jsonb not null check (pg_column_size(abo) < 4000),
  heure smallint not null check (heure between 0 and 23),
  decalage smallint not null check (decalage between -840 and 840),
  langue text not null default 'fr' check (langue in ('fr','en','es','de')),
  vu timestamptz not null default now(),
  envoye date
);
alter table public.rappels enable row level security;
revoke all on public.rappels from anon, authenticated;

create table if not exists public.rappel_config (nom text primary key, valeur text not null);
alter table public.rappel_config enable row level security;
revoke all on public.rappel_config from anon, authenticated;

create or replace function public.rappel_inscrire(p_abo jsonb, p_heure int, p_decalage int, p_langue text)
returns void language sql security definer set search_path = '' as $$
  insert into public.rappels (endpoint, abo, heure, decalage, langue, vu)
  values (p_abo->>'endpoint', p_abo, p_heure, p_decalage, p_langue, now())
  on conflict (endpoint) do update set abo = excluded.abo, heure = excluded.heure, decalage = excluded.decalage, langue = excluded.langue, vu = now();
$$;
create or replace function public.rappel_vu(p_endpoint text, p_decalage int)
returns void language sql security definer set search_path = '' as $$
  update public.rappels set vu = now(), decalage = p_decalage where endpoint = p_endpoint;
$$;
create or replace function public.rappel_retirer(p_endpoint text)
returns void language sql security definer set search_path = '' as $$
  delete from public.rappels where endpoint = p_endpoint;
$$;
revoke all on function public.rappel_inscrire(jsonb, int, int, text), public.rappel_vu(text, int), public.rappel_retirer(text) from public;
grant execute on function public.rappel_inscrire(jsonb, int, int, text), public.rappel_vu(text, int), public.rappel_retirer(text) to anon, authenticated;

-- Texte du rappel (mot à revoir) et essai depuis l'app ; « vu » = objectif du jour atteint
alter table public.rappels add column if not exists texte text check (length(texte) <= 300), add column if not exists essai timestamptz;
alter table public.rappels alter column vu set default '-infinity';
create or replace function public.rappel_inscrire(p_abo jsonb, p_heure int, p_decalage int, p_langue text)
returns void language sql security definer set search_path = '' as $$
  insert into public.rappels (endpoint, abo, heure, decalage, langue)
  values (p_abo->>'endpoint', p_abo, p_heure, p_decalage, p_langue)
  on conflict (endpoint) do update set abo = excluded.abo, heure = excluded.heure, decalage = excluded.decalage, langue = excluded.langue;
$$;
create or replace function public.rappel_maj(p_endpoint text, p_decalage int, p_texte text, p_fait boolean)
returns void language sql security definer set search_path = '' as $$
  update public.rappels set decalage = p_decalage, texte = left(p_texte, 300), vu = case when p_fait then now() else vu end
  where endpoint = p_endpoint;
$$;
revoke all on function public.rappel_maj(text, int, text, boolean) from public;
grant execute on function public.rappel_maj(text, int, text, boolean) to anon, authenticated;

-- Jours du rappel : un bit par jour (1 = dimanche, 2 = lundi… 64 = samedi ; 127 = tous les jours)
alter table public.rappels add column if not exists jours smallint not null default 127 check (jours between 1 and 127);
drop function if exists public.rappel_inscrire(jsonb, int, int, text);
create function public.rappel_inscrire(p_abo jsonb, p_heure int, p_decalage int, p_langue text, p_jours int default 127)
returns void language sql security definer set search_path = '' as $$
  insert into public.rappels (endpoint, abo, heure, decalage, langue, jours)
  values (p_abo->>'endpoint', p_abo, p_heure, p_decalage, p_langue, p_jours)
  on conflict (endpoint) do update set abo = excluded.abo, heure = excluded.heure, decalage = excluded.decalage, langue = excluded.langue, jours = excluded.jours;
$$;
revoke all on function public.rappel_inscrire(jsonb, int, int, text, int) from public;
grant execute on function public.rappel_inscrire(jsonb, int, int, text, int) to anon, authenticated;

create extension if not exists pg_net schema extensions;
create extension if not exists pg_cron;
-- Chaque heure : la fonction envoie les rappels dont c'est l'heure (remplacer <projet> par l'identifiant du projet)
select cron.schedule('rappel-quotidien', '0 * * * *', $$
  select net.http_post(
    url := 'https://<projet>.supabase.co/functions/v1/rappel-quotidien',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cle', (select valeur from public.rappel_config where nom = 'cron')),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000); -- 5 s par défaut : trop court quand la fonction doit démarrer
$$);

-- Signalements : erreurs de contenu et pannes, envoyées par l'app quand la personne touche « Envoyer ».
-- On peut seulement déposer (aucune lecture depuis l'app) ; 200 par jour au plus pour tous, effacés après 90 jours.
create table if not exists public.signalements (
  id bigint generated always as identity primary key,
  recu timestamptz not null default now(),
  texte text not null check (length(texte) between 1 and 8000)
);
alter table public.signalements enable row level security;
revoke all on public.signalements from anon, authenticated;
create or replace function public.signaler(p_texte text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.signalements where recu < now() - interval '90 days';
  if (select count(*) from public.signalements where recu > now() - interval '1 day') >= 200 then
    raise exception 'trop de signalements aujourd''hui';
  end if;
  insert into public.signalements (texte) values (left(p_texte, 8000));
end;
$$;
revoke all on function public.signaler(text) from public;
grant execute on function public.signaler(text) to anon, authenticated;

-- Supprimer son compte (Réglages › Confidentialité) : carte, duels et sauvegarde, avec le secret de l'appareil.
-- Si la carte ou la sauvegarde appartient à un autre appareil, rien n'est effacé et l'app le dit.
create or replace function public.effacer(p_id text, p_secret text)
returns void language plpgsql security definer set search_path = 'public', 'extensions' as $$
begin
  if public.secret_ok(p_id, p_secret) then
    delete from public.duels where de = p_id or a = p_id;
    delete from public.cartes where id = p_id;
  end if;
  delete from public.sauvegardes where id = p_id and ecriture_hash = crypt(p_secret, ecriture_hash);
  if exists (select 1 from public.cartes where id = p_id) or exists (select 1 from public.sauvegardes where id = p_id) then
    raise exception 'secret incorrect';
  end if;
end;
$$;
revoke all on function public.effacer(text, text) from public;
grant execute on function public.effacer(text, text) to anon, authenticated;
-- Le compte e-mail de la personne connectée, avec sa sauvegarde (sauvegardes_mail suit, « on delete cascade »)
create or replace function public.effacer_mail()
returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.effacer_mail() from public, anon;
grant execute on function public.effacer_mail() to authenticated;
