-- Coin des Voisins : vrais comptes (nom + mot de passe), messages privés à part.
-- NE PAS PASSER avant que le nouveau site soit prêt : l'ancien site arrêterait de fonctionner.
begin;

create table public.membres(
  id     uuid primary key references auth.users(id) on delete cascade,
  code   text unique not null,
  porte  text not null default 'coin' check (porte in ('coin','amis')),
  rue    text,
  nom    text not null check (char_length(btrim(nom)) between 2 and 40),
  statut text not null default 'attente' check (statut in ('attente','approuve','bloque')),
  role   text not null default 'voisin'  check (role in ('voisin','admin')),
  cree   timestamptz not null default now()
);
create unique index membres_nom on public.membres (porte, lower(btrim(nom)));

-- la fiche se crée toute seule à l'inscription, toujours « en attente » et simple voisin
create function public.nouveau_membre() returns trigger language plpgsql security definer set search_path = public as $$
declare p text := case when new.raw_user_meta_data->>'porte'='amis' then 'amis' else 'coin' end;
begin
  insert into membres(id, code, porte, nom, rue) values (new.id,
    (case when p='amis' then 'a-' else 'u-' end)||substr(md5(new.id::text||clock_timestamp()::text),1,12), p,
    coalesce(nullif(btrim(new.raw_user_meta_data->>'nom'),''), 'Voisin-'||substr(new.id::text,1,6)),
    left(new.raw_user_meta_data->>'rue',60));
  return new;
end $$;
create trigger nouveau_membre after insert on auth.users for each row execute function public.nouveau_membre();

create function public.mon_code() returns text language sql stable security definer set search_path = public as
$$ select code from membres where id = auth.uid() and statut = 'approuve' $$;
-- le paquet du quartier : la porte « coin » seulement (les amis ont la radio et les outils, pas le fil)
create function public.du_coin() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from membres where id = auth.uid() and statut = 'approuve' and porte = 'coin') $$;
create function public.est_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from membres where id = auth.uid() and statut = 'approuve' and role = 'admin') $$;

alter table public.membres enable row level security;
revoke all on public.membres from anon, authenticated;
grant select, delete, update(nom, statut, role) on public.membres to authenticated;
-- un voisin voit les membres approuvés ; un ami voit seulement les amis et l'administrateur (jamais les adresses du quartier)
create policy voir on public.membres for select to authenticated
  using (id = auth.uid() or est_admin() or (statut = 'approuve' and (du_coin() or (mon_code() is not null and (porte = 'amis' or role = 'admin')))));
create policy gerer on public.membres for update to authenticated using (est_admin()) with check (est_admin());
create policy retirer on public.membres for delete to authenticated using (est_admin() and role <> 'admin');

-- le paquet partagé et le jeu : membres approuvés seulement, plus rien avec la clé publique seule
drop policy if exists voisins_state_all_access on public.voisins_state;
revoke all on public.voisins_state from anon, authenticated;
grant select, insert, update on public.voisins_state to authenticated;
create policy lire on public.voisins_state for select to authenticated using (du_coin() and (id not like 'bogue\_%' or est_admin()));
create policy ajouter on public.voisins_state for insert to authenticated with check (
  du_coin() and (id in ('riviere_montmorency_main','jeu_maison_'||mon_code(),'vu_'||mon_code()) or id like 'conso\_%'));
create policy changer on public.voisins_state for update to authenticated using (
  du_coin() and (id in ('riviere_montmorency_main','jeu_maison_'||mon_code(),'vu_'||mon_code()) or id like 'conso\_%'))
  with check (du_coin() and (id in ('riviere_montmorency_main','jeu_maison_'||mon_code(),'vu_'||mon_code()) or id like 'conso\_%'));

-- les amis ne lisent que la petite rangée « amis_partage » (musique et fond d'écran), que l'administrateur écrit
create policy lire_amis on public.voisins_state for select to authenticated using (id = 'amis_partage' and mon_code() is not null);
create policy ajouter_amis on public.voisins_state for insert to authenticated with check (id = 'amis_partage' and est_admin());
create policy changer_amis on public.voisins_state for update to authenticated using (id = 'amis_partage' and est_admin()) with check (id = 'amis_partage' and est_admin());

-- « Signaler un problème » : n'importe qui peut en ajouter un (même pas connecté), seul l'administrateur les lit
create function public.place_bogue() returns boolean language sql stable security definer set search_path = public as
$$ select count(*) < 300 from voisins_state where id like 'bogue\_%' and payload->>'regle' is null $$;
revoke all on function public.place_bogue() from public;
grant execute on function public.place_bogue() to anon, authenticated;
grant insert on public.voisins_state to anon;
create policy signaler on public.voisins_state for insert to anon, authenticated
  with check (id like 'bogue\_%' and octet_length(payload::text) < 8000 and place_bogue());
create policy traiter_bogues on public.voisins_state for update to authenticated
  using (id like 'bogue\_%' and est_admin()) with check (id like 'bogue\_%' and est_admin());

-- messages privés : seulement la personne qui écrit et celle qui reçoit
create table public.messages_prives(
  id      text primary key check (char_length(id) between 3 and 80),
  de      text not null references public.membres(code) on delete cascade,
  a       text not null references public.membres(code) on delete cascade,
  contenu jsonb not null check (pg_column_size(contenu) < 300000),
  lu      boolean not null default false,
  cree    timestamptz not null default now()
);
alter table public.messages_prives enable row level security;
revoke all on public.messages_prives from anon, authenticated;
grant select, delete, insert(id, de, a, contenu), update(lu) on public.messages_prives to authenticated;
create policy lire on public.messages_prives for select to authenticated using (mon_code() in (de, a));
create policy envoyer on public.messages_prives for insert to authenticated with check (de = mon_code());
create policy marquer on public.messages_prives for update to authenticated using (a = mon_code()) with check (a = mon_code());
create policy effacer on public.messages_prives for delete to authenticated using (mon_code() in (de, a));

-- mot de passe oublié : l'administrateur en donne un temporaire à un VOISIN (jamais à un compte admin)
create function public.mot_de_passe_temporaire(qui text, nouveau text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare cible uuid;
begin
  if not est_admin() then raise exception 'Réservé à l''administrateur'; end if;
  if char_length(nouveau) < 8 then raise exception 'Au moins 8 caractères'; end if;
  select id into cible from membres where code = qui and role <> 'admin';
  if cible is null then raise exception 'Voisin introuvable'; end if;
  update auth.users set encrypted_password = crypt(nouveau, gen_salt('bf', 10)) where id = cible;
  -- les appareils déjà connectés avec l'ancien mot de passe doivent se reconnecter
  if to_regclass('auth.sessions') is not null then execute 'delete from auth.sessions where user_id = $1' using cible; end if;
end $$;

revoke all on function public.nouveau_membre(), public.mon_code(), public.du_coin(), public.est_admin(), public.mot_de_passe_temporaire(text,text) from public, anon;
grant execute on function public.mon_code(), public.du_coin(), public.est_admin(), public.mot_de_passe_temporaire(text,text) to authenticated;
commit;
