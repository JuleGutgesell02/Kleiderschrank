// POST /api/ki/analyse – ein Foto von der KI beschreiben lassen.
// Eingabe: { bild: "<base64>", mime: "image/jpeg" }
import { analysiereKleidungsstueck, kiAnbieter, kiPausiert } from "@/lib/ai";
import { anfragendePerson, json } from "@/lib/ai/anfrage";
import { fehlerSpeichern } from "@/lib/fehlerlog";
import { limitErreicht, verbrauchSpeichern } from "@/lib/ai/limits";

const MAX_BASE64 = 2_800_000; // ca. 2 MB Foto. Verkleinerte Fotos haben ca. 150–250 KB.
const ERLAUBT = ["image/jpeg", "image/webp", "image/png"];

export async function POST(req: Request) {
  const person = await anfragendePerson();
  if (person.modus === "abgelehnt") return json({ fehler: "nicht_angemeldet" }, 401);

  let body: { bild?: string; mime?: string };
  try {
    body = await req.json();
  } catch {
    return json({ fehler: "ungueltig" }, 400);
  }
  const bild = typeof body.bild === "string" ? body.bild : "";
  const mime = ERLAUBT.includes(String(body.mime)) ? String(body.mime) : "";
  if (!bild || !mime) return json({ fehler: "ungueltig" }, 400);
  if (bild.length > MAX_BASE64) return json({ fehler: "zu_gross" }, 413);

  // Demo-Modus ohne Login: niemals echte KI aufrufen (sonst könnte jede*r unser Kontingent verbrauchen)
  if (person.modus === "demo") {
    const { merkmale, rueckfrage } = await analysiereKleidungsstueck({ base64: bild, mime }, { nurDemo: true });
    return json({ merkmale, rueckfrage, quelle: "demo" });
  }

  // Keine KI eingerichtet (AI_PROVIDER fehlt oder steht auf "aus"/"demo"):
  // keine erfundenen Beispielwerte speichern, sondern selbst ausfüllen lassen.
  const anbieter = kiAnbieter("foto");
  if (!anbieter) return json({ fehler: "ki_aus" }, 503);
  if (kiPausiert()) return json({ fehler: "ki_fehler" }, 503);

  try {
    const grund = await limitErreicht(person.sb, person.userId, "foto");
    if (grund) return json({ fehler: grund }, 429);
  } catch (e) {
    console.error("Limit-Prüfung fehlgeschlagen:", e);
    return json({ fehler: "ki_fehler" }, 503);
  }

  try {
    const { merkmale, rueckfrage, verbrauch } = await analysiereKleidungsstueck({ base64: bild, mime });
    if (verbrauch.anbieter !== "demo") await verbrauchSpeichern(person.sb, person.userId, "foto", verbrauch);
    return json({ merkmale, rueckfrage, quelle: verbrauch.anbieter });
  } catch (e) {
    console.error("KI-Analyse fehlgeschlagen:", e);
    await fehlerSpeichern(person.sb, "server", { message: `KI-Analyse: ${e instanceof Error ? e.message : String(e)}`, stack: e instanceof Error ? e.stack : null, url: "/api/ki/analyse" });
    // Fehlgeschlagene Aufrufe zählen mit (sie können trotzdem Kosten verursachen)
    await verbrauchSpeichern(person.sb, person.userId, "foto", { anbieter: anbieter.name, modell: anbieter.modell, inputTokens: 0, outputTokens: 0, kostenUsd: 0, dauerMs: 0 }, false);
    return json({ fehler: "ki_fehler" }, 502);
  }
}

