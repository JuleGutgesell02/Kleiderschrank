// Karten für den Stil-Test (Wischen wie bei einer Dating-App).
// Bilder liegen in public/stil/ (900×1200, 3:4). Auswahl: 2 Bilder pro Stil, vom Team zugeordnet
// (Übersicht: Projektdateien/stiltest/stil-zuordnung.jpg). "Klassisch" ist im Test mit "Elegant" zusammengelegt.
// "stile": der erste Stil steht auf der Karte, weitere Stile passen ebenfalls und zählen halb.
// Achtung: Die Collagen stammen von Pinterest/TikTok. Für Tests ok, vor einem öffentlichen Start
// durch eigene oder frei lizenzierte Bilder ersetzen (oder Erlaubnis einholen).
import type { Stil } from "@/lib/texte/de";

export type StilKarte = {
  id: string;
  stile: Stil[];
  titel: string;
  beschreibung: string;
  bild?: string;
  quelle?: string;
  farbe: string; // Hintergrund der Text-Karte
};

/** 2–3 Wörter pro Stil, die auf der Karte unter dem Stilnamen stehen. */
export const STIL_STICHWORTE: Record<Stil, string> = {
  casual: "entspannt · bequem · alltagstauglich",
  minimalistisch: "klar · reduziert · zeitlos",
  elegant: "edel · fein · stilvoll",
  sportlich: "aktiv · bequem · lässig",
  streetwear: "urban · oversized · cool",
  boho: "verspielt · fließend · natürlich",
  klassisch: "zeitlos · gepflegt · schlicht",
  vintage: "retro · nostalgisch · einzigartig",
  smart_casual: "gepflegt · lässig · vielseitig",
  business: "professionell · klar · seriös",
  preppy: "College · ordentlich · Karo",
  athleisure: "sportlich · bequem · alltagstauglich",
  grunge: "rebellisch · dunkel · lässig",
  romantisch: "zart · feminin · verspielt",
  y2k: "2000er · bunt · auffällig",
};

// titel/beschreibung sind nur interne Notizen für das Team (was auf dem Bild ist),
// angezeigt werden Bild, Stilname und Stichworte.
export const STIL_KARTEN: StilKarte[] = [
  { id: "c1", stile: ["casual"], titel: "Ringelshirt & Jeans", beschreibung: "Streifen-Longsleeve, graue Jeans, Clogs.", bild: "/stil/casual-1.jpg", farbe: "#FFFFFF" },
  { id: "m1", stile: ["minimalistisch", "klassisch"], titel: "Creme & Denim", beschreibung: "Rollkragen in Creme, dunkle Jeans, Ballerinas.", bild: "/stil/minimalistisch-1.jpg", farbe: "#FFFFFF" },
  { id: "e1", stile: ["elegant", "klassisch", "preppy"], titel: "Caban & Karoschal", beschreibung: "Schwarzer Caban, Strick, weiße Hose, Ballerinas.", bild: "/stil/elegant-1.jpg", farbe: "#FFFFFF" },
  { id: "st1", stile: ["streetwear"], titel: "Zip-Strick & Jeans", beschreibung: "Grauer Zip-Pullover, weite Jeans, Retro-Sneaker.", bild: "/stil/streetwear-1.jpg", farbe: "#FFFFFF" },
  { id: "b1", stile: ["boho"], titel: "Wildleder & Rot", beschreibung: "Wildlederblazer, rotes Shirt, Wide-Leg-Jeans, Boots.", bild: "/stil/boho-1.jpg", farbe: "#FFFFFF" },
  { id: "s1", stile: ["sportlich", "athleisure", "streetwear"], titel: "Mantel & Cap", beschreibung: "Langer Mantel, Jogginghose, Cap, Chunky Sneaker.", bild: "/stil/sportlich-1.jpg", farbe: "#FFFFFF" },
  { id: "v1", stile: ["vintage"], titel: "Boho-Vintage", beschreibung: "Schwarzes Top, weiter Rock, Lederhandtasche.", bild: "/stil/vintage-1.jpg", farbe: "#FFFFFF" },
  { id: "c2", stile: ["casual"], titel: "Strickjacke & Boots", beschreibung: "Braune Strickjacke, weiße Jeans, Lammfell-Boots.", bild: "/stil/casual-2.jpg", farbe: "#FFFFFF" },
  { id: "m2", stile: ["minimalistisch", "smart_casual"], titel: "Grau & Weiß", beschreibung: "Grauer Strick, weiße Hose, Ballerinas.", bild: "/stil/minimalistisch-2.jpg", farbe: "#FFFFFF" },
  { id: "e2", stile: ["elegant", "minimalistisch", "business"], titel: "Ton in Ton", beschreibung: "Creme-Strick, weiße Hose, Slingbacks.", bild: "/stil/elegant-2.jpg", farbe: "#FFFFFF" },
  { id: "st2", stile: ["streetwear", "y2k", "grunge"], titel: "Y2K-Street", beschreibung: "Print-Shirt, Baggy Jeans, Nieten, Skate-Sneaker.", bild: "/stil/streetwear-2.jpg", farbe: "#FFFFFF" },
  { id: "b2", stile: ["boho", "vintage"], titel: "Muster-Jacke & Jeans", beschreibung: "Bunte Steppjacke, Tanktop, Jeans, gelbe Sneaker.", bild: "/stil/boho-2.jpg", farbe: "#FFFFFF" },
  { id: "s2", stile: ["sportlich", "athleisure"], titel: "Fleece & Sneaker", beschreibung: "Fleecejacke, Flared Leggings, Sneaker.", bild: "/stil/sportlich-2.jpg", farbe: "#FFFFFF" },
  { id: "v2", stile: ["vintage", "boho"], titel: "Leo & Fransen", beschreibung: "Leo-Mantel, bestickte Jeans mit Fransen, Ballerinas.", bild: "/stil/vintage-2.jpg", farbe: "#FFFFFF" },
];

/** Auswertung per Regel (kostet keine KI): Stile mit den meisten "Gefällt mir". */
export function werteStilTestAus(bewertungen: Record<string, boolean>, max = 3): Stil[] {
  const punkte = new Map<Stil, number>();
  for (const karte of STIL_KARTEN) {
    const b = bewertungen[karte.id];
    if (b === undefined) continue;
    // Hauptstil zählt voll, weitere Stile der Karte halb
    karte.stile.forEach((s, i) => {
      const gewicht = i === 0 ? 1 : 0.5;
      punkte.set(s, (punkte.get(s) ?? 0) + (b ? gewicht : -0.5 * gewicht));
    });
  }
  return [...punkte.entries()]
    .filter(([, p]) => p > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([s]) => s);
}
