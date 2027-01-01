// Prüft, ob die Foto-Erkennung in sich stimmig ist. Passt etwas nicht zusammen, schaut die KI
// noch einmal hin. Bleibt es unklar, fragt die App die Person, statt still zu raten.
import { ALLGEMEINE_ART, ARTEN, artImNamen, ersteArtImText, findeArt, kategorienVerwandt } from "@/lib/arten";
import { bereinigeMerkmale, findeKategorie, nameAusArt, type BereinigteMerkmale } from "@/lib/ai/validierung";
import { KATEGORIEN, type Kategorie } from "@/lib/texte/de";

/** Unter diesem Wert gilt die KI als unsicher. */
export const SICHER_AB = 0.6;

export type RueckfrageOption = { label: string; category: Kategorie; subcategory: string; name: string; description: string };
export type Rueckfrage = { optionen: RueckfrageOption[] };

type Roh = Record<string, unknown>;

const OHNE_AERMEL_UNMOEGLICH = ["t-shirt", "langarmshirt", "pullover", "rollkragenpullover", "hoodie", "sweatshirt", "cardigan", "strickjacke"];
const LANGE_AERMEL_UNMOEGLICH = ["t-shirt", "pullunder", "weste", "sporttop"];
const KURZE_AERMEL_UNMOEGLICH = ["langarmshirt", "pullunder", "weste"];
const VORNE_OFFEN_UNMOEGLICH = ["t-shirt", "langarmshirt", "pullover", "rollkragenpullover", "sweatshirt"];
const VORNE_ZU_UNMOEGLICH = ["cardigan", "strickjacke", "hemd", "blazer", "jeansjacke", "lederjacke", "mantel", "trenchcoat"];

const antwort = (w: unknown) => (w === true ? "ja" : w === false ? "nein" : String(w ?? "").toLowerCase().trim());

/** Widersprüche innerhalb einer KI-Antwort, als Sätze für die zweite Prüfung. */
export function widersprueche(roh: Roh): string[] {
  const g: string[] = [];
  const kiKat = findeKategorie(roh.category);
  const art = findeArt(roh.subcategory) ?? artImNamen(String(roh.name ?? ""));
  const kat = art ? ARTEN[art].kategorie : kiKat;
  if (!kat) return g;
  const label = art ? ARTEN[art].label : KATEGORIEN[kat];

  if (art && kiKat && !kategorienVerwandt(kiKat, kat)) g.push(`Kategorie "${KATEGORIEN[kiKat]}" und Art "${label}" passen nicht zusammen.`);
  const imNamen = artImNamen(String(roh.name ?? ""));
  if (imNamen && !kategorienVerwandt(ARTEN[imNamen].kategorie, kat)) g.push(`Der Name nennt "${ARTEN[imNamen].label}", die Art ist aber "${label}".`);

  const beine = antwort(roh.hosenbeine);
  if (beine === "ja" && (kat === "roecke" || (kat === "kleider" && art !== "jumpsuit"))) g.push(`Zwei Hosenbeine gesehen, aber "${label}" gewählt.`);
  if (beine === "nein" && (kat === "hosen" || art === "jumpsuit")) g.push(`Keine Hosenbeine gesehen, aber "${label}" gewählt.`);

  if (art) {
    const aermel = antwort(roh.aermel);
    if (aermel === "keine" && OHNE_AERMEL_UNMOEGLICH.includes(art)) g.push(`Keine Ärmel gesehen, aber "${label}" gewählt.`);
    if (aermel === "lang" && LANGE_AERMEL_UNMOEGLICH.includes(art)) g.push(`Lange Ärmel gesehen, aber "${label}" gewählt.`);
    if (aermel === "kurz" && KURZE_AERMEL_UNMOEGLICH.includes(art)) g.push(`Kurze Ärmel gesehen, aber "${label}" gewählt.`);
    const offen = antwort(roh.vorne_offen);
    if (offen === "ja" && VORNE_OFFEN_UNMOEGLICH.includes(art)) g.push(`Durchgehenden Verschluss vorne gesehen, aber "${label}" gewählt.`);
    if (offen === "nein" && VORNE_ZU_UNMOEGLICH.includes(art)) g.push(`Keinen durchgehenden Verschluss vorne gesehen, aber "${label}" gewählt.`);
  }
  return g;
}

