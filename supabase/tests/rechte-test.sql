-- Rechte-Test (für Entwickler): prüft auf einer lokalen PostgreSQL-Datenbank, dass Konto B nichts von Konto A sieht.
-- Ablauf: 1) supabase-nachbau.sql  2) alle ../migrations/*.sql der Reihe nach  3) diese Datei. NICHT in der echten Supabase ausführen.
\set ON_ERROR_STOP 1
-- Die Rechte kommen aus ../migrations/20261216000000_rechte_fuer_app.sql (vorher ausführen)
insert into auth.users (id, email, raw_user_meta_data) values
 ('aaaaaaaa-0000-0000-0000-000000000001','a@x.de','{"display_name":"Anna","privacy_accepted_at":"x"}'),
 ('bbbbbbbb-0000-0000-0000-000000000002','b@x.de','{}');
select id, display_name, privacy_accepted_at is not null as einwilligung from public.profiles order by 1;

set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
insert into public.clothing_items (image_path,name,category) values ('aaaaaaaa-0000-0000-0000-000000000001/1.jpg','Jeans A','hosen');
insert into public.outfits (name) values ('Outfit A');
insert into public.ai_usage (kind,provider,model) values ('foto','mistral','m');
insert into storage.objects (bucket_id,name) values ('kleidung','aaaaaaaa-0000-0000-0000-000000000001/1.jpg');

select set_config('request.jwt.claim.sub','bbbbbbbb-0000-0000-0000-000000000002',false);
select 'B sieht Teile von A: ' || count(*) from public.clothing_items;
select 'B sieht Outfits von A: ' || count(*) from public.outfits;
select 'B sieht Profile: ' || count(*) from public.profiles;
select 'B sieht Fotos von A: ' || count(*) from storage.objects;
update public.clothing_items set name='gehackt';
select 'B Monatssumme (nur Zahl): ' || calls from public.ai_usage_month_total();
-- B versucht, ein Teil für A anzulegen
do $$ begin
  begin insert into public.clothing_items (user_id,image_path,name,category) values ('aaaaaaaa-0000-0000-0000-000000000001','x','böse','hosen'); raise notice 'FEHLER: erlaubt!';
  exception when others then raise notice 'OK: Einfügen für fremde Person verboten (%)', sqlerrm; end;
  begin insert into storage.objects (bucket_id,name) values ('kleidung','aaaaaaaa-0000-0000-0000-000000000001/boese.jpg'); raise notice 'FEHLER: erlaubt!';
  exception when others then raise notice 'OK: Foto in fremden Ordner verboten'; end;
end $$;
-- A versucht, eigenes Limit zu löschen
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
do $$ begin
  begin delete from public.ai_usage; exception when others then raise notice 'OK: KI-Verbrauch löschen verboten (%)', sqlerrm; end;
end $$;
select 'A KI-Einträge nach Löschversuch: ' || count(*) from public.ai_usage;
select 'A Teilname: ' || name from public.clothing_items;
reset role;
-- Konto löschen über Funktion als A
set role authenticated;
select public.delete_my_account();
reset role;
select 'Nach Löschung - Teile gesamt: ' || count(*) from public.clothing_items;
select 'Nach Löschung - Nutzer: ' || count(*) from auth.users;
