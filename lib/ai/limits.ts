// Kostenbremse auf dem Server: Tageslimits pro Person und ein Monatslimit für alle zusammen.
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Verbrauch } from "./index";

const zahl = (v: string | undefined, standard: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : standard;
};

export const LIMITS = {
  fotosProTag: zahl(process.env.AI_LIMIT_FOTOS_PRO_TAG, 40),
  outfitsProTag: zahl(process.env.AI_LIMIT_OUTFITS_PRO_TAG, 30),
  gesamtProMonat: zahl(process.env.AI_LIMIT_GESAMT_PRO_MONAT, 2000),
};

function heuteBeginn() {
  // Tagesbeginn in deutscher Zeit
  const jetzt = new Date();
  const berlin = new Date(jetzt.toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const versatz = berlin.getTime() - jetzt.getTime();
  berlin.setHours(0, 0, 0, 0);
  return new Date(berlin.getTime() - versatz).toISOString();
}

export async function verbrauchHeute(sb: SupabaseClient, userId: string) {
  const { data, error } = await sb
    .from("ai_usage")
    .select("kind")
    .eq("user_id", userId)
    .gte("created_at", heuteBeginn());
  if (error) throw new Error(error.message);
  const fotos = (data ?? []).filter((r) => r.kind === "foto").length;
  const outfits = (data ?? []).filter((r) => r.kind === "outfit").length;
  return { fotos, outfits, limitFotos: LIMITS.fotosProTag, limitOutfits: LIMITS.outfitsProTag };
}

/** Gibt einen Grund zurück, falls das Limit erreicht ist, sonst null. */
export async function limitErreicht(sb: SupabaseClient, userId: string, art: "foto" | "outfit"): Promise<string | null> {
  const heute = await verbrauchHeute(sb, userId);
  if (art === "foto" && heute.fotos >= LIMITS.fotosProTag) return "tageslimit";
  if (art === "outfit" && heute.outfits >= LIMITS.outfitsProTag) return "tageslimit";
  const { data, error } = await sb.rpc("ai_usage_month_total");
  if (error) throw new Error(error.message);
  const calls = Number((Array.isArray(data) ? data[0] : data)?.calls ?? 0);
  if (calls >= LIMITS.gesamtProMonat) return "monatslimit";
  return null;
}

export async function verbrauchSpeichern(
  sb: SupabaseClient,
  userId: string,
  art: "foto" | "outfit",
  v: Verbrauch,
  ok = true,
) {
  const { error } = await sb.from("ai_usage").insert({
    user_id: userId,
    kind: art,
    provider: v.anbieter,
    model: v.modell,
    input_tokens: v.inputTokens,
    output_tokens: v.outputTokens,
    cost_usd: v.kostenUsd,
    duration_ms: v.dauerMs,
    ok,
  });
  // Ohne Eintrag würde dieser Aufruf nicht gezählt: im Log sichtbar machen
  if (error) console.error("KI-Verbrauch konnte nicht gespeichert werden:", error.message);
}
