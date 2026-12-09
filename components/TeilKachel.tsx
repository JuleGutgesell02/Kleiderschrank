import Link from "next/link";
import type { Kleidungsstueck } from "@/lib/typen";
import { FarbPunkt } from "./FarbPunkt";
import { IconHerz } from "./Icons";

/** Teil-Kachel: Bild 3:4, darunter nur Name und Farbpunkt. */
export function TeilKachel({ teil }: { teil: Kleidungsstueck }) {
  return (
    <Link href={`/schrank/${teil.id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[16px] border border-sand bg-flaeche">
        {teil.bild_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={teil.bild_url} alt={teil.name} className="h-full w-full object-cover" loading="lazy" />
        ) : null}
        {teil.is_favorite && (
          <span className="absolute right-2 top-2 rounded-full bg-flaeche/90 p-1 text-mauve">
            <IconHerz gefuellt width={16} height={16} />
          </span>
        )}
      </div>
      <div className="mt-2 flex items-center gap-2 px-1">
        <FarbPunkt farbe={teil.colors[0]} />
        <span className="truncate text-sm">{teil.name}</span>
      </div>
    </Link>
  );
}
