// Google Gemini. Achtung Nutzungsbedingungen: Für Apps, die Menschen in der EU
// nutzen, erlaubt Google laut "Gemini API Additional Terms" nur die bezahlte Stufe.
// Doku: https://ai.google.dev/gemini-api/docs
import { KiFehler, type KiAnbieter, type KiAnfrage } from "../typen";

export function geminiAnbieter(apiKey: string, modell = "gemini-3.5-flash-lite"): KiAnbieter {
  return {
    name: "gemini",
    modell,
    async frage({ system, prompt, bild, maxTokens }: KiAnfrage) {
      const parts: unknown[] = [];
      if (bild) parts.push({ inline_data: { mime_type: bild.mime, data: bild.base64 } });
      parts.push({ text: prompt });

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modell)}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: system }] },
            contents: [{ role: "user", parts }],
            generationConfig: {
              maxOutputTokens: maxTokens,
              temperature: bild ? 0.1 : 0.3, // Fotos: möglichst genau, Outfits: etwas Abwechslung
              responseMimeType: "application/json",
            },
          }),
          signal: AbortSignal.timeout(45_000),
        },
      );
      if (!res.ok) throw new KiFehler(`Gemini antwortet mit ${res.status}: ${(await res.text()).slice(0, 300)}`, res.status);
      const data = await res.json();
      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .map((p: { text?: string }) => p.text ?? "")
        .join("");
      return {
        text,
        inputTokens: data.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
      };
    },
  };
}
