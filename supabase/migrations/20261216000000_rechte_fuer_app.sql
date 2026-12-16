-- =====================================================================
-- Kleiderschrank: Zugriffsrechte für die App (Data API)
-- =====================================================================
-- Hintergrund: Seit Mai 2026 gibt Supabase neue Tabellen nicht mehr
-- automatisch für die App frei. Ohne diese Freigabe meldet die App
-- "permission denied" und Schrank/Profil laden nicht.
--
-- Wichtig: Diese Freigabe gilt nur für angemeldete Personen ("authenticated").
-- WELCHE Zeilen sie sehen, regeln weiterhin die Zugriffsregeln (Row Level
-- Security) aus der ersten Datei: jede Person nur ihre eigenen Daten.
-- Nicht angemeldete Besucher ("anon") bekommen KEINEN Zugriff.
--
-- Ausführen: Supabase → SQL Editor → New query → einfügen → Run.
-- Die Datei kann gefahrlos mehrfach ausgeführt werden.
-- =====================================================================

grant usage on schema public to authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.clothing_items to authenticated;
grant select, insert, update, delete on public.outfits to authenticated;
grant select, insert, update, delete on public.outfit_items to authenticated;
-- KI-Verbrauch: nur lesen und eintragen, nie ändern oder löschen (Kostenbremse)
grant select, insert on public.ai_usage to authenticated;
grant usage, select on sequence public.ai_usage_id_seq to authenticated;

grant execute on function public.ai_usage_month_total() to authenticated;
grant execute on function public.delete_my_account() to authenticated;

-- Für Supabase-interne Werkzeuge (z. B. Table Editor), wie von Supabase empfohlen
grant select, insert, update, delete on public.profiles, public.clothing_items, public.outfits, public.outfit_items, public.ai_usage to service_role;
grant usage, select on sequence public.ai_usage_id_seq to service_role;
