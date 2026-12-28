// Farb-, Muster- und Teile-Regeln für Outfits.
// Quelle: Dokument "smartrobe: Farb- und Musterregeln" (Dezember 2026), abgestimmt mit dem Team.
//
// Rangfolge:
// 1. Der ANLASS bestimmt, welche Kleidungsstücke erlaubt sind (z. B. Sport: nur Sportschuhe/Sneaker,
//    Uni: lange Hose, kein Top). Diese Grenzen gelten mit jedem Stil und werden nie gelockert.
// 2. Der STIL bestimmt Farben und Muster. Er überschreibt die Farb-/Musterregeln des Anlasses.
// 3. Innerhalb der erlaubten Teile wählt der Stil die passendsten (z. B. Schuhe).
// 4. Ohne Stil ("Keine bestimmte Stilrichtung") gelten die Farb-/Musterregeln des Anlasses.
// 5. Party findet drinnen statt: Wetter egal, keine Pflicht-Jacke.
//
// Hinweis: Hier stehen Art-Schlüssel aus lib/arten.ts (z. B. "sneaker", "pumps").

import type { Anlass, Stil } from "@/lib/texte/de";

// ---------------------------------------------------------------------------
// 1. Teile je Anlass
// ---------------------------------------------------------------------------

const ALLE_ROECKE = ["minirock", "midirock", "maxirock", "faltenrock", "jeansrock", "rock"];
const ALLE_KLEIDER = ["minikleid", "midikleid", "maxikleid", "hemdblusenkleid", "strickkleid", "jumpsuit", "kleid"];
const SPORTKLEIDUNG = ["jogginghose", "leggings", "trainingsjacke"];

/** Arten, die für einen Anlass NIE genommen werden (auch nicht, wenn sonst nichts da ist). */
export const ANLASS_NIE: Record<Anlass, string[]> = {
  alltag: [],
  uni: ["top", "shorts", "jogginghose", "pumps", "sportschuhe", "clutch"],
  arbeit: [...SPORTKLEIDUNG, "shorts", "hoodie", "sportschuhe", "sandalen"],
  freizeit: ["pumps"],
  sport: [
    "bluse", "hemd", "poloshirt", "pullunder", "rollkragenpullover", "cardigan", "strickjacke",
    "jeans", "stoffhose", "chino", "cargohose",
    ...ALLE_ROECKE,
    ...ALLE_KLEIDER,
    "blazer", "mantel", "trenchcoat", "lederjacke", "jeansjacke", "weste",
    "clutch", "handtasche", "shopper",
  ],
  ausgehen: [...SPORTKLEIDUNG, "sportschuhe"],
  // Party: drinnen und ausgehtauglich, also nichts Dickes oder Gemütliches (Strick, Pullover)
  party: [
    ...SPORTKLEIDUNG, "hoodie", "sweatshirt", "pullover", "rollkragenpullover", "cardigan", "strickjacke", "strickkleid",
    "sportschuhe", "rucksack", "cap", "muetze",
  ],
  date: [...SPORTKLEIDUNG, "hoodie", "sportschuhe"],
  festlich: [
    ...SPORTKLEIDUNG, "shorts", "hoodie", "sweatshirt", "cargohose", "jeans", "jeansrock", "jeansjacke",
    "daunenjacke", "regenjacke", "rucksack", "cap", "muetze",
  ],
};

/** Bei diesen Anlässen sind NUR diese Schuhe erlaubt. */
export const ANLASS_SCHUHE_NUR: Partial<Record<Anlass, string[]>> = {
  sport: ["sneaker", "sportschuhe"],
  party: ["pumps", "stiefel", "boots", "plateauschuhe"],
  festlich: ["pumps", "ballerinas", "loafer", "stiefel", "boots"],
};

/** Anlässe, die drinnen stattfinden: Wetter egal, keine Pflicht-Jacke. */
export const ANLASS_DRINNEN: Anlass[] = ["party"];

/** Darf ein Teil mit dieser Art zu diesem Anlass? (Teile ohne bekannte Art sind erlaubt.) */
export function artErlaubt(art: string | null, kategorie: string, anlass: string): boolean {
  const a = anlass as Anlass;
  if (!art) return true;
  if (ANLASS_NIE[a]?.includes(art)) return false;
  const nurSchuhe = ANLASS_SCHUHE_NUR[a];
  // Allgemeine Art "schuhe" (genaue Art unbekannt) bleibt erlaubt
  if (kategorie === "schuhe" && nurSchuhe && art !== "schuhe" && !nurSchuhe.includes(art)) return false;
  return true;
}

// ---------------------------------------------------------------------------
// 2. Farben und Muster je Stil (bzw. je Anlass, wenn kein Stil gewählt ist)
// ---------------------------------------------------------------------------

