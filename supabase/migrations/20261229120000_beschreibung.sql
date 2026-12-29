-- Kurze Beschreibung je Teil (z. B. "Schwarze Trainingshose mit gelben Seitenstreifen").
-- Die KI schreibt sie beim Foto, die Person kann sie ändern. Die Outfit-KI liest sie mit.
alter table public.clothing_items
  add column if not exists description text;

alter table public.clothing_items
  drop constraint if exists clothing_items_description_laenge;
alter table public.clothing_items
  add constraint clothing_items_description_laenge check (description is null or char_length(description) <= 200);
