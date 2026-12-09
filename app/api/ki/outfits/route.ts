// POST /api/ki/outfits – 3 Outfit-Vorschläge.
// Eingabe: { kontext: { anlass, stil, temperatur, regen }, seed?, teile?, profil? }
// (teile/profil nur im Demo-Modus, sonst lädt der Server sie selbst aus der Datenbank)
import { kiAnbieter, schlageOutfitsVor } from "@/lib/ai";
import { anfragendePerson, json } from "@/lib/ai/anfrage";
import { limitErreicht, verbrauchSpeichern } from "@/lib/ai/limits";
import { outfitMoeglich, regelVorschlaege, type OutfitKontext } from "@/lib/outfit/regeln";
import { ANLAESSE, STILE } from "@/lib/texte/de";
import type { Kleidungsstueck, Profil } from "@/lib/typen";

function kontextAus(roh: unknown): OutfitKontext | null {
  const k = (roh ?? {}) as Record<string, unknown>;
  const anlass = String(k.anlass ?? "");
  const stil = String(k.stil ?? "");
  const temperatur = Number(k.temperatur);
  if (!(anlass in ANLAESSE) || !(stil in STILE) || !Number.isFinite(temperatur)) return null;
  return { anlass, stil, temperatur: Math.max(-30, Math.min(45, Math.round(temperatur))), regen: k.regen === true };
}

export async function POST(req: Request) {
  const person = await anfragendePerson();
  if (person.modus === "abgelehnt") return json({ fehler: "nicht_angemeldet" }, 401);

  let body: { kontext?: unknown; seed?: number; mit?: string; teile?: Kleidungsstueck[]; profil?: Profil };
  try {
    body = await req.json();
  } catch {
    return json({ fehler: "ungueltig" }, 400);
  }
  const k = kontextAus(body.kontext);
  if (!k) return json({ fehler: "ungueltig" }, 400);
  const seed = Number(body.seed) || Date.now();
  const mit = typeof body.mit === "string" ? body.mit : null;

  // Demo-Modus: nur Regeln, keine KI
  if (person.modus === "demo") {
    const teile = Array.isArray(body.teile) ? body.teile.slice(0, 300) : [];
    if (!outfitMoeglich(teile)) return json({ fehler: "zu_wenig_teile" }, 422);
    return json({ vorschlaege: regelVorschlaege(teile, k, body.profil ?? null, 3, seed, mit), quelle: "regeln" });
  }

  const { sb, userId } = person;
  const [teileRes, profilRes] = await Promise.all([
    sb.from("clothing_items").select("*"),
    sb.from("profiles").select("*").eq("id", userId).maybeSingle(),
  ]);
  if (teileRes.error) return json({ fehler: "datenbank" }, 500);
  const teile = (teileRes.data ?? []) as Kleidungsstueck[];
  const profil = (profilRes.data ?? null) as Profil | null;
  if (!outfitMoeglich(teile)) return json({ fehler: "zu_wenig_teile" }, 422);

  const ersatz = (grund: string) =>
    json({ vorschlaege: regelVorschlaege(teile, k, profil, 3, seed, mit), quelle: "regeln", grund });

  if (!kiAnbieter()) return ersatz("keine_ki");
  const grund = await limitErreicht(sb, userId, "outfit");
  if (grund) return ersatz(grund);

  try {
    const { vorschlaege, verbrauch } = await schlageOutfitsVor(teile, k, profil, mit);
    await verbrauchSpeichern(sb, userId, "outfit", verbrauch);
    // Hat die KI weniger als 3 gültige Outfits geliefert, mit Regel-Vorschlägen auffüllen
    if (vorschlaege.length < 3) {
      const extra = regelVorschlaege(teile, k, profil, 3, seed, mit).filter(
        (r) => !vorschlaege.some((v) => v.teile.map((t) => t.item_id).sort().join() === r.teile.map((t) => t.item_id).sort().join()),
      );
      vorschlaege.push(...extra.slice(0, 3 - vorschlaege.length));
    }
    return json({ vorschlaege, quelle: verbrauch.anbieter });
  } catch (e) {
    console.error("KI-Outfits fehlgeschlagen:", e);
    return ersatz("ki_fehler");
  }
}
