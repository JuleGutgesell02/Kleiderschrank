// Die "Übersetzer-Schicht" zur KI. Der Rest der App kennt nur diese zwei Funktionen:
//   analysiereKleidungsstueck(foto)
//   schlageOutfitsVor(teile, kontext, profil)
// Welcher Anbieter dahinter steckt, steht in der Umgebungsvariable AI_PROVIDER.
// NUR auf dem Server verwenden (die Schlüssel sind geheim).
import "server-only";

import { anthropicAnbieter } from "./anbieter/anthropic";
import { geminiAnbieter } from "./anbieter/gemini";
import { mistralAnbieter } from "./anbieter/mistral";
import { PROMPT_ANALYSE, SYSTEM_ANALYSE, SYSTEM_OUTFIT, promptOutfit } from "./prompts";
import { KiFehler, type KiAnbieter } from "./typen";
import { bereinigeMerkmale, bereinigeOutfits, jsonAusText } from "./validierung";
import { kostenUsd } from "./kosten";
import { mitPflichtteil, pruefeOutfit, vorfiltern, type OutfitKontext } from "@/lib/outfit/regeln";
import { ANLAESSE, KATEGORIEN, STILE } from "@/lib/texte/de";
import { listeZuText } from "@/lib/textliste";
import type { Kleidungsstueck, OutfitVorschlag, Profil, TeilMerkmale } from "@/lib/typen";

export type Verbrauch = {
  anbieter: string;
  modell: string;
  inputTokens: number;
  outputTokens: number;
  kostenUsd: number;
  dauerMs: number;
};

export function kiAnbieter(): KiAnbieter | null {
  const name = (process.env.AI_PROVIDER ?? "demo").toLowerCase().trim();
  const modell = process.env.AI_MODEL?.trim() || undefined;
  switch (name) {
    case "mistral":
      return process.env.MISTRAL_API_KEY ? mistralAnbieter(process.env.MISTRAL_API_KEY, modell) : null;
    case "gemini":
      return process.env.GEMINI_API_KEY ? geminiAnbieter(process.env.GEMINI_API_KEY, modell) : null;
    case "anthropic":
      return process.env.ANTHROPIC_API_KEY ? anthropicAnbieter(process.env.ANTHROPIC_API_KEY, modell) : null;
    default:
      return null; // demo
  }
}

export function kiName() {
  const a = kiAnbieter();
  return a ? `${a.name} · ${a.modell}` : "demo";
}

async function messen<T>(anbieter: KiAnbieter, f: () => Promise<{ wert: T; ein: number; aus: number }>) {
  const start = Date.now();
  const { wert, ein, aus } = await f();
  const verbrauch: Verbrauch = {
    anbieter: anbieter.name,
    modell: anbieter.modell,
    inputTokens: ein,
    outputTokens: aus,
    kostenUsd: kostenUsd(anbieter.name, anbieter.modell, ein, aus),
    dauerMs: Date.now() - start,
  };
  return { wert, verbrauch };
}

// ---------------------------------------------------------------------------
// 1. Foto analysieren
// ---------------------------------------------------------------------------

const DEMO_TEILE: (TeilMerkmale & { confidence: number })[] = [
  { name: "Helle Straight-Jeans", category: "hosen", subcategory: "jeans", colors: ["hellblau"], pattern: "uni", material: "denim", styles: ["casual", "streetwear"], occasions: [], seasons: ["fruehling", "sommer", "herbst"], warmth: 3, rain_ok: false, confidence: 0.92 },
  { name: "Weißes Basic-Shirt", category: "oberteile", subcategory: "t-shirt", colors: ["weiss"], pattern: "uni", material: "baumwolle", styles: ["casual", "minimalistisch"], occasions: [], seasons: ["fruehling", "sommer"], warmth: 2, rain_ok: false, confidence: 0.95 },
  { name: "Weiße Sneaker", category: "schuhe", subcategory: "sneaker", colors: ["weiss"], pattern: "uni", material: "leder", styles: ["casual", "streetwear"], occasions: [], seasons: ["fruehling", "sommer", "herbst"], warmth: 2, rain_ok: false, confidence: 0.9 },
  { name: "Gestreifter Pullover", category: "oberteile", subcategory: "pullover", colors: ["dunkelblau", "creme"], pattern: "gestreift", material: "baumwolle", styles: ["klassisch", "casual"], occasions: [], seasons: ["herbst", "winter"], warmth: 4, rain_ok: false, confidence: 0.88 },
  { name: "Schwarzer Midirock", category: "roecke", subcategory: "midirock", colors: ["schwarz"], pattern: "uni", material: "viskose", styles: ["elegant", "minimalistisch"], occasions: [], seasons: ["fruehling", "sommer", "herbst"], warmth: 2, rain_ok: false, confidence: 0.86 },
  { name: "Beiger Trenchcoat", category: "jacken_maentel", subcategory: "trenchcoat", colors: ["beige"], pattern: "uni", material: "baumwolle", styles: ["klassisch", "elegant"], occasions: [], seasons: ["fruehling", "herbst"], warmth: 3, rain_ok: true, confidence: 0.9 },
];

