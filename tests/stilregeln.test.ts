import { describe, expect, it } from "vitest";
import { teil } from "./hilfen";
import { brauchtJacke, farbregelOk, farbZaehlung, pruefeOutfit, punkte, regelVorschlaege, vorfiltern, wasFehlt, type OutfitKontext } from "@/lib/outfit/regeln";
import { artErlaubt, regelTextFuerKi } from "@/lib/outfit/stilregeln";
import { promptOutfit } from "@/lib/ai/prompts";
import { artLabel } from "@/lib/arten";
import { KEIN_STIL } from "@/lib/texte/de";

const k = (anlass: string, stil: string = KEIN_STIL, temperatur = 18, regen = false): OutfitKontext => ({ anlass, stil, temperatur, regen });

describe("Anlass bestimmt die Kleidungsstücke", () => {
  it("Sport: nur Sneaker und Sportschuhe, keine Boots oder Stiefel", () => {
    expect(artErlaubt("sneaker", "schuhe", "sport")).toBe(true);
    expect(artErlaubt("sportschuhe", "schuhe", "sport")).toBe(true);
    expect(artErlaubt("boots", "schuhe", "sport")).toBe(false);
    expect(artErlaubt("stiefel", "schuhe", "sport")).toBe(false);
    expect(artErlaubt("jeans", "hosen", "sport")).toBe(false);
  });
  it("Party und Festlich: keine Sneaker", () => {
    expect(artErlaubt("sneaker", "schuhe", "party")).toBe(false);
    expect(artErlaubt("pumps", "schuhe", "party")).toBe(true);
    expect(artErlaubt("sneaker", "schuhe", "festlich")).toBe(false);
    expect(artErlaubt("jeans", "hosen", "festlich")).toBe(false);
  });
  it("Uni: kein Top, keine Shorts", () => {
    expect(artErlaubt("top", "oberteile", "uni")).toBe(false);
    expect(artErlaubt("shorts", "hosen", "uni")).toBe(false);
    expect(artErlaubt("jeans", "hosen", "uni")).toBe(true);
  });
  it("Teile ohne bekannte Art bleiben erlaubt", () => {
    expect(artErlaubt(null, "schuhe", "sport")).toBe(true);
    expect(artErlaubt("schuhe", "schuhe", "party")).toBe(true);
  });
  it("die Anlass-Regel gilt auch mit Stil (Uni + Y2K: kein Top)", () => {
    const schrank = [
      teil({ id: "top", category: "oberteile", subcategory: "top", styles: ["y2k"], colors: ["pink"] }),
      teil({ id: "ts", category: "oberteile", subcategory: "t-shirt", styles: ["y2k"], colors: ["pink"] }),
      teil({ id: "je", category: "hosen", subcategory: "jeans", styles: ["y2k"], colors: ["hellblau"] }),
      teil({ id: "sn", category: "schuhe", subcategory: "sneaker", styles: ["y2k"], colors: ["weiss"] }),
    ];
    const pool = vorfiltern(schrank, k("uni", "y2k"));
    expect(pool.map((t) => t.id)).not.toContain("top");
    const v = regelVorschlaege(schrank, k("uni", "y2k"), null, 3, 1);
    expect(v.flatMap((o) => o.teile.map((t) => t.item_id))).not.toContain("top");
  });
  it("fehlen passende Schuhe, sagt die App, was fehlt", () => {
    const schrank = [
      teil({ category: "oberteile", subcategory: "t-shirt", styles: ["sportlich"] }),
      teil({ category: "hosen", subcategory: "leggings", styles: ["sportlich"] }),
      teil({ category: "schuhe", subcategory: "boots" }),
    ];
    expect(wasFehlt(schrank, k("sport"))).toBe("Schuhe");
    expect(regelVorschlaege(schrank, k("sport"), null, 3, 1)).toEqual([]);
  });
});

