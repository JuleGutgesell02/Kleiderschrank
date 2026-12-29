import { describe, expect, it } from "vitest";
import { ARTEN, artImNamen, findeArt } from "@/lib/arten";
import { bereinigeMerkmale } from "@/lib/ai/validierung";
import { PROMPT_ANALYSE } from "@/lib/ai/prompts";
import { KATEGORIEN } from "@/lib/texte/de";

const basis = { colors: ["schwarz"], warmth: 3, confidence: 0.8 };

describe("Erkennung: Art und Kategorie passen zusammen", () => {
  // Beispiele aus der Anforderung (Kleidungsstück → Kategorie)
  const faelle: [string, string, string][] = [
    ["T-Shirt", "t-shirt", "oberteile"],
    ["Langarmshirt", "langarmshirt", "oberteile"],
    ["Top", "top", "oberteile"],
    ["Bluse", "bluse", "oberteile"],
    ["Hemd", "hemd", "oberteile"],
    ["Pullover", "pullover", "oberteile"],
    ["Rollkragenpullover", "rollkragenpullover", "oberteile"],
    ["Hoodie", "hoodie", "oberteile"],
    ["Sweatshirt", "sweatshirt", "oberteile"],
    ["Cardigan", "cardigan", "oberteile"],
    ["Strickjacke", "strickjacke", "oberteile"],
    ["Jeans", "jeans", "hosen"],
    ["Stoffhose", "stoffhose", "hosen"],
    ["Leggings", "leggings", "hosen"],
    ["Jogginghose", "jogginghose", "hosen"],
    ["Rock", "rock", "roecke"],
    ["Kleid", "kleid", "kleider"],
    ["Blazer", "blazer", "jacken_maentel"],
    ["Lederjacke", "lederjacke", "jacken_maentel"],
    ["Winterjacke", "winterjacke", "jacken_maentel"],
    ["Mantel", "mantel", "jacken_maentel"],
    ["Sneaker", "sneaker", "schuhe"],
    ["Stiefel", "stiefel", "schuhe"],
    ["Sandalen", "sandalen", "schuhe"],
    ["Handtasche", "handtasche", "taschen"],
    ["Rucksack", "rucksack", "taschen"],
  ];
  it.each(faelle)("%s → %s / %s", (label, art, kat) => {
    expect(findeArt(label)).toBe(art);
    expect(ARTEN[art].kategorie).toBe(kat);
  });

  it("jede Art gehört zu einer vorhandenen Kategorie", () => {
    for (const a of Object.values(ARTEN)) expect(a.kategorie in KATEGORIEN).toBe(true);
  });

  it("die Kategorie folgt der Art, auch wenn die KI eine falsche Kategorie nennt", () => {
    const m = bereinigeMerkmale({ ...basis, name: "Schwarze Jeans", category: "oberteile", subcategory: "jeans" });
    expect(m).toMatchObject({ category: "hosen", subcategory: "jeans", name: "Schwarze Jeans" });
    const s = bereinigeMerkmale({ ...basis, name: "Weiße Sneaker", category: "Oberteile", subcategory: "Sneaker" });
    expect(s).toMatchObject({ category: "schuhe", subcategory: "sneaker" });
  });

  it("versteht andere Schreibweisen", () => {
    expect(bereinigeMerkmale({ ...basis, category: "Jacken & Mäntel", subcategory: "Sakko" }).category).toBe("jacken_maentel");
    expect(bereinigeMerkmale({ ...basis, category: "Jacken / Mäntel", subcategory: "" }).category).toBe("jacken_maentel");
    expect(bereinigeMerkmale({ ...basis, subcategory: "Longsleeve" }).subcategory).toBe("langarmshirt");
    expect(bereinigeMerkmale({ ...basis, subcategory: "Chelsea Boots" }).category).toBe("schuhe");
  });

  it("nutzt den Namen, wenn die Art fehlt", () => {
    const m = bereinigeMerkmale({ ...basis, name: "Blaues Sommerkleid", category: "", subcategory: "" });
    expect(m).toMatchObject({ category: "kleider", subcategory: "midikleid" });
  });

  it("setzt keine Standard-Kategorie, wenn nichts erkannt wurde", () => {
    const m = bereinigeMerkmale({ ...basis, name: "", category: "unbekannt", subcategory: "" });
    expect(m.category).toBe("");
  });

  it("korrigiert einen Namen, der eine andere Art nennt", () => {
    const m = bereinigeMerkmale({ ...basis, name: "Schwarzer Rollkragenpullover", category: "hosen", subcategory: "jeans" });
    expect(m).toMatchObject({ category: "hosen", subcategory: "jeans", name: "Jeans in Schwarz" });
  });

  it("findet Arten im Namen", () => {
    expect(artImNamen("Graue Jogginghose")).toBe("jogginghose");
    expect(artImNamen("Beiger Trenchcoat")).toBe("trenchcoat");
    expect(artImNamen("Weißes Langarmshirt")).toBe("langarmshirt");
    expect(artImNamen("Schwarze Strickjacke")).toBe("strickjacke");
    expect(artImNamen("Rote Sache")).toBe(null);
  });

  it("der Prompt nennt keine Beispiel-Art als Vorgabe", () => {
    expect(PROMPT_ANALYSE).not.toMatch(/Schwarzer Rollkragenpullover/);
    expect(PROMPT_ANALYSE).toContain("Lieber allgemein als falsch");
  });
});
