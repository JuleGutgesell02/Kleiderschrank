// Feste Regeln für Outfits. Diese Logik kostet keine KI-Aufrufe:
// - Vorfiltern (Wetter, Anlass, No-Go-Farben)
// - Prüfen, ob ein KI-Vorschlag vollständig ist
// - Teil austauschen
// - Ersatz-Vorschläge, wenn die KI nicht verfügbar ist oder das Limit erreicht ist

import type { Kategorie, Kleidungsstueck, OutfitTeil, OutfitVorschlag, Profil, Slot } from "@/lib/typen";
import { ANLAESSE, STILE } from "@/lib/texte/de";

export type OutfitKontext = {
  anlass: string;
  stil: string;
  temperatur: number;
  regen: boolean;
};

export const SLOT_FUER_KATEGORIE: Record<Kategorie, Slot> = {
  oberteile: "oberteil",
  hosen: "unterteil",
  roecke: "unterteil",
  kleider: "einteiler",
  jacken_maentel: "jacke",
  schuhe: "schuhe",
  taschen: "tasche",
  accessoires: "accessoire",
};

const NEUTRAL = new Set(["schwarz", "weiss", "creme", "beige", "grau", "dunkelblau", "braun", "hellblau"]);

export function brauchtJacke(k: Pick<OutfitKontext, "temperatur" | "regen">) {
  return k.temperatur < 15 || k.regen;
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
  const [min, max] = waermeBereich(k.temperatur);
  // Jacken dürfen wärmer sein, Oberteile werden notfalls geschichtet
  const obergrenze = t.category === "jacken_maentel" ? 5 : max;
  return t.warmth >= min - (t.category === "jacken_maentel" ? 0 : 1) && t.warmth <= obergrenze;
}

function passtZumAnlass(t: Kleidungsstueck, anlass: string) {
  return t.occasions.length === 0 || t.occasions.includes(anlass);
}

function istNoGo(t: Kleidungsstueck, profil?: Pick<Profil, "disliked_colors"> | null) {
  const haupt = t.colors[0];
  return !!haupt && !!profil?.disliked_colors?.includes(haupt);
}

