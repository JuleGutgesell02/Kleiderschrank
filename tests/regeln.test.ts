import { describe, expect, it } from "vitest";
import {
  alternativen,
  farbenHarmonisch,
  mitPflichtteil,
  outfitMoeglich,
  pruefeOutfit,
  regelVorschlaege,
  tausche,
  vorfiltern,
  zaehleFortschritt,
} from "@/lib/outfit/regeln";
import { schrank, teil } from "./hilfen";

const mild = { anlass: "uni", stil: "casual", temperatur: 18, regen: false };
const kalt = { anlass: "uni", stil: "casual", temperatur: 5, regen: true };

describe("Fortschritt 5/5/2", () => {
  it("zählt Ober-, Unterteile (Hosen + Röcke) und Schuhe", () => {
    const f = zaehleFortschritt(schrank());
    expect(f).toMatchObject({ oberteile: 3, unterteile: 3, schuhe: 2, kleider: 1, erreicht: false });
  });
  it("Outfit möglich mit Kleid + Schuhen", () => {
    expect(outfitMoeglich([teil({ category: "kleider" }), teil({ category: "schuhe" })])).toBe(true);
    expect(outfitMoeglich([teil({ category: "oberteile" }), teil({ category: "schuhe" })])).toBe(false);
  });
});

describe("Vorfiltern", () => {
  it("wirft No-Go-Farben raus", () => {
    const r = vorfiltern(schrank(), mild, { disliked_colors: ["rot"] });
    expect(r.find((t) => t.id === "o3")).toBeUndefined();
  });
  it("berücksichtigt den Anlass, lockert aber, wenn sonst nichts bleibt", () => {
    const r = vorfiltern(schrank(), { ...mild, anlass: "sport" }, null);
    // h2 ist nur für Arbeit markiert → raus; h1 ohne Anlass bleibt
    expect(r.some((t) => t.id === "h2")).toBe(false);
    expect(r.some((t) => t.id === "h1")).toBe(true);
  });
  it("bei Kälte keine sehr luftigen Teile, falls Alternativen da sind", () => {
    const r = vorfiltern([teil({ id: "a", category: "oberteile", warmth: 1 }), teil({ id: "b", category: "oberteile", warmth: 4 })], { ...kalt, temperatur: 0 }, null);
    expect(r.map((t) => t.id)).toEqual(["b"]);
  });
});

describe("Outfit prüfen", () => {
  const alle = schrank();
  it("verwirft erfundene Teile und unvollständige Outfits", () => {
    expect(pruefeOutfit({ name: "x", reasoning: "", teile: [{ item_id: "gibtsnicht", slot: "oberteil" }] }, alle, mild)).toBeNull();
    expect(pruefeOutfit({ name: "x", reasoning: "", teile: [{ item_id: "o1", slot: "oberteil" }, { item_id: "s1", slot: "schuhe" }] }, alle, mild)).toBeNull();
  });
  it("korrigiert falsche Slots anhand der echten Kategorie", () => {
    const o = pruefeOutfit(
      { name: "x", reasoning: "", teile: [{ item_id: "o1", slot: "schuhe" }, { item_id: "h1", slot: "oberteil" }, { item_id: "s1", slot: "tasche" }] },
      alle,
      mild,
    );
    expect(o?.teile).toEqual([
      { item_id: "o1", slot: "oberteil" },
      { item_id: "h1", slot: "unterteil" },
      { item_id: "s1", slot: "schuhe" },
    ]);
  });
  it("ergänzt bei Regen eine regentaugliche Jacke", () => {
    const o = pruefeOutfit({ name: "x", reasoning: "", teile: [{ item_id: "k1", slot: "einteiler" }, { item_id: "s2", slot: "schuhe" }] }, alle, kalt);
    expect(o?.teile.find((t) => t.slot === "jacke")?.item_id).toBe("j1");
  });
});

describe("Regel-Vorschläge (ohne KI)", () => {
  it("liefert vollständige, unterschiedliche Outfits nur aus vorhandenen Teilen", () => {
    const alle = schrank();
    const ids = new Set(alle.map((t) => t.id));
    const v = regelVorschlaege(alle, mild, null, 3, 42);
    expect(v.length).toBeGreaterThanOrEqual(2);
    const schluessel = new Set(v.map((o) => o.teile.map((t) => t.item_id).sort().join()));
    expect(schluessel.size).toBe(v.length);
    for (const o of v) {
      for (const t of o.teile) expect(ids.has(t.item_id)).toBe(true);
      expect(o.teile.some((t) => t.slot === "schuhe")).toBe(true);
    }
  });
  it("bei Kälte ist immer eine Jacke dabei", () => {
    for (const o of regelVorschlaege(schrank(), kalt, null, 3, 7)) expect(o.teile.some((t) => t.slot === "jacke")).toBe(true);
  });
  it("Pflichtteil ist in jedem Vorschlag enthalten", () => {
    for (const o of regelVorschlaege(schrank(), mild, null, 3, 3, "r1")) expect(o.teile.some((t) => t.item_id === "r1")).toBe(true);
  });
});

describe("Teil austauschen", () => {
  it("bietet nur Teile derselben Rolle an, die noch nicht im Outfit sind", () => {
    const alle = schrank();
    const outfit = { name: "x", reasoning: "", teile: [{ item_id: "o1", slot: "oberteil" as const }, { item_id: "h1", slot: "unterteil" as const }, { item_id: "s1", slot: "schuhe" as const }] };
    const alt = alternativen("h1", outfit, alle, mild, null);
    expect(alt.length).toBeGreaterThan(0);
    for (const t of alt) expect(["hosen", "roecke"]).toContain(t.category);
    const neu = tausche(outfit, "h1", alt[0]);
    expect(neu.teile.map((t) => t.item_id)).toContain(alt[0].id);
    expect(neu.teile.map((t) => t.item_id)).not.toContain("h1");
  });
  it("Kleid als Pflichtteil ersetzt Ober- und Unterteil", () => {
    const k = schrank().find((t) => t.id === "k1")!;
    const o = mitPflichtteil({ name: "x", reasoning: "", teile: [{ item_id: "o1", slot: "oberteil" }, { item_id: "h1", slot: "unterteil" }, { item_id: "s1", slot: "schuhe" }] }, k);
    expect(o.teile.map((t) => t.slot).sort()).toEqual(["einteiler", "schuhe"]);
  });
});

describe("Farben", () => {
  it("höchstens zwei auffällige Farben", () => {
    expect(farbenHarmonisch([{ colors: ["rot"] }, { colors: ["gruen"] }, { colors: ["schwarz"] }])).toBe(true);
    expect(farbenHarmonisch([{ colors: ["rot"] }, { colors: ["gruen"] }, { colors: ["gelb"] }])).toBe(false);
  });
});
