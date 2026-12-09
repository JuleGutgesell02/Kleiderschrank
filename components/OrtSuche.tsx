"use client";
import { useState } from "react";
import { sucheOrt, type Ortsvorschlag } from "@/lib/wetter";

/** Ort eingeben und aus Vorschlägen wählen (Open-Meteo Geocoding, kostenlos). */
export function OrtSuche({ onGewaehlt, start = "" }: { onGewaehlt: (o: Ortsvorschlag) => void; start?: string }) {
  const [text, setText] = useState(start);
  const [treffer, setTreffer] = useState<Ortsvorschlag[]>([]);
  const [sucht, setSucht] = useState(false);

  async function suchen(e?: React.FormEvent) {
    e?.preventDefault();
    setSucht(true);
    setTreffer(await sucheOrt(text).catch(() => []));
    setSucht(false);
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={suchen} className="flex gap-2">
        <input className="eingabe" placeholder="z. B. Hannover" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="knopf-zweit shrink-0" disabled={text.trim().length < 2 || sucht}>
          Suchen
        </button>
      </form>
      {treffer.length > 0 && (
        <ul className="karte divide-y divide-sand">
          {treffer.map((o) => (
            <li key={`${o.lat},${o.lon}`}>
              <button
                className="w-full px-4 py-3 text-left"
                onClick={() => {
                  onGewaehlt(o);
                  setText(o.name);
                  setTreffer([]);
                }}
              >
                {o.name}
                <span className="beschriftung"> · {[o.region, o.land].filter(Boolean).join(", ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
