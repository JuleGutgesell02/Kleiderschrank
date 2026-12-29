// Die "Übersetzer-Schicht" zur KI. Der Rest der App kennt nur diese zwei Funktionen:
//   analysiereKleidungsstueck(foto)
//   schlageOutfitsVor(teile, kontext, profil)
// Welcher Anbieter dahinter steckt, steht in der Umgebungsvariable AI_PROVIDER.
// NUR auf dem Server verwenden (die Schlüssel sind geheim).
import "server-only";

import { anthropicAnbieter } from "./anbieter/anthropic";
import { geminiAnbieter } from "./anbieter/gemini";
import { mistralAnbieter } from "./anbieter/mistral";
import { PROMPT_ANALYSE, SYSTEM_ANALYSE, SYSTEM_OUTFIT, promptKontrolle, promptOutfit } from "./prompts";
import { erkenneMitKontrolle, type Rueckfrage } from "./pruefung";
import { KiFehler, type KiAnbieter } from "./typen";
import { bereinigeOutfits, jsonAusText, type BereinigteMerkmale } from "./validierung";
import { kostenUsd } from "./kosten";
import { artLabel } from "@/lib/arten";
import { drinnen, kernSchluessel, mitPflichtteil, poolFuerKi, pruefeOutfit, type OutfitKontext } from "@/lib/outfit/regeln";
import { tageZwischen } from "@/lib/datum";
import { KATEGORIEN, LAENGEN, PASSFORMEN, STILE, type Anlass } from "@/lib/texte/de";
import { listeZuText } from "@/lib/textliste";
import type { Kleidungsstueck, OutfitTeil, OutfitVorschlag, Profil, TeilMerkmale } from "@/lib/typen";

export type Verbrauch = {
  anbieter: string;
  modell: string;
  inputTokens: number;
  outputTokens: number;
  kostenUsd: number;
  dauerMs: number;
};

const MISTRAL_FOTO_MODELL = "mistral-large-latest";

/**
 * Fotos brauchen ein stärkeres Modell als die Outfit-Texte. Bei Mistral ist das "mistral-large-latest".
 * AI_MODEL gilt dort nur für Outfits, AI_MODEL_FOTO ändert das Foto-Modell.
 */
export function kiAnbieter(zweck: "foto" | "outfit" = "outfit"): KiAnbieter | null {
  const name = (process.env.AI_PROVIDER ?? "demo").toLowerCase().trim();
  const standard = process.env.AI_MODEL?.trim() || undefined;
  const modell =
    zweck === "foto" ? process.env.AI_MODEL_FOTO?.trim() || (name === "mistral" ? MISTRAL_FOTO_MODELL : standard) : standard;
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
  const f = kiAnbieter("foto");
  if (!a) return "demo";
  return f && f.modell !== a.modell ? `${a.name} · ${a.modell} · Fotos: ${f.modell}` : `${a.name} · ${a.modell}`;
}

// Meldet der Anbieter "Guthaben leer" (402), "Schlüssel ungültig" (401) oder "zu viele Anfragen" (429),
// fragen wir ihn eine Weile gar nicht mehr. Das spart Wartezeit, und es entstehen sicher keine Kosten.
let kiPauseBis = 0;
export function kiPausiert() {
  return Date.now() < kiPauseBis;
}
function pauseBeiFehler(e: unknown) {
  if (!(e instanceof KiFehler)) return;
  if (e.status === 401 || e.status === 402) kiPauseBis = Date.now() + 10 * 60_000;
  else if (e.status === 429) kiPauseBis = Date.now() + 60_000;
}

