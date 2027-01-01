import { describe, expect, it } from "vitest";
import { widersprueche } from "@/lib/ai/pruefung";
import { bereinigeMerkmale, findeKategorie } from "@/lib/ai/validierung";
import { mitNeuerKategorie } from "@/lib/arten";
import { outfitMoeglich, pruefeOutfit, regelVorschlaege, vorfiltern, wasFehlt, zaehleFortschritt, type OutfitKontext } from "@/lib/outfit/regeln";
import { teil } from "./hilfen";

const kalt: OutfitKontext = { anlass: "arbeit", stil: "keiner", temperatur: 12, regen: false };
const bluse = teil({ id: "bl", category: "blusen", subcategory: "bluse" });
const blazer = teil({ id: "bz", category: "blazer", subcategory: "blazer" });
const hose = teil({ id: "ho", category: "hosen", subcategory: "stoffhose" });
const schuhe = teil({ id: "sc", category: "schuhe", subcategory: "loafer" });

describe("Kategorien Blusen und Blazer", () => {
  it("sortiert ältere Blusen und Blazer um, alles andere bleibt", () => {
    expect(mitNeuerKategorie(teil({ category: "oberteile", subcategory: "bluse" })).category).toBe("blusen");
    expect(mitNeuerKategorie(teil({ category: "jacken_maentel", subcategory: "Sakko" })).category).toBe("blazer");
    expect(mitNeuerKategorie(teil({ category: "oberteile", subcategory: "hemd" })).category).toBe("oberteile");
    expect(mitNeuerKategorie(teil({ category: "kleider", subcategory: "bluse" })).category).toBe("kleider");
    expect(mitNeuerKategorie(teil({ category: "oberteile", subcategory: "" })).category).toBe("oberteile");
  });

  it("eine Bluse zählt im Outfit als Oberteil, ein Blazer als Jacke", () => {
    const alle = [bluse, blazer, hose, schuhe];
    expect(zaehleFortschritt(alle).oberteile).toBe(1);
    expect(outfitMoeglich(alle)).toBe(true);
    expect(wasFehlt(alle, kalt)).toBeNull();
    const [o] = regelVorschlaege(alle, kalt, null, 1, 1);
    expect(o.teile).toEqual(
      expect.arrayContaining([
        { item_id: "bl", slot: "oberteil" },
        { item_id: "bz", slot: "jacke" },
      ]),
    );
  });

  it("ergänzt bei Kälte den Blazer, aber nicht beim Sport", () => {
    const roh = { name: "", reasoning: "", teile: ["bl", "ho", "sc"].map((id) => ({ item_id: id, slot: "oberteil" as const })) };
    const alle = [bluse, blazer, hose, schuhe];
    expect(pruefeOutfit(roh, alle, kalt)?.teile.some((t) => t.item_id === "bz")).toBe(true);
    expect(pruefeOutfit(roh, alle, { ...kalt, anlass: "sport" })?.teile.some((t) => t.item_id === "bz")).toBe(false);
  });

  it("lockert Blusen nicht, wenn es passende Oberteile gibt", () => {
    const shirt = teil({ id: "sh", category: "oberteile", subcategory: "t-shirt" });
    const zuWarm = teil({ id: "zw", category: "blusen", subcategory: "bluse", warmth: 5 });
    const ids = vorfiltern([shirt, zuWarm, schuhe], { ...kalt, temperatur: 20 }).map((t) => t.id);
    expect(ids).toContain("sh");
    expect(ids).not.toContain("zw");
  });

  it("löst keine teure zweite Prüfung aus, wenn die KI noch die alte Kategorie nennt", () => {
    expect(widersprueche({ category: "oberteile", subcategory: "bluse", name: "Weiße Bluse" })).toEqual([]);
    expect(widersprueche({ category: "jacken_maentel", subcategory: "blazer", name: "Blazer", vorne_offen: "ja" })).toEqual([]);
    expect(widersprueche({ category: "hosen", subcategory: "bluse", name: "Weiße Bluse" })).toHaveLength(1);
  });

  it("kennt die Kategorien auch in der Einzahl", () => {
    expect(findeKategorie("Bluse")).toBe("blusen");
    expect(findeKategorie("Blazer")).toBe("blazer");
  });
});

describe("Muster gepunktet", () => {
  it("wird erkannt, auch in anderen Schreibweisen", () => {
    for (const p of ["gepunktet", "Gepunktet", "Punkte", "Polka Dots"]) expect(bereinigeMerkmale({ pattern: p }).pattern).toBe("gepunktet");
    expect(bereinigeMerkmale({ pattern: "gestreift" }).pattern).toBe("gestreift");
    expect(bereinigeMerkmale({ pattern: "" }).pattern).toBe("uni");
  });
});
