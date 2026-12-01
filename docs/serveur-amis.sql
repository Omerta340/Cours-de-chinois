-- Serveur des amis de Zhōngwén (Supabase) : à coller une fois dans « SQL Editor », puis « Run ».
-- Chaque joueur publie sa carte d'ami (pseudo, image, chiffres de progrès) sous son numéro d'ami.
-- Un secret gardé sur son téléphone empêche quiconque d'autre de la modifier.
-- Personne ne peut lister les cartes : on ne lit que celles dont on connaît le numéro (vos amis).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.cartes (
  id text primary key check (id ~ '^[A-Z2-9]{8}$'),
  carte jsonb not null,
  secret_hash text not null,
  maj timestamptz not null default now()
);

-- Aucun accès direct à la table : tout passe par les deux fonctions ci-dessous
alter table public.cartes enable row level security;
revoke all on public.cartes from anon, authenticated;

-- Publier (ou mettre à jour) sa carte
create or replace function public.publier_carte(p_id text, p_secret text, p_carte jsonb)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  h text;
begin
  if p_id !~ '^[A-Z2-9]{8}$' or length(p_secret) < 16 or pg_column_size(p_carte) > 4000 then
    raise exception 'carte invalide';
  end if;
  select secret_hash into h from public.cartes where id = p_id;
  if h is null then
    insert into public.cartes (id, carte, secret_hash) values (p_id, p_carte, crypt(p_secret, gen_salt('bf')));
  elsif h = crypt(p_secret, h) then
    update public.cartes set carte = p_carte, maj = now() where id = p_id;
  else
    raise exception 'secret incorrect';
  end if;
end;
$$;

-- Lire les cartes de ses amis (50 au plus)
create or replace function public.lire_cartes(p_ids text[])
returns table (id text, carte jsonb, maj timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select c.id, c.carte, c.maj from public.cartes c
  where c.id = any (p_ids[1:50]);
$$;

revoke all on function public.publier_carte(text, text, jsonb) from public;
revoke all on function public.lire_cartes(text[]) from public;
grant execute on function public.publier_carte(text, text, jsonb) to anon;
grant execute on function public.lire_cartes(text[]) to anon;
