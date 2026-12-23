import { describe, expect, it } from "vitest";
import { filtere, LEERER_FILTER } from "@/lib/filter";
import { werteStilTestAus } from "@/lib/stiltest";
import { schrank } from "./hilfen";

describe("Schrank-Filter", () => {
  const alle = schrank();
  it("filtert nach Kategorie, Farbe und Wetter", () => {
    expect(filtere(alle, { ...LEERER_FILTER, kategorie: "schuhe" }).map((t) => t.id)).toEqual(["s1", "s2"]);
    expect(filtere(alle, { ...LEERER_FILTER, farben: ["braun"] }).map((t) => t.id)).toEqual(["s2", "t1"]);
    expect(filtere(alle, { ...LEERER_FILTER, wetter: ["kalt"] }).map((t) => t.id)).toEqual(["o2", "s2", "j2"]);
    expect(filtere(alle, { ...LEERER_FILTER, muster: ["gestreift"] }).map((t) => t.id)).toEqual([]);
    expect(filtere(alle, { ...LEERER_FILTER, kategorie: "hosen", muster: ["uni"] }).map((t) => t.id)).toEqual(["h1", "h2"]);
  });
});

describe("Stil-Test", () => {
  it("ermittelt die Stile mit den meisten Likes", () => {
    expect(werteStilTestAus({ c1: true, c2: true, m1: true, e1: false, st1: false })).toEqual(["casual", "minimalistisch", "klassisch"]);
    expect(werteStilTestAus({})).toEqual([]);
  });
});
