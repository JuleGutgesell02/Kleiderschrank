import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schrank, teil } from "./hilfen";
import {
  kernSchluessel,
  poolFuerKi,
  regelVorschlaege,
  stilStimmig,
  verlaufSchluessel,
  vorfiltern,
  waehleNeue,
  type OutfitKontext,
} from "@/lib/outfit/regeln";
import { promptOutfit } from "@/lib/ai/prompts";
import { KEIN_STIL, STILE } from "@/lib/texte/de";
import { STIL_DEFINITIONEN } from "@/lib/stile";
import { STIL_STICHWORTE } from "@/lib/stiltest";
import type { OutfitVorschlag } from "@/lib/typen";

const warm: OutfitKontext = { anlass: "freizeit", stil: "casual", temperatur: 22, regen: false };
const o = (...ids: [string, string][]): OutfitVorschlag => ({
  name: "x",
  reasoning: "",
  teile: ids.map(([item_id, slot]) => ({ item_id, slot: slot as never })),
});

describe("Wiederholungen", () => {
  const a = o(["o1", "oberteil"], ["h1", "unterteil"], ["s1", "schuhe"]);
  const aMitTasche = o(["o1", "oberteil"], ["h1", "unterteil"], ["s1", "schuhe"], ["t1", "tasche"]);
  const aAndereSchuhe = o(["o1", "oberteil"], ["h1", "unterteil"], ["s2", "schuhe"]);
  const b = o(["o2", "oberteil"], ["h2", "unterteil"], ["s1", "schuhe"]);

  it("gleicher Kern = gleiches Outfit (Tasche/Jacke zählen nicht)", () => {
    expect(kernSchluessel(a.teile)).toBe(kernSchluessel(aMitTasche.teile));
  });
  it("frühere Outfits kommen nicht noch einmal", () => {
    const v = verlaufSchluessel([a.teile]);
    expect(waehleNeue([aMitTasche, b], v)).toEqual([b]);
  });
  it("sehr ähnliche (nur andere Schuhe) kommen nur als Reserve", () => {
    const v = verlaufSchluessel([a.teile]);
    expect(waehleNeue([aAndereSchuhe, b], v)).toEqual([b, aAndereSchuhe]);
  });
  it("innerhalb einer Antwort hat jedes Outfit andere Kleidung am Körper", () => {
    expect(waehleNeue([a, aAndereSchuhe, b], verlaufSchluessel([]))).toEqual([a, b]);
  });
  it("mit Pflichtteil (z. B. Kleid) sind Outfits mit anderen Schuhen erlaubt", () => {
    const k1 = o(["k1", "einteiler"], ["s1", "schuhe"]);
    const k2 = o(["k1", "einteiler"], ["s2", "schuhe"]);
    expect(waehleNeue([k1, k2], verlaufSchluessel([]), 3, "k1")).toHaveLength(2);
  });
  it("Regel-Vorschläge wiederholen sich über mehrere Runden nicht", () => {
    const teile = schrank();
    const gesehen: OutfitVorschlag[] = [];
    for (let runde = 0; runde < 3; runde++) {
      const neu = regelVorschlaege(teile, warm, null, 3, 1000 + runde, null, gesehen.map((g) => g.teile));
      for (const n of neu) expect(gesehen.map((g) => kernSchluessel(g.teile))).not.toContain(kernSchluessel(n.teile));
      gesehen.push(...neu);
    }
    // Im Testschrank gibt es für Freizeit bei 22 °C genau 5 Kombinationen (h2 ist nur für Arbeit)
    expect(gesehen.length).toBe(5);
  });
});

