"use client";
import { FarbPunkt } from "./FarbPunkt";

/** Liste von Filter-Chips (Pillenform). Mehrfach- oder Einzelauswahl. */
export function ChipAuswahl({
  optionen,
  werte,
  onChange,
  einzeln = false,
  farben = false,
}: {
  optionen: Record<string, string | { label: string }>;
  werte: string[];
  onChange: (werte: string[]) => void;
  einzeln?: boolean;
  farben?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(optionen).map(([wert, o]) => {
        const label = typeof o === "string" ? o : o.label;
        const aktiv = werte.includes(wert);
        return (
          <button
            key={wert}
            type="button"
            className="chip"
            aria-pressed={aktiv}
            onClick={() => {
              if (einzeln) onChange(aktiv ? [] : [wert]);
              else onChange(aktiv ? werte.filter((w) => w !== wert) : [...werte, wert]);
            }}
          >
            {farben && <FarbPunkt farbe={wert} />}
            {label}
          </button>
        );
      })}
    </div>
  );
}
