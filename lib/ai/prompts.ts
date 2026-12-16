// Die Anweisungen an die KI. Hier lässt sich das Verhalten der KI anpassen,
// ohne den restlichen Code zu ändern.
import { ANLAESSE, FARBEN, JAHRESZEITEN, KATEGORIEN, MUSTER, STILE } from "@/lib/texte/de";

const liste = (o: object) => Object.keys(o).join(", ");

export const SYSTEM_ANALYSE = `Du bist eine erfahrene Modeberaterin und beschreibst Kleidungsstücke auf Fotos für einen digitalen Kleiderschrank.
Antworte ausschließlich mit einem JSON-Objekt, ohne weiteren Text.`;

// Hilfe zur Unterscheidung häufiger Verwechslungen. Hier können neue Arten ergänzt werden.
const ARTEN = `- oberteile: t-shirt (kurze Ärmel, dünner Jersey, runder oder V-Ausschnitt), top, tanktop, longsleeve (dünner Jersey, lange Ärmel), bluse, hemd (Kragen und Knopfleiste), pullover (gestrickt oder dicker Stoff, lange Ärmel), rollkragenpullover (hoher Kragen, der den Hals bedeckt oder umgeschlagen ist), hoodie (Kapuze), sweatshirt, strickjacke (offen, Knöpfe oder Reißverschluss), polo
- hosen: jeans, stoffhose, chino, jogginghose, leggings, shorts, cargohose
- roecke: minirock, midirock, maxirock, faltenrock, jeansrock
- kleider: minikleid, midikleid, maxikleid, hemdblusenkleid, strickkleid, jumpsuit
- jacken_maentel: jeansjacke, lederjacke, blazer, trenchcoat, mantel, daunenjacke, regenjacke, weste
- schuhe: sneaker, stiefel, stiefeletten, pumps, ballerinas, sandalen, loafer, boots
- taschen: handtasche, rucksack, umhängetasche, shopper, clutch
- accessoires: schal, mütze, gürtel, kette, ohrringe, sonnenbrille, cap`;

export const PROMPT_ANALYSE = `Beschreibe das Kleidungsstück auf dem Foto. Es ist genau ein Teil abgebildet.

Schau zuerst genau hin, bevor du die Art festlegst: Wie sehen Kragen bzw. Ausschnitt aus? Wie lang sind die Ärmel?
Ist der Stoff gestrickt, dünner Jersey, gewebt, Denim oder Leder? Gibt es Knöpfe, Reißverschluss oder Kapuze?
Ein hoher Kragen, der den Hals bedeckt, bedeutet "rollkragenpullover", auch wenn der Stoff dünn ist. Gestrickter Stoff ist nie ein "t-shirt".

Typische Arten (subcategory) je Kategorie:
${ARTEN}

Gib ein JSON-Objekt mit genau diesen Feldern zurück, in dieser Reihenfolge:
{
  "beobachtung": ein kurzer Satz zu Kragen, Ärmeln und Stoff (z. B. "hoher Rollkragen, lange Ärmel, feiner Strick"),
  "category": eine von [${liste(KATEGORIEN)}],
  "subcategory": die passende Art aus der Liste oben, klein geschrieben; nur wenn nichts passt, ein eigenes deutsches Wort,
  "name": kurzer deutscher Name, max. 4 Wörter, der zur Art passt (z. B. "Schwarzer Rollkragenpullover"),
  "colors": 1 bis 3 Farben, Hauptfarbe zuerst, nur aus [${liste(FARBEN)}],
  "pattern": eine von [${liste(MUSTER)}],
  "material": geschätztes Material auf Deutsch, klein (z. B. "denim", "baumwolle", "wolle", "leder"),
  "styles": 1 bis 3 aus [${liste(STILE)}],
  "seasons": passende Jahreszeiten aus [${liste(JAHRESZEITEN)}],
  "warmth": Zahl 1 bis 5 (1 = sehr luftig, 5 = sehr warm),
  "rain_ok": true oder false (regentauglich?),
  "confidence": Zahl 0 bis 1, wie sicher du dir insgesamt bist
}
Wenn kein Kleidungsstück zu sehen ist, setze "category" auf "accessoires" und "confidence" auf 0.`;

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
