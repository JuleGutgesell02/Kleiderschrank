// Wetter von Open-Meteo: kostenlos, ohne Anmeldung und ohne Schlüssel.
// https://open-meteo.com
import type { Wetter } from "@/lib/typen";

const WETTERCODES: [number[], string, string][] = [
  [[0], "klar", "☀️"],
  [[1, 2], "leicht bewölkt", "🌤️"],
  [[3], "bewölkt", "☁️"],
  [[45, 48], "Nebel", "🌫️"],
  [[51, 53, 55, 56, 57], "Nieselregen", "🌦️"],
  [[61, 63, 65, 66, 67, 80, 81, 82], "Regen", "🌧️"],
  [[71, 73, 75, 77, 85, 86], "Schnee", "🌨️"],
  [[95, 96, 99], "Gewitter", "⛈️"],
];

export function beschreibeCode(code: number) {
  const e = WETTERCODES.find(([codes]) => codes.includes(code));
  return { beschreibung: e?.[1] ?? "wechselhaft", symbol: e?.[2] ?? "🌥️", regen: code >= 51 && code < 100 && !(code >= 71 && code <= 77) };
}

export async function ladeWetter(lat: number, lon: number, ort: string): Promise<Wetter> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,precipitation&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Wetter nicht verfügbar");
  const d = await res.json();
  const code = Number(d.current?.weather_code ?? 3);
  const b = beschreibeCode(code);
  return {
    ort,
    temperatur: Math.round(Number(d.current?.temperature_2m ?? 15)),
    regen: b.regen || Number(d.current?.precipitation ?? 0) > 0.2,
    beschreibung: b.beschreibung,
    symbol: b.symbol,
  };
}

export type Ortsvorschlag = { name: string; land: string; region?: string; lat: number; lon: number };

export async function sucheOrt(name: string): Promise<Ortsvorschlag[]> {
  if (name.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name.trim())}&count=5&language=de&format=json`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const d = await res.json();
  return (d.results ?? []).map((r: { name: string; country?: string; admin1?: string; latitude: number; longitude: number }) => ({
    name: r.name,
    land: r.country ?? "",
    region: r.admin1,
    lat: r.latitude,
    lon: r.longitude,
  }));
}

export const wetterText = (w: Pick<Wetter, "temperatur" | "beschreibung" | "ort">) =>
  `${w.ort ? w.ort + ", " : ""}${w.temperatur} °C, ${w.beschreibung}`;
