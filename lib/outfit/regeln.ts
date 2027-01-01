// Feste Regeln für Outfits. Diese Logik kostet keine KI-Aufrufe:
// - Vorfiltern (Wetter, Anlass, No-Go-Farben)
// - Prüfen, ob ein KI-Vorschlag vollständig ist
// - Teil austauschen
// - Ersatz-Vorschläge, wenn die KI nicht verfügbar ist oder das Limit erreicht ist

import type { Kategorie, Kleidungsstueck, OutfitTeil, OutfitVorschlag, Profil, Slot } from "@/lib/typen";
import { ALLGEMEINE_ART, ARTEN, artImNamen, ersteArtImText, findeArt } from "@/lib/arten";

// "bluse" und "blazer" sind schon genaue Arten, auch wenn sie allein in ihrer Kategorie stehen
const ALLGEMEINE_ARTEN = new Set(Object.values(ALLGEMEINE_ART).filter((a) => a !== "bluse" && a !== "blazer"));
import { heuteIso, tageZwischen } from "@/lib/datum";
import { ANLASS_STILE, ANLASS_UNPASSENDE_STILE } from "@/lib/stile";
import {
  ANLASS_BEVORZUGT,
  ANLASS_DRINNEN,
  ANLASS_WOERTER_BEVORZUGT,
  DENIM_ARTEN,
  NEUTRALE_FARBEN,
  STIL_SCHUHE,
  artErlaubt,
  farbregelFuer,
  teilText,
  wortVerboten,
} from "@/lib/outfit/stilregeln";
import { ANLAESSE, KEIN_STIL, STILE, type Anlass, type Stil } from "@/lib/texte/de";

export type OutfitKontext = {
  anlass: string;
  /** Stil-Schlüssel aus STILE oder KEIN_STIL ("keine bestimmte Stilrichtung") */
  stil: string;
  temperatur: number;
  regen: boolean;
};

export const SLOT_FUER_KATEGORIE: Record<Kategorie, Slot> = {
  oberteile: "oberteil",
  blusen: "oberteil",
  hosen: "unterteil",
  roecke: "unterteil",
  kleider: "einteiler",
  blazer: "jacke",
  jacken_maentel: "jacke",
  schuhe: "schuhe",
  taschen: "tasche",
  accessoires: "accessoire",
};

/** Alle Kategorien, die obenrum bzw. als Jacke getragen werden */
const OBEN: Kategorie[] = ["oberteile", "blusen"];
const JACKEN: Kategorie[] = ["jacken_maentel", "blazer"];

/** Findet der Anlass drinnen statt (Party)? Dann ist das Wetter egal. */
export function drinnen(k: Pick<OutfitKontext, "anlass">) {
  return ANLASS_DRINNEN.includes(k.anlass as Anlass);
}

export function brauchtJacke(k: Pick<OutfitKontext, "temperatur" | "regen"> & Partial<Pick<OutfitKontext, "anlass">>) {
  if (k.anlass && drinnen({ anlass: k.anlass })) return false;
  return k.temperatur < 15 || k.regen;
}

/** Art eines Teils (aus der Art-Angabe oder notfalls aus dem Namen). */
function artVon(t: Pick<Kleidungsstueck, "subcategory" | "name" | "category"> & { description?: string | null }) {
  const art = findeArt(t.subcategory);
  // Allgemeine Art ("Hose", "Oberteil"): lieber im Namen und in der Beschreibung nachsehen
  // (z. B. "Sporthose" → Jogginghose)
  if (!art || ALLGEMEINE_ARTEN.has(art)) {
    // Nur Arten der gewählten Kategorie zählen: Eine Jacke mit dem alten Namen "T-Shirt in Braun" bleibt eine Jacke.
    const imNamen = artImNamen(t.name);
    if (imNamen && ARTEN[imNamen].kategorie === t.category && !ALLGEMEINE_ARTEN.has(imNamen)) return imNamen;
    return ersteArtImText(t.description, t.category) ?? art ?? ersteArtImText(t.name, t.category);
  }
  return art;
}

/** Harte Anlass-Regel für die Art des Teils (z. B. Sport: nur Sneaker/Sportschuhe). Wird nie gelockert. */
export function artPasstZumAnlass(
  t: Pick<Kleidungsstueck, "subcategory" | "name" | "category"> & { material?: string; description?: string | null },
  anlass: string,
) {
  return artErlaubt(artVon(t), t.category, anlass) && !wortVerboten(teilText(t), anlass);
}

