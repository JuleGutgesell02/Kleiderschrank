import { SLOT_FUER_KATEGORIE } from "@/lib/outfit/regeln";
import type { Kleidungsstueck, OutfitTeil } from "@/lib/typen";

/** Feedback (Teil-IDs ohne Rollen) in Outfit-Teile mit Rolle umwandeln, nur Teile, die es noch gibt. */
export function feedbackAlsOutfits(fb: unknown, teile: Kleidungsstueck[]) {
  const nachId = new Map(teile.map((t) => [t.id, t]));
  const gut: OutfitTeil[][] = [];
  const schlecht: OutfitTeil[][] = [];
  for (const f of Array.isArray(fb) ? fb.slice(0, 80) : []) {
    const ids: unknown[] = Array.isArray(f?.item_ids) ? f.item_ids.slice(0, 10) : [];
    const o = ids
      .map((id) => nachId.get(String(id)))
      .filter((t): t is Kleidungsstueck => !!t)
      .map((t) => ({ item_id: t.id, slot: SLOT_FUER_KATEGORIE[t.category] }));
    if (o.length < 2) continue;
    if (f.rating === 1) gut.push(o);
    else if (f.rating === -1) schlecht.push(o);
  }
  return { gut, schlecht };
}