/** Mögliche Antworten für die Rückfrage: beide KI-Antworten, deren Kategorie und die genannten Alternativen. */
function optionenAus(antworten: { roh: Roh; m: BereinigteMerkmale }[], farben: string[]): RueckfrageOption[] {
  const optionen: RueckfrageOption[] = [];
  const dazu = (art: string | null, quelle?: BereinigteMerkmale) => {
    if (!art || optionen.length >= 3 || optionen.some((o) => o.subcategory === art)) return;
    const kat = ARTEN[art].kategorie;
    // Name und Beschreibung nur übernehmen, wenn sie zu dieser Art passen
    const passt = (text?: string | null) => !!text && ersteArtImText(text, kat) === art && ersteArtImText(text) === art;
    const name = quelle && passt(quelle.name) ? quelle.name : nameAusArt(art, farben);
    const description = quelle && passt(quelle.description) ? quelle.description! : name;
    optionen.push({ label: ARTEN[art].label, category: kat, subcategory: art, name, description });
  };
  const neuesteZuerst = [...antworten].reverse();
  for (const { m } of neuesteZuerst) dazu(findeArt(m.subcategory), m);
  for (const { roh, m } of neuesteZuerst) {
    const kiKat = findeKategorie(roh.category);
    if (kiKat && (!m.category || !kategorienVerwandt(kiKat, m.category))) dazu(ALLGEMEINE_ART[kiKat]);
  }
  for (const { roh } of neuesteZuerst) dazu(findeArt(roh.alternative));
  return optionen;
}

/**
 * Foto erkennen, Antwort prüfen und bei Zweifeln ein zweites Mal hinschauen.
 * `frage` schickt das Foto an die KI (beim zweiten Mal mit den Gründen für den Zweifel).
 */
export async function erkenneMitKontrolle(frage: (gruende: string[] | null) => Promise<Roh>) {
  const roh1 = await frage(null);
  const m1 = bereinigeMerkmale(roh1);
  const antworten = [{ roh: roh1, m: m1 }];
  const konflikte = widersprueche(roh1);
  const gruende = [...konflikte];
  // Kein Kleidungsstück erkannt: Da hilft auch kein zweiter Blick, die Person wählt selbst.
  if (m1.category && m1.confidence < SICHER_AB) gruende.push(`Unsicher, ob es wirklich "${ARTEN[findeArt(m1.subcategory) ?? ALLGEMEINE_ART[m1.category]].label}" ist.`);
  const fertig = (merkmale: BereinigteMerkmale, rueckfrage: Rueckfrage | null) => ({
    merkmale,
    rueckfrage,
    gruende,
    antworten: antworten.map((a) => a.roh),
  });
  if (gruende.length === 0) return fertig(m1, null);

  let m = m1;
  let unklar = true;
  try {
    const roh2 = await frage(gruende);
    const m2 = bereinigeMerkmale(roh2);
    if (m2.category) {
      antworten.push({ roh: roh2, m: m2 });
      m = m2;
      const gleicheArt = findeArt(m1.subcategory) === findeArt(m2.subcategory);
      unklar = widersprueche(roh2).length > 0 || m2.confidence < SICHER_AB || (konflikte.length === 0 && !gleicheArt);
    }
  } catch (e) {
    console.error("Zweite Prüfung fehlgeschlagen:", e);
  }
  if (!unklar) return fertig(m, null);

  const optionen = optionenAus(antworten, m.colors);
  // Kommen verschiedene Kategorien infrage, wählt die Person (Pflichtfeld bleibt leer).
  const kategorien = new Set(optionen.map((o) => o.category));
  return fertig(kategorien.size > 1 ? { ...m, category: "", subcategory: "", fit: null, length: null } : m, { optionen });
}
