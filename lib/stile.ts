// Was macht einen Stil aus? Diese Beschreibungen bekommt die KI, damit sie nicht nur den Namen
// eines Stils kennt, sondern weiß, welche Teile und Kombinationen dazu passen.
// Hier können die Beschreibungen angepasst werden, ohne anderen Code zu ändern.
import type { Anlass, Stil } from "@/lib/texte/de";

export type StilDefinition = {
  teile: string;
  schnitte: string;
  schuhe: string;
  farbenMuster: string;
  accessoires: string;
  unpassend: string;
};

export const STIL_DEFINITIONEN: Record<Stil, StilDefinition> = {
  casual: {
    teile: "Jeans, T-Shirts, Langarmshirts, Pullover, Sweatshirts, Hoodies, Strickjacken",
    schnitte: "bequem und unkompliziert, gerade oder lockere Passform",
    schuhe: "Sneaker, Boots, Ballerinas",
    farbenMuster: "Denim, Neutraltöne, Streifen, einfache Farben",
    accessoires: "Umhängetasche, Shopper, Cap, schlichter Schmuck",
    unpassend: "Abendkleider, Pumps, Anzug-Kombinationen",
  },
  minimalistisch: {
    teile: "schlichte Basics: T-Shirts, feine Pullover, Stoffhosen, gerade Jeans, schlichte Mäntel",
    schnitte: "klare Linien, saubere Schnitte, keine Rüschen oder Verzierungen",
    schuhe: "schlichte Ledersneaker, Loafer, Ballerinas, Stiefeletten",
    farbenMuster: "Schwarz, Weiß, Grau, Beige, Creme, Dunkelblau; uni, höchstens ein Akzent",
    accessoires: "wenige, schlichte Teile, eine klare Tasche",
    unpassend: "viele Muster oder Farben auf einmal, auffällige Logos, viel Schmuck",
  },
  elegant: {
    teile: "Stoffhosen, Blazer, Kleider, Röcke, Blusen, feiner Strick, Mäntel",
    schnitte: "tailliert, fließend, hochwertig wirkend",
    schuhe: "Pumps, Loafer, Ballerinas, elegante Stiefeletten",
    farbenMuster: "gedeckte und edle Farben, Schwarz, Creme, Weinrot, Dunkelblau; uni oder dezent",
    accessoires: "Handtasche oder Clutch, dezenter Schmuck",
    unpassend: "Jogginghosen, Hoodies, Sportschuhe, Cargohosen",
  },
  sportlich: {
    teile: "Leggings, Jogginghosen, Sporttops, T-Shirts, Trainingsjacken, Hoodies, Shorts",
    schnitte: "funktional, bewegungsfreundlich",
    schuhe: "Sneaker und Sportschuhe",
    farbenMuster: "Schwarz, Grau, kräftige Akzente, Streifen",
    accessoires: "Rucksack, Cap",
    unpassend: "High Heels, Pumps, klassische Business-Schuhe, Blusen, Blazer, Stoffhosen",
  },
  streetwear: {
    teile: "Oversized-Shirts, Hoodies, Sweatshirts, Baggy Jeans, Cargohosen, Bomber- und Jeansjacken",
    schnitte: "oversized, weit, lässig",
    schuhe: "Sneaker (auch auffällige oder Chunky Sneaker), Boots",
    farbenMuster: "Schwarz, Grau, Erdtöne, Grafikprints, Logos",
    accessoires: "Cap, Mütze, Umhängetasche, Rucksack",
    unpassend: "feine Blusen mit Pumps, sehr formelle Kombinationen",
  },
  boho: {
    teile: "Maxikleider, Maxiröcke, Blusen mit Volants, Häkeltops, Wildlederjacken, weite Hosen",
    schnitte: "fließend, locker, verspielt",
    schuhe: "Boots, Stiefel, Sandalen",
    farbenMuster: "Naturfarben, Erdtöne, Terrakotta, Creme; Blumen, Paisley, Häkeloptik, Fransen",
    accessoires: "Schmuck mit Naturmaterialien, Ledertasche, Hut, Gürtel",
    unpassend: "strenge Business-Kleidung, Sportkleidung",
  },
  klassisch: {
    teile: "zeitlose Teile: Trenchcoat, Blusen, Hemden, feine Pullover, gerade Hosen, Chinos, Röcke",
    schnitte: "gerade, gut sitzend, zeitlos",
    schuhe: "Loafer, Ballerinas, schlichte Pumps, Stiefeletten",
    farbenMuster: "Beige, Dunkelblau, Weiß, Schwarz, Camel; Streifen, dezentes Karo",
    accessoires: "Ledertasche, Gürtel, schlichter Schmuck",
    unpassend: "auffällige Trendteile, sehr sportliche Kombinationen",
  },
  vintage: {
    teile: "Retro-Schnitte, Cord, klassische Jeansformen, Strick, Blusen mit Kragen, Röcke",
    schnitte: "Retro-Silhouetten (z. B. 70er-Schlag, hohe Taille), Secondhand-Look",
    schuhe: "Loafer, Boots, Ballerinas, Retro-Sneaker",
    farbenMuster: "warme, gedeckte Töne, Braun, Senf, Weinrot; Karo, Blumen, Cord",
    accessoires: "Ledertasche, Tuch, Sonnenbrille im Retro-Stil",
    unpassend: "Funktions-Sportkleidung, sehr moderne Technik-Stoffe",
  },
  smart_casual: {
    teile: "Blazer mit Jeans oder Chino, schlichte Oberteile, Hemden, feine Pullover",
    schnitte: "gepflegt, aber locker; ordentlich, nicht formell",
    schuhe: "saubere Sneaker oder Loafer",
    farbenMuster: "Neutraltöne, Dunkelblau, Denim; uni oder dezent",
    accessoires: "Ledertasche, Gürtel, dezenter Schmuck",
    unpassend: "Jogginghosen, Sportschuhe zum Training, Abendkleider",
  },
  business: {
    teile: "Hosenanzüge, Stoffhosen, Blusen, Hemden, Blazer, Etuikleider, feiner Strick",
    schnitte: "klar, korrekt sitzend, professionell",
    schuhe: "elegante und schlichte Schuhe: Pumps, Loafer, schlichte Stiefeletten",
    farbenMuster: "Schwarz, Grau, Dunkelblau, Weiß, Beige; uni, feine Nadelstreifen",
    accessoires: "Handtasche oder Aktentasche, Gürtel, dezenter Schmuck",
    unpassend: "Jogginghosen, Hoodies, Shorts, Sportschuhe, Cargohosen",
  },
  preppy: {
    teile: "Poloshirts, Hemden, Pullunder und Strickwesten, Faltenröcke, Chinos, Blazer, Cardigans",
    schnitte: "College-Look, ordentlich, gerade",
    schuhe: "Loafer, Ballerinas, saubere Sneaker",
    farbenMuster: "Dunkelblau, Weiß, Grün, Weinrot; Karo, Streifen, Zopfstrick",
    accessoires: "Ledertasche, Haarband, Gürtel",
    unpassend: "Destroyed Jeans, sehr oversized Streetwear, Sportkleidung",
  },
  athleisure: {
    teile: "Leggings, Jogger, Sweatshirts, Hoodies, sportliche Jacken, Tops, kombiniert mit Alltagsteilen",
    schnitte: "bequem, sportlich, alltagstauglich",
    schuhe: "Sneaker",
    farbenMuster: "Neutraltöne, Grau, Schwarz, Pastell; uni",
    accessoires: "Rucksack, Cap, Shopper",
    unpassend: "Pumps, formelle Blusen, Anzugteile",
  },
  grunge: {
    teile: "Lederjacken, Bandshirts, Destroyed Jeans, karierte Hemden, Oversized-Strick, Minirock",
    schnitte: "lässig, kantig, gern oversized kombiniert mit eng",
    schuhe: "Boots, Stiefel, Chunky Sneaker",
    farbenMuster: "Schwarz, Grau, dunkle Farben; Karo, Prints",
    accessoires: "Nieten, Ketten, Gürtel, Beanie",
    unpassend: "Pastell-Rüschen, sehr brave Business-Kombinationen",
  },
  romantisch: {
    teile: "Blusen mit Rüschen oder Spitze, Kleider, Röcke, feine Cardigans",
    schnitte: "feminin, tailliert, fließend, Puffärmel",
    schuhe: "Ballerinas, Pumps, Sandalen",
    farbenMuster: "zarte Farben: Rosa, Puder, Creme, Flieder; Blumenmuster, Spitze",
    accessoires: "zarter Schmuck, kleine Handtasche, Haarschmuck",
    unpassend: "Cargohosen, Sportkleidung, harte Grunge-Kombinationen",
  },
  y2k: {
    teile: "Low-Rise Jeans, Baby Tees, kurze Tops, Minirock, Trainingsjacken im Retro-Look",
    schnitte: "körpernah oben, tief sitzend unten, kurz",
    schuhe: "Plateauschuhe, Chunky Sneaker, Boots",
    farbenMuster: "Pink, Babyblau, Silber, kräftige Farben; Prints, Glitzer",
    accessoires: "auffällige Accessoires, kleine Schultertasche, getönte Sonnenbrille",
    unpassend: "sehr formelle Business-Kombinationen",
  },
};

