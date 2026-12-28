"use client";
import Link from "next/link";
import { useMemo } from "react";
import { Meldung } from "@/components/AuthRahmen";
import { IconZurueck } from "@/components/Icons";
import { Laden } from "@/components/Laden";
import { Seite } from "@/components/Seite";
import { TeilKachel } from "@/components/TeilKachel";
import { daten } from "@/lib/daten";
import { heuteIso, tageZwischen } from "@/lib/datum";
import { KATEGORIEN, T, type Kategorie } from "@/lib/texte/de";
import { useLaden } from "@/lib/useLaden";

/** Statistik: Was trage ich oft, was nie? Rechnet alles im Browser aus den vorhandenen Daten. */
export default function Statistik() {
  const { daten: inhalt, laedt, fehler } = useLaden(async () => {
    const [teile, outfits] = await Promise.all([daten.teile(), daten.outfits()]);
    return { teile, outfits };
  });

  const s = useMemo(() => {
    const teile = inhalt?.teile ?? [];
    const heute = heuteIso();
    const getragen30 = teile.filter((t) => t.last_worn_on && tageZwischen(t.last_worn_on, heute) <= 30);
    const jeKategorie = (Object.keys(KATEGORIEN) as Kategorie[])
      .map((k) => ({ k, anzahl: teile.filter((t) => t.category === k).length }))
      .filter((x) => x.anzahl > 0);
    return {
      anzahl: teile.length,
      getragen30: getragen30.length,
      anteil: teile.length ? Math.round((getragen30.length / teile.length) * 100) : 0,
      jeKategorie,
      max: Math.max(1, ...jeKategorie.map((x) => x.anzahl)),
      oft: [...teile].filter((t) => (t.wear_count ?? 0) > 0).sort((a, b) => (b.wear_count ?? 0) - (a.wear_count ?? 0)).slice(0, 6),
      nie: teile.filter((t) => !t.wear_count),
      getrageneOutfits: (inhalt?.outfits ?? []).filter((o) => o.worn_on).length,
    };
  }, [inhalt]);

  const zurueck = (
    <Link href="/profil" className="-ml-2 mb-2 inline-flex p-2 text-taupe" aria-label="Zurück zum Profil">
      <IconZurueck />
    </Link>
  );

  if (laedt && !inhalt) return <Laden text={T.allgemein.laedt} />;

  return (
    <Seite titel={T.statistik.titel} zurueck={zurueck}>
      {fehler ? (
        <Meldung art="fehler">{T.allgemein.ladeFehler}</Meldung>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-3">
            <Zahl wert={s.anzahl} text={T.statistik.teile} />
            <Zahl wert={`${s.anteil} %`} text={T.statistik.anteil} />
          </div>
          <p className="beschriftung -mt-3">{T.statistik.erklaerung}</p>

          <section className="karte p-4">
            <h2 className="mb-3 font-sans text-sm font-medium">{T.statistik.jeKategorie}</h2>
            <ul className="flex flex-col gap-2">
              {s.jeKategorie.map(({ k, anzahl }) => (
                <li key={k} className="flex items-center gap-3 text-sm">
                  <span className="w-28 shrink-0">{KATEGORIEN[k]}</span>
                  <span className="h-2 rounded-full bg-mauve/60" style={{ width: `${(anzahl / s.max) * 100}%` }} aria-hidden />
                  <span className="text-taupe">{anzahl}</span>
                </li>
              ))}
            </ul>
          </section>

          {s.oft.length > 0 && (
            <section>
              <h2 className="mb-3 font-sans text-sm font-medium">{T.statistik.oft}</h2>
              <div className="grid grid-cols-3 gap-3">
                {s.oft.map((t) => (
                  <div key={t.id}>
                    <TeilKachel teil={t} />
                    <p className="beschriftung px-1">{t.wear_count}× getragen</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-1 font-sans text-sm font-medium">
              {T.statistik.nie} · {s.nie.length}
            </h2>
            <p className="beschriftung mb-3">{T.statistik.nieHinweis}</p>
            {s.nie.length === 0 ? (
              <p className="text-sm text-taupe">{T.statistik.nieLeer}</p>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {s.nie.map((t) => (
                  <TeilKachel key={t.id} teil={t} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </Seite>
  );
}

function Zahl({ wert, text }: { wert: string | number; text: string }) {
  return (
    <div className="karte p-4">
      <p className="font-serif text-[28px] leading-none">{wert}</p>
      <p className="beschriftung mt-1">{text}</p>
    </div>
  );
}
