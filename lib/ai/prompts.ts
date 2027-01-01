// Die Anweisungen an die KI. Hier lässt sich das Verhalten der KI anpassen,
// ohne den restlichen Code zu ändern.
import { ARTEN, artLabel } from "@/lib/arten";
import { regelTextFuerKi } from "@/lib/outfit/stilregeln";
import { ANLASS_HINWEISE, ANLASS_STILE, stilKurz, stilLang } from "@/lib/stile";
import {
  ANLAESSE,
  FARBEN,
  JAHRESZEITEN,
  KATEGORIEN,
  LAENGEN_JE_KATEGORIE,
  MUSTER,
  PASSFORMEN,
  STILE,
  type Anlass,
  type Kategorie,
  type Stil,
} from "@/lib/texte/de";

const liste = (o: object) => Object.keys(o).join(", ");

export const SYSTEM_ANALYSE = `Du bist eine sorgfältige Modeexpertin und beschreibst Kleidungsstücke auf Fotos für einen digitalen Kleiderschrank.
Du beschreibst nur, was auf dem Foto wirklich zu sehen ist, und erfindest keine Eigenschaften.
Antworte ausschließlich mit einem JSON-Objekt, ohne weiteren Text.`;

// Wo am Körper wird das Teil getragen? Daraus folgt die Kategorie.
const KATEGORIE_HILFE = `- oberteile: Oberkörper, Ärmel oder Träger, endet an der Hüfte (Shirts, Hemden, Pullover, Hoodies, Cardigans, Strickjacken), aber keine Blusen
- blusen: wie ein Oberteil, aber leichter, gewebter, oft fließender Stoff (Blusen und Tuniken). Ein fester Stoff mit Hemdkragen ist ein Hemd und gehört zu oberteile
- hosen: Beine, zwei getrennte Hosenbeine (auch Shorts und Leggings)
- roecke: ab der Taille, ein Stück Stoff ohne Hosenbeine, kein Oberteil dran
- kleider: Oberkörper und Rock in einem Stück, oder Jumpsuit
- blazer: Sakko-Schnitt mit Reverskragen, vorne zu öffnen, aus gewebtem Stoff
- jacken_maentel: wird über anderer Kleidung getragen, vorne zu öffnen, fester Stoff (Jacken, Mäntel, Westen), aber keine Blazer
- schuhe: an den Füßen
- taschen: zum Tragen von Sachen (Handtasche, Rucksack, Clutch)
- accessoires: Kopf, Hals, Gürtel oder Schmuck`;

const LAENGEN_HILFE = Object.entries(LAENGEN_JE_KATEGORIE)
  .map(([kat, l]) => `${kat}: kurz = ${l.kurz}, mittel = ${l.mittel}, lang = ${l.lang}`)
  .join("; ");

const STIL_KURZ = (Object.keys(STILE) as Stil[]).map((s) => `- ${stilKurz(s)}`).join("\n");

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
2. Beantworte die Kontrollfragen "aermel", "vorne_offen" und "hosenbeine" nur nach dem, was du siehst. Rate nicht, sondern nimm im Zweifel "unklar".
3. Leite daraus die Kategorie ab:
${KATEGORIE_HILFE}
4. Wähle dann die Art ("subcategory") NUR aus der Liste deiner Kategorie. Nimm die Art, deren Merkmale auf dem Foto wirklich zu sehen sind:
${ARTEN_HILFE}
   Ähnliche Arten unterscheidest du an ihren Merkmalen (z. B. Strick oder Jersey, Kapuze oder nicht, offen oder geschlossen, Länge).
   Bist du dir zwischen zwei Arten unsicher, nimm die allgemeine Art deiner Kategorie (oberteil, bluse, hose, rock, kleid, blazer, jacke, schuhe, tasche oder accessoire). Lieber allgemein als falsch.
5. Prüfe: Passen Kategorie und Art zu deinen Antworten auf die Kontrollfragen? Ein Teil mit Hosenbeinen ist kein Rock. Ein Teil ohne Ärmel ist kein Langarmshirt. Ein festes Teil mit durchgehendem Verschluss ist kein T-Shirt.
6. Der Name besteht aus Farbe und Art, höchstens 4 Wörter. Er muss zur gewählten Art passen und darf keine andere Art nennen.

