"use client";
import type { Kleidungsstueck, OutfitTeil, Slot } from "@/lib/typen";
import { IconHerz, IconTauschen } from "./Icons";

type Props = {
  name: string;
  begruendung?: string | null;
  teile: OutfitTeil[];
  alleTeile: Map<string, Kleidungsstueck>;
  favorit?: boolean;
  onFavorit?: () => void;
  onTeilTippen?: (itemId: string) => void;
  fuss?: React.ReactNode;
};

function Kachel({ teil, onTeilTippen }: { teil?: Kleidungsstueck; onTeilTippen?: (itemId: string) => void }) {
  if (!teil) return null;
  return (
    <button
      type="button"
      onClick={() => onTeilTippen?.(teil.id)}
      disabled={!onTeilTippen}
      className="group relative w-full overflow-hidden rounded-[12px] border border-sand bg-flaeche"
      aria-label={onTeilTippen ? `${teil.name} austauschen` : teil.name}
    >
      {teil.bild_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={teil.bild_url} alt={teil.name} className="h-full w-full object-cover" />
      ) : (
        <span className="p-2 text-xs text-taupe">{teil.name}</span>
      )}
      {onTeilTippen && (
        <span className="absolute right-1.5 bottom-1.5 rounded-full bg-flaeche/90 p-1 text-mauve">
          <IconTauschen width={14} height={14} />
        </span>
      )}
    </button>
  );
}

/** Outfit-Karte: Collage der Teile (Oberteil oben, Hose und Schuhe unten, Jacke und Tasche seitlich). */
export function OutfitKarte({ name, begruendung, teile, alleTeile, favorit, onFavorit, onTeilTippen, fuss }: Props) {
  const nachSlot = (slot: Slot) => teile.filter((t) => t.slot === slot).map((t) => alleTeile.get(t.item_id)).filter(Boolean) as Kleidungsstueck[];
  const oberteil = nachSlot("oberteil")[0];
  const unterteil = nachSlot("unterteil")[0];
  const kleid = nachSlot("einteiler")[0];
  const schuhe = nachSlot("schuhe")[0];
  const jacke = nachSlot("jacke")[0];
  const tasche = nachSlot("tasche")[0];
  const accessoire = nachSlot("accessoire")[0];


  return (
    <article className="karte overflow-hidden">
      <div className="grid grid-cols-[1fr_1.4fr_1fr] grid-rows-[repeat(3,minmax(0,1fr))] gap-2 bg-leinen/60 p-3" style={{ aspectRatio: "4 / 4.6" }}>
        <div className="col-start-1 row-span-2 row-start-1 flex">
          <Kachel teil={jacke} onTeilTippen={onTeilTippen} />
        </div>
        {kleid ? (
          <div className="col-start-2 row-span-2 row-start-1 flex">
            <Kachel teil={kleid} onTeilTippen={onTeilTippen} />
          </div>
        ) : (
          <>
            <div className="col-start-2 row-start-1 flex">
              <Kachel teil={oberteil} onTeilTippen={onTeilTippen} />
            </div>
            <div className="col-start-2 row-start-2 flex">
              <Kachel teil={unterteil} onTeilTippen={onTeilTippen} />
            </div>
          </>
        )}
        <div className="col-start-2 row-start-3 flex">
          <Kachel teil={schuhe} onTeilTippen={onTeilTippen} />
        </div>
        <div className="col-start-3 row-span-2 row-start-1 flex">
          <Kachel teil={tasche} onTeilTippen={onTeilTippen} />
        </div>
        <div className="col-start-3 row-start-3 flex">
          <Kachel teil={accessoire} onTeilTippen={onTeilTippen} />
        </div>
      </div>
      <div className="flex items-start justify-between gap-3 p-4">
        <div>
          <h3 className="text-[20px] leading-snug">{name}</h3>
          {begruendung && <p className="mt-1 text-sm text-taupe">{begruendung}</p>}
        </div>
        {onFavorit && (
          <button onClick={onFavorit} className="-mr-1 rounded-full p-1 text-mauve" aria-pressed={!!favorit} aria-label="Als Favorit speichern">
            <IconHerz gefuellt={favorit} width={28} height={28} />
          </button>
        )}
      </div>
      {fuss && <div className="border-t border-sand px-4 py-3">{fuss}</div>}
    </article>
  );
}