/** Welche Wärmegrade (1–5) passen zur Temperatur? */
export function waermeBereich(temperatur: number): [number, number] {
  if (temperatur >= 25) return [1, 2];
  if (temperatur >= 18) return [1, 3];
  if (temperatur >= 12) return [2, 4];
  if (temperatur >= 5) return [2, 5];
  return [3, 5];
}

function passtZumWetter(t: Kleidungsstueck, k: OutfitKontext) {
  if (t.category === "taschen" || t.category === "accessoires") return true;
  if (drinnen(k)) return true; // Party: drinnen, Wetter egal
  const [min, max] = waermeBereich(k.temperatur);
  // Jacken dürfen wärmer sein, Oberteile werden notfalls geschichtet
  const obergrenze = JACKEN.includes(t.category) ? 5 : max;
  return t.warmth >= min - (JACKEN.includes(t.category) ? 0 : 1) && t.warmth <= obergrenze;
}

function passtZumAnlass(t: Kleidungsstueck, anlass: string) {
  if (t.occasions.length > 0 && !t.occasions.includes(anlass)) return false;
  const a = anlass as Anlass;
  // Art passt nicht zum Anlass (z. B. Pumps zum Sport)
  if (!artPasstZumAnlass(t, anlass)) return false;
  // Teil hat NUR Stile, die nicht zum Anlass passen (z. B. nur "elegant" beim Sport)
  const schlecht = ANLASS_UNPASSENDE_STILE[a];
  if (schlecht && t.styles.length > 0 && t.styles.every((s) => schlecht.includes(s as Stil))) return false;
  return true;
}

function istNoGo(t: Kleidungsstueck, profil?: Pick<Profil, "disliked_colors"> | null) {
  const haupt = t.colors[0];
  return !!haupt && !!profil?.disliked_colors?.includes(haupt);
}

export function zaehleFortschritt(teile: Pick<Kleidungsstueck, "category">[]) {
  const oberteile = teile.filter((t) => OBEN.includes(t.category)).length;
  const unterteile = teile.filter((t) => t.category === "hosen" || t.category === "roecke").length;
  const schuhe = teile.filter((t) => t.category === "schuhe").length;
  const kleider = teile.filter((t) => t.category === "kleider").length;
  return {
    oberteile,
    unterteile,
    schuhe,
    kleider,
    ziel: { oberteile: 5, unterteile: 5, schuhe: 2 },
    erreicht: oberteile >= 5 && unterteile >= 5 && schuhe >= 2,
  };
}

/** Mindestens ein vollständiges Outfit muss möglich sein. */
export function outfitMoeglich(teile: Pick<Kleidungsstueck, "category">[]) {
  const f = zaehleFortschritt(teile);
  return f.schuhe >= 1 && ((f.oberteile >= 1 && f.unterteile >= 1) || f.kleider >= 1);
}

/**
 * Vorfiltern per Regel: sortiert aus, was nicht zu Wetter, Anlass oder No-Go-Farben passt.
 * Gelockert wird nur, wenn sonst kein vollständiges Outfit möglich wäre (z. B. keine passenden
 * Schuhe), nicht schon dann, wenn eine Kategorie leer ist. Sonst käme z. B. beim Sport ein Rock
 * nur deshalb wieder in die Auswahl, weil es keinen Sport-Rock gibt.
 */
export function vorfiltern(
  teile: Kleidungsstueck[],
  k: OutfitKontext,
  profil?: Pick<Profil, "disliked_colors"> | null,
): Kleidungsstueck[] {
  // Harte Anlass-Regeln (Art des Teils) gelten immer, auch beim Lockern
  const erlaubt = teile.filter((t) => artPasstZumAnlass(t, k.anlass));
  const ohneNoGo = erlaubt.filter((t) => !istNoGo(t, profil));
  const basis = ohneNoGo.length ? ohneNoGo : erlaubt;
  const streng = basis.filter((t) => passtZumWetter(t, k) && passtZumAnlass(t, k.anlass));
  const gelockert = (kats: Kategorie[]) => {
    const inKat = basis.filter((t) => kats.includes(t.category));
    const nurWetter = inKat.filter((t) => passtZumWetter(t, k));
    return nurWetter.length ? nurWetter : inKat;
  };
  const ergebnis = [...streng];
  const hat = (...kats: Kategorie[]) => streng.some((t) => kats.includes(t.category));
  // Kleidung am Körper: gibt es streng gefiltert weder Oberteil + Unterteil noch ein Kleid, lockern
  const koerperOk = (hat(...OBEN) && (hat("hosen") || hat("roecke"))) || hat("kleider");
  if (!koerperOk) {
    for (const kats of [OBEN, ["hosen"], ["roecke"], ["kleider"]] as Kategorie[][]) if (!hat(...kats)) ergebnis.push(...gelockert(kats));
  }
  if (!hat("schuhe")) ergebnis.push(...gelockert(["schuhe"]));
  if (brauchtJacke(k) && !hat(...JACKEN)) ergebnis.push(...gelockert(JACKEN));
  return ergebnis;
}

