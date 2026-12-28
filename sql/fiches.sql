-- Coin des Voisins : chaque chose dans sa rangée, avec son propriétaire.
-- À passer APRÈS comptes.sql et notifications.sql. Ajoute seulement : l'ancien paquet n'est pas touché ici.
-- Personne n'écrit directement dans la table : tout passe par « coin_ecrire », qui vérifie à qui appartient chaque chose.
begin;

create sequence public.coin_ordre;
revoke all on sequence public.coin_ordre from public, anon, authenticated;

create table public.coin_fiches(
  sorte  text not null,
  id     text not null check (id ~ '^[A-Za-z0-9_.:|-]{1,200}$'),
  de     text not null,                       -- à qui c'est
  avec   text,                                -- l'autre personne (rendez-vous, partie à deux)
  data   jsonb not null check (jsonb_typeof(data) = 'object'),
  efface boolean not null default false,
  n      bigint not null default nextval('public.coin_ordre'),
  quand  timestamptz not null default now(),
  primary key (sorte, id)
);
create unique index coin_fiches_n on public.coin_fiches(n);
create index coin_fiches_de on public.coin_fiches(de, sorte);
create index coin_fiches_avec on public.coin_fiches(avec) where avec is not null;
create index coin_fiches_post on public.coin_fiches((data->>'post')) where sorte = 'com';

-- ce que chaque chose était avant d'être changée ou enlevée (30 jours), lisible par l'administrateur seulement
create table public.coin_historique(
  h bigint generated always as identity primary key,
  sorte text not null, id text not null, de text not null, data jsonb not null, efface boolean not null,
  par text not null, quand timestamptz not null default now()
);
create index coin_historique_quand on public.coin_historique(quand);

alter table public.coin_fiches enable row level security;
alter table public.coin_historique enable row level security;
revoke all on public.coin_fiches, public.coin_historique from public, anon, authenticated;
grant select on public.coin_fiches, public.coin_historique to authenticated;

-- ---------- qui peut lire quoi ----------
create policy lire on public.coin_fiches for select to authenticated using (
  (select public.du_coin()) and (
    sorte in ('profil','presence','pub','com','rea','sondage','np','score','alerte','contact','reco','reglage','texte')
    or (sorte in ('rdv','partie') and (select public.mon_code()) in (de, avec))
    or (sorte in ('prefs','vote','conf','vu','stat','lk') and de = (select public.mon_code()))
    or (sorte = 'restr' and id = (select public.mon_code()))
    or (sorte in ('vote','conf','vu','stat','lk','restr','sig','sec','coffre') and (select public.est_admin()))
  ));
create policy lire on public.coin_historique for select to authenticated using ((select public.est_admin()) and sorte not in ('rdv','partie','prefs'));

-- une section fermée par l'administrateur (« Restreindre ») l'est aussi dans la base
create function public.coin_ferme(quoi text) returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select case
      when coalesce(data->>'off','') not in ('','0','false') then false
      when coalesce((data->>'u')::numeric, 0) > 0 and (data->>'u')::numeric <= extract(epoch from now()) * 1000 then false
      else coalesce((data->'s'->>quoi)::numeric, 0) > 0 end
    from coin_fiches where sorte = 'restr' and id = mon_code() and not efface), false) $$;