describe("Stil bestimmt Farben und Muster", () => {
  const rot = teil({ category: "oberteile", colors: ["rot"] });
  const pink = teil({ category: "oberteile", colors: ["pink"] });
  const jeans = teil({ category: "hosen", subcategory: "jeans", colors: ["blau"] });
  const gruen = teil({ category: "hosen", colors: ["gruen"] });
  const schwarz = teil({ category: "schuhe", colors: ["schwarz"] });

  it("Denim zählt als neutral", () => {
    expect(farbZaehlung([rot, jeans, schwarz])).toEqual({ farben: 2, akzente: 1, muster: 0 });
  });
  it("ohne Stil: ein Akzent erlaubt, zwei nicht (außer Party)", () => {
    expect(farbregelOk([rot, jeans, schwarz], k("uni"))).toBe(true);
    expect(farbregelOk([rot, gruen, schwarz], k("uni"))).toBe(false);
    expect(farbregelOk([rot, gruen, schwarz], k("party"))).toBe(true);
  });
  it("Stil überschreibt den Anlass: Uni + Y2K darf zwei Akzente", () => {
    expect(farbregelOk([pink, gruen, schwarz], k("uni", "y2k"))).toBe(true);
  });
  it("Minimalistisch: keine kräftigen Farben, keine Muster", () => {
    expect(farbregelOk([rot, jeans, schwarz], k("alltag", "minimalistisch"))).toBe(false);
    const streifen = teil({ category: "oberteile", colors: ["weiss"], pattern: "gestreift" });
    expect(farbregelOk([streifen, jeans, schwarz], k("alltag", "minimalistisch"))).toBe(false);
    expect(farbregelOk([streifen, jeans, schwarz], k("alltag", "casual"))).toBe(true);
  });
  it("Boho erlaubt zwei Muster, Business nicht", () => {
    const a = teil({ category: "oberteile", colors: ["senf"], pattern: "gemustert" });
    const b = teil({ category: "roecke", colors: ["braun"], pattern: "geblumt" });
    expect(farbregelOk([a, b, schwarz], k("freizeit", "boho"))).toBe(true);
    expect(farbregelOk([a, b, schwarz], k("arbeit", "business"))).toBe(false);
  });
  it("Schuhe passend zum Stil werden bevorzugt", () => {
    const pumps = teil({ category: "schuhe", subcategory: "pumps", colors: ["schwarz"], styles: [] });
    const plateau = teil({ category: "schuhe", subcategory: "plateauschuhe", colors: ["schwarz"], styles: [] });
    expect(punkte(pumps, k("party", "elegant"))).toBeGreaterThan(punkte(plateau, k("party", "elegant")));
    expect(punkte(plateau, k("party", "grunge"))).toBeGreaterThan(punkte(pumps, k("party", "grunge")));
  });
});

describe("Party findet drinnen statt", () => {
  it("keine Pflicht-Jacke, auch bei Kälte und Regen", () => {
    expect(brauchtJacke(k("party", KEIN_STIL, 2, true))).toBe(false);
    expect(brauchtJacke(k("ausgehen", KEIN_STIL, 2, true))).toBe(true);
    const teile = [
      teil({ id: "o", category: "oberteile" }),
      teil({ id: "h", category: "hosen" }),
      teil({ id: "s", category: "schuhe", subcategory: "pumps" }),
      teil({ id: "j", category: "jacken_maentel", warmth: 5 }),
    ];
    const o = pruefeOutfit(
      { name: "x", reasoning: "", teile: [{ item_id: "o", slot: "oberteil" }, { item_id: "h", slot: "unterteil" }, { item_id: "s", slot: "schuhe" }] },
      teile,
      k("party", KEIN_STIL, 2, true),
    );
    expect(o?.teile.some((t) => t.slot === "jacke")).toBe(false);
  });
  it("schlägt die KI bei Party eine Jacke vor, wird sie entfernt", () => {
    const teile = [
      teil({ id: "o", category: "oberteile" }),
      teil({ id: "h", category: "hosen" }),
      teil({ id: "s", category: "schuhe", subcategory: "pumps" }),
      teil({ id: "j", category: "jacken_maentel", subcategory: "daunenjacke" }),
    ];
    const o = pruefeOutfit(
      { name: "x", reasoning: "", teile: [{ item_id: "j", slot: "jacke" }, { item_id: "o", slot: "oberteil" }, { item_id: "h", slot: "unterteil" }, { item_id: "s", slot: "schuhe" }] },
      teile,
      k("party", KEIN_STIL, 7),
    );
    expect(o?.teile.map((t) => t.item_id)).toEqual(["o", "h", "s"]);
  });
  it("ein leichtes Top ist bei Party auch im Winter erlaubt", () => {
    const top = teil({ id: "tp", category: "oberteile", subcategory: "top", warmth: 1 });
    const pulli = teil({ id: "pu", category: "oberteile", subcategory: "pullover", warmth: 4 });
    expect(vorfiltern([top, pulli], k("party", KEIN_STIL, -2)).map((t) => t.id)).toContain("tp");
    expect(vorfiltern([top, pulli], k("ausgehen", KEIN_STIL, -2)).map((t) => t.id)).not.toContain("tp");
  });
});

