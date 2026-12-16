// Filter für den Kleiderschrank (reine Logik, ohne Oberfläche)
import type { Kleidungsstueck } from "@/lib/typen";

export const WETTER_FILTER = { warm: "Für warmes Wetter", kalt: "Für kaltes Wetter" } as const;

export type SchrankFilter = {
  kategorie: string | null;
  farben: string[];
  jahreszeiten: string[];
  muster: string[];
  wetter: string[];
  nurFavoriten: boolean;
};

export const LEERER_FILTER: SchrankFilter = { kategorie: null, farben: [], jahreszeiten: [], muster: [], wetter: [], nurFavoriten: false };

export function anzahlAktiv(f: SchrankFilter) {
  return f.farben.length + f.jahreszeiten.length + f.muster.length + f.wetter.length + (f.nurFavoriten ? 1 : 0);
}

export function filtere(teile: Kleidungsstueck[], f: SchrankFilter) {
  return teile.filter((t) => {
    if (f.kategorie && t.category !== f.kategorie) return false;
    if (f.nurFavoriten && !t.is_favorite) return false;
    if (f.farben.length && !t.colors.some((c) => f.farben.includes(c))) return false;
    if (f.jahreszeiten.length && !t.seasons.some((s) => f.jahreszeiten.includes(s))) return false;
    if (f.muster.length && !f.muster.includes(t.pattern)) return false;
    if (f.wetter.length) {
      const passt = f.wetter.some((w) => (w === "warm" ? t.warmth <= 2 : w === "kalt" ? t.warmth >= 4 : true));
      if (!passt) return false;
    }
    return true;
  });
}