export type Farbregel = {
  /** Höchstens so viele kräftige (nicht neutrale) Farben */
  akzente: number;
  /** Höchstens so viele verschiedene Farben insgesamt (Denim zählt nicht) */
  farben: number;
  /** Höchstens so viele gemusterte Teile */
  muster: number;
  /** Farben, die typisch sind (werden bevorzugt) */
  palette: string[];
  /** Text für die KI */
  text: string;
};

const ERDTOENE = ["grau", "beige", "creme", "braun", "camel", "schoko", "dunkelblau", "weiss", "schwarz"];

export const STIL_FARBREGEL: Record<Stil, Farbregel> = {
  casual: {
    akzente: 1, farben: 3, muster: 1,
    palette: [...ERDTOENE, "oliv", "salbei", "khaki"],
    text: "Grau, Beige, Creme, Braun, Navy, Denim, dazu höchstens ein gedämpfter Akzent wie Oliv oder Salbei. Bretonische Streifen, Grobstrick, Cord, sonst uni. Kein Neon, kein Glanz.",
  },
  minimalistisch: {
    akzente: 0, farben: 3, muster: 0,
    palette: ["schwarz", "weiss", "creme", "grau", "beige", "oliv"],
    text: "Schwarz, Weiß, Creme, Grau, Oliv. Höchstens 3 Farben, gern nur 2. Uni, keine Muster, keine kräftigen Farben.",
  },
  elegant: {
    akzente: 1, farben: 3, muster: 0,
    palette: ["creme", "beige", "camel", "schwarz", "schoko", "braun", "weiss", "bordeaux"],
    text: "Creme, Elfenbein, Camel, Taupe, Schwarz, Dunkelbraun, gern Ton in Ton. Uni; Feinstrick, Leder, Wolle. Keine Sportstreifen, keine Grafik-Prints, kein Used-Look.",
  },
  klassisch: {
    akzente: 1, farben: 3, muster: 1,
    palette: ["creme", "beige", "camel", "schwarz", "schoko", "braun", "weiss", "dunkelblau"],
    text: "Wie Elegant, dazu Navy und Weiß. Feine Streifen oder Karo als einzelnes Teil. Keine Prints, kein Neon.",
  },
  sportlich: {
    akzente: 1, farben: 3, muster: 1,
    palette: ["grau", "schwarz", "dunkelblau", "weiss", "bordeaux", "rot"],
    text: "Grau-Melange, Schwarz, Navy, Weiß, Akzent Bordeaux oder Rot. Seitenstreifen und Logos passen. Kein Glanz, keine Spitze.",
  },
  streetwear: {
    akzente: 2, farben: 3, muster: 1,
    palette: ["schwarz", "braun", "dunkelblau", "grau", "weiss", "rot", "blau"],
    text: "Dunkler und Used-Denim, Schwarz, Braun, ein kräftiger Akzent wie Rot oder Kobalt. Grafik-Prints, kräftige Streifen; Denim zu Denim erlaubt. Kein Pastell Ton in Ton.",
  },
  boho: {
    akzente: 2, farben: 4, muster: 2,
    palette: ["hellblau", "braun", "creme", "senf", "rot", "pink", "orange", "terrakotta", "camel", "bunt"],
    text: "Helles Denim, Braun, Creme, warme Akzente wie Senf, Rot, Pink, Orange. Paisley, Patchwork, bunte Strickstreifen, Fransen, Wildleder; zwei Muster erlaubt. Kein kaltes Grau, keine Logos.",
  },
  vintage: {
    akzente: 1, farben: 3, muster: 2,
    palette: ["braun", "camel", "creme", "hellblau", "rosa", "gruen", "oliv", "schoko"],
    text: "Used-Denim, Braun, Cognac, Creme, Akzent Pink oder Grün. Leo, Stickerei, Karo, Streifen, Fell-Besatz; zwei Muster erlaubt. Kein Neon.",
  },
  y2k: {
    akzente: 2, farben: 4, muster: 2,
    palette: ["pink", "rosa", "babyblau", "hellblau", "silber", "weiss", "lila"],
    text: "Pink, Hellblau, Silber, Weiß, Used-Denim. Logos und Schriftzüge, Strass, Glanz; zwei Muster erlaubt. Keine gedämpften Erdtöne Ton in Ton.",
  },
  smart_casual: {
    akzente: 1, farben: 3, muster: 1,
    palette: ["dunkelblau", "weiss", "beige", "grau", "camel", "hellblau"],
    text: "Navy, Weiß, Beige, Grau, Denim, ein gedämpfter Akzent. Uni, feine Streifen, kleines Karo. Keine Grafik-Prints, kein Neon.",
  },
  business: {
    akzente: 1, farben: 3, muster: 1,
    palette: ["dunkelblau", "grau", "schwarz", "weiss", "hellblau", "camel"],
    text: "Navy, Anthrazit, Schwarz, Grau, Weiß, Hellblau, Camel. Uni, Nadelstreifen, feines Karo. Kein Used-Denim, keine Prints.",
  },
  preppy: {
    akzente: 1, farben: 3, muster: 2,
    palette: ["dunkelblau", "weiss", "bordeaux", "gruen", "camel", "beige"],
    text: "Navy, Weiß, Bordeaux, Dunkelgrün, Camel. Karo, Streifen, Zopfstrick; Streifen mit Karo erlaubt. Kein Used-Look.",
  },
  athleisure: {
    akzente: 0, farben: 2, muster: 0,
    palette: ["grau", "beige", "schwarz", "weiss", "salbei", "creme"],
    text: "Ton in Ton: Grau, Beige, Schwarz, Weiß, Salbei. Uni. Höchstens 2 Farben, keine großen Prints.",
  },
  grunge: {
    akzente: 1, farben: 3, muster: 2,
    palette: ["schwarz", "grau", "bordeaux", "oliv", "dunkelblau", "kirschrot"],
    text: "Schwarz, Anthrazit, Bordeaux, Oliv, Used-Denim. Karohemd, Leder, Nieten; zwei Muster erlaubt. Kein Pastell.",
  },
  romantisch: {
    akzente: 1, farben: 3, muster: 1,
    palette: ["rosa", "puder", "creme", "weiss", "flieder", "babyblau", "lavendel"],
    text: "Rosa, Creme, Weiß, Flieder, Hellblau. Kleine Blumen, Spitze, Rüschen, Satin. Keine harten Kontraste, keine Logos.",
  },
};

