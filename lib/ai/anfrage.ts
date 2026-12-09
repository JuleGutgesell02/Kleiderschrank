// Gemeinsame Hilfen für die KI-Server-Funktionen: wer fragt an?
import "server-only";
import { supabaseEingerichtet } from "@/lib/supabase/config";
import { supabaseServer } from "@/lib/supabase/server";

export async function anfragendePerson() {
  if (!supabaseEingerichtet) return { modus: "demo" as const };
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { modus: "abgelehnt" as const };
  return { modus: "supabase" as const, sb, userId };
}

export const json = (daten: unknown, status = 200) => Response.json(daten, { status });
