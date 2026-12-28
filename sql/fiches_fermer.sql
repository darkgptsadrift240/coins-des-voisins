-- À passer en dernier, une fois le nouveau site en ligne : l'ancien paquet commun devient une archive.
-- Plus personne n'y écrit ; seul l'administrateur peut encore le lire. Rien n'est effacé.
-- Pour revenir en arrière : repasser les trois règles « lire », « ajouter », « changer » de comptes.sql.
begin;
drop policy lire on public.voisins_state; drop policy ajouter on public.voisins_state; drop policy changer on public.voisins_state;
create policy lire on public.voisins_state for select to authenticated using (
  du_coin() and ((id not like 'bogue\_%' and id <> 'riviere_montmorency_main') or est_admin()));
create policy ajouter on public.voisins_state for insert to authenticated with check (
  du_coin() and ((id in ('jeu_maison_'||mon_code(),'vu_'||mon_code()) and octet_length(payload::text) < 80000) or (id like 'conso\_%' and octet_length(payload::text) < 300)));
create policy changer on public.voisins_state for update to authenticated using (
  du_coin() and (id in ('jeu_maison_'||mon_code(),'vu_'||mon_code()) or id like 'conso\_%'))
  with check (du_coin() and ((id in ('jeu_maison_'||mon_code(),'vu_'||mon_code()) and octet_length(payload::text) < 80000) or (id like 'conso\_%' and octet_length(payload::text) < 300)));
commit;
