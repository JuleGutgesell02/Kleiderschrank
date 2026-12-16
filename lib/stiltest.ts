// Karten für den Stil-Test (Wischen wie bei einer Dating-App).
// TODO Team: Pro Karte ein Foto in public/stil/ ablegen (eigene Fotos oder frei lizenziert,
// z. B. Unsplash, Quelle notieren!) und unten bei "bild" eintragen, z. B. "/stil/casual-1.jpg".
// Ziel laut MVP-Plan: ca. 30 Karten, jede mit 1–2 Stilen. Ohne Bild zeigt die App eine Text-Karte.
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
};

// titel/beschreibung sind nur interne Notizen für das Team (welches Foto passt),
// angezeigt werden Stilname und Stichworte.
export const STIL_KARTEN: StilKarte[] = [
  { id: "c1", stile: ["casual"], titel: "Jeans & Lieblingsshirt", beschreibung: "Gerade Jeans, weißes T-Shirt, Sneaker. Unkompliziert und immer passend.", farbe: "#E3E8EE" },
  { id: "c2", stile: ["casual", "minimalistisch"], titel: "Strick & Chino", beschreibung: "Weicher Pullover in Creme, beige Chino, cleane Ledersneaker.", farbe: "#EDE4D6" },
  { id: "m1", stile: ["minimalistisch"], titel: "Schwarz-Weiß", beschreibung: "Klare Schnitte, wenige Farben, keine Muster. Weniger ist mehr.", farbe: "#F1F1F1" },
  { id: "m2", stile: ["minimalistisch", "elegant"], titel: "Ton in Ton", beschreibung: "Sandfarbene Hose, passender Strick, feiner Mantel. Ruhig und edel.", farbe: "#E8DFD3" },
  { id: "e1", stile: ["elegant"], titel: "Blazer & Bluse", beschreibung: "Taillierter Blazer, Seidenbluse, Stoffhose und Loafer.", farbe: "#F4E6E9" },
  { id: "e2", stile: ["elegant", "klassisch"], titel: "Kleines Schwarzes", beschreibung: "Schlichtes Kleid, Pumps, kleine Clutch. Für Abende mit Anlass.", farbe: "#E9E1E3" },
  { id: "s1", stile: ["sportlich"], titel: "Athleisure", beschreibung: "Leggings oder Jogger, Hoodie, Laufschuhe. Bequem und aktiv.", farbe: "#E5EBE1" },
  { id: "s2", stile: ["sportlich", "streetwear"], titel: "Track Suit", beschreibung: "Trainingsjacke im Retro-Look, weite Hose, Chunky Sneaker.", farbe: "#E1E7EC" },
  { id: "st1", stile: ["streetwear"], titel: "Oversize", beschreibung: "Weiter Hoodie, Cargohose, Cap und auffällige Sneaker.", farbe: "#E6E3EC" },
  { id: "st2", stile: ["streetwear", "casual"], titel: "Grafik-Shirt", beschreibung: "Print-Shirt, Baggy Jeans, offenes Flanellhemd darüber.", farbe: "#ECE6DF" },
  { id: "b1", stile: ["boho"], titel: "Fließend & verspielt", beschreibung: "Maxirock mit Blumenmuster, Häkeltop, Sandalen, viel Schmuck.", farbe: "#F3E7DA" },
  { id: "b2", stile: ["boho", "vintage"], titel: "Festival", beschreibung: "Wildlederjacke mit Fransen, Jeansshorts, Boots.", farbe: "#EEDFCF" },
  { id: "k1", stile: ["klassisch"], titel: "Trenchcoat-Tag", beschreibung: "Beiger Trench, Streifenshirt, dunkle Jeans, Ballerinas.", farbe: "#EFE8DC" },
  { id: "k2", stile: ["klassisch", "elegant"], titel: "Preppy", beschreibung: "Hemdbluse, Pullunder, Faltenrock oder Chino, Loafer.", farbe: "#E4E9E4" },
  { id: "v1", stile: ["vintage"], titel: "70er-Jahre", beschreibung: "Schlaghose, Rollkragen, Erdtöne und große Sonnenbrille.", farbe: "#EBDCCB" },
  { id: "v2", stile: ["vintage", "casual"], titel: "Second-Hand-Mix", beschreibung: "College-Jacke, Mom-Jeans, alte Converse.", farbe: "#E9E2D6" },
];

/** Auswertung per Regel (kostet keine KI): Stile mit den meisten "Gefällt mir". */
export function werteStilTestAus(bewertungen: Record<string, boolean>, max = 3): Stil[] {
  const punkte = new Map<Stil, number>();
  for (const karte of STIL_KARTEN) {
    const b = bewertungen[karte.id];
    if (b === undefined) continue;
    for (const s of karte.stile) punkte.set(s, (punkte.get(s) ?? 0) + (b ? 1 : -0.5));
  }
  return [...punkte.entries()]
    .filter(([, p]) => p > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([s]) => s);
}
