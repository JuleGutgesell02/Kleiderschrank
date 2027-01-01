// POST /api/ki/outfits – 3 Outfit-Vorschläge.
// Eingabe: { kontext: { anlass, stil, temperatur, regen }, seed?, mit?, bisher?, teile?, profil? }
// bisher: Teil-Listen der Outfits, die in dieser Sitzung schon gezeigt wurden (gegen Wiederholungen).
// (teile/profil nur im Demo-Modus, sonst lädt der Server sie selbst aus der Datenbank)
import { kiAnbieter, kiPausiert, schlageOutfitsVor } from "@/lib/ai";
import { anfragendePerson, json } from "@/lib/ai/anfrage";
import { fehlerSpeichern } from "@/lib/fehlerlog";
import { feedbackAlsOutfits } from "@/lib/outfit/feedback";
import { mitNeuerKategorie } from "@/lib/arten";
import { limitErreicht, verbrauchSpeichern } from "@/lib/ai/limits";
import { KiFehler } from "@/lib/ai/typen";
import { artPasstZumAnlass, farbregelOk, outfitMoeglich, wasFehlt, regelVorschlaege, verlaufSchluessel, waehleNeue, type OutfitKontext } from "@/lib/outfit/regeln";
import { ANLAESSE, KEIN_STIL, STILE } from "@/lib/texte/de";
import type { Kleidungsstueck, OutfitTeil, OutfitVorschlag, Profil, Slot } from "@/lib/typen";

const heuteBerlin = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); // JJJJ-MM-TT
const MAX_VERLAUF = 30; // so viele frühere Outfits werden höchstens berücksichtigt (je Quelle)
const SLOTS = new Set<Slot>(["oberteil", "unterteil", "einteiler", "jacke", "schuhe", "tasche", "accessoire"]);

function kontextAus(roh: unknown): OutfitKontext | null {
  const k = (roh ?? {}) as Record<string, unknown>;
  const anlass = String(k.anlass ?? "");
  const stil = String(k.stil ?? "");
  const temperatur = Number(k.temperatur);
  if (!(anlass in ANLAESSE) || !(stil in STILE || stil === KEIN_STIL) || !Number.isFinite(temperatur)) return null;
  return { anlass, stil, temperatur: Math.max(-30, Math.min(45, Math.round(temperatur))), regen: k.regen === true };
}

/** Bisherige Outfits aus der Anfrage: nur gültige Einträge (Demo: gespeicherte + Sitzung, daher doppelt so viele). */
function verlaufAus(roh: unknown): OutfitTeil[][] {
  if (!Array.isArray(roh)) return [];
  const out: OutfitTeil[][] = [];
  for (const o of roh.slice(-2 * MAX_VERLAUF)) {
    if (!Array.isArray(o)) continue;
    const teile = o
      .filter((t) => t && typeof t.item_id === "string" && SLOTS.has(t.slot))
      .slice(0, 10)
      .map((t) => ({ item_id: String(t.item_id).slice(0, 64), slot: t.slot as Slot }));
    if (teile.length) out.push(teile);
  }
  return out.reverse(); // neueste zuerst
}

