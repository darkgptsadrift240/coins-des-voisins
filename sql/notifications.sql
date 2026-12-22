-- Coin des Voisins : notifications sur téléphone et ordinateur.
-- À passer APRÈS comptes.sql. Les appareils et les clés ne sont lisibles par personne depuis le site :
-- seule la fonction « notifier » (côté Supabase) y touche.
begin;

-- un appareil qui a dit oui aux notifications
create table public.abonnements_push(
  endpoint text primary key check (char_length(endpoint) <= 1000 and endpoint ~
    '^https://(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/[^[:space:]]+$'),
  uid      uuid not null references public.membres(id) on delete cascade,
  p256dh   text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth     text not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  alertes  boolean not null default true,
  messages boolean not null default true,
  gestion  boolean not null default true,
  cree     timestamptz not null default now(),
  vu       timestamptz not null default now()
);
create index abonnements_push_uid on public.abonnements_push(uid);

-- les clés d'envoi : la fonction les fabrique elle-même la première fois
create table public.cles_push(
  un       int primary key default 1 check (un = 1),
  publique text not null,
  privee   jsonb not null,
  jetons   jsonb not null default '{}'
);

-- ce qui est déjà parti : jamais deux fois la même chose, et des limites par personne
create table public.notifs_envoyees(
  sorte text not null, ref text not null, uid uuid, quand timestamptz not null default now(),
  primary key (sorte, ref)
);
create index notifs_envoyees_quand on public.notifs_envoyees(sorte, quand);

alter table public.abonnements_push enable row level security;
alter table public.cles_push enable row level security;
alter table public.notifs_envoyees enable row level security;
revoke all on public.abonnements_push, public.cles_push, public.notifs_envoyees from public, anon, authenticated;

