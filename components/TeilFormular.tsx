"use client";
import { ChipAuswahl } from "./ChipAuswahl";
import { ARTEN, findeArt } from "@/lib/arten";
import { FARBEN, JAHRESZEITEN, KATEGORIEN, MUSTER, WAERME } from "@/lib/texte/de";
import type { Kategorie, Muster, TeilMerkmale } from "@/lib/typen";

/** Sind alle Pflichtangaben da? (Kategorie, mindestens eine Farbe, Wärme) */
export function pflichtfelderOk(w: TeilMerkmale) {
  return Boolean(w.category) && w.colors.length > 0 && w.warmth >= 1 && w.warmth <= 5;
}

/**
 * Prüf- und Bearbeitungsformular für ein Kleidungsstück. "KI füllt aus, Mensch bestätigt."
 * Stil, Anlass und Regentauglichkeit fragen wir bewusst nicht ab, weil sie je nach
 * Kombination unterschiedlich sind. Die KI schätzt sie im Hintergrund für die Outfit-Vorschläge.
 */
export function TeilFormular({ wert, onChange }: { wert: TeilMerkmale; onChange: (w: TeilMerkmale) => void }) {
  const setze = <K extends keyof TeilMerkmale>(k: K, v: TeilMerkmale[K]) => onChange({ ...wert, [k]: v });
  // Passt die "Genauere Art" nicht mehr zur neuen Kategorie (z. B. "jeans" bei Oberteile), wird sie geleert.
  const kategorieWaehlen = (k: Kategorie) => {
    const art = findeArt(wert.subcategory);
    onChange({ ...wert, category: k, subcategory: art && ARTEN[art].kategorie !== k ? "" : wert.subcategory });
  };

  return (
    <div className="flex flex-col gap-6">
      <Feld titel="Kategorie" pflicht fehlt={!wert.category}>
        <ChipAuswahl einzeln optionen={KATEGORIEN} werte={[wert.category]} onChange={(w) => w[0] && kategorieWaehlen(w[0] as Kategorie)} />
      </Feld>
      <Feld titel="Farben (Hauptfarbe zuerst, max. 3)" pflicht fehlt={wert.colors.length === 0}>
        <ChipAuswahl farben optionen={FARBEN} werte={wert.colors} onChange={(w) => setze("colors", w.slice(0, 3))} />
      </Feld>
      <Feld titel="Wärme" pflicht fehlt={!wert.warmth}>
        <ChipAuswahl einzeln optionen={WAERME} werte={wert.warmth ? [String(wert.warmth)] : []} onChange={(w) => w[0] && setze("warmth", Number(w[0]))} />
      </Feld>
      <Feld titel="Name">
        <input className="eingabe" value={wert.name} maxLength={60} placeholder="z. B. Hellblaue Jeans" onChange={(e) => setze("name", e.target.value)} />
      </Feld>
      <Feld titel="Genauere Art">
        <input className="eingabe" value={wert.subcategory} placeholder="z. B. Jeans, T-Shirt, Sneaker" onChange={(e) => setze("subcategory", e.target.value)} />
      </Feld>
      <Feld titel="Muster">
        <ChipAuswahl einzeln optionen={MUSTER} werte={[wert.pattern]} onChange={(w) => w[0] && setze("pattern", w[0] as Muster)} />
      </Feld>
      <Feld titel="Material">
        <input className="eingabe" value={wert.material} placeholder="z. B. Baumwolle, Denim, Wolle" onChange={(e) => setze("material", e.target.value)} />
      </Feld>
      <Feld titel="Jahreszeiten">
        <ChipAuswahl optionen={JAHRESZEITEN} werte={wert.seasons} onChange={(w) => setze("seasons", w)} />
      </Feld>
    </div>
  );
}

function Feld({ titel, pflicht, fehlt, children }: { titel: string; pflicht?: boolean; fehlt?: boolean; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-sans text-sm font-medium">
        {titel}
        {pflicht && <span className={fehlt ? "text-terrakotta" : "text-mauve"}> *</span>}
      </h3>
      {children}
    </section>
  );
}
