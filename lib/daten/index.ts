"use client";
// Zentrale Datenschicht für die Oberfläche.
// - Mit Supabase-Zugangsdaten: echte Datenbank, Login, Fotos in der Cloud.
// - Ohne Zugangsdaten: Demo-Modus, alles bleibt im Browser (localStorage).
// Die Seiten rufen nur die Funktionen von `daten` auf und wissen nicht, welche Variante läuft.

import { supabaseEingerichtet } from "@/lib/supabase/config";
import type { GespeichertesOutfit, Kleidungsstueck, OutfitFeedback, OutfitVorschlag, Profil, TeilMerkmale } from "@/lib/typen";
import { lokaleDaten } from "./lokal";
import { supabaseDaten } from "./supabase";

export type NeuesTeil = TeilMerkmale & {
  barcode: string | null;
  ai_confidence: number | null;
  user_edited: boolean;
};

export type OutfitMeta = { occasion: string; style: string; weather_summary: string };

export interface Datenspeicher {
  modus: "supabase" | "demo";
  person(): Promise<{ id: string; email: string | null } | null>;
  profil(): Promise<Profil | null>;
  profilSpeichern(aenderung: Partial<Profil>): Promise<void>;
  teile(): Promise<Kleidungsstueck[]>;
  teil(id: string): Promise<Kleidungsstueck | null>;
  teilAnlegen(teil: NeuesTeil, foto: Blob): Promise<Kleidungsstueck>;
  teilAendern(id: string, aenderung: Partial<Kleidungsstueck>): Promise<void>;
  teilLoeschen(id: string): Promise<void>;
  outfits(): Promise<GespeichertesOutfit[]>;
  outfitSpeichern(vorschlag: OutfitVorschlag, meta: OutfitMeta, favorit: boolean): Promise<string>;
  outfitAendern(id: string, aenderung: { is_favorite?: boolean; note?: string | null; planned_for?: string | null }): Promise<void>;
  /** "Heute getragen": zählt für alle Teile des Outfits mit */
  outfitGetragen(id: string, tag?: string): Promise<void>;
  /** Daumen hoch/runter zu einer Kombination (auch ungespeichert) */
  feedbackGeben(fb: OutfitFeedback): Promise<void>;
  feedbackListe(): Promise<OutfitFeedback[]>;
  /** Profilbild hochladen, gibt die anzeigbare Adresse zurück */
  profilbildSpeichern(foto: Blob): Promise<string>;
  profilbildUrl(pfad: string | null | undefined): Promise<string | null>;
  outfitLoeschen(id: string): Promise<void>;
  abmelden(): Promise<void>;
  kontoLoeschen(): Promise<void>;
}

export const daten: Datenspeicher = supabaseEingerichtet ? supabaseDaten : lokaleDaten;
export const demoModus = !supabaseEingerichtet;