/** Farbregeln je Anlass: gelten nur, wenn kein Stil gewählt ist. */
export const ANLASS_FARBREGEL: Record<Anlass, Farbregel> = {
  alltag: { akzente: 1, farben: 3, muster: 1, palette: [], text: "Freie Wahl; höchstens 3 Farben, eine kräftige, ein Muster." },
  uni: { akzente: 1, farben: 3, muster: 1, palette: ERDTOENE, text: "Neutral plus ein Akzent; ein Muster, Streifen und Strick passen gut." },
  arbeit: {
    akzente: 1, farben: 3, muster: 1, palette: ["dunkelblau", "grau", "schwarz", "beige", "weiss", "camel", "hellblau"],
    text: "Überwiegend neutral (Navy, Grau, Schwarz, Beige, Weiß), höchstens ein dezenter Akzent; uni oder fein gemustert. Keine großen Prints oder Logos.",
  },
  freizeit: { akzente: 1, farben: 3, muster: 1, palette: [], text: "Freie Wahl; höchstens 3 Farben, eine kräftige, ein Muster." },
  sport: { akzente: 1, farben: 3, muster: 1, palette: ["schwarz", "grau", "dunkelblau", "weiss"], text: "Schwarz, Grau, Navy, ein Akzent; uni, Sportstreifen oder Logos." },
  ausgehen: {
    akzente: 1, farben: 3, muster: 1, palette: ["schwarz", "schoko", "dunkelblau", "braun", "bordeaux"],
    text: "Dunkle Basis (Schwarz, Dunkelbraun, Dunkelblau) plus ein Akzent; ein Muster.",
  },
  party: { akzente: 2, farben: 4, muster: 1, palette: [], text: "Kräftige Farben und Glanz erlaubt, auch zwei Akzente; Pailletten, Metallic, ein großes Muster." },
  date: {
    akzente: 1, farben: 3, muster: 1, palette: ["creme", "rosa", "puder", "bordeaux", "schwarz", "weiss"],
    text: "Weiche oder warme Töne (Creme, Rosa, Bordeaux, Schwarz), höchstens ein Akzent; uni oder ein feines Muster.",
  },
  festlich: {
    akzente: 1, farben: 3, muster: 0, palette: ["schwarz", "creme", "dunkelblau", "bordeaux", "petrol", "weiss"],
    text: "Ton in Ton oder dunkel und edel (Schwarz, Creme, Navy, Bordeaux, Smaragd); uni, Glanz oder Samt statt Muster.",
  },
};

/** Welche Farbregel gilt? Stil gewählt: die des Stils. Sonst: die des Anlasses. */
export function farbregelFuer(stil: string, anlass: string): Farbregel {
  return STIL_FARBREGEL[stil as Stil] ?? ANLASS_FARBREGEL[anlass as Anlass] ?? ANLASS_FARBREGEL.alltag;
}

