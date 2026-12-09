// Filter für den Kleiderschrank (reine Logik, ohne Oberfläche)
import type { Kleidungsstueck } from "@/lib/typen";

export const WETTER_FILTER = { warm: "Warmes Wetter", kalt: "Kaltes Wetter", regen: "Regen" } as const;

export type SchrankFilter = {
  kategorie: string | null;
  farben: string[];
  anlaesse: string[];
  stile: string[];
  wetter: string[];
  nurFavoriten: boolean;
};

export const LEERER_FILTER: SchrankFilter = { kategorie: null, farben: [], anlaesse: [], stile: [], wetter: [], nurFavoriten: false };

export function anzahlAktiv(f: SchrankFilter) {
  return f.farben.length + f.anlaesse.length + f.stile.length + f.wetter.length + (f.nurFavoriten ? 1 : 0);
}

export function filtere(teile: Kleidungsstueck[], f: SchrankFilter) {
  return teile.filter((t) => {
    if (f.kategorie && t.category !== f.kategorie) return false;
    if (f.nurFavoriten && !t.is_favorite) return false;
    if (f.farben.length && !t.colors.some((c) => f.farben.includes(c))) return false;
    if (f.anlaesse.length && !t.occasions.some((a) => f.anlaesse.includes(a))) return false;
    if (f.stile.length && !t.styles.some((s) => f.stile.includes(s))) return false;
    if (f.wetter.length) {
      const passt = f.wetter.some((w) =>
        w === "warm" ? t.warmth <= 2 : w === "kalt" ? t.warmth >= 4 : w === "regen" ? t.rain_ok : true,
      );
      if (!passt) return false;
    }
    return true;
  });
}