/**
 * Was fehlt im Schrank für diesen Anlass? (z. B. "passende Schuhe" beim Sport)
 * Gibt null zurück, wenn ein vollständiges Outfit möglich ist.
 */
export function wasFehlt(teile: Kleidungsstueck[], k: OutfitKontext, profil?: Pick<Profil, "disliked_colors"> | null): string | null {
  const pool = vorfiltern(teile, k, profil);
  const hat = (...kats: Kategorie[]) => pool.some((t) => kats.includes(t.category));
  const fehlt: string[] = [];
  if (!((hat(...OBEN) && (hat("hosen") || hat("roecke"))) || hat("kleider"))) {
    if (!hat("kleider") && !hat(...OBEN)) fehlt.push("Oberteile");
    if (!hat("kleider") && !hat("hosen") && !hat("roecke")) fehlt.push("Hosen oder Röcke");
    if (!fehlt.length) fehlt.push("Kleidung");
  }
  if (!hat("schuhe")) fehlt.push("Schuhe");
  return fehlt.length ? fehlt.join(" und ") : null;
}

export function punkte(t: Kleidungsstueck, k: OutfitKontext, profil?: Pick<Profil, "favorite_colors" | "preferred_styles"> | null) {
  let p = 0;
  const ohneStil = k.stil === KEIN_STIL;
  if (!ohneStil && t.styles.includes(k.stil)) p += 3;
  // Ohne Stilvorgabe: Teile, deren Stile typisch für den Anlass sind, nach vorn
  if (ohneStil && t.styles.some((s) => ANLASS_STILE[k.anlass as Anlass]?.includes(s as Stil))) p += 2;
  if (profil?.preferred_styles?.some((s) => t.styles.includes(s))) p += 1;
  if (t.colors.some((c) => profil?.favorite_colors?.includes(c))) p += 1;
  if (t.is_favorite) p += 0.5;
  // Lange nicht getragen: nach vorn. Gestern oder heute getragen: nach hinten.
  if (!t.last_worn_on) p += 0.3;
  else {
    const tage = tageZwischen(t.last_worn_on, heuteIso());
    if (tage <= 1) p -= 1.5;
    else if (tage >= 14) p += 0.5;
  }
  if (k.regen && t.rain_ok && !drinnen(k)) p += 1;
  // Arten und Materialien, die besonders gut zum Anlass passen (z. B. Glitzertop bei Party)
  const art = artVon(t);
  if (art && ANLASS_BEVORZUGT[k.anlass as Anlass]?.includes(art)) p += 1.5;
  const text = teilText(t);
  if (ANLASS_WOERTER_BEVORZUGT[k.anlass as Anlass]?.some((w) => text.includes(w))) p += 1;
  // Farben, die zum Stil (oder ohne Stil: zum Anlass) passen
  const palette = farbregelFuer(k.stil, k.anlass).palette;
  if (t.colors[0] && palette.includes(t.colors[0])) p += 1;
  // Schuhe, die zum Stil passen (innerhalb der vom Anlass erlaubten)
  if (t.category === "schuhe" && !ohneStil) {
    const s = STIL_SCHUHE[k.stil as Stil];
    if (art && s?.gut.includes(art)) p += 2;
    if (art && s?.schlecht.includes(art)) p -= 3;
  }
  return p;
}

/**
 * Teile-Liste für die KI (höchstens `max`, Kostenbremse): je Kategorie die passendsten Teile,
 * abwechselnd aus allen Kategorien, damit z. B. Schuhe nie ganz wegfallen.
 */