export async function POST(req: Request) {
  const person = await anfragendePerson();
  if (person.modus === "abgelehnt") return json({ fehler: "nicht_angemeldet" }, 401);

  let body: { kontext?: unknown; seed?: number; mit?: string; bisher?: unknown; feedback?: unknown; teile?: Kleidungsstueck[]; profil?: Profil };
  try {
    body = await req.json();
  } catch {
    return json({ fehler: "ungueltig" }, 400);
  }
  const k = kontextAus(body.kontext);
  if (!k) return json({ fehler: "ungueltig" }, 400);
  const seed = Number(body.seed) || Date.now();
  const mit = typeof body.mit === "string" ? body.mit : null;
  const sitzung = verlaufAus(body.bisher);

  /** Regel-Vorschläge ohne Wiederholungen. Gibt es gar nichts Neues mehr, lieber Wiederholungen als nichts. */
  const regeln = (teile: Kleidungsstueck[], profil: Profil | null, bisher: OutfitTeil[][]) => {
    const neu = regelVorschlaege(teile, k, profil, 3, seed, mit, bisher);
    return neu.length ? { vorschlaege: neu, wiederholt: false } : { vorschlaege: regelVorschlaege(teile, k, profil, 3, seed, mit), wiederholt: true };
  };

  // Demo-Modus: nur Regeln, keine KI
  if (person.modus === "demo") {
    const teile = Array.isArray(body.teile) ? body.teile.slice(0, 300) : [];
    if (!outfitMoeglich(teile)) return json({ fehler: "zu_wenig_teile" }, 422);
    const fehltDemo = wasFehlt(teile, k, body.profil ?? null);
    if (fehltDemo) return json({ vorschlaege: [], fehlt: fehltDemo, quelle: "regeln" });
    // Kombinationen mit Daumen runter kommen nicht wieder
    const { schlecht } = feedbackAlsOutfits(body.feedback, teile);
    return json({ ...regeln(teile, body.profil ?? null, [...sitzung, ...schlecht]), quelle: "regeln" });
  }

  const { sb, userId } = person;
  const [teileRes, profilRes, gespeichertRes, feedbackRes] = await Promise.all([
    sb.from("clothing_items").select("*"),
    sb.from("profiles").select("*").eq("id", userId).maybeSingle(),
    // Gespeicherte Outfits (neueste zuerst), damit sie nicht noch einmal vorgeschlagen werden
    sb.from("outfits").select("outfit_items(item_id, slot)").order("created_at", { ascending: false }).limit(MAX_VERLAUF),
    // Daumen hoch/runter (neueste zuerst). Fehlt die Tabelle noch, geht es ohne weiter.
    sb.from("outfit_feedback").select("item_ids, rating").order("created_at", { ascending: false }).limit(80),
  ]);
  if (teileRes.error) return json({ fehler: "datenbank" }, 500);
  const teile = ((teileRes.data ?? []) as Kleidungsstueck[]).map(mitNeuerKategorie);
  const profil = (profilRes.data ?? null) as Profil | null;
  const gespeichert = ((gespeichertRes.data ?? []) as { outfit_items: OutfitTeil[] | null }[])
    .map((o) => o.outfit_items ?? [])
    .filter((t) => t.length);
  const feedback = feedbackAlsOutfits(feedbackRes.data, teile);
  // Was nicht gefallen hat, gilt wie "schon vorgeschlagen" und kommt nicht wieder
  const bisher = [...sitzung, ...gespeichert, ...feedback.schlecht];
  if (!outfitMoeglich(teile)) return json({ fehler: "zu_wenig_teile" }, 422);
  // Für diesen Anlass fehlen passende Teile (z. B. Sportschuhe): ehrlich sagen statt Unpassendes zeigen, ohne KI-Kosten
  const fehlt = wasFehlt(teile, k, profil);
  if (fehlt) return json({ vorschlaege: [], fehlt, quelle: "regeln" });

  // Ersatz ohne KI (keine KI eingerichtet, Limit erreicht, KI-Fehler). Für die Person sieht das
  // aus wie ein normales Ergebnis, es gibt keine Fehlermeldung.
  const ersatz = (grund: string) => json({ ...regeln(teile, profil, bisher), quelle: "regeln", grund });

  const anbieter = kiAnbieter();
  if (!anbieter) return ersatz("keine_ki");
  if (kiPausiert()) return ersatz("ki_pause");
  try {
    const grund = await limitErreicht(sb, userId, "outfit");
    if (grund) return ersatz(grund);
  } catch (e) {
    // Zählung nicht lesbar: sicherheitshalber keine KI (keine unkontrollierten Kosten)
    console.error("Limit-Prüfung fehlgeschlagen:", e);
    return ersatz("limit_unbekannt");
  }

  try {
    const { vorschlaege: ki, verbrauch } = await schlageOutfitsVor(teile, k, profil, mit, bisher, feedback, heuteBerlin());
    await verbrauchSpeichern(sb, userId, "outfit", verbrauch);
    const verlauf = verlaufSchluessel(bisher);
    // KI-Outfits gegenprüfen: Teile müssen zum Anlass passen (außer dem gewünschten Teil "Mit: …"),
    // klare Verstöße gegen die Farb- und Musterregeln fliegen raus
    const nachId = new Map(teile.map((t) => [t.id, t]));
    const regelkonform = ki.filter((o) => {
      const ts = o.teile.map((x) => nachId.get(x.item_id)).filter((t): t is Kleidungsstueck => !!t);
      return ts.every((t) => t.id === mit || artPasstZumAnlass(t, k.anlass)) && farbregelOk(ts, k, 1, true);
    });
    let vorschlaege: OutfitVorschlag[] = waehleNeue(regelkonform, verlauf, 3, mit);
    // Weniger als 3 neue KI-Outfits: mit neuen Regel-Vorschlägen auffüllen (ohne Wiederholungen)
    if (vorschlaege.length < 3) {
      const extra = regelVorschlaege(teile, k, profil, 3, seed, mit, [...bisher, ...vorschlaege.map((v) => v.teile)]);
      vorschlaege = waehleNeue([...vorschlaege, ...extra], verlauf, 3, mit);
    }
    if (!vorschlaege.length) return json({ ...regeln(teile, profil, []), quelle: "regeln", wiederholt: true });
    return json({ vorschlaege, quelle: verbrauch.anbieter, wiederholt: false });
  } catch (e) {
    console.error("KI-Outfits fehlgeschlagen:", e);
    await fehlerSpeichern(sb, "server", { message: `KI-Outfits: ${e instanceof Error ? e.message : String(e)}`, stack: e instanceof Error ? e.stack : null, url: "/api/ki/outfits" });
    // Fehlgeschlagene Aufrufe zählen mit (sie können trotzdem Kosten verursachen)
    await verbrauchSpeichern(sb, userId, "outfit", { anbieter: anbieter.name, modell: anbieter.modell, inputTokens: 0, outputTokens: 0, kostenUsd: 0, dauerMs: 0 }, false);
    return ersatz(e instanceof KiFehler && e.status === 402 ? "guthaben_leer" : "ki_fehler");
  }
}
