// Gemeinsame Schnittstelle für alle KI-Anbieter.
// Jeder Anbieter (Mistral, Gemini, Anthropic, Demo) liefert dieselben zwei Fähigkeiten:
// ein Bild beschreiben und einen Text beantworten, jeweils als JSON-Text.

export type KiAnfrage = {
  system: string;
  prompt: string;
  /** Optional: ein Foto als Base64 (ohne "data:"-Präfix) */
  bild?: { base64: string; mime: string };
  /** Höchstzahl der Antwort-Tokens (Kostenbremse) */
  maxTokens: number;
};

export type KiAntwort = {
  text: string;
  inputTokens: number;
  outputTokens: number;
};

export interface KiAnbieter {
  name: string;
  modell: string;
  frage(anfrage: KiAnfrage): Promise<KiAntwort>;
}

export class KiFehler extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "KiFehler";
  }
}
