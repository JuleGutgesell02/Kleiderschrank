// Kleine Datums-Helfer (Datum immer als Text JJJJ-MM-TT, in der Zeitzone des Geräts).

export function heuteIso(d = new Date()) {
  const z = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - z).toISOString().slice(0, 10);
}

/** Tage zwischen zwei Daten (JJJJ-MM-TT), b minus a */
export function tageZwischen(a: string, b: string) {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86_400_000);
}

/** z. B. "Mo., 28. Dez." */
export function datumKurz(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short" });
}
