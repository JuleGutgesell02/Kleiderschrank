-- Rechte-Test für Feedback, "Heute getragen" und Fehler-Log (für Entwickler, nur lokal).
-- Ablauf: supabase-nachbau.sql, alle ../migrations/*.sql, dann diese Datei.
\set ON_ERROR_STOP 1
insert into auth.users (id, email) values
 ('cccccccc-0000-0000-0000-000000000003','c@x.de'),
 ('dddddddd-0000-0000-0000-000000000004','d@x.de');
set role authenticated;
select set_config('request.jwt.claim.sub','cccccccc-0000-0000-0000-000000000003',false);
insert into public.clothing_items (id,image_path,name,category,fit,length) values
 ('c0000000-0000-0000-0000-000000000001','c/1.jpg','Shirt C','oberteile','oversized','kurz'),
 ('c0000000-0000-0000-0000-000000000002','c/2.jpg','Hose C','hosen','eng','lang');
insert into public.outfits (id,name) values ('c1000000-0000-0000-0000-000000000001','Outfit C');
insert into public.outfit_items (outfit_id,item_id,slot) values
 ('c1000000-0000-0000-0000-000000000001','c0000000-0000-0000-0000-000000000001','oberteil'),
 ('c1000000-0000-0000-0000-000000000001','c0000000-0000-0000-0000-000000000002','unterteil');
select public.outfit_getragen('c1000000-0000-0000-0000-000000000001');
select public.outfit_getragen('c1000000-0000-0000-0000-000000000001', current_date - 3);
select 'C getragen: ' || string_agg(name || '=' || wear_count || '/' || (last_worn_on = current_date), ', ') from public.clothing_items;
insert into public.outfit_feedback (item_ids, rating, occasion) values (array['c0000000-0000-0000-0000-000000000001'::uuid,'c0000000-0000-0000-0000-000000000002'::uuid], 1, 'alltag');
insert into public.error_logs (source, message) values ('browser', 'Testfehler');
do $$ begin
  begin perform count(*) from public.error_logs; raise notice 'FEHLER: Fehler-Log lesbar!';
  exception when others then raise notice 'OK: Fehler-Log nicht lesbar'; end;
  begin insert into public.clothing_items (image_path,name,category,fit) values ('x','x','hosen','riesig'); raise notice 'FEHLER: falsche Passform erlaubt';
  exception when others then raise notice 'OK: unbekannte Passform verboten'; end;
end $$;

-- D darf nichts von C sehen oder ändern
select set_config('request.jwt.claim.sub','dddddddd-0000-0000-0000-000000000004',false);
select 'D sieht Feedback von C: ' || count(*) from public.outfit_feedback;
select public.outfit_getragen('c1000000-0000-0000-0000-000000000001');
do $$ begin
  begin insert into public.error_logs (user_id, source, message) values ('cccccccc-0000-0000-0000-000000000003','browser','fremd'); raise notice 'FEHLER: Eintrag für fremde Person erlaubt';
  exception when others then raise notice 'OK: Fehler für fremde Person verboten'; end;
  begin insert into public.outfit_feedback (user_id, item_ids, rating) values ('cccccccc-0000-0000-0000-000000000003', array[gen_random_uuid()], 1); raise notice 'FEHLER: Feedback für fremde Person erlaubt';
  exception when others then raise notice 'OK: Feedback für fremde Person verboten'; end;
end $$;
reset role;
select 'Nach D-Versuch, C-Teile: ' || string_agg(name || '=' || wear_count, ', ') from public.clothing_items where user_id = 'cccccccc-0000-0000-0000-000000000003';
select 'Fehler-Log Einträge: ' || count(*) from public.error_logs;