/** Farben, die immer zueinander passen. Denim (Jeans, Jeansrock, Jeansjacke) zählt zusätzlich als neutral. */
export const NEUTRALE_FARBEN = new Set(["schwarz", "weiss", "creme", "beige", "grau", "dunkelblau", "braun", "camel", "schoko", "khaki"]);
export const DENIM_ARTEN = new Set(["jeans", "jeansrock", "jeansjacke"]);

// ---------------------------------------------------------------------------
// 3. Schuhe je Stil (innerhalb der vom Anlass erlaubten Schuhe)
// ---------------------------------------------------------------------------

export const STIL_SCHUHE: Record<Stil, { gut: string[]; schlecht: string[] }> = {
  casual: { gut: ["sneaker", "ballerinas", "boots", "sandalen"], schlecht: ["pumps"] },
  minimalistisch: { gut: ["ballerinas", "loafer", "sneaker", "boots"], schlecht: ["plateauschuhe", "sportschuhe"] },
  elegant: { gut: ["pumps", "ballerinas", "loafer", "stiefel"], schlecht: ["sneaker", "sportschuhe"] },
  klassisch: { gut: ["pumps", "ballerinas", "loafer", "stiefel"], schlecht: ["sneaker", "sportschuhe"] },
  sportlich: { gut: ["sneaker", "sportschuhe"], schlecht: ["pumps", "loafer", "stiefel"] },
  athleisure: { gut: ["sneaker", "sportschuhe"], schlecht: ["pumps", "loafer", "stiefel"] },
  streetwear: { gut: ["sneaker", "boots", "plateauschuhe"], schlecht: ["pumps", "ballerinas"] },
  boho: { gut: ["boots", "stiefel", "sandalen", "sneaker"], schlecht: ["pumps", "loafer"] },
  vintage: { gut: ["ballerinas", "boots", "stiefel", "plateauschuhe", "sneaker"], schlecht: ["sportschuhe"] },
  y2k: { gut: ["plateauschuhe", "boots", "stiefel", "sneaker", "ballerinas"], schlecht: ["sportschuhe"] },
  smart_casual: { gut: ["loafer", "sneaker", "boots"], schlecht: ["sportschuhe", "sandalen"] },
  business: { gut: ["pumps", "loafer", "ballerinas"], schlecht: ["sneaker", "sandalen", "sportschuhe"] },
  preppy: { gut: ["loafer", "ballerinas", "sneaker"], schlecht: ["plateauschuhe", "sportschuhe"] },
  grunge: { gut: ["boots", "stiefel", "plateauschuhe"], schlecht: ["ballerinas", "pumps"] },
  romantisch: { gut: ["ballerinas", "pumps", "sandalen"], schlecht: ["sportschuhe"] },
};

// ---------------------------------------------------------------------------
// Texte für die KI
// ---------------------------------------------------------------------------

/** Regeln für die KI zu Anlass + Stil (Teile, Farben, Muster, Wetter). */
export function regelTextFuerKi(anlass: string, stil: string, labelFuerArt: (art: string) => string): string {
  const a = anlass as Anlass;
  const regel = farbregelFuer(stil, anlass);
  const nie = ANLASS_NIE[a] ?? [];
  const schuhe = ANLASS_SCHUHE_NUR[a];
  const zeilen = [
    "Rangfolge: Der Anlass bestimmt, welche Kleidungsstücke erlaubt sind. Der Stil bestimmt Farben und Muster.",
    nie.length ? `Für diesen Anlass NIE verwenden: ${[...new Set(nie.map(labelFuerArt))].join(", ")}.` : "",
    schuhe ? `Für diesen Anlass NUR diese Schuhe: ${schuhe.map(labelFuerArt).join(", ")}.` : "",
    `Farben und Muster: ${regel.text}`,
    `Höchstens ${regel.farben} Farben pro Outfit, davon höchstens ${regel.akzente === 0 ? "keine" : regel.akzente} kräftige (Schwarz, Weiß, Creme, Beige, Grau, Navy, Braun, Camel und Denim zählen als neutral). Höchstens ${regel.muster === 0 ? "kein" : regel.muster} gemustertes Teil${regel.muster > 1 ? "e" : ""}; das gemusterte Teil ist der Blickfang, der Rest greift eine seiner Farben auf.`,
    "Schuhe und Tasche greifen eine Farbe aus dem Outfit auf oder sind neutral.",
    stil in STIL_SCHUHE
      ? `Passende Schuhe zu diesem Stil (falls für den Anlass erlaubt): ${STIL_SCHUHE[stil as Stil].gut.map(labelFuerArt).join(", ")}.`
      : "",
    ANLASS_DRINNEN.includes(a) ? "Dieser Anlass findet drinnen statt: Das Wetter spielt keine Rolle, eine Jacke ist nicht nötig." : "",
  ];
  return zeilen.filter(Boolean).map((z) => `- ${z}`).join("\n");
}
