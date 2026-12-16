// Gemeinsame Datentypen der App. Sie entsprechen den Tabellen in
// supabase/migrations/ (Feldnamen englisch, wie in der Datenbank).

import type { Anlass, Jahreszeit, Kategorie, Muster, Stil } from "@/lib/texte/de";

export type { Anlass, Jahreszeit, Kategorie, Muster, Stil };

export type Profil = {
  id: string;
  display_name: string | null;
  preferred_styles: string[];
  favorite_colors: string[];
  disliked_colors: string[];
  disliked_items: string[];
  clothing_wishes: string[];
  typical_occasions: string[];
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  wardrobe_bg: string;
  onboarding_done: boolean;
  privacy_accepted_at: string | null;
  /** Profilbild im Foto-Speicher (eigener Ordner) */
  avatar_path?: string | null;
};

/** Was die KI (oder das Prüf-Formular) über ein Teil weiß. */
export type TeilMerkmale = {
  name: string;
  category: Kategorie;
  subcategory: string;
  colors: string[];
  pattern: Muster;
  material: string;
  styles: string[];
  occasions: string[];
  seasons: string[];
  warmth: number;
  rain_ok: boolean;
};

export type Kleidungsstueck = TeilMerkmale & {
  id: string;
  user_id?: string;
  image_path: string;
  image_cutout_path?: string | null;
  barcode: string | null;
  ai_confidence: number | null;
  user_edited: boolean;
  is_favorite: boolean;
  created_at: string;
  /** Nur im Browser: anzeigbare Bild-Adresse (signierte URL oder Daten-URL) */
  bild_url?: string;
};

export type Slot = "oberteil" | "unterteil" | "einteiler" | "jacke" | "schuhe" | "tasche" | "accessoire";

export type OutfitTeil = { item_id: string; slot: Slot };

export type OutfitVorschlag = {
  name: string;
  reasoning: string;
  teile: OutfitTeil[];
};

export type GespeichertesOutfit = {
  id: string;
  name: string;
  occasion: string | null;
  weather_summary: string | null;
  style: string | null;
  reasoning: string | null;
  is_favorite: boolean;
  /** Eigene Notiz, z. B. für welchen Tag das Outfit gedacht ist */
  note?: string | null;
  created_at: string;
  teile: OutfitTeil[];
};

export type Wetter = {
  ort: string;
  temperatur: number;
  regen: boolean;
  beschreibung: string;
  symbol: string;
  manuell?: boolean;
};

export type KiVerbrauchHeute = { fotos: number; outfits: number; limitFotos: number; limitOutfits: number };
