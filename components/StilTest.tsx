"use client";
import { useRef, useState } from "react";
import { STIL_KARTEN, STIL_STICHWORTE, type StilKarte } from "@/lib/stiltest";
import { STILE, T } from "@/lib/texte/de";

/** Stil-Test: Karten nach rechts (gefällt) oder links (gefällt nicht) wischen. */
export function StilTest({ onFertig }: { onFertig: (bewertungen: Record<string, boolean>) => void }) {
  const [index, setIndex] = useState(0);
  const [bewertungen, setBewertungen] = useState<Record<string, boolean>>({});
  const [dx, setDx] = useState(0);
  const [zieht, setZieht] = useState(false);
  const start = useRef<number | null>(null);

  const karte = STIL_KARTEN[index];

  function bewerten(gefaellt: boolean) {
    if (!karte) return;
    const neu = { ...bewertungen, [karte.id]: gefaellt };
    setBewertungen(neu);
    setDx(0);
    if (index + 1 >= STIL_KARTEN.length) onFertig(neu);
    else setIndex(index + 1);
  }

  if (!karte) return null;

  return (
    <div className="flex flex-col items-center gap-5">
      <p className="beschriftung">
        {index + 1} / {STIL_KARTEN.length}
      </p>
      <div className="relative w-full max-w-[300px]">
        {STIL_KARTEN[index + 1] && (
          <div className="absolute inset-0 translate-y-2 scale-[0.96]">
            <Karte karte={STIL_KARTEN[index + 1]} />
          </div>
        )}
        <div
          className="relative touch-pan-y select-none"
          style={{ transform: `translateX(${dx}px) rotate(${dx / 20}deg)`, transition: zieht ? "none" : "transform 0.2s" }}
          onPointerDown={(e) => {
            start.current = e.clientX;
            setZieht(true);
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => start.current !== null && setDx(e.clientX - start.current)}
          onPointerUp={() => {
            const d = dx;
            start.current = null;
            setZieht(false);
            if (d > 90) bewerten(true);
            else if (d < -90) bewerten(false);
            else setDx(0);
          }}
          onPointerCancel={() => {
            start.current = null;
            setZieht(false);
            setDx(0);
          }}
        >
          <Karte karte={karte} />
          {dx > 30 && <Stempel text={T.onboarding.gefaellt} links />}
          {dx < -30 && <Stempel text={T.onboarding.gefaelltNicht} />}
        </div>
      </div>
      <div className="flex w-full max-w-[300px] gap-3">
        <button className="knopf-zweit flex-1 px-3 whitespace-nowrap" onClick={() => bewerten(false)}>
          ✕ {T.onboarding.gefaelltNicht}
        </button>
        <button className="knopf flex-1 px-3 whitespace-nowrap" onClick={() => bewerten(true)}>
          ♥ {T.onboarding.gefaellt}
        </button>
      </div>
    </div>
  );
}

function Karte({ karte }: { karte: StilKarte }) {
  const stilName = karte.stile.map((s) => STILE[s]).join(" & ");
  const stichworte = STIL_STICHWORTE[karte.stile[0]];
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-[16px] border border-sand bg-flaeche" style={{ background: karte.farbe }}>
      {karte.bild && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={karte.bild} alt={stilName} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      )}
      <div className={`absolute inset-x-0 bottom-0 p-6 ${karte.bild ? "bg-gradient-to-t from-black/55 to-transparent pt-16 text-white" : ""}`}>
        <h3 className={`text-[30px] leading-tight ${karte.bild ? "text-white" : ""}`}>{stilName}</h3>
        <p className={`mt-1 text-sm ${karte.bild ? "text-white/90" : "text-taupe"}`}>{stichworte}</p>
      </div>
    </div>
  );
}

function Stempel({ text, links }: { text: string; links?: boolean }) {
  return (
    <span
      className={`absolute top-6 rounded-full border-2 bg-flaeche/90 px-4 py-1 font-medium ${links ? "left-6 border-mauve text-mauve" : "right-6 border-taupe text-taupe"}`}
    >
      {text}
    </span>
  );
}