export function zaehleFortschritt(teile: Pick<Kleidungsstueck, "category">[]) {
  const oberteile = teile.filter((t) => t.category === "oberteile").length;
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
 * Bleibt für eine Kategorie nichts übrig, werden die Regeln für diese Kategorie gelockert.
 */
export function vorfiltern(
  teile: Kleidungsstueck[],
  k: OutfitKontext,
  profil?: Pick<Profil, "disliked_colors"> | null,
): Kleidungsstueck[] {
  const ohneNoGo = teile.filter((t) => !istNoGo(t, profil));
  const basis = ohneNoGo.length ? ohneNoGo : teile;
  const streng = basis.filter((t) => passtZumWetter(t, k) && passtZumAnlass(t, k.anlass));
  const ergebnis: Kleidungsstueck[] = [];
  const kategorien = new Set(basis.map((t) => t.category));
  for (const kat of kategorien) {
    const s = streng.filter((t) => t.category === kat);
    if (s.length) {
      ergebnis.push(...s);
      continue;
    }
    const nurWetter = basis.filter((t) => t.category === kat && passtZumWetter(t, k));
    ergebnis.push(...(nurWetter.length ? nurWetter : basis.filter((t) => t.category === kat)));
  }
  return ergebnis;
}

function punkte(t: Kleidungsstueck, k: OutfitKontext, profil?: Pick<Profil, "favorite_colors" | "preferred_styles"> | null) {
  let p = 0;
  if (t.styles.includes(k.stil)) p += 3;
  if (profil?.preferred_styles?.some((s) => t.styles.includes(s))) p += 1;
  if (t.colors.some((c) => profil?.favorite_colors?.includes(c))) p += 1;
  if (t.is_favorite) p += 0.5;
  if (k.regen && t.rain_ok) p += 1;
  return p;
}

/** Passen die Farben zusammen? Höchstens zwei auffällige Farben pro Outfit. */
export function farbenHarmonisch(teile: Pick<Kleidungsstueck, "colors">[]) {
  const auffaellig = new Set<string>();
  for (const t of teile) {
    const c = t.colors[0];
    if (c && !NEUTRAL.has(c)) auffaellig.add(c);
  }
  return auffaellig.size <= 2;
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
  if (brauchtJacke(k) && !belegteSlots.has("jacke")) {
    const jacken = alleTeile
      .filter((t) => t.category === "jacken_maentel")
      .sort((a, b) => (k.regen ? Number(b.rain_ok) - Number(a.rain_ok) : 0) || b.warmth - a.warmth);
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
): OutfitVorschlag[] {
  const rnd = zufall(seed);
  const pool = vorfiltern(teile, k, profil);
  const pflicht = pflichtId ? teile.find((t) => t.id === pflichtId) : undefined;
  if (pflicht && !pool.includes(pflicht)) pool.push(pflicht);
  const sortiert = (kats: Kategorie[]) =>
    pool
      .filter((t) => kats.includes(t.category))
      .map((t) => ({ t, p: punkte(t, k, profil) + rnd() * 2.5 }))
      .sort((a, b) => b.p - a.p)
      .map((x) => x.t);

  const oberteile = sortiert(["oberteile"]);
  const unterteile = sortiert(["hosen", "roecke"]);
  const kleider = sortiert(["kleider"]);
  const schuhe = sortiert(["schuhe"]);
  const taschen = sortiert(["taschen"]);

  const ergebnis: OutfitVorschlag[] = [];
  const genutzt = new Set<string>();
  const stilName = STILE[k.stil as keyof typeof STILE] ?? k.stil;
  const anlassName = ANLAESSE[k.anlass as keyof typeof ANLAESSE] ?? k.anlass;

  for (let versuch = 0; versuch < 30 && ergebnis.length < anzahl; versuch++) {
    const nimm = (liste: Kleidungsstueck[]) => liste.find((t) => !genutzt.has(t.id)) ?? liste[versuch % Math.max(1, liste.length)];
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
    if (!farbenHarmonisch(auswahl) && versuch < 20) {
      koerper.forEach((t) => genutzt.add(t.id));
      continue;
    }
    const roh: OutfitVorschlag = {
      name: `${["Look", "Variante", "Idee"][ergebnis.length % 3]} ${ergebnis.length + 1}: ${stilName} für ${anlassName}`,
      reasoning: `Zusammengestellt nach festen Regeln: passt zu ${k.temperatur} °C${k.regen ? " und Regen" : ""} und zum Stil ${stilName}.`,
      teile: auswahl.map((t) => ({ item_id: t.id, slot: SLOT_FUER_KATEGORIE[t.category] })),
    };
    const geprueft = pruefeOutfit(pflicht ? mitPflichtteil(roh, pflicht) : roh, teile, k);
    if (geprueft) {
      const schluessel = geprueft.teile.map((x) => x.item_id).sort().join(",");
      const doppelt = ergebnis.some((e) => e.teile.map((x) => x.item_id).sort().join(",") === schluessel);
      if (!doppelt) ergebnis.push(geprueft);
    }
    auswahl.forEach((t) => genutzt.add(t.id));
    if (genutzt.size >= pool.length) genutzt.clear();
  }
  return ergebnis;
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
    .map((t) => ({ t, p: punkte(t, k, profil) + (farbenHarmonisch([...rest, t]) ? 2 : 0) }))
    .sort((a, b) => b.p - a.p)
    .map((x) => x.t);
}

export function tausche(outfit: OutfitVorschlag, altId: string, neu: Kleidungsstueck): OutfitVorschlag {
  return {
    ...outfit,
    teile: outfit.teile.map((t) => (t.item_id === altId ? { item_id: neu.id, slot: SLOT_FUER_KATEGORIE[neu.category] } : t)),
  };
}
