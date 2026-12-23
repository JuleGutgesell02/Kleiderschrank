import { describe, expect, it } from "vitest";
import { teil } from "./hilfen";
import { bereinigeMerkmale } from "@/lib/ai/validierung";
import { promptOutfit } from "@/lib/ai/prompts";
import { bereinigeText, bereinigeUrl } from "@/lib/fehlerlog";
import { feedbackAlsOutfits } from "@/lib/outfit/feedback";
import { punkte, regelVorschlaege, type OutfitKontext } from "@/lib/outfit/regeln";
import { heuteIso, tageZwischen } from "@/lib/datum";
import { ANLAESSE, KEIN_STIL } from "@/lib/texte/de";
import { ANLASS_HINWEISE, ANLASS_STILE } from "@/lib/stile";

const basis = { colors: ["schwarz"], warmth: 3, confidence: 0.8 };
const vorTagen = (n: number) => {
  const d = new Date(heuteIso() + "T12:00:00");
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

describe("Passform und Länge", () => {
  it("werden übernommen, wenn sie zur Kategorie passen", () => {
    const m = bereinigeMerkmale({ ...basis, name: "Rock", category: "roecke", subcategory: "midirock", fit: "Locker", length: "lang" });
    expect(m.fit).toBe("locker");
    expect(m.length).toBe("lang");
  });
  it("Schuhe haben keine Passform und keine Länge", () => {
    const m = bereinigeMerkmale({ ...basis, name: "Sneaker", category: "schuhe", subcategory: "sneaker", fit: "eng", length: "kurz" });
    expect(m.fit).toBeNull();
    expect(m.length).toBeNull();
  });
  it("unbekannte Werte werden verworfen", () => {
    const m = bereinigeMerkmale({ ...basis, name: "Hose", category: "hosen", subcategory: "jeans", fit: "riesig", length: "7/8" });
    expect(m.fit).toBeNull();
    expect(m.length).toBeNull();
  });
});

describe("Feedback 👍/👎", () => {
  const teile = [teil({ id: "a", category: "oberteile" }), teil({ id: "b", category: "hosen" }), teil({ id: "c", category: "schuhe" })];
  it("ordnet Teile ihren Rollen zu und trennt gut/schlecht", () => {
    const r = feedbackAlsOutfits(
      [
        { item_ids: ["a", "b", "c"], rating: 1 },
        { item_ids: ["a", "b"], rating: -1 },
      ],
      teile,
    );
    expect(r.gut).toEqual([
      [
        { item_id: "a", slot: "oberteil" },
        { item_id: "b", slot: "unterteil" },
        { item_id: "c", slot: "schuhe" },
      ],
    ]);
    expect(r.schlecht).toHaveLength(1);
  });
  it("ignoriert gelöschte Teile, Unsinn und zu kleine Reste", () => {
    const r = feedbackAlsOutfits([{ item_ids: ["a", "weg"], rating: 1 }, { rating: 1 }, null, { item_ids: ["a", "b"], rating: 5 }], teile);
    expect(r).toEqual({ gut: [], schlecht: [] });
    expect(feedbackAlsOutfits("kaputt", teile)).toEqual({ gut: [], schlecht: [] });
  });
  it("Prompt enthält gelobte und abgelehnte Kombinationen", () => {
    const p = promptOutfit({
      teileListe: "T1 | x",
      anlass: "alltag",
      stil: KEIN_STIL,
      wetter: "15 °C",
      profil: "",
      gefallen: ["T1 + T2"],
      nichtGefallen: ["T3 + T4"],
    });
    expect(p).toContain("T1 + T2");
    expect(p).toContain("T3 + T4");
  });
});

describe("Zuletzt getragen", () => {
  const k: OutfitKontext = { anlass: "alltag", stil: KEIN_STIL, temperatur: 18, regen: false };
  it("gestern Getragenes rutscht nach hinten, lange nicht Getragenes nach vorn", () => {
    const gestern = punkte(teil({ category: "oberteile", last_worn_on: vorTagen(1) }), k);
    const nie = punkte(teil({ category: "oberteile", last_worn_on: null }), k);
    const langeHer = punkte(teil({ category: "oberteile", last_worn_on: vorTagen(30) }), k);
    expect(gestern).toBeLessThan(nie);
    expect(nie).toBeLessThan(langeHer);
  });
  it("tageZwischen zählt Kalendertage", () => {
    expect(tageZwischen("2026-12-01", "2026-12-23")).toBe(22);
    expect(tageZwischen("2026-12-23", "2026-12-23")).toBe(0);
  });
});

describe("Neue Anlässe", () => {
  it("Alltag, Ausgehen und Festlich haben Stile und Hinweise", () => {
    for (const a of ["alltag", "ausgehen", "festlich"] as const) {
      expect(a in ANLAESSE).toBe(true);
      expect(ANLASS_STILE[a]?.length).toBeGreaterThan(0);
      expect(ANLASS_HINWEISE[a]).toBeTruthy();
    }
  });
  it("festlich: keine Sportsachen in Regel-Vorschlägen", () => {
    const teile = [
      teil({ id: "bl", category: "oberteile", styles: ["elegant"], subcategory: "bluse" }),
      teil({ id: "hd", category: "oberteile", styles: ["sportlich"], subcategory: "hoodie" }),
      teil({ id: "sh", category: "hosen", styles: ["elegant"], subcategory: "stoffhose" }),
      teil({ id: "jg", category: "hosen", styles: ["sportlich"], subcategory: "jogginghose" }),
      teil({ id: "pu", category: "schuhe", styles: ["elegant"], subcategory: "pumps" }),
    ];
    const v = regelVorschlaege(teile, { anlass: "festlich", stil: KEIN_STIL, temperatur: 18, regen: false }, null, 3);
    const ids = v.flatMap((o) => o.teile.map((t) => t.item_id));
    expect(ids).not.toContain("hd");
    expect(ids).not.toContain("jg");
  });
});

describe("Fehlerberichte", () => {
  it("entfernen E-Mails und Tokens", () => {
    const t = bereinigeText("Fehler bei anna@example.de mit eyJhbGciOi.eyJzdWIi.abc123 und " + "x".repeat(40), 1000);
    expect(t).not.toContain("anna@");
    expect(t).not.toContain("eyJ");
    expect(t).toContain("[email]");
    expect(bereinigeText("ab ".repeat(50), 10)).toHaveLength(10);
  });
  it("speichern Seiten ohne Suchparameter", () => {
    expect(bereinigeUrl("https://x.de/auth/callback?code=geheim&email=a@b.de")).toBe("/auth/callback");
    expect(bereinigeUrl("/schrank")).toBe("/schrank");
  });
});