async function messen<T>(anbieter: KiAnbieter, f: () => Promise<{ wert: T; ein: number; aus: number }>) {
  const start = Date.now();
  let ergebnis: { wert: T; ein: number; aus: number };
  try {
    ergebnis = await f();
  } catch (e) {
    pauseBeiFehler(e);
    throw e;
  }
  const { wert, ein, aus } = ergebnis;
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
  { name: "Helle Straight-Jeans", description: "Helle Straight-Jeans mit hoher Taille und geradem Bein", category: "hosen", subcategory: "jeans", colors: ["hellblau"], pattern: "uni", material: "denim", styles: ["casual", "streetwear"], occasions: [], seasons: ["fruehling", "sommer", "herbst"], warmth: 3, rain_ok: false, confidence: 0.92 },
  { name: "Weißes Basic-Shirt", description: "Schlichtes weißes T-Shirt mit Rundhalsausschnitt", category: "oberteile", subcategory: "t-shirt", colors: ["weiss"], pattern: "uni", material: "baumwolle", styles: ["casual", "minimalistisch"], occasions: [], seasons: ["fruehling", "sommer"], warmth: 2, rain_ok: false, confidence: 0.95 },
  { name: "Weiße Sneaker", description: "Weiße Leder-Sneaker mit flacher Sohle", category: "schuhe", subcategory: "sneaker", colors: ["weiss"], pattern: "uni", material: "leder", styles: ["casual", "streetwear"], occasions: [], seasons: ["fruehling", "sommer", "herbst"], warmth: 2, rain_ok: false, confidence: 0.9 },
  { name: "Gestreifter Pullover", description: "Dunkelblau-creme gestreifter Pullover aus Baumwolle", category: "oberteile", subcategory: "pullover", colors: ["dunkelblau", "creme"], pattern: "gestreift", material: "baumwolle", styles: ["klassisch", "casual"], occasions: [], seasons: ["herbst", "winter"], warmth: 4, rain_ok: false, confidence: 0.88 },
  { name: "Schwarzer Midirock", description: "Schwarzer fließender Midirock aus Viskose", category: "roecke", subcategory: "midirock", colors: ["schwarz"], pattern: "uni", material: "viskose", styles: ["elegant", "minimalistisch"], occasions: [], seasons: ["fruehling", "sommer", "herbst"], warmth: 2, rain_ok: false, confidence: 0.86 },
  { name: "Beiger Trenchcoat", description: "Beiger Trenchcoat mit Gürtel und Knopfleiste", category: "jacken_maentel", subcategory: "trenchcoat", colors: ["beige"], pattern: "uni", material: "baumwolle", styles: ["klassisch", "elegant"], occasions: [], seasons: ["fruehling", "herbst"], warmth: 3, rain_ok: true, confidence: 0.9 },
];

export async function analysiereKleidungsstueck(
  foto: { base64: string; mime: string },
  optionen?: { nurDemo?: boolean },
): Promise<{ merkmale: BereinigteMerkmale; rueckfrage: Rueckfrage | null; verbrauch: Verbrauch }> {
  const anbieter = optionen?.nurDemo ? null : kiAnbieter("foto");
  if (!anbieter) {
    // Demo: feste Beispielwerte, abhängig vom Foto, damit nicht immer dasselbe kommt
    const i = foto.base64.length % DEMO_TEILE.length;
    return {
      merkmale: DEMO_TEILE[i],
      rueckfrage: null,
      verbrauch: { anbieter: "demo", modell: "demo", inputTokens: 0, outputTokens: 0, kostenUsd: 0, dauerMs: 0 },
    };
  }
  try {
    return await erkenneMit(anbieter, foto);
  } catch (e) {
    // Klappt das Foto-Modell nicht (nicht verfügbar, zu langsam, unlesbare Antwort), mit dem normalen Modell weitermachen.
    // Nicht bei falschem Schlüssel, leerem Guthaben oder zu vielen Anfragen: Das gilt für beide Modelle.
    const ersatz = kiAnbieter();
    const giltFuerAlle = e instanceof KiFehler && [401, 402, 429].includes(e.status ?? 0);
    if (giltFuerAlle || !ersatz || ersatz.modell === anbieter.modell) throw e;
    console.warn(`Foto-Modell ${anbieter.modell} hat nicht geklappt, nutze ${ersatz.modell}:`, e instanceof Error ? e.message : e);
    return erkenneMit(ersatz, foto);
  }
}

async function erkenneMit(anbieter: KiAnbieter, foto: { base64: string; mime: string }) {
  const { wert, verbrauch } = await messen(anbieter, async () => {
    let ein = 0;
    let aus = 0;
    const wert = await erkenneMitKontrolle(async (gruende) => {
      try {
        const a = await anbieter.frage({
          system: SYSTEM_ANALYSE,
          prompt: gruende ? promptKontrolle(gruende) : PROMPT_ANALYSE,
          bild: foto,
          maxTokens: 900,
        });
        ein += a.inputTokens;
        aus += a.outputTokens;
        return jsonAusText(a.text) as Record<string, unknown>;
      } catch (e) {
        if (gruende) pauseBeiFehler(e); // Fehler beim zweiten Blick: Das erste Ergebnis bleibt gültig
        throw e;
      }
    });
    // Hilft bei der Fehlersuche in den Vercel-Logs (keine persönlichen Daten, nur die Erkennung)
    console.info(
      "KI-Analyse:",
      JSON.stringify({
        modell: anbieter.modell,
        antworten: wert.antworten.map((r) => ({
          beobachtung: r.beobachtung,
          kontrolle: [r.aermel, r.vorne_offen, r.hosenbeine],
          ki: [r.category, r.subcategory],
          sicher: r.confidence,
        })),
        gruende: wert.gruende,
        app: [wert.merkmale.category, wert.merkmale.subcategory],
        rueckfrage: wert.rueckfrage?.optionen.map((o) => o.subcategory) ?? null,
      }),
    );
    return { wert, ein, aus };
  });
  return { merkmale: wert.merkmale, rueckfrage: wert.rueckfrage, verbrauch };
}

