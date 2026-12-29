// Mistral AI (Paris). API mit Prepaid-Guthaben (Pay-as-you-go).
// Doku: https://docs.mistral.ai/inference/conversations/vision und .../conversations/reasoning
import { KiFehler, type KiAnbieter, type KiAnfrage } from "../typen";

/** Mistral Large 4 denkt immer erst nach ("reasoning"). Das lässt sich nur verringern, nicht abschalten. */
const denktImmer = (modell: string) => /^mistral-large-(latest|4)/.test(modell);
/** Platz fürs Nachdenken, zusätzlich zur eigentlichen Antwort. Bezahlt wird nur, was wirklich gebraucht wird. */
const DENK_TOKENS = 4000;

/** Die Antwort ist ein Text oder (bei nachdenkenden Modellen) eine Liste aus Gedanken und Text. Wir brauchen nur den Text. */
export function antwortText(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.map((c) => (c?.type === "text" && typeof c.text === "string" ? c.text : "")).join("");
}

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
          ...(denktImmer(modell)
            ? { max_tokens: maxTokens + DENK_TOKENS, reasoning_effort: "low" }
            : { max_tokens: maxTokens, temperature: bild ? 0.1 : 0.6 }), // Fotos: möglichst genau, Outfits: mehr Abwechslung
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
        text: antwortText(data.choices?.[0]?.message?.content),
        inputTokens: data.usage?.prompt_tokens ?? 0,
        outputTokens: data.usage?.completion_tokens ?? 0,
      };
    },
  };
}
