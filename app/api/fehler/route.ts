// POST /api/fehler – Fehler aus dem Browser in error_logs speichern (nur für angemeldete Personen).
// Eingabe: { message, stack?, url? }
import { anfragendePerson, json } from "@/lib/ai/anfrage";
import { fehlerSpeichern } from "@/lib/fehlerlog";

// Einfache Bremse pro Server-Instanz: höchstens 20 Meldungen pro Person und Minute
const zaehler = new Map<string, { start: number; anzahl: number }>();
function zuViele(userId: string) {
  const jetzt = Date.now();
  const z = zaehler.get(userId);
  if (!z || jetzt - z.start > 60_000) {
    zaehler.set(userId, { start: jetzt, anzahl: 1 });
    return false;
  }
  z.anzahl++;
  return z.anzahl > 20;
}

export async function POST(req: Request) {
  const person = await anfragendePerson();
  // Demo-Modus oder nicht angemeldet: nichts speichern (sonst könnte jede*r die Tabelle füllen)
  if (person.modus !== "supabase") return json({ ok: false }, 202);
  if (zuViele(person.userId)) return json({ ok: false }, 429);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ fehler: "ungueltig" }, 400);
  }
  if (!body.message) return json({ fehler: "ungueltig" }, 400);
  await fehlerSpeichern(person.sb, "browser", {
    message: String(body.message),
    stack: body.stack ? String(body.stack) : null,
    url: body.url ? String(body.url) : null,
    user_agent: req.headers.get("user-agent"),
  });
  return json({ ok: true });
}
