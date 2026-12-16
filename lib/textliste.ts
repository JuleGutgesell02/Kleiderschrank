// Freitext-Angaben (z. B. "Was trägst du nicht?") werden als Liste gespeichert,
// damit ältere Einträge aus Auswahl-Chips weiter funktionieren.
import { KATEGORIEN, KLEIDUNGSWUENSCHE } from "@/lib/texte/de";

const BEKANNT: Record<string, string> = { ...KATEGORIEN, ...KLEIDUNGSWUENSCHE };

export function textZuListe(text: string): string[] {
  return text.trim() ? [text.slice(0, 300)] : [];
}

export function listeZuText(liste: string[] | null | undefined): string {
  return (liste ?? []).map((w) => BEKANNT[w] ?? w).join(", ");
}