export function poolFuerKi(
  teile: Kleidungsstueck[],
  k: OutfitKontext,
  profil?: Pick<Profil, "disliked_colors" | "favorite_colors" | "preferred_styles"> | null,
  max = 60,
): Kleidungsstueck[] {
  const gefiltert = vorfiltern(teile, k, profil);
  if (gefiltert.length <= max) return gefiltert;
  const jeKategorie = new Map<Kategorie, Kleidungsstueck[]>();
  for (const t of gefiltert) jeKategorie.set(t.category, [...(jeKategorie.get(t.category) ?? []), t]);
  const listen = [...jeKategorie.values()].map((l) => l.sort((a, b) => punkte(b, k, profil) - punkte(a, k, profil)));
  const ergebnis: Kleidungsstueck[] = [];
  for (let i = 0; ergebnis.length < max; i++) {
    let neu = false;
    for (const l of listen) {
      if (l[i] && ergebnis.length < max) {
        ergebnis.push(l[i]);
        neu = true;
      }
    }
    if (!neu) break;
  }
  return ergebnis;
}

/**
 * Passen die Teile vom Stil her zusammen? Jedes Teil mit Stil-Angaben muss mindestens einen Stil
 * mit einem anderen Teil gemeinsam haben (verhindert z. B. Leggings mit Pumps).
 */
export function stilStimmig(teile: Pick<Kleidungsstueck, "styles">[]) {
  const mitStil = teile.filter((t) => t.styles.length > 0);
  if (mitStil.length < 2) return true;
  return mitStil.every((t, i) => mitStil.some((u, j) => i !== j && u.styles.some((s) => t.styles.includes(s))));
}

/** Passen die Farben grob zusammen? Höchstens zwei auffällige Farben pro Outfit. */
export function farbenHarmonisch(teile: Pick<Kleidungsstueck, "colors">[]) {
  const auffaellig = new Set<string>();
  for (const t of teile) {
    const c = t.colors[0];
    if (c && !NEUTRALE_FARBEN.has(c) && c !== "hellblau") auffaellig.add(c);
  }
  return auffaellig.size <= 2;
}

type FarbTeil = Pick<Kleidungsstueck, "colors" | "pattern" | "subcategory" | "name" | "category">;

/** Farben und Muster eines Outfits zählen (Tasche und Accessoires zählen nicht). Denim zählt als neutral. */
export function farbZaehlung(teile: FarbTeil[]) {
  const farben = new Set<string>();
  const akzente = new Set<string>();
  let muster = 0;
  for (const t of teile) {
    if (t.category === "taschen" || t.category === "accessoires") continue;
    if (t.pattern && t.pattern !== "uni") muster++;
    const art = artVon(t);
    if (art && DENIM_ARTEN.has(art)) continue;
    const c = t.colors[0];
    if (!c) continue;
    farben.add(c);
    if (!NEUTRALE_FARBEN.has(c)) akzente.add(c);
  }
  return { farben: farben.size, akzente: akzente.size, muster };
}

/**
 * Halten Farben und Muster die Regel ein? Mit Stil gilt die Farbregel des Stils, ohne Stil die des Anlasses.
 * `toleranz` erlaubt so viele Überschreitungen je Wert (für die Prüfung von KI-Outfits: nur klare Verstöße).
 */
export function farbregelOk(teile: FarbTeil[], k: Pick<OutfitKontext, "stil" | "anlass">, toleranz = 0, nullStreng = false) {
  const r = farbregelFuer(k.stil, k.anlass);
  const z = farbZaehlung(teile);
  // nullStreng: "keine" (z. B. Minimalistisch: keine kräftigen Farben, keine Muster) gilt ohne Toleranz
  const grenze = (wert: number) => (nullStreng && wert === 0 ? 0 : wert + toleranz);
  return z.akzente <= grenze(r.akzente) && z.farben <= r.farben + toleranz && z.muster <= grenze(r.muster);
}

/**
 * Prüfen per Regel: existieren alle Teile, ist das Outfit vollständig?
 * Fehlt bei Kälte/Regen die Jacke, wird die passendste ergänzt.
 * Gibt null zurück, wenn das Outfit nicht zu retten ist.
 */