-- ---------- pour le site : activer ou arrêter sur SON appareil ----------
create function public.push_abonner(p_endpoint text, p_p256dh text, p_auth text, p_alertes boolean, p_messages boolean, p_gestion boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not du_coin() then raise exception 'Réservé aux voisins'; end if;
  -- l'appareil appartient à la dernière personne qui l'a activé
  delete from abonnements_push where endpoint = p_endpoint and uid <> auth.uid();
  insert into abonnements_push(endpoint, uid, p256dh, auth, alertes, messages, gestion)
    values (p_endpoint, auth.uid(), p_p256dh, p_auth, coalesce(p_alertes,true), coalesce(p_messages,true), coalesce(p_gestion,true))
    on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth,
      alertes = excluded.alertes, messages = excluded.messages, gestion = excluded.gestion, vu = now();
  -- 8 appareils par personne au plus : le plus vieux s'en va
  delete from abonnements_push where uid = auth.uid() and endpoint not in
    (select endpoint from abonnements_push where uid = auth.uid() order by vu desc, cree desc limit 8);
end $$;

create function public.push_desabonner(p_endpoint text) returns void
language sql security definer set search_path = public as
$$ delete from abonnements_push where endpoint = p_endpoint and uid = auth.uid() $$;

-- ---------- pour la fonction « notifier » seulement ----------
create function public.push_cles(p_publique text default null, p_privee jsonb default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if p_publique is not null then insert into cles_push(publique, privee) values (p_publique, p_privee) on conflict do nothing; end if;
  return (select jsonb_build_object('publique', publique, 'privee', privee, 'jetons', jetons) from cles_push);
end $$;

create function public.push_jeton(p_origine text, p_jeton jsonb) returns void
language sql security definer set search_path = public as
$$ update cles_push set jetons = jetons || jsonb_build_object(p_origine, p_jeton) $$;

create function public.push_morts(p_endpoints text[]) returns void
language sql security definer set search_path = public as
$$ delete from abonnements_push where endpoint = any(p_endpoints) $$;

-- vérifie que la chose existe pour vrai et vient bien de cette personne, puis dit quoi envoyer et à qui
create function public.push_preparer(p_uid uuid, p_sorte text, p_ref text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  moi membres; x jsonb; qui text; titre text; corps text; etiquette text; aller text; duree int := 259200;
  limite int; fenetre interval := interval '1 day'; parti int; la_ref text := p_ref; cibles jsonb;
begin
  delete from notifs_envoyees where quand < now() - interval '60 days';
  if p_sorte is null or p_ref is null then return '{"refus":"demande"}'; end if;

  if p_sorte <> 'bogue' then
    select * into moi from membres where id = p_uid;
    if moi.id is null then return '{"refus":"membre"}'; end if;
    if p_sorte = 'compte' then
      if moi.statut <> 'attente' or moi.cree < now() - interval '1 hour' then return '{"refus":"membre"}'; end if;
    elsif moi.statut <> 'approuve' then return '{"refus":"membre"}';
    end if;
  end if;

  if p_sorte = 'alerte' then
    if moi.porte <> 'coin' then return '{"refus":"membre"}'; end if;
    select a into x from voisins_state v, jsonb_array_elements(case when jsonb_typeof(v.payload->'alertes') = 'array' then v.payload->'alertes' else '[]' end) a
      where v.id = 'riviere_montmorency_main' and a->>'id' = p_ref limit 1;
    if x is null then return '{"refus":"pas_encore"}'; end if;
    if x->>'par' is distinct from moi.code or coalesce(x->>'ok','0') <> '0' or coalesce(x->>'c','') !~ '^[0-9]{13}$'
      or to_timestamp((x->>'c')::bigint / 1000) not between now() - interval '1 hour' and now() + interval '10 minutes'
      then return '{"refus":"demande"}'; end if;
    limite := case when moi.role = 'admin' then 30 else 5 end;
    titre := case x->>'k' when 'animal' then '🐕 Animal perdu ou trouvé' when 'courant' then '⚡ Panne de courant' when 'eau' then '🚰 Eau'
      when 'route' then '🚧 Route bloquée' when 'meteo' then '❄️ Météo' else '⚠️ Alerte au quartier' end;
    corps := left(x->>'txt', 200) || coalesce(' · 📍 ' || nullif(left(x->>'ou', 80), ''), '') || ' — ' || moi.nom;
    etiquette := 'al-' || p_ref; aller := 'alerte'; duree := 43200;

  elsif p_sorte = 'message' then
    select m.a into qui from messages_prives m where m.id = p_ref and m.de = moi.code and m.cree > now() - interval '1 hour';
    if qui is null then return '{"refus":"pas_encore"}'; end if;
    limite := 40; fenetre := interval '1 hour';
    -- jamais le contenu : l'écran barré peut être vu par n'importe qui
    titre := '✉️ Nouveau message'; corps := moi.nom || ' t’a écrit.'; etiquette := 'msg-' || moi.code; aller := 'mail';

  elsif p_sorte in ('rdv','rdvrep') then
    if moi.porte <> 'coin' then return '{"refus":"membre"}'; end if;
    select a into x from voisins_state v, jsonb_array_elements(case when jsonb_typeof(v.payload->'appointments') = 'array' then v.payload->'appointments' else '[]' end) a
      where v.id = 'riviere_montmorency_main' and a->>'id' = p_ref limit 1;
    if x is null then return '{"refus":"pas_encore"}'; end if;
    limite := 15; aller := 'appointments'; etiquette := 'rdv-' || p_ref;
    if p_sorte = 'rdv' then
      if x->>'fromId' is distinct from moi.code or x->>'status' is distinct from 'pending' then return '{"refus":"demande"}'; end if;
      qui := x->>'toId'; titre := '📅 Demande de rendez-vous'; corps := moi.nom || coalesce(' · ' || nullif(left(x->>'when', 60), ''), '');
    else
      if x->>'toId' is distinct from moi.code then return '{"refus":"demande"}'; end if;
      if coalesce(x->>'status','pending') = 'pending' then return '{"refus":"pas_encore"}'; end if;
      qui := x->>'fromId'; titre := '📅 Réponse à ton rendez-vous'; corps := moi.nom || ' t’a répondu.'; la_ref := p_ref || ':' || (x->>'status');
    end if;

  elsif p_sorte = 'compte' then
    limite := 20; la_ref := p_uid::text;
    titre := '👥 Nouvelle demande de compte'; corps := moi.nom || ' attend ton approbation.'; etiquette := 'comptes'; aller := 'admin';

  elsif p_sorte = 'bogue' then
    select v.payload into x from voisins_state v where v.id = p_ref and v.id like 'bogue\_%' and v.payload->>'regle' is null;
    if x is null then return '{"refus":"pas_encore"}'; end if;
    limite := 20; titre := case when x->>'sorte' = 'idee' then '💡 Une idée pour le site' else '🐞 Problème signalé' end;
    corps := left(x->>'txt', 140); etiquette := 'bogues'; aller := 'admin';

  elsif p_sorte = 'essai' then
    if not exists (select 1 from abonnements_push where endpoint = p_ref and uid = p_uid) then return '{"refus":"abonnement"}'; end if;
    limite := 10; fenetre := interval '1 hour'; la_ref := gen_random_uuid()::text;
    titre := '✅ Ça marche !'; corps := 'Les nouvelles du quartier vont arriver ici.'; etiquette := 'essai'; aller := 'alerte'; duree := 600;
  else return '{"refus":"demande"}';
  end if;

  if exists (select 1 from notifs_envoyees where sorte = p_sorte and ref = la_ref) then return '{"refus":"deja"}'; end if;
  -- les demandes de compte et les problèmes sont comptés tous ensemble ; le reste, par personne
  select count(*) into parti from notifs_envoyees
    where sorte = p_sorte and quand > now() - fenetre and (p_sorte in ('compte','bogue') or uid = p_uid);
  if parti >= limite then return '{"refus":"trop"}'; end if;
  insert into notifs_envoyees(sorte, ref, uid) values (p_sorte, la_ref, p_uid) on conflict do nothing;
  get diagnostics parti = row_count;
  if parti = 0 then return '{"refus":"deja"}'; end if;

  select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)), '[]') into cibles
    from abonnements_push s join membres m on m.id = s.uid and m.statut = 'approuve'
    where case
      when p_sorte = 'alerte' then s.alertes and m.porte = 'coin' and s.uid <> p_uid
      when p_sorte in ('message','rdv','rdvrep') then s.messages and m.code = qui
      when p_sorte = 'essai' then s.uid = p_uid and s.endpoint = p_ref
      else s.gestion and m.role = 'admin' end;
  return jsonb_build_object('titre', titre, 'corps', corps, 'tag', etiquette, 'n', aller, 'duree', duree, 'cibles', cibles);
end $$;

revoke all on function public.push_abonner(text,text,text,boolean,boolean,boolean), public.push_desabonner(text),
  public.push_cles(text,jsonb), public.push_jeton(text,jsonb), public.push_morts(text[]), public.push_preparer(uuid,text,text) from public, anon, authenticated;
grant execute on function public.push_abonner(text,text,text,boolean,boolean,boolean), public.push_desabonner(text) to authenticated;
grant execute on function public.push_cles(text,jsonb), public.push_jeton(text,jsonb), public.push_morts(text[]), public.push_preparer(uuid,text,text) to service_role;
commit;
