// Katalog der Kleidungsarten (subcategory) mit fester Kategorie.
// Die KI wählt die Art, die App leitet daraus die Kategorie ab. So passen Bezeichnung und
// Kategorie immer zusammen. Neue Arten hier ergänzen (Schlüssel klein, ohne Umlaute).
import type { Kategorie } from "@/lib/texte/de";

export type Art = {
  label: string;
  kategorie: Kategorie;
  /** Woran man die Art auf dem Foto erkennt (geht in den KI-Prompt). */
  merkmal: string;
  /** Andere Schreibweisen, die die KI manchmal liefert. */
  synonyme?: string[];
};

export const ARTEN: Record<string, Art> = {
  // Oberteile
  "t-shirt": { label: "T-Shirt", kategorie: "oberteile", merkmal: "kurze Ärmel, dünner Jersey, runder oder V-Ausschnitt, kein Kragen", synonyme: ["tshirt", "t_shirt", "shirt", "baby_tee", "babytee", "tee"] },
  langarmshirt: { label: "Langarmshirt", kategorie: "oberteile", merkmal: "dünner Jersey wie ein T-Shirt, aber lange Ärmel, nicht gestrickt", synonyme: ["longsleeve", "langarm_shirt", "long_sleeve"] },
  top: { label: "Top", kategorie: "oberteile", merkmal: "ärmellos, Träger oder sehr kurz geschnitten (Crop-Top)", synonyme: ["tanktop", "tank_top", "crop_top", "croptop", "traegertop", "spaghettitop", "body"] },
  bluse: { label: "Bluse", kategorie: "oberteile", merkmal: "leichter, gewebter, oft fließender Stoff; Knopfleiste, Schleife oder Schlupfform", synonyme: ["tunika"] },
  hemd: { label: "Hemd", kategorie: "oberteile", merkmal: "fester gewebter Stoff, Hemdkragen und durchgehende Knopfleiste", synonyme: ["oberhemd", "flanellhemd", "jeanshemd"] },
  poloshirt: { label: "Poloshirt", kategorie: "oberteile", merkmal: "Polokragen und kurze Knopfleiste am Hals", synonyme: ["polo", "polohemd"] },
  pullover: { label: "Pullover", kategorie: "oberteile", merkmal: "gestrickt oder dicker Stoff, lange Ärmel, vorne geschlossen, normaler runder oder V-Ausschnitt", synonyme: ["pulli", "strickpullover", "sweater"] },
  rollkragenpullover: { label: "Rollkragenpullover", kategorie: "oberteile", merkmal: "nur wenn ein hoher Kragen deutlich zu sehen ist, der den Hals bedeckt oder umgeschlagen ist", synonyme: ["rollkragen", "rolli", "rollkragenshirt", "turtleneck"] },
  hoodie: { label: "Hoodie", kategorie: "oberteile", merkmal: "Kapuze, meist Sweatstoff, oft Bauchtasche oder Kordeln", synonyme: ["kapuzenpullover", "hoody"] },
  sweatshirt: { label: "Sweatshirt", kategorie: "oberteile", merkmal: "dicker weicher Sweatstoff, Rundhals, Bündchen, keine Kapuze, nicht gestrickt", synonyme: ["sweater_shirt", "crewneck"] },
  cardigan: { label: "Cardigan", kategorie: "oberteile", merkmal: "feiner, dünner Strick, vorne offen mit Knöpfen", synonyme: [] },
  strickjacke: { label: "Strickjacke", kategorie: "oberteile", merkmal: "dickerer Strick, vorne offen, Knöpfe oder Reißverschluss", synonyme: ["strick_jacke"] },
  pullunder: { label: "Pullunder / Strickweste", kategorie: "oberteile", merkmal: "gestrickt und ärmellos, wird über Hemd oder Bluse getragen", synonyme: ["strickweste"] },
  oberteil: { label: "Oberteil", kategorie: "oberteile", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Hosen
  jeans: { label: "Jeans", kategorie: "hosen", merkmal: "Denim (Jeansstoff), Ziernähte, Nieten, fünf Taschen", synonyme: ["jeanshose", "denim"] },
  stoffhose: { label: "Stoffhose", kategorie: "hosen", merkmal: "glatter gewebter Stoff, oft Bügelfalte, kein Denim", synonyme: ["anzughose", "bundfaltenhose", "marlenehose", "palazzohose"] },
  chino: { label: "Chino", kategorie: "hosen", merkmal: "Baumwoll-Twill, schräge Taschen vorne, lässiger als Stoffhose", synonyme: ["chinohose"] },
  leggings: { label: "Leggings", kategorie: "hosen", merkmal: "sehr eng, elastisch, ohne Taschen und ohne Knöpfe", synonyme: ["leggins", "radlerhose"] },
  jogginghose: { label: "Jogginghose", kategorie: "hosen", merkmal: "weicher Sweat- oder Trainingsstoff, Gummibund mit Kordel, oft Bündchen am Bein; auch Trainingshosen mit Seitenstreifen (Track Pants)", synonyme: ["jogger", "sweatpants", "trainingshose", "trackpants", "track_pants", "sporthose"] },
  cargohose: { label: "Cargohose", kategorie: "hosen", merkmal: "aufgesetzte Taschen seitlich am Bein", synonyme: ["cargo", "cargopants"] },
  shorts: { label: "Shorts", kategorie: "hosen", merkmal: "kurze Hose, endet über dem Knie", synonyme: ["kurze_hose", "jeansshorts", "bermuda"] },
  hose: { label: "Hose", kategorie: "hosen", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Röcke
  minirock: { label: "Minirock", kategorie: "roecke", merkmal: "Rock, endet deutlich über dem Knie" },
  midirock: { label: "Midirock", kategorie: "roecke", merkmal: "Rock, endet zwischen Knie und Wade" },
  maxirock: { label: "Maxirock", kategorie: "roecke", merkmal: "Rock, reicht bis zum Knöchel" },
  faltenrock: { label: "Faltenrock", kategorie: "roecke", merkmal: "Rock mit gleichmäßigen gelegten Falten", synonyme: ["plisseerock"] },
  jeansrock: { label: "Jeansrock", kategorie: "roecke", merkmal: "Rock aus Denim" },
  rock: { label: "Rock", kategorie: "roecke", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Kleider
  minikleid: { label: "Minikleid", kategorie: "kleider", merkmal: "Kleid, endet über dem Knie" },
  midikleid: { label: "Midikleid", kategorie: "kleider", merkmal: "Kleid, endet zwischen Knie und Wade" },
  maxikleid: { label: "Maxikleid", kategorie: "kleider", merkmal: "Kleid bis zum Knöchel" },
  hemdblusenkleid: { label: "Hemdblusenkleid", kategorie: "kleider", merkmal: "Kleid mit Hemdkragen und Knopfleiste" },
  strickkleid: { label: "Strickkleid", kategorie: "kleider", merkmal: "Kleid aus Strick" },
  jumpsuit: { label: "Jumpsuit", kategorie: "kleider", merkmal: "einteilig mit Hosenbeinen", synonyme: ["overall", "einteiler"] },
  kleid: { label: "Kleid", kategorie: "kleider", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Jacken & Mäntel
  blazer: { label: "Blazer", kategorie: "jacken_maentel", merkmal: "Sakko-Schnitt mit Reverskragen, gewebter Stoff", synonyme: ["sakko"] },
  jeansjacke: { label: "Jeansjacke", kategorie: "jacken_maentel", merkmal: "Jacke aus Denim" },
  lederjacke: { label: "Lederjacke", kategorie: "jacken_maentel", merkmal: "Leder oder Lederoptik, oft Bikerschnitt mit Reißverschlüssen", synonyme: ["bikerjacke"] },
  winterjacke: { label: "Winterjacke", kategorie: "jacken_maentel", merkmal: "dick gefüttert oder wattiert, oft Kapuze mit Fell", synonyme: ["parka"] },
  daunenjacke: { label: "Daunenjacke", kategorie: "jacken_maentel", merkmal: "gesteppte, aufgepolsterte Kammern", synonyme: ["steppjacke", "pufferjacke", "puffer"] },
  mantel: { label: "Mantel", kategorie: "jacken_maentel", merkmal: "lang, reicht mindestens bis zur Mitte des Oberschenkels", synonyme: ["wollmantel", "kurzmantel", "caban"] },
  trenchcoat: { label: "Trenchcoat", kategorie: "jacken_maentel", merkmal: "leichter Mantel mit Gürtel, Schulterklappen, meist zweireihig", synonyme: ["trench"] },
  regenjacke: { label: "Regenjacke", kategorie: "jacken_maentel", merkmal: "glatter wasserabweisender Stoff, Kapuze", synonyme: ["windbreaker", "funktionsjacke"] },
  trainingsjacke: { label: "Trainingsjacke", kategorie: "jacken_maentel", merkmal: "sportlicher Reißverschluss, Trainingsstoff, oft Streifen am Ärmel", synonyme: ["sportjacke", "fleecejacke", "fleece"] },
  weste: { label: "Weste", kategorie: "jacken_maentel", merkmal: "ärmellose Jacke, z. B. gesteppt", synonyme: ["steppweste", "daunenweste"] },
  jacke: { label: "Jacke", kategorie: "jacken_maentel", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Schuhe
  sneaker: { label: "Sneaker", kategorie: "schuhe", merkmal: "flacher Freizeitschuh mit Schnürung und Gummisohle", synonyme: ["turnschuhe", "turnschuh"] },
  sportschuhe: { label: "Sportschuhe", kategorie: "schuhe", merkmal: "Laufschuh oder Trainingsschuh, technische Sohle", synonyme: ["laufschuhe", "laufschuh", "running"] },
  stiefel: { label: "Stiefel", kategorie: "schuhe", merkmal: "Schaft reicht bis zur Wade oder zum Knie", synonyme: ["overknees", "reitstiefel", "cowboystiefel"] },
  boots: { label: "Boots / Stiefeletten", kategorie: "schuhe", merkmal: "knöchelhoch, z. B. Chelsea Boots oder Schnürboots", synonyme: ["stiefeletten", "stiefelette", "chelsea_boots", "ankle_boots"] },
  pumps: { label: "Pumps / High Heels", kategorie: "schuhe", merkmal: "geschlossener Schuh mit Absatz", synonyme: ["high_heels", "heels", "slingbacks", "absatzschuhe"] },
  ballerinas: { label: "Ballerinas", kategorie: "schuhe", merkmal: "flacher, vorne runder Schlupfschuh", synonyme: ["ballerina"] },
  loafer: { label: "Loafer", kategorie: "schuhe", merkmal: "flacher Schlupfschuh aus Leder, oft mit Steg oder Trense", synonyme: ["mokassins", "slipper"] },
  sandalen: { label: "Sandalen", kategorie: "schuhe", merkmal: "offen, Riemen, Zehen sichtbar", synonyme: ["sandale", "flip_flops", "pantoletten", "clogs"] },
  plateauschuhe: { label: "Plateauschuhe", kategorie: "schuhe", merkmal: "sehr dicke, durchgehend hohe Sohle", synonyme: ["plateau"] },
  schuhe: { label: "Schuhe", kategorie: "schuhe", merkmal: "allgemein, wenn die genaue Art unsicher ist", synonyme: ["schuh"] },

  // Taschen
  handtasche: { label: "Handtasche", kategorie: "taschen", merkmal: "Tasche mit kurzen Henkeln", synonyme: ["henkeltasche"] },
  rucksack: { label: "Rucksack", kategorie: "taschen", merkmal: "zwei Schulterträger für den Rücken" },
  umhaengetasche: { label: "Umhängetasche", kategorie: "taschen", merkmal: "langer Riemen für die Schulter oder quer über den Körper", synonyme: ["crossbody", "schultertasche"] },
  shopper: { label: "Shopper", kategorie: "taschen", merkmal: "große offene Tasche, oft aus Stoff", synonyme: ["jutebeutel", "tote_bag", "stoffbeutel"] },
  clutch: { label: "Clutch", kategorie: "taschen", merkmal: "kleine Abendtasche ohne langen Riemen" },
  tasche: { label: "Tasche", kategorie: "taschen", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Accessoires
  schal: { label: "Schal", kategorie: "accessoires", merkmal: "langer Stoff- oder Strickschal", synonyme: ["tuch", "halstuch"] },
  muetze: { label: "Mütze", kategorie: "accessoires", merkmal: "weiche Kopfbedeckung, oft Strick", synonyme: ["beanie", "strickmuetze"] },
  cap: { label: "Cap", kategorie: "accessoires", merkmal: "Kappe mit Schirm", synonyme: ["kappe", "basecap", "baseballcap"] },
  hut: { label: "Hut", kategorie: "accessoires", merkmal: "feste Kopfbedeckung mit Krempe" },
  guertel: { label: "Gürtel", kategorie: "accessoires", merkmal: "Gürtel mit Schnalle" },
  schmuck: { label: "Schmuck", kategorie: "accessoires", merkmal: "Kette, Ohrringe, Armband oder Ring", synonyme: ["kette", "halskette", "ohrringe", "armband", "ring"] },
  sonnenbrille: { label: "Sonnenbrille", kategorie: "accessoires", merkmal: "Brille mit getönten Gläsern" },
  accessoire: { label: "Accessoire", kategorie: "accessoires", merkmal: "allgemein, wenn die genaue Art unsicher ist" },
};

/** Allgemeine Art je Kategorie (für unsichere Fälle). */
export const ALLGEMEINE_ART: Record<Kategorie, string> = {
  oberteile: "oberteil",
  hosen: "hose",
  roecke: "rock",
  kleider: "kleid",
  jacken_maentel: "jacke",
  schuhe: "schuhe",
  taschen: "tasche",
  accessoires: "accessoire",
};

/** Klein, ohne Umlaute, Leer- und Bindestriche als "_" (wie die Schlüssel oben). */
export function artSchluessel(s: unknown): string {
  return String(s ?? "")
    .toLowerCase()
    .trim()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[\s-]+/g, "_");
}

const NACH_SCHLUESSEL = new Map<string, string>();
for (const [schluessel, art] of Object.entries(ARTEN)) {
  NACH_SCHLUESSEL.set(artSchluessel(schluessel), schluessel);
  NACH_SCHLUESSEL.set(artSchluessel(art.label), schluessel);
  for (const s of art.synonyme ?? []) NACH_SCHLUESSEL.set(artSchluessel(s), schluessel);
}

/** Findet die Art zu einer KI-Angabe (Schlüssel, Bezeichnung oder Synonym). */
export function findeArt(wert: unknown): string | null {
  const k = artSchluessel(wert);
  if (!k) return null;
  return NACH_SCHLUESSEL.get(k) ?? null;
}

/** Sucht im Namen (z. B. "Blaue Jeans") nach einer bekannten Art. Längste Treffer zuerst. */
export function artImNamen(name: string): string | null {
  const woerter = artSchluessel(name).split("_").filter(Boolean);
  let treffer: string | null = null;
  let laenge = 0;
  for (const wort of woerter) {
    for (const [k, schluessel] of NACH_SCHLUESSEL) {
      if (k.length < 3 || k.length <= laenge) continue;
      // ganzes Wort oder Wortende (z. B. "Sommerkleid" → "kleid")
      if (wort === k || (wort.endsWith(k) && k.length >= 4)) {
        treffer = schluessel;
        laenge = k.length;
      }
    }
  }
  return treffer;
}

/** Anzeige-Name einer Art (unbekannte Arten werden so angezeigt, wie sie gespeichert sind). */
export function artLabel(subcategory: string): string {
  const s = findeArt(subcategory);
  return s ? ARTEN[s].label : subcategory;
}
