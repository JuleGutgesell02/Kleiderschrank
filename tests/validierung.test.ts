import { describe, expect, it } from "vitest";
import { bereinigeMerkmale, bereinigeOutfits, jsonAusText } from "@/lib/ai/validierung";

describe("KI-Antworten bereinigen", () => {
  it("liest JSON auch aus Code-Blöcken", () => {
    expect(jsonAusText('Hier:\n```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(() => jsonAusText("keine Ahnung")).toThrow();
  });
  it("übernimmt nur erlaubte Werte und begrenzt Zahlen", () => {
    const m = bereinigeMerkmale({
      name: "Helle Jeans",
      category: "Hose",
      colors: ["Hellblau", "Neonpink", "weiß"],
      pattern: "Gestreift",
      styles: ["Casual", "irgendwas"],
      seasons: ["Frühling", "sommer"],
      occasions: ["party"],
      warmth: 9,
      rain_ok: "true",
      confidence: 1.7,
    });
    expect(m).toMatchObject({
      category: "hosen",
      colors: ["hellblau", "weiss"],
      pattern: "gestreift",
      styles: ["casual"],
      seasons: ["fruehling", "sommer"],
      occasions: [], // Anlass wählt die Person selbst
      warmth: 5,
      rain_ok: true,
      confidence: 1,
    });
  });
  it("übersetzt Kürzel zurück und ignoriert erfundene Teile", () => {
    const map = new Map([["t1", "uuid-1"], ["t2", "uuid-2"]]);
    const o = bereinigeOutfits(
      { outfits: [{ name: "A", begruendung: "weil", teile: [{ kuerzel: "t1", slot: "oberteil" }, { kuerzel: "t9", slot: "schuhe" }, { kuerzel: "t2", slot: "Schuhe" }] }] },
      map,
    );
    expect(o[0]).toEqual({ name: "A", reasoning: "weil", teile: [{ item_id: "uuid-1", slot: "oberteil" }, { item_id: "uuid-2", slot: "schuhe" }] });
  });
});