describe("Anlass und Stil", () => {
  const sportSchrank = () => [
    teil({ id: "bl", category: "oberteile", subcategory: "bluse", styles: ["elegant"] }),
    teil({ id: "ts", category: "oberteile", subcategory: "t-shirt", styles: ["sportlich", "casual"] }),
    teil({ id: "pu", category: "oberteile", subcategory: "pullover", styles: ["elegant", "business"] }),
    teil({ id: "le", category: "hosen", subcategory: "leggings", styles: ["sportlich"] }),
    teil({ id: "sh", category: "hosen", subcategory: "stoffhose", styles: ["business"] }),
    teil({ id: "pm", category: "schuhe", subcategory: "pumps", styles: ["elegant"] }),
    teil({ id: "mr", category: "roecke", subcategory: "midirock", styles: ["elegant", "romantisch"] }),
    teil({ id: "kl", category: "kleider", subcategory: "midikleid", styles: ["romantisch"] }),
    teil({ id: "sn", category: "schuhe", subcategory: "sneaker", styles: ["casual", "sportlich"] }),
  ];
  const sport: OutfitKontext = { anlass: "sport", stil: KEIN_STIL, temperatur: 20, regen: false };

  it("Sport: elegante Teile, Pumps, Rock und Kleid fliegen raus", () => {
    const ids = vorfiltern(sportSchrank(), sport).map((t) => t.id);
    expect(ids.sort()).toEqual(["le", "sn", "ts"]);
  });
  it("Sport ohne Stil: Regel-Outfits bestehen aus Sportteilen", () => {
    const r = regelVorschlaege(sportSchrank(), sport, null, 3, 7);
    expect(r.length).toBeGreaterThan(0);
    for (const v of r) expect(v.teile.map((t) => t.item_id).sort()).toEqual(["le", "sn", "ts"]);
  });
  it("gibt es keine Sportschuhe, kommen trotzdem keine Pumps (Anlass-Regel wird nie gelockert)", () => {
    const ohneSneaker = sportSchrank().filter((t) => t.id !== "sn");
    expect(vorfiltern(ohneSneaker, sport).some((t) => t.id === "pm")).toBe(false);
  });
  it("Leggings und Pumps passen vom Stil her nicht zusammen", () => {
    const t = sportSchrank();
    const nach = (id: string) => t.find((x) => x.id === id)!;
    expect(stilStimmig([nach("le"), nach("ts"), nach("pm")])).toBe(false);
    expect(stilStimmig([nach("le"), nach("ts"), nach("sn")])).toBe(true);
  });
  it("die KI-Liste enthält alle Kategorien, auch bei sehr vielen Teilen", () => {
    const viele = [
      ...Array.from({ length: 80 }, (_, i) => teil({ id: `ob${i}`, category: "oberteile", warmth: 2 })),
      ...Array.from({ length: 40 }, (_, i) => teil({ id: `ho${i}`, category: "hosen", warmth: 2 })),
      teil({ id: "sch", category: "schuhe", warmth: 2 }),
    ];
    const pool = poolFuerKi(viele, warm, null, 60);
    expect(pool).toHaveLength(60);
    expect(pool.some((t) => t.category === "schuhe")).toBe(true);
    expect(pool.some((t) => t.category === "hosen")).toBe(true);
  });
  it("jeder der 15 Stile hat eine Definition und Stichworte", () => {
    expect(Object.keys(STILE)).toHaveLength(15);
    for (const s of Object.keys(STILE)) {
      expect(STIL_DEFINITIONEN[s as keyof typeof STILE].teile.length).toBeGreaterThan(5);
      expect(STIL_STICHWORTE[s as keyof typeof STILE]).toBeTruthy();
    }
  });
  it("Prompt mit Stil enthält die Stil-Beschreibung, ohne Stil keinen Zwang", () => {
    const basis = { teileListe: "t1 | …", wetter: "20 °C", profil: "keine Angaben" };
    const mit = promptOutfit({ ...basis, anlass: "arbeit", stil: "business" });
    expect(mit).toContain("Gewünschter Stil: Business");
    expect(mit).toContain("Hosenanzüge");
    const ohne = promptOutfit({ ...basis, anlass: "sport", stil: KEIN_STIL, frueher: ["t1 + t2 + t3"] });
    expect(ohne).toContain("keine bestimmte Stilrichtung");
    expect(ohne).toContain("keine Blusen");
    expect(ohne).toContain("- t1 + t2 + t3");
    expect(ohne).not.toContain("Gewünschter Stil");
  });
});

// ---------------------------------------------------------------------------
// Route /api/ki/outfits mit nachgebauter Datenbank und KI
// ---------------------------------------------------------------------------
vi.mock("server-only", () => ({}));
const gespeichert: { outfit_items: { item_id: string; slot: string }[] }[] = [];
function abfrage(data: unknown) {
  const ergebnis = { data, error: null };
  const q: Record<string, unknown> = {};
  for (const f of ["select", "eq", "order", "limit", "gte"]) q[f] = () => q;
  q.maybeSingle = () => Promise.resolve(ergebnis);
  q.then = (r: (x: unknown) => unknown) => Promise.resolve(ergebnis).then(r);
  return q;
}
const tabellen: Record<string, unknown> = {};
vi.mock("@/lib/ai/anfrage", () => ({
  anfragendePerson: async () => ({ modus: "supabase", userId: "u1", sb: { from: (t: string) => abfrage(tabellen[t]) } }),
  json: (d: unknown, status = 200) => Response.json(d, { status }),
}));
const limits = { grund: null as string | null, wirft: false, gespeichert: [] as unknown[] };
vi.mock("@/lib/ai/limits", () => ({
  limitErreicht: async () => {
    if (limits.wirft) throw new Error("db");
    return limits.grund;
  },
  verbrauchSpeichern: async (...a: unknown[]) => void limits.gespeichert.push(a),
}));

