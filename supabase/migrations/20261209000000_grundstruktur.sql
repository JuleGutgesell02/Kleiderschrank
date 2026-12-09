-- =====================================================================
-- Kleiderschrank: Grundstruktur der Datenbank
-- =====================================================================
-- So führt ihr diese Datei aus (einmalig):
--   Supabase → linke Leiste "SQL Editor" → "New query" →
--   den GESAMTEN Inhalt dieser Datei hineinkopieren → "Run".
--
-- Was hier passiert:
--   1. Tabellen: profiles, clothing_items, outfits, outfit_items, ai_usage
--   2. Zugriffsregeln (Row Level Security): Jede Person sieht und ändert
--      nur ihre eigenen Daten.
--   3. Foto-Speicher "kleidung": privat, ein Ordner pro Person.
--   4. Hilfsfunktionen: Profil beim Registrieren anlegen, KI-Verbrauch
--      zählen, eigenes Konto löschen.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tabellen
-- ---------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  preferred_styles text[] not null default '{}',
  favorite_colors text[] not null default '{}',
  disliked_colors text[] not null default '{}',
  disliked_items text[] not null default '{}',
  -- Neutrale Kleidungswünsche (statt Religion, siehe MVP-Plan Abschnitt 4 Punkt 6)
  clothing_wishes text[] not null default '{}',
  typical_occasions text[] not null default '{}',
  city text,
  latitude double precision,
  longitude double precision,
  wardrobe_bg text not null default 'leinen',
  onboarding_done boolean not null default false,
  privacy_accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.clothing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  image_path text not null,
  -- Für die spätere Hintergrund-Freistellung (Phase 8), bleibt vorerst leer
  image_cutout_path text,
  name text not null,
  category text not null check (category in (
    'oberteile', 'hosen', 'roecke', 'kleider', 'jacken_maentel',
    'schuhe', 'taschen', 'accessoires'
  )),
  subcategory text,
  colors text[] not null default '{}',
  pattern text check (pattern in ('uni', 'gestreift', 'kariert', 'geblumt', 'gemustert')),
  material text,
  styles text[] not null default '{}',
  occasions text[] not null default '{}',
  seasons text[] not null default '{}',
  warmth smallint check (warmth between 1 and 5),
  rain_ok boolean not null default false,
  barcode text,
  ai_confidence real,
  user_edited boolean not null default false,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists clothing_items_user_idx on public.clothing_items (user_id, created_at desc);

create table if not exists public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  occasion text,
  weather_summary text,
  style text,
  reasoning text,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists outfits_user_idx on public.outfits (user_id, created_at desc);

create table if not exists public.outfit_items (
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  item_id uuid not null references public.clothing_items (id) on delete cascade,
  slot text not null check (slot in (
    'oberteil', 'unterteil', 'einteiler', 'jacke', 'schuhe', 'tasche', 'accessoire'
  )),
  primary key (outfit_id, item_id)
);

-- Jeder KI-Aufruf wird hier protokolliert (für Limits und Kostenkontrolle).
create table if not exists public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('foto', 'outfit')),
  provider text not null,
  model text not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  cost_usd numeric(10, 6) not null default 0,
  duration_ms integer,
  ok boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_user_idx on public.ai_usage (user_id, created_at desc);
create index if not exists ai_usage_created_idx on public.ai_usage (created_at desc);

-- ---------------------------------------------------------------------
-- 2. Zugriffsregeln (Row Level Security)
-- ---------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.clothing_items enable row level security;
alter table public.outfits enable row level security;
alter table public.outfit_items enable row level security;
alter table public.ai_usage enable row level security;

-- profiles: nur das eigene Profil
drop policy if exists "Eigenes Profil lesen" on public.profiles;
create policy "Eigenes Profil lesen" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Eigenes Profil anlegen" on public.profiles;
create policy "Eigenes Profil anlegen" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "Eigenes Profil ändern" on public.profiles;
create policy "Eigenes Profil ändern" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- clothing_items: alles nur für eigene Teile
drop policy if exists "Eigene Teile verwalten" on public.clothing_items;
create policy "Eigene Teile verwalten" on public.clothing_items
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- outfits: alles nur für eigene Outfits
drop policy if exists "Eigene Outfits verwalten" on public.outfits;
create policy "Eigene Outfits verwalten" on public.outfits
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- outfit_items: nur wenn Outfit UND Teil der Person gehören
drop policy if exists "Eigene Outfit-Teile verwalten" on public.outfit_items;
create policy "Eigene Outfit-Teile verwalten" on public.outfit_items
  for all to authenticated
  using (
    exists (select 1 from public.outfits o where o.id = outfit_id and o.user_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.outfits o where o.id = outfit_id and o.user_id = (select auth.uid()))
    and exists (select 1 from public.clothing_items c where c.id = item_id and c.user_id = (select auth.uid()))
  );

-- ai_usage: lesen und neue Einträge anlegen, aber NICHT ändern oder löschen
-- (damit niemand sein Tageslimit zurücksetzen kann)
drop policy if exists "Eigenen KI-Verbrauch lesen" on public.ai_usage;
create policy "Eigenen KI-Verbrauch lesen" on public.ai_usage
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Eigenen KI-Verbrauch eintragen" on public.ai_usage;
create policy "Eigenen KI-Verbrauch eintragen" on public.ai_usage
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------
-- 3. Foto-Speicher: privater Bucket "kleidung", ein Ordner pro Person
--    Pfad: <user-id>/<teil-id>.jpg
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kleidung', 'kleidung', false, 3145728, array['image/jpeg', 'image/webp', 'image/png'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Eigene Fotos lesen" on storage.objects;
create policy "Eigene Fotos lesen" on storage.objects
  for select to authenticated
  using (bucket_id = 'kleidung' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Eigene Fotos hochladen" on storage.objects;
create policy "Eigene Fotos hochladen" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'kleidung' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Eigene Fotos ersetzen" on storage.objects;
create policy "Eigene Fotos ersetzen" on storage.objects
  for update to authenticated
  using (bucket_id = 'kleidung' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Eigene Fotos löschen" on storage.objects;
create policy "Eigene Fotos löschen" on storage.objects
  for delete to authenticated
  using (bucket_id = 'kleidung' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------------
-- 4. Hilfsfunktionen
-- ---------------------------------------------------------------------

-- 4a. Beim Registrieren automatisch ein leeres Profil anlegen
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, privacy_accepted_at)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(new.email, '@', 1)),
    case when new.raw_user_meta_data ? 'privacy_accepted_at' then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4b. KI-Verbrauch ALLER Personen im laufenden Monat (für die Gesamt-Kostenbremse).
--     Gibt nur Summen zurück, keine Daten einzelner Personen.
create or replace function public.ai_usage_month_total()
returns table (calls bigint, cost_usd numeric)
language sql
security definer
stable
set search_path = ''
as $$
  select count(*)::bigint, coalesce(sum(u.cost_usd), 0)
  from public.ai_usage u
  where u.created_at >= date_trunc('month', now());
$$;
revoke all on function public.ai_usage_month_total() from public, anon;
grant execute on function public.ai_usage_month_total() to authenticated;

-- 4c. Eigenes Konto mit allen Daten löschen (DSGVO).
--     Die Fotos löscht die App vorher selbst aus dem Speicher.
--     Alle Tabellen hängen per "on delete cascade" am Konto.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
