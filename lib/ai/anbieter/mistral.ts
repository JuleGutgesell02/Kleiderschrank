// Mistral AI (Paris). API mit Prepaid-Guthaben (Pay-as-you-go).
// Doku: https://docs.mistral.ai/studio-api/conversations/vision
import { KiFehler, type KiAnbieter, type KiAnfrage } from "../typen";

export function mistralAnbieter(apiKey: string, modell = "mistral-small-latest"): KiAnbieter {
  return {
    name: "mistral",
    modell,
    async frage({ system, prompt, bild, maxTokens }: KiAnfrage) {
      const inhalt: unknown[] = [{ type: "text", text: prompt }];
      if (bild) inhalt.push({ type: "image_url", image_url: `data:${bild.mime};base64,${bild.base64}` });

      const res = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: modell,
          max_tokens: maxTokens,
          temperature: bild ? 0.1 : 0.3, // Fotos: möglichst genau, Outfits: etwas Abwechslung
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: inhalt },
          ],
        }),
        signal: AbortSignal.timeout(45_000),
      });
      if (!res.ok) throw new KiFehler(`Mistral antwortet mit ${res.status}: ${(await res.text()).slice(0, 300)}`, res.status);
      const data = await res.json();
      return {
        text: data.choices?.[0]?.message?.content ?? "",
        inputTokens: data.usage?.prompt_tokens ?? 0,
        outputTokens: data.usage?.completion_tokens ?? 0,
      };
    },
  };
}
