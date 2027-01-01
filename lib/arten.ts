// Katalog der Kleidungsarten (subcategory) mit fester Kategorie.
// Die KI wählt die Art, die App leitet daraus die Kategorie ab. So passen Bezeichnung und
// Kategorie immer zusammen. Neue Arten hier ergänzen (Schlüssel klein, ohne Umlaute).
import type { Kategorie } from "@/lib/texte/de";

/** Höchstlänge der Beschreibung (die Datenbank erlaubt 200 Zeichen). */
export const MAX_BESCHREIBUNG = 200;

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
  "t-shirt": { label: "T-Shirt", kategorie: "oberteile", merkmal: "kurze Ärmel, dünner Jersey, runder oder V-Ausschnitt, kein Kragen", synonyme: ["tshirt", "t_shirt", "shirt", "baby_tee", "babytee", "tee", "t_shirts", "kurzarmshirt", "basic_shirt", "printshirt", "bandshirt", "oversize_shirt", "oversized_tee"] },
  langarmshirt: { label: "Langarmshirt", kategorie: "oberteile", merkmal: "dünner Jersey wie ein T-Shirt, aber lange Ärmel, nicht gestrickt", synonyme: ["longsleeve", "langarm_shirt", "long_sleeve", "longsleeve_shirt", "langarmoberteil", "ripp_shirt", "rippshirt", "henley"] },
  top: { label: "Top", kategorie: "oberteile", merkmal: "ärmellos, Träger oder sehr kurz geschnitten (Crop-Top)", synonyme: ["tanktop", "tank_top", "crop_top", "croptop", "traegertop", "spaghettitop", "body", "glitzertop", "paillettentop", "satintop", "seidentop", "spitzentop", "neckholder", "neckholdertop", "bandeau", "bandeautop", "bustier", "korsage", "korsett", "corsage", "schulterfreies_top", "off_shoulder", "one_shoulder", "traegershirt", "camisole", "cami", "croptop_shirt", "partytop", "tube_top"] },
  sportshirt: { label: "Sport-Shirt", kategorie: "oberteile", merkmal: "Funktionsstoff zum Sport, glatt und dünn, oft mit Mesh-Einsätzen oder Logo", synonyme: ["funktionsshirt", "laufshirt", "trainingsshirt", "trikot", "fitnessshirt", "gym_shirt", "sport_shirt"] },
  sporttop: { label: "Sport-Top / Sport-BH", kategorie: "oberteile", merkmal: "eng anliegendes, elastisches Top oder Bustier zum Sport", synonyme: ["sport_bh", "sportbh", "sports_bra", "fitnesstop", "yogatop", "lauftop", "sport_top"] },
  bluse: { label: "Bluse", kategorie: "blusen", merkmal: "leichter, gewebter, oft fließender Stoff; Knopfleiste, Schleife oder Schlupfform", synonyme: ["tunika", "seidenbluse", "satinbluse", "rueschenbluse", "chiffonbluse", "schluppenbluse", "kurzarmbluse", "blusenshirt", "blouse"] },
  hemd: { label: "Hemd", kategorie: "oberteile", merkmal: "fester gewebter Stoff, Hemdkragen und durchgehende Knopfleiste", synonyme: ["oberhemd", "flanellhemd", "jeanshemd", "karohemd", "holzfaellerhemd", "leinenhemd", "businesshemd", "overshirt", "hemdjacke", "shirt_jacket", "button_down"] },
  poloshirt: { label: "Poloshirt", kategorie: "oberteile", merkmal: "Polokragen und kurze Knopfleiste am Hals", synonyme: ["polo", "polohemd"] },
  pullover: { label: "Pullover", kategorie: "oberteile", merkmal: "gestrickt oder dicker Stoff, lange Ärmel, vorne geschlossen, normaler runder oder V-Ausschnitt", synonyme: ["pulli", "strickpullover", "sweater", "wollpullover", "kaschmirpullover", "grobstrickpullover", "feinstrickpullover", "strickpulli", "v_ausschnitt_pullover", "knit", "jumper"] },
  rollkragenpullover: { label: "Rollkragenpullover", kategorie: "oberteile", merkmal: "nur wenn ein hoher Kragen deutlich zu sehen ist, der den Hals bedeckt oder umgeschlagen ist", synonyme: ["rollkragen", "rolli", "rollkragenshirt", "turtleneck"] },
  hoodie: { label: "Hoodie", kategorie: "oberteile", merkmal: "Kapuze, meist Sweatstoff, oft Bauchtasche oder Kordeln", synonyme: ["kapuzenpullover", "hoody", "sweatjacke", "zip_hoodie", "ziphoodie", "kapuzenjacke", "kapuzensweatshirt", "kapuzenpulli"] },
  sweatshirt: { label: "Sweatshirt", kategorie: "oberteile", merkmal: "dicker weicher Sweatstoff, Rundhals, Bündchen, keine Kapuze, nicht gestrickt", synonyme: ["sweater_shirt", "crewneck", "sweatpulli", "sweatpullover", "pulli_sweat", "crew"] },
  cardigan: { label: "Cardigan", kategorie: "oberteile", merkmal: "feiner, dünner Strick, vorne offen mit Knöpfen", synonyme: ["feinstrickjacke", "strickcardigan", "bolero"] },
  strickjacke: { label: "Strickjacke", kategorie: "oberteile", merkmal: "dickerer Strick, vorne offen, Knöpfe oder Reißverschluss", synonyme: ["strick_jacke", "grobstrickjacke", "wolljacke", "cardigan_dick"] },
  pullunder: { label: "Pullunder / Strickweste", kategorie: "oberteile", merkmal: "gestrickt und ärmellos, wird über Hemd oder Bluse getragen", synonyme: ["strickweste"] },
  oberteil: { label: "Oberteil", kategorie: "oberteile", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Hosen
  jeans: { label: "Jeans", kategorie: "hosen", merkmal: "Denim (Jeansstoff), Ziernähte, Nieten, fünf Taschen", synonyme: ["jeanshose", "denim", "jeanshosen", "bluejeans", "mom_jeans", "momjeans", "straight_jeans", "skinny_jeans", "skinnyjeans", "flared_jeans", "schlagjeans", "baggy_jeans", "baggyjeans", "boyfriend_jeans", "wide_leg_jeans", "bootcut"] },
  stoffhose: { label: "Stoffhose", kategorie: "hosen", merkmal: "glatter gewebter Stoff, oft Bügelfalte, kein Denim", synonyme: ["anzughose", "bundfaltenhose", "marlenehose", "palazzohose", "anzughosen", "bueffelhose", "culotte", "culottes", "hosenrock", "schlaghose", "wide_leg", "weite_hose", "tuchhose", "elegante_hose", "businesshose", "bundfalte", "zigarettenhose", "leinenhose"] },
  chino: { label: "Chino", kategorie: "hosen", merkmal: "Baumwoll-Twill, schräge Taschen vorne, lässiger als Stoffhose", synonyme: ["chinohose", "chinos", "baumwollhose"] },
  leggings: { label: "Leggings", kategorie: "hosen", merkmal: "sehr eng, elastisch, ohne Taschen und ohne Knöpfe", synonyme: ["leggins", "radlerhose", "yogahose", "yoga_leggings", "sportleggings", "tights", "radler", "bikershorts", "biker_shorts", "laufhose", "lauftights"] },
  lederhose: { label: "Lederhose / Lackhose", kategorie: "hosen", merkmal: "lange Hose aus Leder, Kunstleder oder Lack, glänzend", synonyme: ["kunstlederhose", "lackhose", "lederleggings", "vinylhose", "leather_pants"] },
  jogginghose: { label: "Jogginghose", kategorie: "hosen", merkmal: "weicher Sweat- oder Trainingsstoff, Gummibund mit Kordel, oft Bündchen am Bein; auch Trainingshosen mit Seitenstreifen (Track Pants)", synonyme: ["jogger", "sweatpants", "trainingshose", "trackpants", "track_pants", "sporthose", "jogpants", "joggpants", "jogger_pants", "joggers", "jogginghosen", "sweathose", "sweat_pants", "trainerhose", "trainingsanzughose", "trainingsanzug", "freizeithose", "loungehose", "relaxhose", "homewear_hose", "sporthosen", "sportpants", "sport_pants", "track_pant", "adidas_hose", "fitnesshose"] },
  cargohose: { label: "Cargohose", kategorie: "hosen", merkmal: "aufgesetzte Taschen seitlich am Bein", synonyme: ["cargo", "cargopants", "cargohosen", "cargojeans", "parachute_pants", "parachutehose", "fallschirmhose", "utility_hose"] },
  shorts: { label: "Shorts", kategorie: "hosen", merkmal: "kurze Hose, endet über dem Knie", synonyme: ["kurze_hose", "jeansshorts", "bermuda", "hotpants", "hot_pants", "kurze_hosen", "sportshorts", "laufshorts", "bermudas", "radlershorts_kurz", "boardshorts", "badeshorts"] },
  hose: { label: "Hose", kategorie: "hosen", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Röcke
  minirock: { label: "Minirock", kategorie: "roecke", merkmal: "Rock, endet deutlich über dem Knie", synonyme: ["mini_rock", "skort", "lederrock_kurz", "tennisrock"] },
  midirock: { label: "Midirock", kategorie: "roecke", merkmal: "Rock, endet zwischen Knie und Wade", synonyme: ["midi_rock", "satinrock", "bleistiftrock", "pencil_skirt", "a_linien_rock", "tellerrock"] },
  maxirock: { label: "Maxirock", kategorie: "roecke", merkmal: "Rock, reicht bis zum Knöchel", synonyme: ["maxi_rock", "langer_rock", "boho_rock", "stufenrock"] },
  faltenrock: { label: "Faltenrock", kategorie: "roecke", merkmal: "Rock mit gleichmäßigen gelegten Falten", synonyme: ["plisseerock"] },
  jeansrock: { label: "Jeansrock", kategorie: "roecke", merkmal: "Rock aus Denim" },
  rock: { label: "Rock", kategorie: "roecke", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Kleider
  minikleid: { label: "Minikleid", kategorie: "kleider", merkmal: "Kleid, endet über dem Knie", synonyme: ["mini_kleid", "partykleid", "slipdress", "slip_dress", "traegerkleid", "glitzerkleid", "paillettenkleid_kurz", "bodycon", "etuikleid_kurz"] },
  midikleid: { label: "Midikleid", kategorie: "kleider", merkmal: "Kleid, endet zwischen Knie und Wade", synonyme: ["midi_kleid", "sommerkleid", "blumenkleid", "wickelkleid", "etuikleid", "satinkleid", "tageskleid"] },
  maxikleid: { label: "Maxikleid", kategorie: "kleider", merkmal: "Kleid bis zum Knöchel", synonyme: ["maxi_kleid", "langes_kleid", "boho_kleid", "strandkleid"] },
  abendkleid: { label: "Abendkleid / Cocktailkleid", kategorie: "kleider", merkmal: "festliches Kleid aus Satin, Seide, Chiffon, Samt oder mit Pailletten", synonyme: ["cocktailkleid", "ballkleid", "paillettenkleid", "festkleid", "galakleid", "brautjungfernkleid", "satinabendkleid"] },
  hemdblusenkleid: { label: "Hemdblusenkleid", kategorie: "kleider", merkmal: "Kleid mit Hemdkragen und Knopfleiste", synonyme: ["blusenkleid", "shirtkleid", "shirt_dress"] },
  strickkleid: { label: "Strickkleid", kategorie: "kleider", merkmal: "Kleid aus Strick", synonyme: ["pulloverkleid", "sweatkleid", "wollkleid"] },
  jumpsuit: { label: "Jumpsuit", kategorie: "kleider", merkmal: "einteilig mit Hosenbeinen", synonyme: ["overall", "einteiler", "playsuit", "catsuit", "latzhose", "overalls"] },
  kleid: { label: "Kleid", kategorie: "kleider", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Jacken & Mäntel
  blazer: { label: "Blazer", kategorie: "blazer", merkmal: "Sakko-Schnitt mit Reverskragen, gewebter Stoff", synonyme: ["sakko", "jackett", "oversize_blazer", "oversized_blazer", "anzugjacke", "kostuemjacke"] },
  jeansjacke: { label: "Jeansjacke", kategorie: "jacken_maentel", merkmal: "Jacke aus Denim", synonyme: ["denimjacke", "denim_jacket", "jeansweste"] },
  lederjacke: { label: "Lederjacke", kategorie: "jacken_maentel", merkmal: "Leder oder Lederoptik, oft Bikerschnitt mit Reißverschlüssen", synonyme: ["bikerjacke", "kunstlederjacke", "lederblouson", "fliegerjacke", "bomberjacke_leder", "motorradjacke"] },
  winterjacke: { label: "Winterjacke", kategorie: "jacken_maentel", merkmal: "dick gefüttert oder wattiert, oft Kapuze mit Fell", synonyme: ["parka", "parkas", "wintermantel_kurz", "teddyjacke", "fellgefuettert", "skijacke", "outdoorjacke"] },
  daunenjacke: { label: "Daunenjacke", kategorie: "jacken_maentel", merkmal: "gesteppte, aufgepolsterte Kammern", synonyme: ["steppjacke", "pufferjacke", "puffer", "daunen", "pufferjacket", "puffer_jacket", "wattierte_jacke", "steppjacken"] },
  mantel: { label: "Mantel", kategorie: "jacken_maentel", merkmal: "lang, reicht mindestens bis zur Mitte des Oberschenkels", synonyme: ["wollmantel", "kurzmantel", "caban", "wintermantel", "langer_mantel", "teddymantel", "kamelhaarmantel", "coat", "lodenmantel", "dufflecoat"] },
  trenchcoat: { label: "Trenchcoat", kategorie: "jacken_maentel", merkmal: "leichter Mantel mit Gürtel, Schulterklappen, meist zweireihig", synonyme: ["trench", "trenchmantel", "uebergangsmantel"] },
  regenjacke: { label: "Regenjacke", kategorie: "jacken_maentel", merkmal: "glatter wasserabweisender Stoff, Kapuze", synonyme: ["windbreaker", "funktionsjacke", "regenmantel", "friesennerz", "softshelljacke", "softshell", "outdoor_regenjacke"] },
  trainingsjacke: { label: "Trainingsjacke", kategorie: "jacken_maentel", merkmal: "sportlicher Reißverschluss, Trainingsstoff, oft Streifen am Ärmel", synonyme: ["sportjacke", "fleecejacke", "fleece", "trackjacket", "track_jacket", "laufjacke", "sweat_trainingsjacke", "fleecepullover", "halfzip", "half_zip"] },
  weste: { label: "Weste", kategorie: "jacken_maentel", merkmal: "ärmellose Jacke, z. B. gesteppt", synonyme: ["steppweste", "daunenweste", "pufferweste", "fellweste", "gilet"] },
  jacke: { label: "Jacke", kategorie: "jacken_maentel", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Schuhe
  sneaker: { label: "Sneaker", kategorie: "schuhe", merkmal: "flacher Freizeitschuh mit Schnürung und Gummisohle", synonyme: ["turnschuhe", "turnschuh", "sneakers", "turnschuh_freizeit", "canvas_schuhe", "chucks", "plateausneaker", "retro_sneaker", "skaterschuhe", "low_top", "high_top"] },
  sportschuhe: { label: "Sportschuhe", kategorie: "schuhe", merkmal: "Laufschuh oder Trainingsschuh, technische Sohle", synonyme: ["laufschuhe", "laufschuh", "running", "sportschuh", "laufschuhe_sport", "trainingsschuhe", "hallenschuhe", "joggingschuhe", "runningschuhe", "fitnessschuhe"] },
  stiefel: { label: "Stiefel", kategorie: "schuhe", merkmal: "Schaft reicht bis zur Wade oder zum Knie", synonyme: ["overknees", "reitstiefel", "cowboystiefel", "langschaftstiefel", "kniehohe_stiefel", "lederstiefel", "gummistiefel", "winterstiefel", "westernstiefel", "bikerstiefel", "boots_hoch"] },
  boots: { label: "Boots / Stiefeletten", kategorie: "schuhe", merkmal: "knöchelhoch, z. B. Chelsea Boots oder Schnürboots", synonyme: ["stiefeletten", "stiefelette", "chelsea_boots", "ankle_boots", "chelsea", "chelseaboots", "schnuerboots", "schnuerstiefel", "combat_boots", "springerstiefel", "stiefeletten_absatz", "booties", "bikerboots", "worker_boots", "docs", "dr_martens"] },
  pumps: { label: "Pumps / High Heels", kategorie: "schuhe", merkmal: "geschlossener Schuh mit Absatz", synonyme: ["high_heels", "heels", "slingbacks", "absatzschuhe", "absatzschuh", "stilettos", "stiletto", "highheels", "peeptoes", "peeptoe", "mules", "mule", "kitten_heels", "riemchenpumps", "riemchensandalette", "sandaletten", "sandalette", "mary_jane_heels"] },
  ballerinas: { label: "Ballerinas", kategorie: "schuhe", merkmal: "flacher, vorne runder Schlupfschuh", synonyme: ["ballerina", "flats", "ballerinaschuhe", "mary_janes", "maryjanes", "spangenschuhe"] },
  loafer: { label: "Loafer", kategorie: "schuhe", merkmal: "flacher Schlupfschuh aus Leder, oft mit Steg oder Trense", synonyme: ["mokassins", "slipper", "penny_loafer", "pennyloafer", "halbschuhe", "schnuerschuhe", "oxford", "derby", "budapester", "bootsschuhe"] },
  sandalen: { label: "Sandalen", kategorie: "schuhe", merkmal: "offen, Riemen, Zehen sichtbar", synonyme: ["sandale", "flip_flops", "pantoletten", "clogs", "flipflops", "zehentrenner", "badelatschen", "schlappen", "birkenstock", "gesundheitsschuhe", "espadrilles", "slides"] },
  plateauschuhe: { label: "Plateauschuhe", kategorie: "schuhe", merkmal: "sehr dicke, durchgehend hohe Sohle", synonyme: ["plateau", "plateaustiefel", "plateaupumps", "plateausohle", "buffalos"] },
  schuhe: { label: "Schuhe", kategorie: "schuhe", merkmal: "allgemein, wenn die genaue Art unsicher ist", synonyme: ["schuh"] },

  // Taschen
  handtasche: { label: "Handtasche", kategorie: "taschen", merkmal: "Tasche mit kurzen Henkeln", synonyme: ["henkeltasche", "schultertasche_klein", "baguette_bag", "baguettetasche", "henkeltaschen", "bowlingtasche", "doctor_bag"] },
  rucksack: { label: "Rucksack", kategorie: "taschen", merkmal: "zwei Schulterträger für den Rücken", synonyme: ["backpack", "sportrucksack"] },
  umhaengetasche: { label: "Umhängetasche", kategorie: "taschen", merkmal: "langer Riemen für die Schulter oder quer über den Körper", synonyme: ["crossbody", "schultertasche", "umhaengetaschen", "messenger", "guerteltasche", "bauchtasche", "bum_bag"] },
  shopper: { label: "Shopper", kategorie: "taschen", merkmal: "große offene Tasche, oft aus Stoff", synonyme: ["jutebeutel", "tote_bag", "stoffbeutel", "tote", "stofftasche", "strandtasche", "einkaufstasche"] },
  clutch: { label: "Clutch", kategorie: "taschen", merkmal: "kleine Abendtasche ohne langen Riemen", synonyme: ["abendtasche", "partytasche", "glitzertasche", "envelope"] },
  tasche: { label: "Tasche", kategorie: "taschen", merkmal: "allgemein, wenn die genaue Art unsicher ist" },

  // Accessoires
  schal: { label: "Schal", kategorie: "accessoires", merkmal: "langer Stoff- oder Strickschal", synonyme: ["tuch", "halstuch"] },
  muetze: { label: "Mütze", kategorie: "accessoires", merkmal: "weiche Kopfbedeckung, oft Strick", synonyme: ["beanie", "strickmuetze", "wintermuetze", "bommelmuetze", "haube", "strickhaube"] },
  cap: { label: "Cap", kategorie: "accessoires", merkmal: "Kappe mit Schirm", synonyme: ["kappe", "basecap", "baseballcap", "baseball_cap", "schirmmuetze", "trucker_cap", "snapback"] },
  hut: { label: "Hut", kategorie: "accessoires", merkmal: "feste Kopfbedeckung mit Krempe", synonyme: ["sonnenhut", "fischerhut", "bucket_hat", "buckethat", "strohhut", "fedora"] },
  guertel: { label: "Gürtel", kategorie: "accessoires", merkmal: "Gürtel mit Schnalle" },
  schmuck: { label: "Schmuck", kategorie: "accessoires", merkmal: "Kette, Ohrringe, Armband oder Ring", synonyme: ["kette", "halskette", "ohrringe", "armband", "ring", "ohrring", "creolen", "anhaenger", "brosche", "uhr", "armbanduhr", "haarschmuck", "haarspange"] },
  sonnenbrille: { label: "Sonnenbrille", kategorie: "accessoires", merkmal: "Brille mit getönten Gläsern" },
  accessoire: { label: "Accessoire", kategorie: "accessoires", merkmal: "allgemein, wenn die genaue Art unsicher ist" },
};

/** Allgemeine Art je Kategorie (für unsichere Fälle). */
export const ALLGEMEINE_ART: Record<Kategorie, string> = {
  oberteile: "oberteil",
  blusen: "bluse",
  hosen: "hose",
  roecke: "rock",
  kleider: "kleid",
  blazer: "blazer",
  jacken_maentel: "jacke",
  schuhe: "schuhe",
  taschen: "tasche",
  accessoires: "accessoire",
};

// Blusen und Blazer waren früher Teil einer größeren Kategorie. Beides gilt als verwandt:
// Nennt die KI z. B. "oberteile" zur Art "bluse", ist das kein Widerspruch.
const FRUEHERE_KATEGORIE: Partial<Record<Kategorie, Kategorie>> = { blusen: "oberteile", blazer: "jacken_maentel" };

export function kategorienVerwandt(a: Kategorie, b: Kategorie) {
  return (FRUEHERE_KATEGORIE[a] ?? a) === (FRUEHERE_KATEGORIE[b] ?? b);
}

/**
 * Teile von früher einsortieren: Eine Bluse unter "Oberteile" gehört jetzt zu "Blusen", ein Blazer unter
 * "Jacken & Mäntel" zu "Blazer". Gespeichert wird die neue Kategorie erst beim nächsten Bearbeiten.
 */
export function mitNeuerKategorie<T extends { category: Kategorie; subcategory: string | null }>(t: T): T {
  const art = findeArt(t.subcategory);
  const neu = art ? ARTEN[art].kategorie : null;
  return neu && neu !== t.category && FRUEHERE_KATEGORIE[neu] === t.category ? { ...t, category: neu } : t;
}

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
  // Genau bekannt? Sonst aus mehreren Wörtern das passende suchen ("Pailletten-Top" → Top)
  return NACH_SCHLUESSEL.get(k) ?? (k.includes("_") ? artImNamen(k) : null);
}

/** Zerlegt einen Text in Wörter ohne Satzzeichen ("Rotes Top, ärmellos." → rotes, top, aermellos). */
function inWoerter(text: string): string[] {
  return artSchluessel(text).split(/[^a-z0-9]+/).filter(Boolean);
}

/** Sucht im Namen (z. B. "Blaue Jeans") nach einer bekannten Art. Längste Treffer zuerst. */
export function artImNamen(name: string): string | null {
  const woerter = inWoerter(name);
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

/**
 * Die zuerst genannte Art in einem Text, z. B. "Weiße Bluse, passt unter Pullover" → bluse.
 * Mit `kategorie` zählen nur Arten dieser Kategorie.
 */
export function ersteArtImText(text: string | null | undefined, kategorie?: Kategorie | ""): string | null {
  const woerter = inWoerter(text ?? "");
  for (let i = 0; i < woerter.length; i++) {
    // erst zwei Wörter zusammen ("Track Pants", "Sport-BH"), dann das einzelne Wort
    const paar = i + 1 < woerter.length ? NACH_SCHLUESSEL.get(`${woerter[i]}_${woerter[i + 1]}`) : undefined;
    for (const art of [paar, artImNamen(woerter[i])]) {
      if (art && (!kategorie || ARTEN[art].kategorie === kategorie)) return art;
    }
  }
  return null;
}

type ArtAngaben = { name: string; category: Kategorie | ""; subcategory: string; description?: string | null };

/**
 * Die genauere Art hat kein eigenes Feld im Formular, die Outfit-Regeln brauchen sie aber.
 * Deshalb leiten wir sie aus dem ab, was die Person ändert:
 * neue Art im Namen → neue Art in der Beschreibung → bisherige Art → allgemeine Art der Kategorie.
 */
export function artAbleiten(vorher: ArtAngaben, jetzt: ArtAngaben): string {
  const kat = jetzt.category;
  if (!kat) return jetzt.subcategory;
  const allgemein = ALLGEMEINE_ART[kat];
  for (const feld of ["name", "description"] as const) {
    const neu = ersteArtImText(jetzt[feld], kat);
    if (neu && neu !== allgemein && neu !== ersteArtImText(vorher[feld], kat)) return neu;
  }
  const bisher = findeArt(jetzt.subcategory);
  if (bisher && ARTEN[bisher].kategorie === kat) return jetzt.subcategory;
  if (!bisher && jetzt.subcategory.trim()) return jetzt.subcategory; // eigene Bezeichnung von früher
  return ersteArtImText(jetzt.name, kat) ?? ersteArtImText(jetzt.description, kat) ?? allgemein;
}

/** Nennt die Beschreibung die Art noch nicht, kommt sie davor. So geht beim Zusammenlegen der Felder nichts verloren. */
export function beschreibungMitArt(t: ArtAngaben): string {
  const text = (t.description ?? "").trim();
  const label = artLabel(t.subcategory);
  if (!label || artImNamen(text) || artSchluessel(text).includes(artSchluessel(label))) return text;
  return (text ? `${label}: ${text}` : label).slice(0, MAX_BESCHREIBUNG);
}
