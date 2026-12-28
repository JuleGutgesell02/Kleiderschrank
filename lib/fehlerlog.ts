// Fehler sammeln, ohne zusätzlichen Dienst: Einträge landen in der Supabase-Tabelle error_logs.
// Ansehen: Supabase → Table Editor → error_logs. Es werden keine Formulareingaben oder Fotos gespeichert,
// nur Fehlermeldung, Seite und Browser-Typ.
import type { SupabaseClient } from "@supabase/supabase-js";

export type FehlerEintrag = { message: string; stack?: string | null; url?: string | null; user_agent?: string | null };

/** E-Mail-Adressen und lange Zahlen/Tokens aus Texten entfernen, bevor sie gespeichert werden. */
export function bereinigeText(text: unknown, max: number): string {
  return String(text ?? "")
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, "[token]")
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, "[id]")
    .slice(0, max);
}

/** Seite ohne Suchparameter (dort könnten Codes oder E-Mails stehen) */
export function bereinigeUrl(url: unknown): string {
  try {
    const u = new URL(String(url ?? ""), "http://x");
    return u.pathname.slice(0, 500);
  } catch {
    return "";
  }
}

/** Server-Fehler speichern (Fehler beim Speichern selbst werden nur geloggt, nie weitergeworfen). */
export async function fehlerSpeichern(sb: SupabaseClient, quelle: "browser" | "server", f: FehlerEintrag) {
  try {
    const { error } = await sb.from("error_logs").insert({
      source: quelle,
      message: bereinigeText(f.message, 1000) || "(ohne Meldung)",
      stack: f.stack ? bereinigeText(f.stack, 4000) : null,
      url: f.url ? bereinigeUrl(f.url) : null,
      user_agent: f.user_agent ? String(f.user_agent).slice(0, 300) : null,
    });
    if (error) console.error("Fehler-Log nicht gespeichert:", error.message);
  } catch (e) {
    console.error("Fehler-Log nicht gespeichert:", e);
  }
}
