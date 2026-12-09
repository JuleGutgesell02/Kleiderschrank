"use client";
import { ChipAuswahl } from "./ChipAuswahl";
import { ANLAESSE, FARBEN, JAHRESZEITEN, KATEGORIEN, MUSTER, STILE, T } from "@/lib/texte/de";
import type { Kategorie, Muster, TeilMerkmale } from "@/lib/typen";

const WAERME = ["", "sehr luftig", "luftig", "mittel", "warm", "sehr warm"];

/** Prüf- und Bearbeitungsformular für ein Kleidungsstück. "KI füllt aus, Mensch bestätigt." */
export function TeilFormular({ wert, onChange }: { wert: TeilMerkmale; onChange: (w: TeilMerkmale) => void }) {
  const setze = <K extends keyof TeilMerkmale>(k: K, v: TeilMerkmale[K]) => onChange({ ...wert, [k]: v });

  return (
    <div className="flex flex-col gap-6">
      <Feld titel="Name">
        <input className="eingabe" value={wert.name} maxLength={60} onChange={(e) => setze("name", e.target.value)} />
      </Feld>
      <Feld titel="Kategorie">
        <ChipAuswahl einzeln optionen={KATEGORIEN} werte={[wert.category]} onChange={(w) => w[0] && setze("category", w[0] as Kategorie)} />
      </Feld>
      <Feld titel="Genauere Art">
        <input className="eingabe" value={wert.subcategory} placeholder="z. B. Jeans, T-Shirt, Sneaker" onChange={(e) => setze("subcategory", e.target.value)} />
      </Feld>
      <Feld titel="Farben (Hauptfarbe zuerst, max. 3)">
        <ChipAuswahl farben optionen={FARBEN} werte={wert.colors} onChange={(w) => setze("colors", w.slice(0, 3))} />
      </Feld>
      <Feld titel="Muster">
        <ChipAuswahl einzeln optionen={MUSTER} werte={[wert.pattern]} onChange={(w) => w[0] && setze("pattern", w[0] as Muster)} />
      </Feld>
      <Feld titel="Material">
        <input className="eingabe" value={wert.material} placeholder="z. B. Baumwolle, Denim, Wolle" onChange={(e) => setze("material", e.target.value)} />
      </Feld>
      <Feld titel="Stil">
        <ChipAuswahl optionen={STILE} werte={wert.styles} onChange={(w) => setze("styles", w)} />
      </Feld>
      <Feld titel={T.hinzufuegen.anlassSelbst}>
        <ChipAuswahl optionen={ANLAESSE} werte={wert.occasions} onChange={(w) => setze("occasions", w)} />
      </Feld>
      <Feld titel="Jahreszeiten">
        <ChipAuswahl optionen={JAHRESZEITEN} werte={wert.seasons} onChange={(w) => setze("seasons", w)} />
      </Feld>
      <Feld titel={`Wärme: ${WAERME[wert.warmth] ?? ""}`}>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={wert.warmth}
          onChange={(e) => setze("warmth", Number(e.target.value))}
          className="w-full accent-[#A96F7C]"
          aria-label="Wärme von 1 (sehr luftig) bis 5 (sehr warm)"
        />
        <div className="beschriftung flex justify-between">
          <span>luftig</span>
          <span>warm</span>
        </div>
      </Feld>
      <label className="flex items-center justify-between gap-3">
        <span>Regentauglich</span>
        <input type="checkbox" className="h-6 w-6 accent-[#A96F7C]" checked={wert.rain_ok} onChange={(e) => setze("rain_ok", e.target.checked)} />
      </label>
    </div>
  );
}

function Feld({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-sans text-sm font-medium">{titel}</h3>
      {children}
    </section>
  );
}