describe("Route /api/ki/outfits", () => {
  const anfrage = (kontext: object, bisher: unknown = []) =>
    new Request("http://x/api/ki/outfits", { method: "POST", body: JSON.stringify({ kontext, seed: 5, bisher }) });
  let fetchKi: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv("AI_PROVIDER", "mistral");
    vi.stubEnv("MISTRAL_API_KEY", "test");
    tabellen.clothing_items = schrank();
    tabellen.profiles = null;
    tabellen.outfits = gespeichert;
    limits.grund = null;
    limits.wirft = false;
    limits.gespeichert = [];
    fetchKi = vi.fn();
    vi.stubGlobal("fetch", fetchKi);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const kiAntwort = (outfits: { kuerzel: string; slot: string }[][]) =>
    new Response(
      JSON.stringify({
        choices: [{ message: { content: JSON.stringify({ outfits: outfits.map((teile, i) => ({ name: `KI ${i}`, begruendung: "passt", teile })) }) } }],
        usage: { prompt_tokens: 1000, completion_tokens: 200 },
      }),
    );

  it("nutzt die KI und lässt Wiederholungen aus früheren Antworten weg", async () => {
    const { POST } = await import("@/app/api/ki/outfits/route");
    fetchKi.mockImplementation(async (_url: string, init: { body: string }) => {
      const prompt: string = JSON.parse(init.body).messages[1].content[0].text;
      // Zeilen "tN | Kategorie | Art | Name ..." → Kürzel des ersten Oberteils, der ersten Hose usw.
      const zeilen = prompt.split("\n").filter((z) => /^t\d+ \| /.test(z));
      const nach = (kat: string) => zeilen.filter((z) => z.split(" | ")[1] === kat).map((z) => z.split(" | ")[0]);
      const [ob, ho, sc] = [nach("Oberteile"), nach("Hosen"), nach("Schuhe")];
      return kiAntwort([
        [{ kuerzel: ob[0], slot: "oberteil" }, { kuerzel: ho[0], slot: "unterteil" }, { kuerzel: sc[0], slot: "schuhe" }],
        [{ kuerzel: ob[1], slot: "oberteil" }, { kuerzel: ho[1], slot: "unterteil" }, { kuerzel: sc[0], slot: "schuhe" }],
        [{ kuerzel: ob[0], slot: "oberteil" }, { kuerzel: ho[1], slot: "unterteil" }, { kuerzel: sc[1], slot: "schuhe" }],
      ]);
    });
    const r1 = await (await POST(anfrage(warm))).json();
    expect(r1.quelle).toBe("mistral");
    expect(r1.vorschlaege).toHaveLength(3);
    // Gleiche KI-Antwort noch einmal, diesmal mit den bisherigen Outfits: nichts darf sich wiederholen
    const r2 = await (await POST(anfrage(warm, r1.vorschlaege.map((v: OutfitVorschlag) => v.teile)))).json();
    const alt = new Set(r1.vorschlaege.map((v: OutfitVorschlag) => kernSchluessel(v.teile)));
    for (const v of r2.vorschlaege) expect(alt.has(kernSchluessel(v.teile))).toBe(false);
    expect(r2.vorschlaege.length).toBeGreaterThan(0);
    // Der Prompt der zweiten Anfrage nennt die früheren Kombinationen
    const prompt2: string = JSON.parse(fetchKi.mock.calls[1][1].body).messages[1].content[0].text;
    expect(prompt2).toContain("schon vorgeschlagen");
  });

  it("Tageslimit: Regel-Vorschläge ohne Fehlermeldung", async () => {
    const { POST } = await import("@/app/api/ki/outfits/route");
    limits.grund = "tageslimit";
    const res = await POST(anfrage(warm));
    const d = await res.json();
    expect(res.status).toBe(200);
    expect(d.quelle).toBe("regeln");
    expect(d.vorschlaege.length).toBeGreaterThan(0);
    expect(fetchKi).not.toHaveBeenCalled();
  });

  it("Zählung nicht lesbar: sicherheitshalber keine KI, aber trotzdem Vorschläge", async () => {
    const { POST } = await import("@/app/api/ki/outfits/route");
    limits.wirft = true;
    const res = await POST(anfrage(warm));
    expect(res.status).toBe(200);
    expect(fetchKi).not.toHaveBeenCalled();
  });

  it("„Keine bestimmte Stilrichtung“ wird angenommen, unbekannte Stile nicht", async () => {
    const { POST } = await import("@/app/api/ki/outfits/route");
    limits.grund = "tageslimit";
    expect((await POST(anfrage({ ...warm, stil: KEIN_STIL }))).status).toBe(200);
    expect((await POST(anfrage({ ...warm, stil: "business" }))).status).toBe(200);
    expect((await POST(anfrage({ ...warm, stil: "quatsch" }))).status).toBe(400);
  });

  it("Guthaben leer (402): Regel-Vorschläge, Aufruf wird gezählt, danach Pause ohne weitere KI-Aufrufe", async () => {
    const { POST } = await import("@/app/api/ki/outfits/route");
    fetchKi.mockResolvedValue(new Response("billing", { status: 402 }));
    const d = await (await POST(anfrage(warm))).json();
    expect(d.quelle).toBe("regeln");
    expect(d.vorschlaege.length).toBeGreaterThan(0);
    expect(limits.gespeichert).toHaveLength(1);
    await POST(anfrage(warm));
    expect(fetchKi).toHaveBeenCalledTimes(1);
  });
});