// ---------------------------------------------------------------------------
// 2. Outfits vorschlagen: Vorfiltern per Regel → Kombinieren per KI → Prüfen per Regel
// ---------------------------------------------------------------------------

function profilText(p?: Partial<Profil> | null) {
  if (!p) return "keine Angaben";
  const teile = [
    p.preferred_styles?.length && `mag die Stile ${p.preferred_styles.map((s) => STILE[s as keyof typeof STILE] ?? s).join(", ")}`,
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
  bisher: OutfitTeil[][] = [],
  feedback: { gut: OutfitTeil[][]; schlecht: OutfitTeil[][] } = { gut: [], schlecht: [] },
  heute = new Date().toISOString().slice(0, 10),
): Promise<{ vorschlaege: OutfitVorschlag[]; verbrauch: Verbrauch }> {
  const anbieter = kiAnbieter();
  if (!anbieter) throw new KiFehler("Keine KI eingerichtet (Demo-Modus)");

  // Höchstens 60 Teile an die KI schicken (Kostenbremse)
  const pflicht = pflichtId ? teile.find((t) => t.id === pflichtId) : undefined;
  const pool = poolFuerKi(teile, k, profil, 60);
  if (pflicht && !pool.includes(pflicht)) pool.unshift(pflicht);
  const kuerzelZuId = new Map<string, string>();
  const zeilen = pool.map((t, i) => {
    const kuerzel = `t${i + 1}`;
    kuerzelZuId.set(kuerzel, t.id);
    const schnitt = [t.fit ? PASSFORMEN[t.fit] : "", t.length ? LAENGEN[t.length] : ""].filter(Boolean).join("/") || "-";
    const getragen = t.last_worn_on ? `vor ${Math.max(0, tageZwischen(t.last_worn_on, heute))} T` : "nie";
    const beschreibung = (t.description ?? "").replace(/[|\n\r]+/g, " ").trim().slice(0, 200) || "-";
    return [kuerzel, KATEGORIEN[t.category], artLabel(t.subcategory) || "-", t.name, beschreibung, t.colors.join("/"), t.pattern, schnitt, t.styles.join("/") || "-", t.warmth, t.rain_ok ? "ja" : "nein", getragen].join(" | ");
  });

  // Frühere Kombinationen (neueste zuerst), nur der Kern und nur mit Teilen aus der Liste.
  // Höchstens 15 Zeilen, damit die Anfrage klein und günstig bleibt.
  const idZuKuerzel = new Map([...kuerzelZuId].map(([k, id]) => [id, k]));
  const alsZeilen = (outfits: OutfitTeil[][], max: number) => {
    const zeilen: string[] = [];
    for (const o of outfits) {
      const kern = kernSchluessel(o).split("+").filter(Boolean);
      const kuerzel = kern.map((id) => idZuKuerzel.get(id));
      if (kern.length < 2 || kuerzel.some((x) => !x)) continue;
      const zeile = kuerzel.join(" + ");
      if (!zeilen.includes(zeile)) zeilen.push(zeile);
      if (zeilen.length >= max) break;
    }
    return zeilen;
  };
  const frueher = alsZeilen(bisher, 15);
  // Daumen hoch/runter: höchstens je 8 Zeilen
  const gefallen = alsZeilen(feedback.gut, 8);
  const nichtGefallen = alsZeilen(feedback.schlecht, 8);

  const { wert, verbrauch } = await messen(anbieter, async () => {
    const a = await anbieter.frage({
      system: SYSTEM_OUTFIT,
      prompt: promptOutfit({
        teileListe: zeilen.join("\n"),
        anlass: k.anlass as Anlass,
        stil: k.stil,
        wetter: drinnen(k) ? "egal, der Anlass findet drinnen statt" : `${k.temperatur} °C${k.regen ? ", Regen" : ", trocken"}`,
        profil: profilText(profil),
        pflicht: pflicht ? `t${pool.indexOf(pflicht) + 1}` : undefined,
        frueher,
        gefallen,
        nichtGefallen,
      }),
      maxTokens: 1100,
    });
    return { wert: bereinigeOutfits(jsonAusText(a.text), kuerzelZuId), ein: a.inputTokens, aus: a.outputTokens };
  });

  const geprueft = wert
    .map((v) => (pflicht ? mitPflichtteil(v, pflicht) : v))
    .map((v) => pruefeOutfit(v, teile, k)).filter((v): v is OutfitVorschlag => !!v);
  // Auswahl (ohne Wiederholungen) übernimmt die Route, damit sie mit Regel-Vorschlägen auffüllen kann
  return { vorschlaege: geprueft, verbrauch };
}