describe("KI-Anweisung", () => {
  it("enthält Rangfolge, verbotene Teile, Schuhe und Farbregel des Stils", () => {
    const text = regelTextFuerKi("uni", "y2k", artLabel);
    expect(text).toContain("Der Anlass bestimmt");
    expect(text).toContain("Top");
    expect(text).toContain("Pink");
    const p = promptOutfit({ teileListe: "t1 | x", anlass: "party", stil: "elegant", wetter: "egal", profil: "" });
    expect(p).toContain("NUR diese Schuhe");
    expect(p).toContain("drinnen");
  });
});

describe("Nachbesserung nach Test im Team", () => {
  it("Party: kein Pullover oder Strick, Festlich: keine Daunenjacke", () => {
    expect(artErlaubt("pullover", "oberteile", "party")).toBe(false);
    expect(artErlaubt("cardigan", "oberteile", "party")).toBe(false);
    expect(artErlaubt("langarmshirt", "oberteile", "party")).toBe(true);
    expect(artErlaubt("daunenjacke", "jacken_maentel", "festlich")).toBe(false);
    expect(artErlaubt("mantel", "jacken_maentel", "festlich")).toBe(true);
  });
  it("Track Pants werden als Jogginghose erkannt", async () => {
    const { findeArt } = await import("@/lib/arten");
    expect(findeArt("Track Pants")).toBe("jogginghose");
    expect(artErlaubt(findeArt("trackpants"), "hosen", "party")).toBe(false);
  });
  it("Minimalistisch: bei KI-Outfits keine Toleranz für kräftige Farben", () => {
    const o = [
      teil({ category: "oberteile", colors: ["dunkelblau"] }),
      teil({ category: "roecke", colors: ["braun"] }),
      teil({ category: "schuhe", colors: ["silber"] }),
    ];
    expect(farbregelOk(o, k("festlich", "minimalistisch"), 1, true)).toBe(false);
    expect(farbregelOk(o, k("festlich", "elegant"), 1, true)).toBe(true);
  });
  it("bei Festlich wird ein Mantel statt der Daunenjacke ergänzt", () => {
    const teile = [
      teil({ id: "o", category: "oberteile" }),
      teil({ id: "r", category: "roecke" }),
      teil({ id: "s", category: "schuhe", subcategory: "ballerinas" }),
      teil({ id: "d", category: "jacken_maentel", subcategory: "daunenjacke", warmth: 5 }),
      teil({ id: "m", category: "jacken_maentel", subcategory: "mantel", warmth: 4 }),
    ];
    const o = pruefeOutfit(
      { name: "x", reasoning: "", teile: [{ item_id: "o", slot: "oberteil" }, { item_id: "r", slot: "unterteil" }, { item_id: "s", slot: "schuhe" }] },
      teile,
      k("festlich", "minimalistisch", 3),
    );
    expect(o?.teile.find((t) => t.slot === "jacke")?.item_id).toBe("m");
  });
});