export function pruefeOutfit(
  vorschlag: OutfitVorschlag,
  alleTeile: Kleidungsstueck[],
  k: OutfitKontext,
): OutfitVorschlag | null {
  const nachId = new Map(alleTeile.map((t) => [t.id, t]));
  const teile: OutfitTeil[] = [];
  const belegteSlots = new Set<Slot>();
  for (const t of vorschlag.teile) {
    const teil = nachId.get(t.item_id);
    if (!teil) continue; // erfundenes Teil: weglassen
    const slot = SLOT_FUER_KATEGORIE[teil.category]; // Slot immer aus der echten Kategorie
    if (belegteSlots.has(slot) && slot !== "accessoire") continue;
    belegteSlots.add(slot);
    teile.push({ item_id: teil.id, slot });
  }
  const hatKoerper = belegteSlots.has("einteiler") || (belegteSlots.has("oberteil") && belegteSlots.has("unterteil"));
  if (!hatKoerper || !belegteSlots.has("schuhe")) return null;
  if (belegteSlots.has("einteiler")) {
    // Kleid + Oberteil/Unterteil gleichzeitig ist meist nicht gemeint
    for (let i = teile.length - 1; i >= 0; i--) if (teile[i].slot === "unterteil") teile.splice(i, 1);
  }
  // Drinnen (Party): keine Jacke im Outfit, auch wenn die KI eine vorschlägt
  if (drinnen(k)) for (let i = teile.length - 1; i >= 0; i--) if (teile[i].slot === "jacke") teile.splice(i, 1);
  if (brauchtJacke(k) && !belegteSlots.has("jacke")) {
    const jacken = alleTeile
      .filter((t) => JACKEN.includes(t.category) && artPasstZumAnlass(t, k.anlass))
      // Erst Regen, dann passend zu Stil und Anlass (z. B. Mantel statt Daunenjacke bei Elegant), dann Wärme
      .sort((a, b) => (k.regen ? Number(b.rain_ok) - Number(a.rain_ok) : 0) || punkte(b, k) - punkte(a, k) || b.warmth - a.warmth);
    if (jacken[0]) teile.push({ item_id: jacken[0].id, slot: "jacke" });
  }
  return { ...vorschlag, teile };
}

