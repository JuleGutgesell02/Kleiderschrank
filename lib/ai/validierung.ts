// Prüft und bereinigt KI-Antworten, damit nur erlaubte Werte in die App gelangen.
import { ANLAESSE, FARBEN, JAHRESZEITEN, KATEGORIEN, LAENGEN, LAENGEN_JE_KATEGORIE, MIT_PASSFORM, MUSTER, PASSFORMEN, STILE } from "@/lib/texte/de";
import { ARTEN, MAX_BESCHREIBUNG, artImNamen, findeArt } from "@/lib/arten";
import type { Kategorie, Laenge, Muster, OutfitVorschlag, Passform, Slot, TeilMerkmale } from "@/lib/typen";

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

/** Kürzt am Wortende statt mitten im Wort. */
function kuerzen(text: string, max: number) {
  if (text.length <= max) return text;
  const teil = text.slice(0, max);
  const ende = teil.lastIndexOf(" ");
  return (ende > max / 2 ? teil.slice(0, ende) : teil).replace(/[\s,;:–-]+$/, "");
}

export function nameAusArt(art: string, farben: string[]) {
  const farbe = farben[0] ? FARBEN[farben[0]]?.label : "";
  return farbe ? `${ARTEN[art].label} in ${farbe}` : ARTEN[art].label;
}

// Schlüssel nur aus Buchstaben (z. B. "Jacken & Mäntel" → "jackenmaentel")
const KATEGORIE_SYNONYME: Record<string, Kategorie> = {
  oberteil: "oberteile",
  oberteile: "oberteile",
  bluse: "blusen",
  blusen: "blusen",
  hose: "hosen",
  hosen: "hosen",
  rock: "roecke",
  roecke: "roecke",
  kleid: "kleider",
  kleider: "kleider",
  blazer: "blazer",
  sakko: "blazer",
  jacke: "jacken_maentel",
  jacken: "jacken_maentel",
  mantel: "jacken_maentel",
  maentel: "jacken_maentel",
  jackenmaentel: "jacken_maentel",
  jackenundmaentel: "jacken_maentel",
  schuh: "schuhe",
  schuhe: "schuhe",
  tasche: "taschen",
  taschen: "taschen",
  accessoire: "accessoires",
  accessoires: "accessoires",
};

/** Kategorie aus der KI-Antwort, auch bei anderer Schreibweise. Leer, wenn unbekannt. */
export function findeKategorie(wert: unknown): Kategorie | "" {
  const n = normal(wert);
  return n in KATEGORIEN ? (n as Kategorie) : (KATEGORIE_SYNONYME[n.replace(/[^a-z]/g, "")] ?? "");
}

/** Muster aus der KI-Antwort. "Punkte" oder "Polka Dots" heißen bei uns "gepunktet". */
function findeMuster(wert: unknown): Muster {
  return /punkt|polka|dots|tupfen/.test(normal(wert)) ? "gepunktet" : auswahl<Muster>(wert, MUSTER, "uni");
}

/** Merkmale + Sicherheit der KI. category ist "" (leer), wenn die Kategorie unklar ist. */
export type BereinigteMerkmale = Omit<TeilMerkmale, "category"> & { category: Kategorie | ""; confidence: number };

export function bereinigeMerkmale(roh: unknown): BereinigteMerkmale {
  const r = (roh ?? {}) as Record<string, unknown>;
  const kiKategorie = findeKategorie(r.category);
  const nameRoh = String(r.name ?? "").trim().slice(0, 60);
  const colors = mehrfach(r.colors, FARBEN, 3);

  // Die Kategorie folgt aus der erkannten Art (subcategory), nicht umgekehrt.
  // Kennen wir die Art nicht, hilft der Name ("Blaue Jeans"), sonst gilt die Kategorie der KI.
  // Gibt es gar keinen Hinweis, bleibt die Kategorie leer und die Person wählt selbst.
  const art = findeArt(r.subcategory) ?? artImNamen(nameRoh);
  const category: Kategorie | "" = art ? ARTEN[art].kategorie : kiKategorie;
  const subcategory = art ?? String(r.subcategory ?? "").trim().toLowerCase().slice(0, 40);

  // Nennt der Name eine andere Art als die erkannte (z. B. Name "Rollkragenpullover", Art "jeans"),
  // wird der Name aus Farbe und Art neu gebildet.
  const artName = artImNamen(nameRoh);
  const passtName = nameRoh && (!art || !artName || ARTEN[artName].kategorie === ARTEN[art].kategorie);
  const name = passtName ? nameRoh : art ? nameAusArt(art, colors) : "Neues Teil";

  // Kurzer Satz zum Teil; Steuerzeichen und überlange Texte raus
  const description = String(r.beschreibung ?? r.description ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const warmth = Math.min(5, Math.max(1, Math.round(Number(r.warmth) || 3)));
  const conf = Number(r.confidence);
  return {
    name: name || (art ? nameAusArt(art, colors) : "Neues Teil"),
    category,
    subcategory,
    colors,
    pattern: findeMuster(r.pattern),
    // Passform/Länge nur, wenn sie zur Kategorie passen (z. B. keine Länge bei Schuhen)
    fit: category && MIT_PASSFORM.includes(category) && normal(r.fit) in PASSFORMEN ? (normal(r.fit) as Passform) : null,
    length: category && LAENGEN_JE_KATEGORIE[category] && normal(r.length) in LAENGEN ? (normal(r.length) as Laenge) : null,
    material: String(r.material ?? "").trim().toLowerCase().slice(0, 40),
    description: kuerzen(description, MAX_BESCHREIBUNG) || null,
    styles: mehrfach(r.styles, STILE, 4),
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
