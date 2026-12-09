// GET /api/ki/verbrauch – wie viele KI-Aufrufe hat die Person heute schon genutzt?
import { kiName } from "@/lib/ai";
import { anfragendePerson, json } from "@/lib/ai/anfrage";
import { LIMITS, verbrauchHeute } from "@/lib/ai/limits";

export async function GET() {
  const person = await anfragendePerson();
  if (person.modus === "abgelehnt") return json({ fehler: "nicht_angemeldet" }, 401);
  if (person.modus === "demo")
    return json({ fotos: 0, outfits: 0, limitFotos: LIMITS.fotosProTag, limitOutfits: LIMITS.outfitsProTag, ki: "demo" });
  const heute = await verbrauchHeute(person.sb, person.userId);
  return json({ ...heute, ki: kiName() });
}
