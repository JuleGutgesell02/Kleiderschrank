-- =====================================================================
-- smartrobe: Profilbild und Notizen zu gespeicherten Outfits
-- =====================================================================
-- So führt ihr diese Datei aus (einmalig):
--   Supabase → linke Leiste "SQL Editor" → "New query" →
--   den GESAMTEN Inhalt dieser Datei hineinkopieren → "Run".
--
-- Was hier passiert:
--   1. Profile bekommen ein Feld für das Profilbild (Pfad im Foto-Speicher).
--   2. Gespeicherte Outfits bekommen ein freies Notizfeld (z. B. "für Freitag").
-- Die bestehenden Zugriffsregeln gelten automatisch auch für die neuen Felder.
-- =====================================================================

alter table public.profiles add column if not exists avatar_path text;

alter table public.outfits add column if not exists note text;
alter table public.outfits drop constraint if exists outfits_note_laenge;
alter table public.outfits add constraint outfits_note_laenge check (char_length(note) <= 300);
