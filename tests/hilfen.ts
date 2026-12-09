import type { Kleidungsstueck } from "@/lib/typen";

let n = 0;
export function teil(t: Partial<Kleidungsstueck> & Pick<Kleidungsstueck, "category">): Kleidungsstueck {
  n++;
  return {
    id: t.id ?? `id${n}`,
    name: t.name ?? `Teil ${n}`,
    subcategory: "",
    colors: ["schwarz"],
    pattern: "uni",
    material: "",
    styles: ["casual"],
    occasions: [],
    seasons: [],
    warmth: 3,
    rain_ok: false,
    image_path: "x.jpg",
    barcode: null,
    ai_confidence: null,
    user_edited: false,
    is_favorite: false,
    created_at: "2026-12-09",
    ...t,
  };
}

export function schrank() {
  return [
    teil({ id: "o1", category: "oberteile", colors: ["weiss"], warmth: 2 }),
    teil({ id: "o2", category: "oberteile", colors: ["creme"], warmth: 4, styles: ["klassisch"] }),
    teil({ id: "o3", category: "oberteile", colors: ["rot"], warmth: 2 }),
    teil({ id: "h1", category: "hosen", colors: ["hellblau"], warmth: 3 }),
    teil({ id: "h2", category: "hosen", colors: ["schwarz"], warmth: 3, occasions: ["arbeit"] }),
    teil({ id: "r1", category: "roecke", colors: ["gruen"], warmth: 2 }),
    teil({ id: "k1", category: "kleider", colors: ["dunkelblau"], warmth: 2 }),
    teil({ id: "s1", category: "schuhe", colors: ["weiss"], warmth: 2 }),
    teil({ id: "s2", category: "schuhe", colors: ["braun"], warmth: 4, rain_ok: true }),
    teil({ id: "j1", category: "jacken_maentel", colors: ["beige"], warmth: 3, rain_ok: true }),
    teil({ id: "j2", category: "jacken_maentel", colors: ["schwarz"], warmth: 5 }),
    teil({ id: "t1", category: "taschen", colors: ["braun"] }),
  ];
}
