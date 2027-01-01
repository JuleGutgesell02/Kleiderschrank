import { describe, expect, it, vi } from "vitest";
import { teil } from "./hilfen";
import { erkenneMitKontrolle, widersprueche } from "@/lib/ai/pruefung";
import { artAbleiten, beschreibungMitArt, ersteArtImText, findeArt } from "@/lib/arten";
import { vorfiltern } from "@/lib/outfit/regeln";
import { KEIN_STIL } from "@/lib/texte/de";

const basis = { colors: ["braun"], warmth: 3, confidence: 0.9, aermel: "unklar", vorne_offen: "unklar", hosenbeine: "nein" };
const jacke = { ...basis, category: "jacken_maentel", subcategory: "jacke", name: "Braune Cordjacke", beschreibung: "Braune Cordjacke mit Fellkragen und Schnallen", aermel: "lang", vorne_offen: "ja" };
const shirt = { ...basis, category: "oberteile", subcategory: "t-shirt", name: "Braunes T-Shirt", beschreibung: "Braunes T-Shirt", aermel: "lang", vorne_offen: "ja" };
const folge = (...antworten: object[]) => {
  const f = vi.fn();
  for (const a of antworten) f.mockResolvedValueOnce(a);
  return f;
};

describe("Foto-Erkennung: Kontrolle", () => {
  it("findet Widersprüche aus Jules Beispielen", () => {
    expect(widersprueche(jacke)).toEqual([]);
    expect(widersprueche(shirt).length).toBeGreaterThan(0); // Jacke als T-Shirt
    expect(widersprueche({ ...basis, category: "oberteile", subcategory: "langarmshirt", aermel: "keine" })).toHaveLength(1); // Neckholder als Langarmshirt
    expect(widersprueche({ ...basis, category: "hosen", subcategory: "maxirock", hosenbeine: "ja" })).toHaveLength(2); // Hose als Rock
    expect(widersprueche({ ...basis, category: "oberteile", subcategory: "top", aermel: "keine" })).toEqual([]);
  });
  it("fragt nur einmal, wenn alles passt", async () => {
    const f = folge(jacke);
    const r = await erkenneMitKontrolle(f);
    expect(f).toHaveBeenCalledTimes(1);
    expect(r.merkmale.category).toBe("jacken_maentel");
    expect(r.rueckfrage).toBeNull();
  });
  it("übernimmt die stimmige zweite Antwort", async () => {
    const f = folge(shirt, jacke);
    const r = await erkenneMitKontrolle(f);
    expect(f).toHaveBeenCalledTimes(2);
    expect(f.mock.calls[1][0].length).toBeGreaterThan(0);
    expect(r.merkmale).toMatchObject({ category: "jacken_maentel", subcategory: "jacke" });
    expect(r.rueckfrage).toBeNull();
  });
  it("fragt die Person, wenn es unklar bleibt, und wählt keine Kategorie vor", async () => {
    const wirr = { ...basis, category: "hosen", subcategory: "maxirock", name: "Schwarze Hose", hosenbeine: "ja" };
    const r = await erkenneMitKontrolle(folge(wirr, wirr));
    expect(r.merkmale.category).toBe("");
    expect(r.rueckfrage?.optionen.map((o) => o.subcategory)).toEqual(["maxirock", "hose"]);
    expect(r.rueckfrage?.optionen[1]).toMatchObject({ category: "hosen", name: "Hose in Braun" });
  });
  it("behält das erste Ergebnis und fragt nach, wenn die zweite Anfrage scheitert", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const f = vi.fn().mockResolvedValueOnce({ ...jacke, confidence: 0.3, alternative: "hemd" }).mockRejectedValueOnce(new Error("429"));
    const r = await erkenneMitKontrolle(f);
    expect(r.rueckfrage?.optionen.map((o) => o.subcategory)).toEqual(["jacke", "hemd"]);
  });
  it("kein Kleidungsstück: kein zweiter Aufruf", async () => {
    const f = folge({ category: "", confidence: 0 });
    expect((await erkenneMitKontrolle(f)).merkmale.category).toBe("");
    expect(f).toHaveBeenCalledTimes(1);
  });
});

describe("Genauere Art ohne eigenes Feld", () => {
  const alt = { name: "Gepunktetes Langarmshirt", category: "oberteile" as const, subcategory: "langarmshirt", description: "Langarmshirt mit Punkten" };
  it("bleibt gleich, wenn nichts zur Art geändert wird", () => {
    expect(artAbleiten(alt, { ...alt, name: "Rotes Langarmshirt" })).toBe("langarmshirt");
    expect(artAbleiten(alt, { ...alt, name: "Lieblingsteil" })).toBe("langarmshirt");
    const bluse = { ...alt, name: "Bluse", category: "blusen" as const, subcategory: "bluse", description: "Weiße Bluse" };
    expect(artAbleiten(bluse, { ...bluse, description: "Weiße Bluse, passt gut unter Pullover" })).toBe("bluse");
  });
  it("folgt einer Korrektur in Name oder Beschreibung", () => {
    expect(artAbleiten(alt, { ...alt, name: "Gepunktetes Neckholder-Top" })).toBe("top");
    expect(artAbleiten(alt, { ...alt, description: "Ärmelloses Top, rot gepunktet." })).toBe("top");
  });
  it("folgt der Kategorie, auch wenn der alte Name stehen bleibt", () => {
    const j = { name: "T-Shirt in Braun", category: "oberteile" as const, subcategory: "t-shirt", description: "Braunes T-Shirt" };
    expect(artAbleiten(j, { ...j, category: "jacken_maentel", subcategory: "" })).toBe("jacke");
    expect(artAbleiten(j, { ...j, category: "jacken_maentel", subcategory: "", description: "Braune Lederjacke" })).toBe("lederjacke");
  });
  it("von Hand ausgefüllt", () => {
    const leer = { name: "", category: "" as const, subcategory: "", description: "" };
    expect(artAbleiten(leer, { ...leer, category: "hosen", name: "Schwarze Sporthose" })).toBe("jogginghose");
  });
  it("Regeln nutzen nur Arten der gewählten Kategorie", () => {
    const k = { anlass: "sport", stil: KEIN_STIL, temperatur: 18, regen: false };
    const s = teil({ id: "s", category: "schuhe", subcategory: "schuhe", name: "Jogginghose in Weiß", description: "Weiße Sneaker, flach." });
    expect(vorfiltern([s], k).map((t) => t.id)).toEqual(["s"]);
  });
  it("die Beschreibung verliert die Art nicht", () => {
    expect(beschreibungMitArt({ ...alt, subcategory: "jogginghose", category: "hosen", description: null })).toBe("Jogginghose");
    expect(beschreibungMitArt({ ...alt, subcategory: "top", description: "Mit Punkten in Rot" })).toBe("Top: Mit Punkten in Rot");
    expect(beschreibungMitArt(alt)).toBe("Langarmshirt mit Punkten");
  });
  it("versteht Satzzeichen, Wortpaare und Hosenröcke", () => {
    expect(ersteArtImText("Rot, ein Top.")).toBe("top");
    expect(ersteArtImText("Schwarze Track Pants")).toBe("jogginghose");
    expect(findeArt("Hosenrock")).toBe("stoffhose");
  });
});
