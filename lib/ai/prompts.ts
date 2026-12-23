// Die Anweisungen an die KI. Hier lässt sich das Verhalten der KI anpassen,
// ohne den restlichen Code zu ändern.
import { ARTEN } from "@/lib/arten";
import { ANLAESSE, FARBEN, JAHRESZEITEN, KATEGORIEN, MUSTER, STILE, type Kategorie } from "@/lib/texte/de";

const liste = (o: object) => Object.keys(o).join(", ");

export const SYSTEM_ANALYSE = `Du bist eine sorgfältige Modeexpertin und beschreibst Kleidungsstücke auf Fotos für einen digitalen Kleiderschrank.
Du beschreibst nur, was auf dem Foto wirklich zu sehen ist, und erfindest keine Eigenschaften.
Antworte ausschließlich mit einem JSON-Objekt, ohne weiteren Text.`;

// Wo am Körper wird das Teil getragen? Daraus folgt die Kategorie.
const KATEGORIE_HILFE = `- oberteile: Oberkörper, Ärmel oder Träger, endet an der Hüfte (Shirts, Blusen, Hemden, Pullover, Hoodies, Cardigans, Strickjacken)
- hosen: Beine, zwei getrennte Hosenbeine (auch Shorts und Leggings)
- roecke: ab der Taille, ein Stück Stoff ohne Hosenbeine, kein Oberteil dran
- kleider: Oberkörper und Rock in einem Stück, oder Jumpsuit
- jacken_maentel: wird über anderer Kleidung getragen, vorne zu öffnen, fester Stoff (Blazer, Jacken, Mäntel, Westen)
- schuhe: an den Füßen
- taschen: zum Tragen von Sachen (Handtasche, Rucksack, Clutch)
- accessoires: Kopf, Hals, Gürtel oder Schmuck`;

// Liste der Arten je Kategorie mit Erkennungsmerkmalen (aus lib/arten.ts).
const ARTEN_HILFE = (Object.keys(KATEGORIEN) as Kategorie[])
  .map((kat) => {
    const arten = Object.entries(ARTEN)
      .filter(([, a]) => a.kategorie === kat)
      .map(([k, a]) => `${k} (${a.merkmal})`);
    return `- ${kat}: ${arten.join("; ")}`;
  })
  .join("\n");

export const PROMPT_ANALYSE = `Analysiere das Kleidungsstück auf diesem Foto. Ist mehr als ein Teil zu sehen, beschreibe das größte Teil in der Bildmitte.

Gehe in dieser Reihenfolge vor:
1. Schau genau hin und beschreibe in "beobachtung" mit eigenen Worten, was du siehst: Was für ein Teil ist es? Wo am Körper wird es getragen? Länge, Ärmel, Ausschnitt oder Kragen, Verschluss (Knöpfe, Reißverschluss, Kapuze), Stoff.
2. Leite daraus die Kategorie ab:
${KATEGORIE_HILFE}
3. Wähle dann die Art ("subcategory") NUR aus der Liste deiner Kategorie. Nimm die Art, deren Merkmale auf dem Foto wirklich zu sehen sind:
${ARTEN_HILFE}
   Ähnliche Arten unterscheidest du an ihren Merkmalen (z. B. Strick oder Jersey, Kapuze oder nicht, offen oder geschlossen, Länge).
   Bist du dir zwischen zwei Arten unsicher, nimm die allgemeine Art deiner Kategorie (oberteil, hose, rock, kleid, jacke, schuhe, tasche oder accessoire). Lieber allgemein als falsch.
4. Der Name besteht aus Farbe und Art, höchstens 4 Wörter. Er muss zur gewählten Art passen und darf keine andere Art nennen.

Gib ein JSON-Objekt mit genau diesen Feldern zurück, in dieser Reihenfolge:
{
  "beobachtung": ein kurzer Satz zu dem, was du siehst,
  "category": eine von [${liste(KATEGORIEN)}],
  "subcategory": ein Schlüssel aus der Liste der Arten deiner Kategorie,
  "name": kurzer deutscher Name aus Farbe und Art,
  "colors": 1 bis 3 Farben, Hauptfarbe zuerst, nur aus [${liste(FARBEN)}],
  "pattern": eine von [${liste(MUSTER)}],
  "material": Material auf Deutsch, klein (z. B. "denim", "baumwolle", "wolle", "leder"), nur wenn erkennbar, sonst "",
  "styles": 1 bis 4 passende Stile aus [${liste(STILE)}],
  "seasons": passende Jahreszeiten aus [${liste(JAHRESZEITEN)}],
  "warmth": Zahl 1 bis 5 (1 = sehr luftig, 5 = sehr warm),
  "rain_ok": true oder false (regentauglich?),
  "confidence": Zahl 0 bis 1, wie sicher du dir bei Kategorie und Art bist
}
Wenn kein Kleidungsstück zu sehen ist, setze "category" auf "" und "confidence" auf 0.`;

export const SYSTEM_OUTFIT = `Du bist eine einfühlsame Stylistin. Du stellst Outfits ausschließlich aus der Liste der vorhandenen Teile zusammen und erfindest niemals Teile.
Antworte ausschließlich mit einem JSON-Objekt, ohne weiteren Text.`;

export function promptOutfit(args: {
  teileListe: string;
  anlass: string;
  stil: string;
  wetter: string;
  profil: string;
  pflicht?: string;
}) {
  return `Stelle 3 unterschiedliche, tragbare Outfits zusammen.

Anlass: ${args.anlass} (${liste(ANLAESSE)})
Gewünschter Stil: ${args.stil}
Wetter: ${args.wetter}
Über die Person: ${args.profil}

Vorhandene Teile (Kürzel | Kategorie | Name | Farben | Muster | Stile | Wärme 1-5 | Regen):
${args.teileListe}

Regeln:
- Jedes Outfit hat entweder (Oberteil + Hose oder Rock) oder ein Kleid, dazu Schuhe.
- Unter 15 °C oder bei Regen kommt eine Jacke dazu, falls vorhanden.
- Tasche und ein Accessoire sind optional.
- Nutze nur Kürzel aus der Liste. Kein Teil doppelt im selben Outfit.
- Die 3 Outfits sollen sich deutlich unterscheiden.${args.pflicht ? `\n- Jedes Outfit muss das Teil ${args.pflicht} enthalten.` : ""}

Antwortformat:
{"outfits":[{"name":"kurzer Titel","begruendung":"ein Satz, warum es passt","teile":[{"kuerzel":"t1","slot":"oberteil"}]}]}
Erlaubte Slots: oberteil, unterteil, einteiler, jacke, schuhe, tasche, accessoire.`;
}
