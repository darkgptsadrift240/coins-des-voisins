-- Les notifications lisent les alertes et les rendez-vous dans leurs rangées (plus dans l'ancien paquet).
begin;
create or replace function public.push_preparer(p_uid uuid, p_sorte text, p_ref text) returns jsonb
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
    select data into x from coin_fiches where sorte = 'alerte' and id = p_ref and not efface;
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
    select data into x from coin_fiches where sorte = 'rdv' and id = p_ref and not efface;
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
commit;