/** Kurzform für die Bilderkennung (welcher Stil passt zu einem einzelnen Teil?). */
export function stilKurz(stil: Stil) {
  const d = STIL_DEFINITIONEN[stil];
  return `${stil}: ${d.teile}; ${d.farbenMuster}`;
}

/** Ausführliche Beschreibung für die Outfit-Erstellung. */
export function stilLang(stil: Stil) {
  const d = STIL_DEFINITIONEN[stil];
  return [
    `- Typische Teile: ${d.teile}`,
    `- Schnitte und Silhouette: ${d.schnitte}`,
    `- Schuhe: ${d.schuhe}`,
    `- Farben und Muster: ${d.farbenMuster}`,
    `- Accessoires: ${d.accessoires}`,
    `- Passt nicht: ${d.unpassend}`,
  ].join("\n");
}

/** Welche Stile passen typischerweise zu einem Anlass? (für Regeln und als Hinweis für die KI) */
export const ANLASS_STILE: Record<Anlass, Stil[]> = {
  alltag: ["casual", "minimalistisch", "smart_casual", "streetwear", "athleisure", "boho", "vintage", "klassisch"],
  uni: ["casual", "smart_casual", "minimalistisch", "streetwear", "preppy", "athleisure"],
  arbeit: ["business", "smart_casual", "klassisch", "elegant", "minimalistisch"],
  freizeit: ["casual", "streetwear", "boho", "athleisure", "sportlich", "vintage", "y2k", "grunge"],
  sport: ["sportlich", "athleisure"],
  party: ["elegant", "y2k", "grunge", "romantisch", "streetwear"],
  date: ["romantisch", "elegant", "smart_casual", "casual", "minimalistisch"],
  ausgehen: ["smart_casual", "elegant", "streetwear", "y2k", "grunge", "romantisch", "casual", "minimalistisch"],
  festlich: ["elegant", "klassisch", "romantisch", "business"],
};