/** Einfacher Zufallsgenerator mit Startwert, damit "Neu generieren" andere Ergebnisse liefert. */
function zufall(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** Ersatz-Vorschläge ganz ohne KI. */
export function regelVorschlaege(
  teile: Kleidungsstueck[],
  k: OutfitKontext,
  profil?: Pick<Profil, "disliked_colors" | "favorite_colors" | "preferred_styles"> | null,
  anzahl = 3,
  seed = Date.now(),
  pflichtId?: string | null,
  bisher: OutfitTeil[][] = [],
): OutfitVorschlag[] {
  const rnd = zufall(seed);
  const verlauf = verlaufSchluessel(bisher);
  const pool = vorfiltern(teile, k, profil);
  const pflicht = pflichtId ? teile.find((t) => t.id === pflichtId) : undefined;
  if (pflicht && !pool.includes(pflicht)) pool.push(pflicht);
  // Mit Stil: nur Teile dieses Stils. Ohne Stil: Teile, deren Stile zum Anlass passen.
  // Gibt es in einer Kategorie keine solchen Teile, sind alle erlaubt.
  const anlassStile: string[] = ANLASS_STILE[k.anlass as Anlass] ?? [];
  const passtStil = (t: Kleidungsstueck) =>
    t.styles.length === 0 || (k.stil === KEIN_STIL ? t.styles.some((s) => anlassStile.includes(s)) : t.styles.includes(k.stil));
  const sortiert = (kats: Kategorie[], nurPassend = false) => {
    const alle = pool
      .filter((t) => kats.includes(t.category))
      .map((t) => ({ t, p: punkte(t, k, profil) + rnd() * 2.5 }))
      .sort((a, b) => b.p - a.p)
      .map((x) => x.t);
    const passend = alle.filter(passtStil);
    return passend.length || nurPassend ? passend : alle;
  };

  const oberteile = sortiert(OBEN);
  const unterteile = sortiert(["hosen", "roecke"]);
  // Kleider nur, wenn sie zum Stil/Anlass passen, sofern es passende Oberteile und Unterteile gibt
  // (sonst landet z. B. ein Blumenkleid in einem Business-Outfit)
  const koerperPassend = oberteile.some(passtStil) && unterteile.some(passtStil);
  const kleider = sortiert(["kleider"], koerperPassend);
  const schuhe = sortiert(["schuhe"]);
  const taschen = sortiert(["taschen"]);

  const genutzt = new Set<string>();
  const stilName = k.stil === KEIN_STIL ? null : (STILE[k.stil as keyof typeof STILE] ?? k.stil);
  const anlassName = ANLAESSE[k.anlass as keyof typeof ANLAESSE] ?? k.anlass;

  const kandidaten: OutfitVorschlag[] = [];
  const maxVersuche = bisher.length ? 80 : 30;
  for (let versuch = 0; versuch < maxVersuche && waehleNeue(kandidaten, verlauf, anzahl, pflichtId).length < anzahl; versuch++) {
    // Erst noch nicht genutzte Teile, danach zufällig (sonst entstehen immer dieselben Paare)
    const nimm = (liste: Kleidungsstueck[]) => liste.find((t) => !genutzt.has(t.id)) ?? liste[Math.floor(rnd() * liste.length)];
    const pflichtSlot = pflicht ? SLOT_FUER_KATEGORIE[pflicht.category] : null;
    const mitKleid =
      pflichtSlot === "einteiler" ||
      (pflichtSlot !== "oberteil" &&
        pflichtSlot !== "unterteil" &&
        kleider.length > 0 &&
        (oberteile.length === 0 || unterteile.length === 0 || rnd() < 0.3));
    const koerper: Kleidungsstueck[] = mitKleid
      ? [nimm(kleider)].filter(Boolean)
      : [nimm(oberteile), nimm(unterteile)].filter(Boolean);
    const schuh = nimm(schuhe);
    if (!schuh || koerper.length === 0) break;
    const auswahl = [...koerper, schuh];
    if (taschen.length && rnd() < 0.5) auswahl.push(taschen[Math.floor(rnd() * taschen.length)]);
    if ((!farbregelOk(auswahl, k) || !stilStimmig([...koerper, schuh])) && versuch < maxVersuche * 0.75) {
      koerper.forEach((t) => genutzt.add(t.id));
      continue;
    }
    const nr = kandidaten.length;
    const roh: OutfitVorschlag = {
      name: stilName ? `${["Look", "Variante", "Idee"][nr % 3]}: ${stilName} für ${anlassName}` : `${["Look", "Variante", "Idee"][nr % 3]} für ${anlassName}`,
      reasoning: `Zusammengestellt nach festen Regeln: passt ${drinnen(k) ? "für drinnen" : `zu ${k.temperatur} °C${k.regen ? " und Regen" : ""}`}${stilName ? ` und zum Stil ${stilName}` : ` und zum Anlass ${anlassName}`}.`,
      teile: auswahl.map((t) => ({ item_id: t.id, slot: SLOT_FUER_KATEGORIE[t.category] })),
    };
    const geprueft = pruefeOutfit(pflicht ? mitPflichtteil(roh, pflicht) : roh, teile, k);
    if (geprueft) kandidaten.push(geprueft);
    auswahl.forEach((t) => genutzt.add(t.id));
    if (genutzt.size >= pool.length) genutzt.clear();
  }
  return waehleNeue(kandidaten, verlauf, anzahl, pflichtId);
}

/** Setzt ein bestimmtes Teil ins Outfit (ersetzt das Teil in derselben Rolle). */
export function mitPflichtteil(outfit: OutfitVorschlag, pflicht: Kleidungsstueck): OutfitVorschlag {
  if (outfit.teile.some((t) => t.item_id === pflicht.id)) return outfit;
  const slot = SLOT_FUER_KATEGORIE[pflicht.category];
  let teile = outfit.teile.filter((t) => t.slot !== slot);
  if (slot === "einteiler") teile = teile.filter((t) => t.slot !== "oberteil" && t.slot !== "unterteil");
  if (slot === "oberteil" || slot === "unterteil") teile = teile.filter((t) => t.slot !== "einteiler");
  return { ...outfit, teile: [...teile, { item_id: pflicht.id, slot }] };
}

/** Alternativen für ein Teil im Outfit: gleiche Rolle, passend zu Wetter und Anlass, ohne KI. */
export function alternativen(
  teilId: string,
  outfit: OutfitVorschlag,
  alleTeile: Kleidungsstueck[],
  k: OutfitKontext,
  profil?: Pick<Profil, "disliked_colors" | "favorite_colors" | "preferred_styles"> | null,
): Kleidungsstueck[] {
  const aktuell = alleTeile.find((t) => t.id === teilId);
  if (!aktuell) return [];
  const slot = SLOT_FUER_KATEGORIE[aktuell.category];
  const imOutfit = new Set(outfit.teile.map((t) => t.item_id));
  const rest = outfit.teile
    .filter((t) => t.item_id !== teilId)
    .map((t) => alleTeile.find((x) => x.id === t.item_id))
    .filter((x): x is Kleidungsstueck => !!x);
  return vorfiltern(alleTeile, k, profil)
    .filter((t) => SLOT_FUER_KATEGORIE[t.category] === slot && !imOutfit.has(t.id))
    .map((t) => ({ t, p: punkte(t, k, profil) + (farbregelOk([...rest, t], k) ? 2 : 0) }))
    .sort((a, b) => b.p - a.p)
    .map((x) => x.t);
}

export function tausche(outfit: OutfitVorschlag, altId: string, neu: Kleidungsstueck): OutfitVorschlag {
  return {
    ...outfit,
    teile: outfit.teile.map((t) => (t.item_id === altId ? { item_id: neu.id, slot: SLOT_FUER_KATEGORIE[neu.category] } : t)),
  };
}

// ---------------------------------------------------------------------------
// Wiederholungen erkennen
// ---------------------------------------------------------------------------

/** Kern eines Outfits: Oberteil, Unterteil bzw. Kleid und Schuhe. Jacke, Tasche und Schmuck zählen nicht. */
const KERN_SLOTS = new Set<Slot>(["oberteil", "unterteil", "einteiler", "schuhe"]);
const KOERPER_SLOTS = new Set<Slot>(["oberteil", "unterteil", "einteiler"]);

/** Schlüssel für "gleiches Outfit": gleicher Kern (Oberteil + Unterteil/Kleid + Schuhe). */
export function kernSchluessel(teile: OutfitTeil[]) {
  return teile.filter((t) => KERN_SLOTS.has(t.slot)).map((t) => t.item_id).sort().join("+");
}

/** Schlüssel für "sehr ähnlich": gleiche Kleidung am Körper, nur Schuhe/Jacke/Tasche anders. */
export function koerperSchluessel(teile: OutfitTeil[]) {
  return teile.filter((t) => KOERPER_SLOTS.has(t.slot)).map((t) => t.item_id).sort().join("+");
}

/** Bisherige Outfits (Liste von Teil-Listen) als schnell prüfbare Schlüssel. */
export function verlaufSchluessel(bisher: OutfitTeil[][]) {
  return {
    kern: new Set(bisher.map(kernSchluessel).filter(Boolean)),
    koerper: new Set(bisher.map(koerperSchluessel).filter(Boolean)),
  };
}

/**
 * Wählt bis zu `anzahl` Outfits aus den Kandidaten:
 * - gleiche Outfits wie früher (gleicher Kern) fliegen immer raus,
 * - innerhalb der Antwort hat jedes Outfit andere Kleidung am Körper,
 * - Outfits mit ganz neuer Kleidung am Körper kommen zuerst, "sehr ähnliche" nur als Reserve.
 */
export function waehleNeue(
  kandidaten: OutfitVorschlag[],
  verlauf: ReturnType<typeof verlaufSchluessel>,
  anzahl = 3,
  pflichtId?: string | null,
): OutfitVorschlag[] {
  const kerne = new Set(verlauf.kern);
  const koerperJetzt = new Set<string>();
  const neu: OutfitVorschlag[] = [];
  const aehnlich: OutfitVorschlag[] = [];
  for (const k of kandidaten) {
    const kern = kernSchluessel(k.teile);
    // Das Pflichtteil ("Mit: …") ist in jedem Outfit, es zählt für die Abwechslung innerhalb der Antwort nicht
    const koerper = koerperSchluessel(k.teile.filter((t) => t.item_id !== pflichtId)) || kern;
    if (!kern || kerne.has(kern) || koerperJetzt.has(koerper)) continue;
    kerne.add(kern);
    koerperJetzt.add(koerper);
    (verlauf.koerper.has(koerper) ? aehnlich : neu).push(k);
  }
  return [...neu, ...aehnlich].slice(0, anzahl);
}