export async function analysiereKleidungsstueck(foto: { base64: string; mime: string }, optionen?: { nurDemo?: boolean }) {
  const anbieter = optionen?.nurDemo ? null : kiAnbieter();
  if (!anbieter) {
    // Demo: feste Beispielwerte, abhängig vom Foto, damit nicht immer dasselbe kommt
    const i = foto.base64.length % DEMO_TEILE.length;
    return {
      merkmale: DEMO_TEILE[i],
      verbrauch: { anbieter: "demo", modell: "demo", inputTokens: 0, outputTokens: 0, kostenUsd: 0, dauerMs: 0 } as Verbrauch,
    };
  }
  const { wert, verbrauch } = await messen(anbieter, async () => {
    const a = await anbieter.frage({ system: SYSTEM_ANALYSE, prompt: PROMPT_ANALYSE, bild: foto, maxTokens: 700 });
    const roh = jsonAusText(a.text) as Record<string, unknown>;
    const wert = bereinigeMerkmale(roh);
    // Hilft bei der Fehlersuche in den Vercel-Logs (keine persönlichen Daten, nur die Erkennung)
    console.info("KI-Analyse:", JSON.stringify({ beobachtung: roh?.beobachtung, ki: [roh?.category, roh?.subcategory], app: [wert.category, wert.subcategory], sicher: wert.confidence }));
    return { wert, ein: a.inputTokens, aus: a.outputTokens };
  });
  return { merkmale: wert, verbrauch };
}

// ---------------------------------------------------------------------------
// 2. Outfits vorschlagen: Vorfiltern per Regel → Kombinieren per KI → Prüfen per Regel
// ---------------------------------------------------------------------------

function profilText(p?: Partial<Profil> | null) {
  if (!p) return "keine Angaben";
  const teile = [
    p.preferred_styles?.length && `mag die Stile ${p.preferred_styles.join(", ")}`,
    p.favorite_colors?.length && `trägt gern ${p.favorite_colors.join(", ")}`,
    p.disliked_colors?.length && `trägt nie ${p.disliked_colors.join(", ")}`,
    p.disliked_items?.length && `trägt nicht: ${listeZuText(p.disliked_items)}`,
    p.clothing_wishes?.length && `Kleidungswünsche: ${listeZuText(p.clothing_wishes)}`,
  ].filter(Boolean);
  return teile.length ? teile.join("; ") : "keine Angaben";
}

export async function schlageOutfitsVor(
  teile: Kleidungsstueck[],
  k: OutfitKontext,
  profil?: Profil | null,
  pflichtId?: string | null,
): Promise<{ vorschlaege: OutfitVorschlag[]; verbrauch: Verbrauch }> {
  const anbieter = kiAnbieter();
  if (!anbieter) throw new KiFehler("Keine KI eingerichtet (Demo-Modus)");

  // Höchstens 60 Teile an die KI schicken (Kostenbremse)
  const pflicht = pflichtId ? teile.find((t) => t.id === pflichtId) : undefined;
  const pool = vorfiltern(teile, k, profil).slice(0, 60);
  if (pflicht && !pool.includes(pflicht)) pool.unshift(pflicht);
  const kuerzelZuId = new Map<string, string>();
  const zeilen = pool.map((t, i) => {
    const kuerzel = `t${i + 1}`;
    kuerzelZuId.set(kuerzel, t.id);
    return [kuerzel, KATEGORIEN[t.category], t.name, t.colors.join("/"), t.pattern, t.styles.join("/"), t.warmth, t.rain_ok ? "ja" : "nein"].join(" | ");
  });

  const { wert, verbrauch } = await messen(anbieter, async () => {
    const a = await anbieter.frage({
      system: SYSTEM_OUTFIT,
      prompt: promptOutfit({
        teileListe: zeilen.join("\n"),
        anlass: ANLAESSE[k.anlass as keyof typeof ANLAESSE] ?? k.anlass,
        stil: STILE[k.stil as keyof typeof STILE] ?? k.stil,
        wetter: `${k.temperatur} °C${k.regen ? ", Regen" : ", trocken"}`,
        profil: profilText(profil),
        pflicht: pflicht ? `t${pool.indexOf(pflicht) + 1}` : undefined,
      }),
      maxTokens: 900,
    });
    return { wert: bereinigeOutfits(jsonAusText(a.text), kuerzelZuId), ein: a.inputTokens, aus: a.outputTokens };
  });

  const geprueft = wert
    .map((v) => (pflicht ? mitPflichtteil(v, pflicht) : v))
    .map((v) => pruefeOutfit(v, teile, k)).filter((v): v is OutfitVorschlag => !!v);
  return { vorschlaege: geprueft.slice(0, 3), verbrauch };
}