/** Was passt zu einem Anlass grundsätzlich nicht? (Text für die KI) */
export const ANLASS_HINWEISE: Record<Anlass, string> = {
  alltag: "bequem und alltagstauglich für einen normalen Tag (Einkaufen, Freunde treffen, Erledigungen)",
  uni: "bequem und alltagstauglich, nicht zu schick",
  arbeit: "gepflegt und ordentlich; keine Jogginghosen, Sportschuhe zum Training oder Shorts",
  freizeit: "bequem und entspannt",
  sport: "funktional und bewegungsfreundlich: Sportkleidung und Sneaker/Sportschuhe; keine Blusen, Hemden, Blazer, Stoffhosen, Röcke, Kleider, Pumps, Loafer oder Ballerinas",
  party: "ausgehtauglich, darf auffallen",
  date: "gepflegt und etwas besonders, aber nicht zu förmlich",
  ausgehen: "zum Essen gehen, Bar oder Kino: etwas schicker als Alltag, aber nicht festlich",
  festlich: "Hochzeit, Feier, Theater oder Konzert: schick und festlich; keine Sportkleidung, keine Jogginghosen, Hoodies oder Sneaker zum Sport",
};

/**
 * Arten (subcategory aus lib/arten.ts), die für einen Anlass nicht in Frage kommen.
 * Die Regeln sortieren sie vor der KI aus. Gibt es in einer Kategorie sonst nichts, bleiben sie erlaubt.
 */
export const ANLASS_UNPASSENDE_ARTEN: Partial<Record<Anlass, string[]>> = {
  sport: [
    "bluse", "hemd", "pullunder", "rollkragenpullover", "cardigan",
    "stoffhose", "chino", "jeans",
    "minirock", "midirock", "maxirock", "faltenrock", "jeansrock", "rock",
    "minikleid", "midikleid", "maxikleid", "hemdblusenkleid", "strickkleid", "kleid",
    "blazer", "mantel", "trenchcoat", "lederjacke",
    "pumps", "loafer", "ballerinas", "stiefel", "plateauschuhe",
    "clutch", "handtasche",
  ],
  arbeit: ["jogginghose", "leggings", "shorts", "sportschuhe", "trainingsjacke"],
  festlich: ["jogginghose", "leggings", "shorts", "sportschuhe", "trainingsjacke", "hoodie", "sweatshirt", "cargohose", "rucksack", "cap"],
};

/** Stile, die ein Teil für einen Anlass ungeeignet machen, wenn es KEINEN anderen Stil hat. */
export const ANLASS_UNPASSENDE_STILE: Partial<Record<Anlass, Stil[]>> = {
  sport: ["elegant", "business", "klassisch", "romantisch", "smart_casual", "preppy"],
  arbeit: ["sportlich", "athleisure"],
  festlich: ["sportlich", "athleisure", "streetwear"],
};
