-- =====================================================================
-- smartrobe: Feedback, Passform/Länge, "Heute getragen", Planung, Fehler-Log
-- =====================================================================
-- So führt ihr diese Datei aus (einmalig, VOR dem Mergen des Pull Requests):
--   Supabase → linke Leiste "SQL Editor" → "New query" →
--   den GESAMTEN Inhalt dieser Datei hineinkopieren → "Run".
-- Die Datei kann gefahrlos mehrfach ausgeführt werden. Bestehende Daten bleiben erhalten.
--
-- Was hier passiert:
--   1. Kleidungsstücke bekommen Passform, Länge und "wie oft / zuletzt getragen".
--   2. Gespeicherte Outfits bekommen ein Datum für die Planung und "zuletzt getragen".
--   3. Neue Tabelle outfit_feedback: Daumen hoch/runter zu Outfit-Vorschlägen.
--   4. Neue Funktion outfit_getragen: zählt "Heute getragen" für alle Teile eines Outfits.
--   5. Neue Tabelle error_logs: Fehler aus der App (nur eintragen, lesen nur im Dashboard).
--   6. Fehler älter als 90 Tage werden jede Nacht automatisch gelöscht.
-- =====================================================================

-- 1. Kleidungsstücke ---------------------------------------------------
alter table public.clothing_items add column if not exists fit text;
alter table public.clothing_items drop constraint if exists clothing_items_fit_check;
alter table public.clothing_items add constraint clothing_items_fit_check
  check (fit is null or fit in ('eng', 'normal', 'locker', 'oversized'));

alter table public.clothing_items add column if not exists length text;
alter table public.clothing_items drop constraint if exists clothing_items_length_check;
alter table public.clothing_items add constraint clothing_items_length_check
  check (length is null or length in ('kurz', 'mittel', 'lang'));

alter table public.clothing_items add column if not exists wear_count integer not null default 0;
alter table public.clothing_items add column if not exists last_worn_on date;

-- 2. Gespeicherte Outfits ----------------------------------------------
alter table public.outfits add column if not exists planned_for date;
alter table public.outfits add column if not exists worn_on date;
create index if not exists outfits_geplant_idx on public.outfits (user_id, planned_for) where planned_for is not null;

-- 3. Feedback zu Vorschlägen (auch zu nicht gespeicherten) -------------
create table if not exists public.outfit_feedback (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_ids uuid[] not null check (cardinality(item_ids) between 1 and 10),
  rating smallint not null check (rating in (-1, 1)),
  occasion text,
  style text,
  created_at timestamptz not null default now()
);
create index if not exists outfit_feedback_user_idx on public.outfit_feedback (user_id, created_at desc);
alter table public.outfit_feedback enable row level security;
drop policy if exists "Eigenes Feedback verwalten" on public.outfit_feedback;
create policy "Eigenes Feedback verwalten" on public.outfit_feedback
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, delete on public.outfit_feedback to authenticated;
grant usage, select on sequence public.outfit_feedback_id_seq to authenticated;
grant select, insert, update, delete on public.outfit_feedback to service_role;

-- 4. "Heute getragen" --------------------------------------------------
-- Läuft mit den Rechten der angemeldeten Person (security invoker):
-- es werden nur eigene Outfits und eigene Teile geändert.
create or replace function public.outfit_getragen(p_outfit_id uuid, p_tag date default current_date)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.outfits set worn_on = p_tag where id = p_outfit_id;
  update public.clothing_items c
     set wear_count = c.wear_count + 1,
         last_worn_on = greatest(coalesce(c.last_worn_on, p_tag), p_tag)
   where c.id in (select oi.item_id from public.outfit_items oi where oi.outfit_id = p_outfit_id);
end;
$$;
revoke all on function public.outfit_getragen(uuid, date) from public, anon;
grant execute on function public.outfit_getragen(uuid, date) to authenticated;

-- 5. Fehler-Log --------------------------------------------------------
-- Angemeldete Personen dürfen nur eintragen, nicht lesen. Lesen: Supabase → Table Editor → error_logs.
create table if not exists public.error_logs (
  id bigint generated always as identity primary key,
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  source text not null check (source in ('browser', 'server')),
  message text not null check (char_length(message) <= 1000),
  stack text check (char_length(stack) <= 4000),
  url text check (char_length(url) <= 500),
  user_agent text check (char_length(user_agent) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists error_logs_created_idx on public.error_logs (created_at desc);
alter table public.error_logs enable row level security;
drop policy if exists "Fehler eintragen" on public.error_logs;
create policy "Fehler eintragen" on public.error_logs
  for insert to authenticated
  with check (user_id is null or (select auth.uid()) = user_id);
grant insert on public.error_logs to authenticated;
grant usage, select on sequence public.error_logs_id_seq to authenticated;
grant select, insert, update, delete on public.error_logs to service_role;

-- 6. Alte Fehler automatisch löschen (nach 90 Tagen, steht so in der Datenschutzerklärung) ----
create or replace function public.alte_fehler_loeschen()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.error_logs where created_at < now() - interval '90 days';
$$;
revoke all on function public.alte_fehler_loeschen() from public, anon, authenticated;

-- Täglich um 3 Uhr ausführen (Supabase-Erweiterung pg_cron). Klappt das nicht, erscheint nur ein Hinweis;
-- dann in Supabase unter Database → Extensions "pg_cron" einschalten und diese Datei erneut ausführen.
do $$
begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'alte-fehler-loeschen';
  perform cron.schedule('alte-fehler-loeschen', '0 3 * * *', 'select public.alte_fehler_loeschen()');
exception when others then
  raise notice 'Hinweis: automatisches Löschen nicht eingerichtet (%). Siehe Kommentar oben.', sqlerrm;
end $$;
