import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { analysiereKleidungsstueck, kiAnbieter } from "@/lib/ai";

const gut = { category: "oberteile", subcategory: "top", name: "Rotes Top", aermel: "keine", hosenbeine: "nein", colors: ["rot"], confidence: 0.9 };
const ok = (o: object) => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(o) } }], usage: { prompt_tokens: 1000, completion_tokens: 100 } }));
const modelle = () => vi.mocked(fetch).mock.calls.map((c) => JSON.parse(String(c[1]?.body)).model);

beforeEach(() => {
  vi.stubEnv("AI_PROVIDER", "mistral");
  vi.stubEnv("MISTRAL_API_KEY", "x");
  vi.stubEnv("AI_MODEL", "");
  vi.stubEnv("AI_MODEL_FOTO", "");
  vi.stubGlobal("fetch", vi.fn());
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it("Fotos nutzen das große Modell, Outfits das kleine", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(ok(gut));
  const r = await analysiereKleidungsstueck({ base64: "abc", mime: "image/jpeg" });
  expect(modelle()).toEqual(["mistral-large-latest"]);
  expect(kiAnbieter()?.modell).toBe("mistral-small-latest");
  expect(r.verbrauch.kostenUsd).toBeCloseTo(0.00091);
});
it("zählt beide Anfragen bei einer zweiten Prüfung", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(ok({ ...gut, subcategory: "langarmshirt" })).mockResolvedValueOnce(ok(gut));
  const r = await analysiereKleidungsstueck({ base64: "abc", mime: "image/jpeg" });
  expect(r.merkmale.subcategory).toBe("top");
  expect(r.verbrauch.inputTokens).toBe(2000);
});
it("weicht auf das kleine Modell aus, wenn das große nicht verfügbar ist", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(new Response("Invalid model", { status: 400 })).mockResolvedValueOnce(ok(gut));
  const r = await analysiereKleidungsstueck({ base64: "abc", mime: "image/jpeg" });
  expect(modelle()).toEqual(["mistral-large-latest", "mistral-small-latest"]);
  expect(r.verbrauch.modell).toBe("mistral-small-latest");
});

const roh = (content: unknown) => new Response(JSON.stringify({ choices: [{ message: { content } }], usage: { prompt_tokens: 1000, completion_tokens: 100 } }));
it("liest die Antwort des großen Modells: Gedanken und Text als Liste", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(roh([
    { type: "thinking", thinking: [{ type: "text", text: "Vielleicht {ein Hemd}?" }] },
    { type: "text", text: JSON.stringify(gut) },
  ]));
  const r = await analysiereKleidungsstueck({ base64: "abc", mime: "image/jpeg" });
  expect(r.merkmale.subcategory).toBe("top");
  expect(modelle()).toEqual(["mistral-large-latest"]);
  const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body));
  expect(body.reasoning_effort).toBe("low");
  expect(body.max_tokens).toBeGreaterThan(3000);
});
it("weicht aus, wenn das große Modell keine lesbare Antwort gibt", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(roh([{ type: "thinking", thinking: [] }])).mockResolvedValueOnce(ok(gut));
  const r = await analysiereKleidungsstueck({ base64: "abc", mime: "image/jpeg" });
  expect(r.merkmale.subcategory).toBe("top");
  expect(modelle()).toEqual(["mistral-large-latest", "mistral-small-latest"]);
});
it("probiert bei leerem Guthaben kein zweites Modell", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(new Response("", { status: 402 }));
  await expect(analysiereKleidungsstueck({ base64: "abc", mime: "image/jpeg" })).rejects.toThrow("402");
  expect(modelle()).toHaveLength(1);
});
