// Anthropic (Claude). Abrechnung über Prepaid-Guthaben in der Claude Console.
// Doku: https://docs.claude.com/en/api/messages
import { KiFehler, type KiAnbieter, type KiAnfrage } from "../typen";

export function anthropicAnbieter(apiKey: string, modell = "claude-haiku-5-5"): KiAnbieter {
  return {
    name: "anthropic",
    modell,
    async frage({ system, prompt, bild, maxTokens }: KiAnfrage) {
      const content: unknown[] = [];
      if (bild) content.push({ type: "image", source: { type: "base64", media_type: bild.mime, data: bild.base64 } });
      content.push({ type: "text", text: prompt });

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: modell,
          max_tokens: maxTokens,
          system,
          messages: [{ role: "user", content }],
        }),
        signal: AbortSignal.timeout(45_000),
      });
      if (!res.ok) throw new KiFehler(`Anthropic antwortet mit ${res.status}: ${(await res.text()).slice(0, 300)}`, res.status);
      const data = await res.json();
      const text = (data.content ?? [])
        .filter((b: { type: string }) => b.type === "text")
        .map((b: { text: string }) => b.text)
        .join("");
      return {
        text,
        inputTokens: data.usage?.input_tokens ?? 0,
        outputTokens: data.usage?.output_tokens ?? 0,
      };
    },
  };
}
