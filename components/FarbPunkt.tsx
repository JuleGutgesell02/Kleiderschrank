import { FARBEN } from "@/lib/texte/de";

export function FarbPunkt({ farbe, gross = false }: { farbe?: string; gross?: boolean }) {
  if (!farbe) return null;
  const f = FARBEN[farbe];
  const wert = f?.hex ?? "#ccc";
  return (
    <span
      title={f?.label ?? farbe}
      className={`inline-block shrink-0 rounded-full border border-sand ${gross ? "h-5 w-5" : "h-3 w-3"}`}
      style={{ background: wert }}
    />
  );
}