Gib ein JSON-Objekt mit genau diesen Feldern zurück, in dieser Reihenfolge:
{
  "beobachtung": ein kurzer Satz zu dem, was du siehst,
  "aermel": eine von [keine, kurz, lang, unklar],
  "vorne_offen": "ja", wenn vorne ein Verschluss von oben bis unten geht (Reißverschluss, Knöpfe, Schnallen) oder das Teil vorne offen ist, sonst "nein" oder "unklar",
  "hosenbeine": "ja", wenn zwei getrennte Beine zu sehen sind, sonst "nein" oder "unklar",
  "category": eine von [${liste(KATEGORIEN)}],
  "subcategory": ein Schlüssel aus der Liste der Arten deiner Kategorie,
  "name": kurzer deutscher Name aus Farbe und Art,
  "beschreibung": genaue deutsche Beschreibung in 1 bis 2 Sätzen, 12 bis 22 Wörter, höchstens 190 Zeichen. Beginne mit Farbe und Art. Nenne dann, was zu sehen ist: Schnitt, Ärmel oder Träger, Kragen oder Ausschnitt, Verschluss, Muster, Material und Besonderheiten wie Streifen, Aufdruck, Glitzer oder Spitze. Beispiel: "Schwarze Trainingshose mit gelben Seitenstreifen, weitem geradem Bein und Gummibund mit Kordel, aus glattem Trainingsstoff". Keine Marken, keine Personen, keine anderen Teile, keine Anlässe,
  "colors": 1 bis 3 Farben, Hauptfarbe zuerst, nur aus [${liste(FARBEN)}],
  "pattern": eine von [${liste(MUSTER)}],
  "fit": Passform, eine von [${liste(PASSFORMEN)}], nur bei Kleidung (nicht bei Schuhen, Taschen, Accessoires) und nur wenn erkennbar, sonst "",
  "length": eine von [kurz, mittel, lang], nur wenn erkennbar, sonst "". Bedeutung je Kategorie: ${LAENGEN_HILFE},
  "material": Material auf Deutsch, klein (z. B. "denim", "baumwolle", "wolle", "leder"), nur wenn erkennbar, sonst "",
  "styles": 1 bis 4 Stile, zu denen das Teil passt (ein Teil kann zu mehreren Stilen passen), nur aus der Stil-Liste unten,
  "seasons": passende Jahreszeiten aus [${liste(JAHRESZEITEN)}],
  "warmth": Zahl 1 bis 5 (1 = sehr luftig, 5 = sehr warm),
  "rain_ok": true oder false (regentauglich?),
  "alternative": der Schlüssel der zweitwahrscheinlichsten Art (auch aus einer anderen Kategorie), sonst "",
  "confidence": Zahl 0 bis 1, wie sicher du dir bei Kategorie und Art bist
}
Wenn kein Kleidungsstück zu sehen ist, setze "category" auf "" und "confidence" auf 0.

Stil-Liste (Schlüssel: typische Teile; Farben und Muster):
${STIL_KURZ}`;

/** Zweiter Blick auf dasselbe Foto, wenn die erste Antwort nicht zusammenpasst oder unsicher war. */
export function promptKontrolle(gruende: string[]) {
  return `${PROMPT_ANALYSE}

