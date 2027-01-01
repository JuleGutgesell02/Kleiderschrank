"use client";
// Demo-Modus: Alle Daten bleiben im Browser (localStorage). Kein Login, keine Cloud.
// Gedacht zum Ausprobieren der Oberfläche, bevor Supabase eingerichtet ist.

import { blobZuDataUrl, verkleinereFoto } from "@/lib/bild";
import { mitNeuerKategorie } from "@/lib/arten";
import type { GespeichertesOutfit, Kleidungsstueck, OutfitFeedback, Profil } from "@/lib/typen";
import { heuteIso } from "@/lib/datum";
import type { Datenspeicher } from "./index";

const SCHLUESSEL = "kleiderschrank-demo-v1";
const BILD = (id: string) => `kleiderschrank-demo-bild-${id}`;

type Speicher = { profil: Profil; teile: Kleidungsstueck[]; outfits: GespeichertesOutfit[]; feedback?: OutfitFeedback[] };

const LEERES_PROFIL: Profil = {
  id: "demo",
  display_name: "Demo",
  preferred_styles: [],
  favorite_colors: [],
  disliked_colors: [],
  disliked_items: [],
  clothing_wishes: [],
  typical_occasions: [],
  city: null,
  latitude: null,
  longitude: null,
  wardrobe_bg: "leinen",
  onboarding_done: false,
  privacy_accepted_at: null,
};

function lesen(): Speicher {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (roh) return JSON.parse(roh) as Speicher;
  } catch {
    /* leer */
  }
  return { profil: { ...LEERES_PROFIL }, teile: [], outfits: [] };
}

function schreiben(s: Speicher) {
  localStorage.setItem(SCHLUESSEL, JSON.stringify(s));
}

const mitBild = (t: Kleidungsstueck): Kleidungsstueck => ({ ...mitNeuerKategorie(t), bild_url: localStorage.getItem(BILD(t.id)) ?? "" });

export const lokaleDaten: Datenspeicher = {
  modus: "demo",
  async person() {
    return { id: "demo", email: null };
  },
  async profil() {
    return lesen().profil;
  },
  async profilSpeichern(aenderung) {
    const s = lesen();
    s.profil = { ...s.profil, ...aenderung, id: "demo" };
    schreiben(s);
  },
  async teile() {
    return lesen().teile.map(mitBild);
  },
  async teil(id) {
    const t = lesen().teile.find((x) => x.id === id);
    return t ? mitBild(t) : null;
  },
  async teilAnlegen(teil, foto) {
    const id = crypto.randomUUID();
    // Im Demo-Modus kleiner speichern, weil der Browser-Speicher begrenzt ist (ca. 5 MB)
    const klein = await verkleinereFoto(foto, 700, 0.72);
    try {
      localStorage.setItem(BILD(id), await blobZuDataUrl(klein));
    } catch {
      throw new Error("Der Browser-Speicher im Demo-Modus ist voll. Lösche ein paar Teile oder richte Supabase ein.");
    }
    const neu: Kleidungsstueck = {
      ...teil,
      id,
      image_path: `demo/${id}.jpg`,
      image_cutout_path: null,
      is_favorite: false,
      created_at: new Date().toISOString(),
    };
    const s = lesen();
    s.teile.unshift(neu);
    schreiben(s);
    return mitBild(neu);
  },
  async teilAendern(id, aenderung) {
    const s = lesen();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { bild_url, ...rest } = aenderung;
    s.teile = s.teile.map((t) => (t.id === id ? { ...t, ...rest, id } : t));
    schreiben(s);
  },
  async teilLoeschen(id) {
    const s = lesen();
    s.teile = s.teile.filter((t) => t.id !== id);
    // wie in der Datenbank: Teil verschwindet aus allen Outfits
    s.outfits = s.outfits.map((o) => ({ ...o, teile: o.teile.filter((t) => t.item_id !== id) }));
    schreiben(s);
    localStorage.removeItem(BILD(id));
  },
  async outfits() {
    return lesen().outfits;
  },
  async outfitSpeichern(vorschlag, meta, favorit) {
    const s = lesen();
    const id = crypto.randomUUID();
    s.outfits.unshift({
      id,
      name: vorschlag.name,
      reasoning: vorschlag.reasoning,
      teile: vorschlag.teile,
      is_favorite: favorit,
      created_at: new Date().toISOString(),
      ...meta,
    });
    schreiben(s);
    return id;
  },
  async outfitAendern(id, aenderung) {
    const s = lesen();
    s.outfits = s.outfits.map((o) => (o.id === id ? { ...o, ...aenderung } : o));
    schreiben(s);
  },
  async outfitLoeschen(id) {
    const s = lesen();
    s.outfits = s.outfits.filter((o) => o.id !== id);
    schreiben(s);
  },
  async outfitGetragen(id, tag) {
    const s = lesen();
    const t = tag ?? heuteIso();
    const outfit = s.outfits.find((o) => o.id === id);
    if (!outfit) return;
    outfit.worn_on = t;
    const ids = new Set(outfit.teile.map((x) => x.item_id));
    s.teile = s.teile.map((x) =>
      ids.has(x.id) ? { ...x, wear_count: (x.wear_count ?? 0) + 1, last_worn_on: !x.last_worn_on || x.last_worn_on < t ? t : x.last_worn_on } : x,
    );
    schreiben(s);
  },
  async feedbackGeben(fb) {
    const s = lesen();
    s.feedback = [{ ...fb, created_at: new Date().toISOString() }, ...(s.feedback ?? [])].slice(0, 100);
    schreiben(s);
  },
  async feedbackListe() {
    return lesen().feedback ?? [];
  },
  async profilbildSpeichern(foto) {
    const url = await blobZuDataUrl(await verkleinereFoto(foto, 400));
    localStorage.setItem(BILD("profilbild"), url);
    const s = lesen();
    s.profil = { ...s.profil, avatar_path: "profilbild" };
    schreiben(s);
    return url;
  },
  async profilbildUrl(pfad) {
    return pfad ? localStorage.getItem(BILD("profilbild")) : null;
  },
  async abmelden() {},
  async kontoLoeschen() {
    for (const t of lesen().teile) localStorage.removeItem(BILD(t.id));
    localStorage.removeItem(BILD("profilbild"));
    localStorage.removeItem(SCHLUESSEL);
  },
};
