// Preise pro 1 Million Tokens in US-Dollar (Eingabe, Ausgabe).
// Kostenlose Stufen (Mistral "Experiment", Gemini Free) kosten 0.
// Bitte bei Anbieterwechsel prüfen und anpassen.
const PREISE: Record<string, { ein: number; aus: number }> = {
  // Mistral Small (Alias mistral-small-latest), Stand Dezember 2026. Bitte mit mistral.ai/pricing abgleichen.
  "mistral-small-latest": { ein: 0.15, aus: 0.6 },
  // Mistral Large 4 (für Fotos), Stand Dezember 2026: docs.mistral.ai/inference/pricing
  "mistral-large-latest": { ein: 0.7, aus: 2.1 },
  // Anthropic, Stand Dezember 2026 laut MVP-Plan
  "claude-haiku-5-5": { ein: 0.1, aus: 0.5 },
  "claude-sonnet-5-5": { ein: 2, aus: 10 },
  "claude-opus-5-5": { ein: 4, aus: 20 },
};

export function kostenUsd(anbieter: string, modell: string, ein: number, aus: number): number {
  if (anbieter === "demo") return 0;
  // Unbekannte Modelle: 0 (die Limits zählen trotzdem jeden Aufruf). Preise oben ergänzen.
  const p = PREISE[modell];
  if (!p) return 0;
  return (ein * p.ein + aus * p.aus) / 1_000_000;
}
