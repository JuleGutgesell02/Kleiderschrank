// POST /api/ki/analyse – ein Foto von der KI beschreiben lassen.
// Eingabe: { bild: "<base64>", mime: "image/jpeg" }
import { analysiereKleidungsstueck, kiAnbieter } from "@/lib/ai";
import { anfragendePerson, json } from "@/lib/ai/anfrage";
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
    const { merkmale } = await analysiereKleidungsstueck({ base64: bild, mime }, { nurDemo: true });
    return json({ merkmale, quelle: "demo" });
  }

  // Keine KI eingerichtet (AI_PROVIDER fehlt oder steht auf "aus"/"demo"):
  // keine erfundenen Beispielwerte speichern, sondern selbst ausfüllen lassen.
  if (!kiAnbieter()) return json({ fehler: "ki_aus" }, 503);

  const grund = await limitErreicht(person.sb, person.userId, "foto");
  if (grund) return json({ fehler: grund }, 429);

  try {
    const { merkmale, verbrauch } = await analysiereKleidungsstueck({ base64: bild, mime });
    if (verbrauch.anbieter !== "demo") await verbrauchSpeichern(person.sb, person.userId, "foto", verbrauch);
    return json({ merkmale, quelle: verbrauch.anbieter });
  } catch (e) {
    console.error("KI-Analyse fehlgeschlagen:", e);
    return json({ fehler: "ki_fehler" }, 502);
  }
}

