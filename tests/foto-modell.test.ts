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
