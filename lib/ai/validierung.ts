// Prüft und bereinigt KI-Antworten, damit nur erlaubte Werte in die App gelangen.
import { ANLAESSE, FARBEN, JAHRESZEITEN, KATEGORIEN, MUSTER, STILE } from "@/lib/texte/de";
import type { Kategorie, Muster, OutfitVorschlag, Slot, TeilMerkmale } from "@/lib/typen";

/** Holt das JSON-Objekt aus einem Text, auch wenn die KI es in ```json … ``` verpackt. */
export function jsonAusText(text: string): unknown {
  const ohneZaun = text.replace(/```(?:json)?/gi, "").trim();
  const start = ohneZaun.indexOf("{");
  const ende = ohneZaun.lastIndexOf("}");
  if (start === -1 || ende <= start) throw new Error("Keine JSON-Antwort");
  return JSON.parse(ohneZaun.slice(start, ende + 1));
}

const normal = (s: unknown) =>
  String(s ?? "")
    .toLowerCase()
    .trim()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[\s-]+/g, "_");

function auswahl<T extends string>(wert: unknown, erlaubt: Record<T, unknown>, standard: T): T {
  const n = normal(wert);
  return (n in erlaubt ? n : standard) as T;
}

function mehrfach(wert: unknown, erlaubt: Record<string, unknown>, max = 4): string[] {
  const arr = Array.isArray(wert) ? wert : typeof wert === "string" ? wert.split(",") : [];
  const out: string[] = [];
  for (const w of arr) {
    const n = normal(w);
    if (n in erlaubt && !out.includes(n)) out.push(n);
    if (out.length >= max) break;
  }
  return out;
}

const KATEGORIE_SYNONYME: Record<string, Kategorie> = {
  oberteil: "oberteile",
  hose: "hosen",
  rock: "roecke",
  kleid: "kleider",
  jacke: "jacken_maentel",
  jacken: "jacken_maentel",
  mantel: "jacken_maentel",
  schuh: "schuhe",
  tasche: "taschen",
  accessoire: "accessoires",
};

export function bereinigeMerkmale(roh: unknown): TeilMerkmale & { confidence: number } {
  const r = (roh ?? {}) as Record<string, unknown>;
  const katRoh = normal(r.category);
  const category: Kategorie =
    katRoh in KATEGORIEN ? (katRoh as Kategorie) : (KATEGORIE_SYNONYME[katRoh] ?? "oberteile");
  const warmth = Math.min(5, Math.max(1, Math.round(Number(r.warmth) || 3)));
  const conf = Number(r.confidence);
  return {
    name: String(r.name ?? "").trim().slice(0, 60) || "Neues Teil",
    category,
    subcategory: String(r.subcategory ?? "").trim().toLowerCase().slice(0, 40),
    colors: mehrfach(r.colors, FARBEN, 3),
    pattern: auswahl<Muster>(r.pattern, MUSTER, "uni"),
    material: String(r.material ?? "").trim().toLowerCase().slice(0, 40),
    styles: mehrfach(r.styles, STILE, 3),
    // Anlass wählt die Person selbst (Entscheidung im MVP-Plan)
    occasions: [],
    seasons: mehrfach(r.seasons, JAHRESZEITEN, 4),
    warmth,
    rain_ok: r.rain_ok === true || r.rain_ok === "true",
    confidence: Number.isFinite(conf) ? Math.min(1, Math.max(0, conf)) : 0.5,
  };
}

const SLOTS: Slot[] = ["oberteil", "unterteil", "einteiler", "jacke", "schuhe", "tasche", "accessoire"];

/** Übersetzt die Outfit-Antwort der KI (mit Kürzeln) zurück in echte Teil-IDs. */
export function bereinigeOutfits(roh: unknown, kuerzelZuId: Map<string, string>): OutfitVorschlag[] {
  const r = (roh ?? {}) as { outfits?: unknown[] };
  const liste = Array.isArray(r.outfits) ? r.outfits : [];
  const ergebnis: OutfitVorschlag[] = [];
  for (const o of liste.slice(0, 5)) {
    const oo = (o ?? {}) as Record<string, unknown>;
    const teileRoh = Array.isArray(oo.teile) ? oo.teile : [];
    const teile: OutfitVorschlag["teile"] = [];
    for (const t of teileRoh) {
      const tt = (t ?? {}) as Record<string, unknown>;
      const id = kuerzelZuId.get(String(tt.kuerzel ?? tt.id ?? "").trim());
      const slot = normal(tt.slot) as Slot;
      if (id && SLOTS.includes(slot) && !teile.some((x) => x.item_id === id)) teile.push({ item_id: id, slot });
    }
    ergebnis.push({
      name: String(oo.name ?? "Outfit").slice(0, 60),
      reasoning: String(oo.begruendung ?? oo.reasoning ?? "").slice(0, 300),
      teile,
    });
  }
  return ergebnis;
}

export const ERLAUBTE_ANLAESSE = Object.keys(ANLAESSE);