describe("Sporthose", () => {
  it("eine als „Sporthose“ gespeicherte Hose zählt als Jogginghose, auch mit allgemeiner Art", () => {
    const h = teil({ id: "sp", category: "hosen", subcategory: "hose", name: "Sporthose" });
    expect(vorfiltern([h, teil({ category: "hosen", subcategory: "jeans" })], k("party")).map((t) => t.id)).not.toContain("sp");
    const h2 = teil({ id: "sp2", category: "hosen", subcategory: "Sporthose", name: "Schwarze Hose" });
    expect(vorfiltern([h2, teil({ category: "hosen", subcategory: "jeans" })], k("party")).map((t) => t.id)).not.toContain("sp2");
  });
});

describe("Ausführlichere Listen und andere Schreibweisen", () => {
  it("versteht viele Schreibweisen", async () => {
    const { findeArt, artImNamen } = await import("@/lib/arten");
    for (const w of ["Sporthose", "Trainingshose", "Track Pants", "Joggers", "Jogpants", "sweat-pants"]) expect(findeArt(w)).toBe("jogginghose");
    expect(findeArt("Glitzertop")).toBe("top");
    expect(findeArt("Pailletten-Top")).toBe("top");
    expect(findeArt("Cocktailkleid")).toBe("abendkleid");
    expect(findeArt("Chelsea Boots")).toBe("boots");
    expect(artImNamen("Silbernes Glitzertop")).toBe("top");
    expect(artImNamen("Weißes Kurzarm Hemd")).toBe("hemd");
  });
  it("Festlich: keine Jogging- oder Sporthose, egal wie sie heißt", () => {
    const hosen = [
      teil({ id: "a", category: "hosen", subcategory: "trainingshose" }),
      teil({ id: "b", category: "hosen", subcategory: "hose", name: "Graue Joggers" }),
      teil({ id: "c", category: "hosen", subcategory: "hose", name: "Schwarze Hose", description: "Schwarze Trainingshose mit gelben Seitenstreifen" }),
      teil({ id: "d", category: "hosen", subcategory: "hose", name: "Hose", material: "fleece" }),
      teil({ id: "ok", category: "hosen", subcategory: "stoffhose", material: "baumwolle" }),
    ];
    expect(vorfiltern(hosen, k("festlich")).map((t) => t.id)).toEqual(["ok"]);
  });
  it("Party: Glitzertop wird bevorzugt, Baumwolle ist erlaubt", () => {
    const glitzer = teil({ category: "oberteile", subcategory: "top", name: "Silbernes Glitzertop", colors: ["schwarz"] });
    const shirt = teil({ category: "oberteile", subcategory: "t-shirt", name: "Shirt", colors: ["schwarz"], material: "baumwolle" });
    expect(punkte(glitzer, k("party"))).toBeGreaterThan(punkte(shirt, k("party")));
    expect(vorfiltern([shirt, teil({ category: "hosen", subcategory: "jeans" })], k("party")).map((t) => t.subcategory)).toContain("t-shirt");
  });
  it("die KI bekommt bevorzugte Teile und die Beschreibung", () => {
    const text = regelTextFuerKi("party", KEIN_STIL, artLabel);
    expect(text).toContain("Passt besonders gut");
    expect(text).toContain("glitzer");
    const p = promptOutfit({ teileListe: "t1 | Hosen | Hose | Schwarze Hose | Trainingshose mit Seitenstreifen | schwarz", anlass: "festlich", stil: KEIN_STIL, wetter: "-", profil: "-" });
    expect(p).toContain("Beschreibung");
  });
  it("übernimmt die Beschreibung der Foto-KI, gekürzt und ohne Steuerzeichen", async () => {
    const { bereinigeMerkmale } = await import("@/lib/ai/validierung");
    const m = bereinigeMerkmale({ name: "Schwarze Hose", category: "hosen", subcategory: "hose", beschreibung: "Schwarze Trainingshose\nmit gelben Seitenstreifen " + "x".repeat(300) });
    expect(m.description?.startsWith("Schwarze Trainingshose mit gelben Seitenstreifen")).toBe(true);
    expect(m.description!.length).toBeLessThanOrEqual(160);
  });
});