ACHTUNG: Das ist eine zweite, besonders sorgfältige Prüfung. Eine erste Einschätzung war fraglich:
${gruende.map((g) => `- ${g}`).join("\n")}
Übernimm nichts davon ungeprüft. Schau dir das Foto neu an, beantworte zuerst die Kontrollfragen und entscheide dann.`;
}

export const SYSTEM_OUTFIT = `Du bist eine einfühlsame Stylistin. Du stellst Outfits ausschließlich aus der Liste der vorhandenen Teile zusammen und erfindest niemals Teile.
Antworte ausschließlich mit einem JSON-Objekt, ohne weiteren Text.`;

export function promptOutfit(args: {
  teileListe: string;
  anlass: Anlass;
  /** Stil-Schlüssel oder KEIN_STIL */
  stil: string;
  wetter: string;
  profil: string;
  pflicht?: string;
  frueher?: string[];
  gefallen?: string[];
  nichtGefallen?: string[];
}) {
  const geschmack = [
    args.gefallen?.length ? `Diese Kombinationen haben der Person gefallen (gern ähnliche Ideen, aber nicht genau gleich):\n${args.gefallen.map((z) => `- ${z}`).join("\n")}` : "",
    args.nichtGefallen?.length ? `Diese Kombinationen haben der Person NICHT gefallen (solche Kombinationen meiden):\n${args.nichtGefallen.map((z) => `- ${z}`).join("\n")}` : "",
  ].filter(Boolean).join("\n");
  const frueher = args.frueher?.length
    ? `\nDiese Kombinationen wurden schon vorgeschlagen oder gespeichert. Schlage sie NICHT noch einmal vor, auch nicht mit nur anderen Schuhen. Nutze andere Oberteile, Unterteile oder Kleider:\n${args.frueher.map((z) => `- ${z}`).join("\n")}\n`
    : "";
  const anlassName = ANLAESSE[args.anlass] ?? args.anlass;
  const stilTeil =
    args.stil in STILE
      ? `Gewünschter Stil: ${STILE[args.stil as Stil]}. Jedes Outfit soll insgesamt klar zu diesem Stil passen. Das macht den Stil aus:
${stilLang(args.stil as Stil)}
Bevorzuge Teile, die diesen Stil in ihrer Stil-Spalte haben. Ein Teil passt oft zu mehreren Stilen.`
      : `Stil: keine bestimmte Stilrichtung. Erzwinge keinen Stil. Richte dich nach dem Anlass, dem Wetter und den vorhandenen Teilen.
Stile dürfen gemischt werden, solange das Outfit stimmig ist. Die Lieblingsstile der Person sind nur eine Orientierung, keine Pflicht.
Für diesen Anlass passen oft: ${ANLASS_STILE[args.anlass].map((s) => STILE[s]).join(", ")}.`;
  return `Stelle 4 unterschiedliche, tragbare Outfits zusammen.

Anlass: ${anlassName}. Das Outfit muss zum Anlass passen: ${ANLASS_HINWEISE[args.anlass]}.
${stilTeil}
Wetter: ${args.wetter}
Über die Person: ${args.profil}

Vorhandene Teile (Kürzel | Kategorie | Art | Name | Beschreibung | Farben | Muster | Passform/Länge | Stile | Wärme 1-5 | Regen | zuletzt getragen):
${args.teileListe}
${frueher}${geschmack ? `\n${geschmack}\n` : ""}
Regeln:
- Jedes Outfit hat entweder (Oberteil + Hose oder Rock) oder ein Kleid, dazu Schuhe.
${regelTextFuerKi(args.anlass, args.stil, artLabel)}
- Teile, die nicht zum Anlass passen, nicht verwenden, auch wenn sie zum Stil passen.
- Lies auch die Beschreibung: Sie sagt, was für ein Teil es wirklich ist (z. B. ist eine "Hose mit Seitenstreifen und Gummibund" eine Jogginghose).
- Unter 15 °C oder bei Regen kommt eine Jacke dazu, falls vorhanden (außer der Anlass findet drinnen statt).
- Tasche und ein Accessoire sind optional.
- Achte auf stimmige Proportionen (z. B. weites Oberteil zu schmaler Hose oder kurzes Oberteil zu hoher Taille), falls Passform/Länge angegeben sind.
- Bevorzuge Teile, die länger nicht getragen wurden. Teile, die vor 0 oder 1 Tag getragen wurden, nur wenn nötig.
- Nutze nur Kürzel aus der Liste. Kein Teil doppelt im selben Outfit.
- In Titel und Begründung nur Farben, Muster und Arten nennen, die bei den Teilen in der Liste stehen. Nichts dazuerfinden.
- Die 4 Outfits sollen sich deutlich unterscheiden: möglichst jedes Outfit mit anderem Oberteil und Unterteil bzw. anderem Kleid.${args.pflicht ? `\n- Jedes Outfit muss das Teil ${args.pflicht} enthalten.` : ""}

Antwortformat:
{"outfits":[{"name":"kurzer Titel","begruendung":"ein Satz, warum es zu Anlass, Wetter${args.stil in STILE ? " und Stil" : ""} passt","teile":[{"kuerzel":"t1","slot":"oberteil"}]}]}
Erlaubte Slots: oberteil, unterteil, einteiler, jacke, schuhe, tasche, accessoire.`;
}
