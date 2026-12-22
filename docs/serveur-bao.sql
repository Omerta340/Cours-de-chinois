-- Parler avec Bao et L'œil de Bao : limite par jour et par personne (fonction supabase/functions/bao).
-- À coller dans Supabase › SQL Editor, après serveur-sauvegarde-duels.sql (qui crée la table rappel_config).
-- La clé de l'IA se met dans Supabase › Edge Functions › Secrets, sous le nom ANTHROPIC_API_KEY (jamais ici).

create table if not exists public.bao_usage (
  user_id uuid not null references auth.users on delete cascade,
  jour date not null,
  messages int not null default 0,
  photos int not null default 0,
  primary key (user_id, jour)
);
alter table public.bao_usage enable row level security;
revoke all on public.bao_usage from anon, authenticated;

-- Compte une utilisation (p_n = 1) ou la rend (p_n = -1) ; renvoie ce qui reste aujourd'hui, ou -1 si la limite est atteinte
create or replace function public.bao_compter(p_user uuid, p_type text, p_max int, p_n int default 1)
returns int language plpgsql security definer set search_path = '' as $$
declare
  j date := (now() at time zone 'Europe/Paris')::date;
  n int;
begin
  insert into public.bao_usage (user_id, jour) values (p_user, j) on conflict do nothing;
  if p_type = 'photo' then
    update public.bao_usage set photos = greatest(photos + p_n, 0) where user_id = p_user and jour = j and photos + p_n <= p_max returning photos into n;
  else
    update public.bao_usage set messages = greatest(messages + p_n, 0) where user_id = p_user and jour = j and messages + p_n <= p_max returning messages into n;
  end if;
  return coalesce(p_max - n, -1);
end $$;
revoke execute on function public.bao_compter(uuid, text, int, int) from public, anon, authenticated;
grant execute on function public.bao_compter(uuid, text, int, int) to service_role;

-- Le modèle utilisé se change ici, sans toucher au code (remplacer <modèle> par son identifiant)
insert into public.rappel_config (nom, valeur) values ('bao_modele', '<modèle>') on conflict (nom) do update set valeur = excluded.valeur;
