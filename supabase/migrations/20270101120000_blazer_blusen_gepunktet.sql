-- =====================================================================
-- smartrobe: Kategorien "Blusen" und "Blazer", Muster "Gepunktet"
-- =====================================================================
-- So führt ihr diese Datei aus (einmalig, VOR dem Mergen des Pull Requests):
--   Supabase → linke Leiste "SQL Editor" → "New query" →
--   den GESAMTEN Inhalt dieser Datei hineinkopieren → "Run".
-- Die Datei kann gefahrlos mehrfach ausgeführt werden. Bestehende Daten bleiben unverändert.
--
-- Was hier passiert: Die Datenbank erlaubt zusätzlich die neuen Werte.
-- Blusen und Blazer, die schon im Schrank sind, sortiert die App selbst um.
-- =====================================================================

alter table public.clothing_items drop constraint if exists clothing_items_category_check;
alter table public.clothing_items add constraint clothing_items_category_check check (category in (
  'oberteile', 'blusen', 'hosen', 'roecke', 'kleider', 'blazer', 'jacken_maentel',
  'schuhe', 'taschen', 'accessoires'
));

alter table public.clothing_items drop constraint if exists clothing_items_pattern_check;
alter table public.clothing_items add constraint clothing_items_pattern_check
  check (pattern in ('uni', 'gestreift', 'kariert', 'geblumt', 'gepunktet', 'gemustert'));