-- ---------- la seule façon d'écrire ----------
-- l : [{s:sorte, i:id, d:contenu, e:effacer, b:version que l'appareil avait}]
-- réponse : {avant, r:[{n, d?} ou {x:raison}]} ; d revient seulement si la base a corrigé quelque chose
create function public.coin_ecrire(l jsonb) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  moi membres; adm boolean; x jsonb; v coin_fiches; y coin_fiches; s text; i text; d jsonb; recu jsonb; e boolean; b bigint;
  de_ text; avec_ text; r text; existe boolean; a_moi boolean; sortie jsonb := '[]'; avant bigint; nn bigint; g text; j text; q timestamptz;
  ms constant bigint := floor(extract(epoch from clock_timestamp()) * 1000);
  rang_a int; rang_b int; moi_i int;
begin
  select * into moi from membres where id = auth.uid() and statut = 'approuve' and porte = 'coin';
  if not found then raise exception 'Réservé aux voisins' using errcode = '42501'; end if;
  adm := moi.role = 'admin';
  if jsonb_typeof(l) is distinct from 'array' or jsonb_array_length(l) > 100 then raise exception 'Demande refusée' using errcode = '22023'; end if;
  -- une demande à la fois par personne : les limites ne se contournent pas en envoyant tout en même temps
  perform pg_advisory_xact_lock(hashtext('coin:' || moi.code));
  select last_value into avant from coin_ordre;

  for x in select value from jsonb_array_elements(l) loop
  begin
    r := null; avec_ := null; q := now();
    s := x->>'s'; i := x->>'i'; recu := coalesce(x->'d', '{}'); d := recu;
    e := coalesce((x->>'e')::boolean, false); b := coalesce((x->>'b')::bigint, 0);
    if s is null or i is null or i !~ '^[A-Za-z0-9_.:|-]{1,200}$' or jsonb_typeof(d) <> 'object' then
      sortie := sortie || '[{"x":"demande"}]'::jsonb; continue;
    end if;
    select * into v from coin_fiches where sorte = s and id = i for update; existe := found;
    a_moi := existe and v.de = moi.code;

    -- 1. est-ce que c'est à cette personne-là ?
    if s in ('profil','presence','prefs','conf','vu','np') then
      if i <> moi.code then r := 'pas_a_toi'; end if;
    elsif s in ('rea','vote','score','reco','stat') then
      if right(i, char_length(moi.code) + 1) <> '|' || moi.code and not (adm and existe and s = 'score') then r := 'pas_a_toi'; end if;
    elsif s = 'lk' then
      if left(i, char_length(moi.code) + 1) <> moi.code || '|' and not (adm and existe) then r := 'pas_a_toi'; end if;
    elsif s in ('sondage','restr','reglage','texte','coffre') then
      if not adm then r := 'pas_a_toi'; end if;
    elsif s in ('sig','sec') then
      if existe and not adm then sortie := sortie || jsonb_build_object('n', 0); continue; end if; -- déjà reçu
    elsif s in ('pub','com','alerte','contact') then
      if existe and not a_moi and not adm then r := 'pas_a_toi'; end if;
    elsif s in ('rdv','partie') then
      if existe and moi.code <> v.de and moi.code is distinct from v.avec then r := 'pas_a_toi'; end if;
    else r := 'demande';
    end if;
    if r is not null then sortie := sortie || jsonb_build_object('x', r); continue; end if;

    -- 2. est-ce que l'appareil avait la dernière version ?
    if existe and v.efface and not (s in ('rea','reco','np') or (adm and s in ('reglage','restr','texte'))) then
      sortie := sortie || jsonb_build_object('x', 'efface', 'n', v.n); continue;
    end if;
    if existe and b <> v.n and s in ('pub','com','alerte','contact','rdv','partie','score','sig','reglage','restr','texte','sondage','coffre','lk') then
      sortie := sortie || jsonb_build_object('x', 'vieux'); continue;
    end if;

    -- 3. enlever quelque chose : ça garde une trace 30 jours, pis ça disparaît chez tout le monde
    if e then
      if not existe then sortie := sortie || jsonb_build_object('n', 0); continue; end if;
      if s not in ('pub','com','alerte','contact','rdv') and not (adm and s in ('sondage','restr','reglage','texte','sec','sig')) then
        sortie := sortie || jsonb_build_object('x', 'demande'); continue;
      end if;
      insert into coin_historique(sorte,id,de,data,efface,par) values (v.sorte,v.id,v.de,v.data,v.efface,moi.code);
      update coin_fiches set efface = true, n = nextval('coin_ordre'), quand = now() where sorte = s and id = i returning n into nn;
      if s = 'pub' then -- ses commentaires et ses réactions s'en vont avec
        for y in select * from coin_fiches where not efface and ((sorte = 'com' and data->>'post' = i) or (sorte = 'rea' and left(id, char_length(i) + 1) = i || '|')) for update loop
          if y.sorte = 'com' then insert into coin_historique(sorte,id,de,data,efface,par) values (y.sorte,y.id,y.de,y.data,y.efface,moi.code); end if;
          update coin_fiches set efface = true, n = nextval('coin_ordre'), quand = now() where sorte = y.sorte and id = y.id returning n into nn;
        end loop;
        select n into nn from coin_fiches where sorte = s and id = i;
      end if;
      sortie := sortie || jsonb_build_object('n', nn); continue;
    end if;

    -- un contenu bizarre (pas du texte où ça prend du texte) pourrait briser la page des autres : refusé
    if s in ('pub','com','rdv','alerte','contact') and exists (select 1 from jsonb_each(d) k where k.key not in ('comments','reactions','rsvps','r')
        and case jsonb_typeof(k.value) when 'object' then k.key <> 'attachment' when 'array' then true
          when 'number' then k.key not in ('createdTs','createdAt','updatedAt','c','t','fin','ok') else false end)
      or (jsonb_typeof(d->'attachment') = 'object' and exists (select 1 from jsonb_each(d->'attachment') k where jsonb_typeof(k.value) not in ('string','null')))
      or (s in ('partie','score','stat','lk','rea','vu','conf','presence') and d::text ~ '[<>&]')
      or (s = 'profil' and (jsonb_typeof(d->'avatar') not in ('string','null') or coalesce(d->>'avatar','') !~ '^($|data:image/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]*$|https://[^[:space:]"''<>]+$)')) then
      sortie := sortie || jsonb_build_object('x', 'demande'); continue;
    end if;

    -- 4. le contenu : la base remet elle-même ce qui prouve qui a écrit
    de_ := case when existe then v.de else moi.code end;
    if s = 'profil' then
      d := d - array['id','role','status','realm','statut','password','pwHash','pwSalt','pwIter','tmpPw','online','pst','lastLoginTs','updatedAt','kp','kpOff','legal'];
      j := left(btrim(regexp_replace(coalesce(d->>'name',''), '\s+', ' ', 'g')), 40);
      -- pas le droit de prendre le nom d'un autre
      if char_length(j) < 2 or exists (select 1 from membres m where m.code <> moi.code and m.porte = 'coin' and lower(btrim(m.nom)) = lower(j))
        or exists (select 1 from coin_fiches f where f.sorte = 'profil' and f.id <> moi.code and lower(f.data->>'name') = lower(j)) then j := moi.nom; end if;
      d := d || jsonb_build_object('name', j, 'street', left(coalesce(d->>'street',''), 80), 'role', case when adm then 'admin' else 'neighbor' end, 'status', 'approved');
      if octet_length(d::text) > 250000 then r := 'gros'; end if;

    elsif s = 'presence' then
      d := jsonb_strip_nulls(jsonb_build_object('online', coalesce(d->'online' = 'true'::jsonb, false), 'pst', left(coalesce(d->>'pst',''), 12), 'lastLoginTs', d->'lastLoginTs', 'updatedAt', d->'updatedAt'));
    elsif s = 'prefs' then
      if octet_length(d::text) > 60000 then r := 'gros'; end if;

    elsif s = 'pub' then
      g := coalesce(nullif(d->>'folder',''), 'main');
      if not adm and coin_ferme(g) then r := 'ferme'; end if;
      d := (d - array['comments','reactions','rsvps']) || jsonb_build_object('id', i, 'authorId', de_);
      if existe then d := d || jsonb_build_object('createdTs', v.data->'createdTs');
      elsif jsonb_typeof(d->'createdTs') is distinct from 'number' or (d->>'createdTs')::numeric > ms + 60000 then d := d || jsonb_build_object('createdTs', ms); end if;
      if octet_length(d::text) > 600000 then r := 'gros'; end if;
      if r is null and not existe and not adm and (select count(*) from coin_fiches where de = moi.code and sorte = 'pub' and quand > now() - interval '1 day') >= 40 then r := 'limite'; end if;

    elsif s = 'com' then
      j := case when existe then v.data->>'post' else d->>'post' end;
      select * into y from coin_fiches where sorte = 'pub' and id = j and not efface;
      if not found then r := 'disparu';
      elsif not adm and (coin_ferme('com') or coin_ferme(coalesce(nullif(y.data->>'folder',''), 'main'))) then r := 'ferme'; end if;
      d := d || jsonb_build_object('id', i, 'authorId', de_, 'post', j);
      if octet_length(d::text) > 600000 then r := 'gros'; end if;
      if r is null and not existe and not adm and (select count(*) from coin_fiches where de = moi.code and sorte = 'com' and quand > now() - interval '1 day') >= 200 then r := 'limite'; end if;

    elsif s = 'rea' then
      j := left(i, char_length(i) - char_length(moi.code) - 1);
      if not exists (select 1 from coin_fiches where sorte = 'pub' and id = j and not efface) then r := 'disparu'; end if;
      d := jsonb_strip_nulls(jsonb_build_object('r', case when jsonb_typeof(d->'r') = 'array' then d->'r' else '[]'::jsonb end, 'v', d->'v'));
      if octet_length(d::text) > 700 then r := 'gros'; end if;

    elsif s = 'rdv' then
      if existe then -- la personne invitée répond ; rien d'autre ne change
        if moi.code = v.avec and coalesce(d->>'status','') ~ '^[a-z_-]{2,20}$' then d := v.data || jsonb_strip_nulls(jsonb_build_object('status', d->>'status', 'updatedAt', d->'updatedAt'));
        else d := v.data; end if;
      else
        avec_ := d->>'toId';
        if not adm and coin_ferme('appointments') then r := 'ferme'; end if;
        if avec_ is null or avec_ = moi.code or not exists (select 1 from membres where code = avec_ and statut = 'approuve' and porte = 'coin') then r := 'demande'; end if;
        d := d || jsonb_build_object('id', i, 'fromId', moi.code, 'status', 'pending');
        if octet_length(d::text) > 8000 then r := 'gros'; end if;
        if r is null and (select count(*) from coin_fiches where de = moi.code and sorte = 'rdv' and quand > now() - interval '1 day') >= 30 then r := 'limite'; end if;
      end if;

    elsif s = 'sig' then
      if existe then d := v.data || jsonb_strip_nulls(jsonb_build_object('st', d->>'st', 'rt', d->'rt', 'act', left(d->>'act', 80)));
      else
        d := (d - array['act','rt','st']) || jsonb_build_object('id', i, 'st', 'open', 'rt', 0);
        if coalesce(d->>'an','') = '1' then -- anonyme pour vrai : la base ne garde aucune trace de qui l'a envoyé, ni de l'heure
          d := d - 'by'; de_ := 'anonyme'; q := date_trunc('day', now());
          if (select count(*) from coin_fiches where de = 'anonyme' and quand > now() - interval '1 day') >= 40 then r := 'limite'; end if;
        else
          d := (d - 'an') || jsonb_build_object('by', moi.code);
          if not adm and (select count(*) from coin_fiches where de = moi.code and sorte = 'sig' and quand > now() - interval '1 day') >= 10 then r := 'limite'; end if;
        end if;
        if octet_length(d::text) > 4000 then r := 'gros'; end if;
      end if;
    elsif s = 'sec' then
      if octet_length(d::text) > 9000 then r := 'gros'; end if;
      if (select count(*) from coin_fiches where de = moi.code and sorte = 'sec' and quand > now() - interval '1 day') >= 30 then r := 'limite'; end if;

    elsif s = 'sondage' then d := d - 'votes';
      if octet_length(d::text) > 4000 then r := 'gros'; end if;
    elsif s = 'vote' then
      j := left(i, char_length(i) - char_length(moi.code) - 1);
      if not exists (select 1 from coin_fiches where sorte = 'sondage' and id = j and not efface and data->>'st' = 'open' and data->>'gone' is null and data->>'sid' is distinct from moi.code) then r := 'ferme'; end if;
      if coalesce(d->>'v','') not in ('y','n','a') then r := 'demande'; end if;
      d := jsonb_build_object('v', d->>'v', 't', ms);

    elsif s = 'conf' then -- la date d'acceptation vient de la base, pis elle se change pas après
      if existe and (v.data->>'v')::int >= (d->>'v')::int then d := v.data; else d := jsonb_build_object('v', (d->>'v')::int, 't', ms); end if;
    elsif s = 'vu' then d := jsonb_build_object('v', coalesce((d->>'v')::int, 1), 'g', coalesce((d->>'g')::int, 0), 't', ms);
    elsif s = 'np' then
      if octet_length(d::text) > 700 then r := 'gros'; end if;
    elsif s = 'score' then
      if octet_length(d::text) > 12000 then r := 'gros'; end if;
      if not existe and (select count(*) from coin_fiches where de = moi.code and sorte = 'score') >= 60 then r := 'limite'; end if;
    elsif s = 'stat' then
      if octet_length(d::text) > 400 then r := 'gros'; end if;
      if not existe and (select count(*) from coin_fiches where de = moi.code and sorte = 'stat' and quand > now() - interval '1 day') >= 30 then r := 'limite'; end if;
    elsif s = 'lk' then
      if octet_length(d::text) > 300 then r := 'gros'; end if;
      if not existe and (select count(*) from coin_fiches where de = moi.code and sorte = 'lk') >= 20 then r := 'limite'; end if;

    elsif s = 'partie' then
      if octet_length(d::text) > 30000 then r := 'gros'; end if;
      if existe then
        d := d || jsonb_build_object('id', i, 'p', v.data->'p', 'k', v.data->'k', 'c', v.data->'c');
        rang_a := case v.data->>'s' when 'i' then 0 when 'p' then 1 else 2 end; rang_b := case d->>'s' when 'i' then 0 when 'p' then 1 else 2 end;
        moi_i := case when v.data->'p'->>0 = moi.code then 0 else 1 end;
        if rang_b < rang_a or (rang_a = rang_b and coalesce((d->>'n')::int, 0) < coalesce((v.data->>'n')::int, 0)) then r := 'vieux';
        elsif rang_a = 0 and rang_b = 1 and moi_i <> 1 then r := 'pas_a_toi';                  -- c'est l'invité qui accepte
        elsif rang_a = 2 and d->>'s' is distinct from v.data->>'s' then r := 'vieux';           -- une partie finie reste finie
        elsif rang_a = 2 and d->'w' is distinct from v.data->'w' then r := 'vieux';
        elsif rang_a = 1 and coalesce((v.data->>'tp')::int, -1) <> moi_i
          and not (d->>'s' = 'x' or (d->>'s' = 'd' and coalesce(d->>'w','') = (1 - moi_i)::text)) then r := 'pas_a_toi'; -- pas son tour : il peut juste abandonner
        end if;
      else
        avec_ := d->'p'->>1;
        if d->'p'->>0 is distinct from moi.code or avec_ is null or avec_ = moi.code or not exists (select 1 from membres where code = avec_ and statut = 'approuve' and porte = 'coin') then r := 'demande'; end if;
        if exists (select 1 from coin_fiches where sorte = 'reglage' and not efface and ((id = 'go' and coalesce(data->'v'->>'off','0') not in ('0','false'))
          or (id = 'gb' and (coalesce(data->'v'->moi.code->>'b','0') not in ('0','false') or coalesce(data->'v'->avec_->>'b','0') not in ('0','false'))))) then r := 'ferme'; end if;
        d := d || jsonb_build_object('id', i, 's', 'i');
        if r is null and (select count(*) from coin_fiches where de = moi.code and sorte = 'partie' and quand > now() - interval '1 day') >= 40 then r := 'limite'; end if;
      end if;

    elsif s = 'alerte' then
      if existe then d := v.data || jsonb_strip_nulls(jsonb_build_object('ok', d->'ok', 't', d->'t'));
      else
        if not adm and coin_ferme('main') then r := 'ferme'; end if;
        d := d || jsonb_build_object('id', i, 'par', moi.code);
        if coalesce(d->>'c','') !~ '^[0-9]{13}$' or abs((d->>'c')::bigint - ms) > 6 * 3600000 then d := d || jsonb_build_object('c', ms, 't', ms); end if;
        if jsonb_typeof(d->'fin') is distinct from 'number' or (d->>'fin')::numeric > ms + 30 * 86400000::bigint then r := 'demande'; end if;
        if octet_length(d::text) > 2500 then r := 'gros'; end if;
        if r is null and not adm and (select count(*) from coin_fiches where de = moi.code and sorte = 'alerte' and quand > now() - interval '1 day') >= 8 then r := 'limite'; end if;
      end if;
    elsif s = 'contact' then
      if not adm and coin_ferme('help') then r := 'ferme'; end if;
      d := (d - 'r') || jsonb_build_object('id', i, 'par', de_);
      if octet_length(d::text) > 3000 then r := 'gros'; end if;
      if r is null and not existe and not adm and (select count(*) from coin_fiches where de = moi.code and sorte = 'contact' and not efface) >= 25 then r := 'limite'; end if;
    elsif s = 'reco' then
      j := left(i, char_length(i) - char_length(moi.code) - 1);
      if not exists (select 1 from coin_fiches where sorte = 'contact' and id = j and not efface) then r := 'disparu'; end if;
      d := jsonb_build_object('v', case when d->>'v' = '1' then 1 else 0 end, 't', ms);

    elsif s = 'reglage' and i not in ('go','gb','vr','fcfg','avisPause','music','fond','sec','secClr') then r := 'demande';
    elsif s in ('reglage','restr','texte','coffre') then
      if octet_length(d::text) > 80000 then r := 'gros'; end if;
    end if;
    -- 20 Mo de photos par personne, au plus : la base gratuite en tient 500
    if r is null and not adm and s in ('pub','com') and octet_length(d::text) > 5000
      and (select coalesce(sum(pg_column_size(data)), 0) from coin_fiches where de = moi.code) > 20000000 then r := 'plein'; end if;
    if r is not null then sortie := sortie || jsonb_build_object('x', r); continue; end if;

    -- 5. on écrit
    if existe and v.data = d and not v.efface then nn := v.n;
    elsif existe then
      if s in ('pub','com','rdv','sig','sondage','alerte','contact','restr','reglage','texte') or not a_moi then
        insert into coin_historique(sorte,id,de,data,efface,par) values (v.sorte,v.id,v.de,v.data,v.efface,moi.code); end if;
      update coin_fiches set data = d, efface = false, n = nextval('coin_ordre'), quand = case when s = 'sig' then v.quand else now() end where sorte = s and id = i returning n into nn;
    else
      insert into coin_fiches(sorte, id, de, avec, data, quand) values (s, i, de_, avec_, d, q) returning n into nn;
    end if;
    sortie := sortie || case when d = recu then jsonb_build_object('n', nn) else jsonb_build_object('n', nn, 'd', d) end;
  exception when others then
    sortie := sortie || jsonb_build_object('x', 'demande');
  end;
  end loop;
  return jsonb_build_object('avant', avant, 'r', sortie);
end $$;

-- ---------- les comptes : la fiche suit toujours l'état du compte, pis personne peut se l'accorder ----------
alter table public.membres drop constraint if exists membres_statut_check;
alter table public.membres add constraint membres_statut_check check (statut in ('attente','approuve','bloque','banni'));

create function public.coin_membre() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare st text; ms bigint := floor(extract(epoch from clock_timestamp()) * 1000);
begin
  if tg_op = 'DELETE' then
    delete from coin_historique where de = old.code;
    delete from coin_fiches where de = old.code or avec = old.code or (sorte in ('restr') and id = old.code)
      or (sorte in ('com') and data->>'post' in (select id from coin_fiches where sorte = 'pub' and de = old.code));
    return old;
  end if;
  if new.porte <> 'coin' or (new.statut = 'attente' and tg_op = 'INSERT') then return new; end if;
  if tg_op = 'UPDATE' and new.statut = old.statut and new.role = old.role and new.nom = old.nom and new.code = old.code then return new; end if;
  st := case new.statut when 'approuve' then 'approved' when 'bloque' then 'blocked' when 'banni' then 'banned' else 'pending' end;
  insert into coin_fiches(sorte, id, de, data) values ('profil', new.code, new.code,
      jsonb_build_object('name', new.nom, 'street', coalesce(new.rue,''), 'role', case when new.role = 'admin' then 'admin' else 'neighbor' end, 'status', st))
    on conflict (sorte, id) do update set n = nextval('coin_ordre'), quand = now(), efface = false, data = case
      when new.statut = 'banni' then jsonb_build_object('name', coin_fiches.data->>'name', 'street', '', 'role', 'neighbor', 'status', st)
      else coin_fiches.data || jsonb_build_object('role', case when new.role = 'admin' then 'admin' else 'neighbor' end, 'status', st) end;
  if new.statut = 'banni' then -- ses publications, commentaires et rendez-vous disparaissent chez tout le monde
    update coin_fiches set efface = true, n = nextval('coin_ordre'), quand = now()
      where not efface and ((de = new.code and sorte in ('pub','com','rea','np','alerte','contact','reco','rdv','partie','score','presence')) or (avec = new.code and sorte in ('rdv','partie')));
    delete from messages_prives where new.code in (de, a);
  end if;
  return new;
end $$;
create trigger coin_membre after insert or update on public.membres for each row execute function public.coin_membre();
create trigger coin_membre_parti before delete on public.membres for each row execute function public.coin_membre();

-- « Me désabonner » : la personne efface elle-même son compte et tout ce qui est à elle
create function public.quitter_le_coin() returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null or est_admin() or not exists (select 1 from membres where id = auth.uid()) then raise exception 'Refusé' using errcode = '42501'; end if;
  delete from membres where id = auth.uid();
  delete from auth.users where id = auth.uid();
end $$;

-- le ménage : ce qui a été enlevé part pour de bon après 30 jours, comme promis dans la page de confidentialité
create function public.coin_menage() returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not est_admin() then raise exception 'Réservé à l''administrateur' using errcode = '42501'; end if;
  delete from coin_fiches where efface and quand < now() - interval '30 days';
  delete from coin_historique where quand < now() - interval '30 days';
  delete from coin_fiches where (sorte in ('sig','stat','sec') and quand < now() - interval '95 days') or (sorte = 'np' and quand < now() - interval '7 days')
    or (sorte = 'partie' and quand < now() - interval '40 days') or (sorte = 'alerte' and quand < now() - interval '45 days');
end $$;

-- « Restreindre » les messages : la base refuse aussi (écrire à l'administrateur reste toujours possible)
drop policy envoyer on public.messages_prives;
create policy envoyer on public.messages_prives for insert to authenticated with check (
  de = (select public.mon_code()) and (not (select public.coin_ferme('msg')) or exists (select 1 from public.membres m where m.code = a and m.role = 'admin')));

revoke all on function public.coin_ferme(text), public.coin_ecrire(jsonb), public.coin_membre(), public.quitter_le_coin(), public.coin_menage() from public, anon, authenticated;
grant execute on function public.coin_ferme(text), public.coin_ecrire(jsonb), public.quitter_le_coin(), public.coin_menage() to authenticated;

-- les fiches des membres déjà là
insert into public.coin_fiches(sorte, id, de, data)
  select 'profil', code, code, jsonb_build_object('name', nom, 'street', coalesce(rue,''), 'role', case when role = 'admin' then 'admin' else 'neighbor' end,
    'status', case statut when 'approuve' then 'approved' when 'bloque' then 'blocked' else 'pending' end)
  from public.membres where porte = 'coin' and statut <> 'attente' on conflict do nothing;
commit;
