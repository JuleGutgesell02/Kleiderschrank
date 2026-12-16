"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Meldung } from "@/components/AuthRahmen";
import { BottomSheet } from "@/components/BottomSheet";
import { ChipAuswahl } from "@/components/ChipAuswahl";
import { IconFilter, IconPlus } from "@/components/Icons";
import { Laden } from "@/components/Laden";
import { Seite } from "@/components/Seite";
import { TeilKachel } from "@/components/TeilKachel";
import { daten } from "@/lib/daten";
import { anzahlAktiv, filtere, LEERER_FILTER, WETTER_FILTER, type SchrankFilter } from "@/lib/filter";
import { zaehleFortschritt } from "@/lib/outfit/regeln";
import { FARBEN, JAHRESZEITEN, KATEGORIEN, MUSTER, SCHRANK_HINTERGRUENDE, T } from "@/lib/texte/de";
import { useLaden } from "@/lib/useLaden";

export default function Schrank() {
  const { daten: inhalt, setDaten, laedt, fehler } = useLaden(async () => {
    const [teile, profil] = await Promise.all([daten.teile(), daten.profil()]);
    return { teile, profil };
  });
  const [filter, setFilter] = useState<SchrankFilter>(LEERER_FILTER);
  const [entwurf, setEntwurf] = useState<SchrankFilter>(LEERER_FILTER);
  const [filterOffen, setFilterOffen] = useState(false);
  const [hgOffen, setHgOffen] = useState(false);
  const [ersterLook, setErsterLook] = useState(false);

  const teile = useMemo(() => inhalt?.teile ?? [], [inhalt]);
  const sichtbar = useMemo(() => filtere(teile, filter), [teile, filter]);
  const fortschritt = zaehleFortschritt(teile);
  const hg = SCHRANK_HINTERGRUENDE[inhalt?.profil?.wardrobe_bg ?? "leinen"]?.farbe ?? "#F7F4EF";
  const vorhandeneFarben = Object.fromEntries(
    Object.entries(FARBEN).filter(([k]) => teile.some((t) => t.colors.includes(k))),
  );

  // Sobald genug Teile da sind: einmalig ein Pop-up "Dein erster Look wartet"
  useEffect(() => {
    if (!inhalt || !fortschritt.erreicht) return;
    if (localStorage.getItem(ERSTER_LOOK) === "gezeigt") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setErsterLook(true);
  }, [inhalt, fortschritt.erreicht]);

  function ersterLookSchliessen() {
    localStorage.setItem(ERSTER_LOOK, "gezeigt");
    setErsterLook(false);
  }

  async function hintergrundWaehlen(wert: string) {
    if (!inhalt?.profil) return;
    setDaten({ ...inhalt, profil: { ...inhalt.profil, wardrobe_bg: wert } });
    await daten.profilSpeichern({ wardrobe_bg: wert });
  }

  return (
    <div style={{ background: hg }} className="min-h-dvh transition-colors">
      <Seite
        titel={T.schrank.titel}
        aktion={
          teile.length > 0 && (
            <div className="flex gap-2">
              <button className="chip" onClick={() => setHgOffen(true)} aria-label={T.schrank.hintergrund}>
                <span className="h-4 w-4 rounded-full border border-sand" style={{ background: hg }} />
              </button>
              <button
                className={`chip ${anzahlAktiv(filter) ? "chip-aktiv" : ""}`}
                onClick={() => {
                  setEntwurf(filter);
                  setFilterOffen(true);
                }}
              >
                <IconFilter width={18} height={18} /> {T.schrank.filter}
                {anzahlAktiv(filter) > 0 && <span>· {anzahlAktiv(filter)}</span>}
              </button>
            </div>
          )
        }
      >
        {laedt && !inhalt && <Laden text={T.allgemein.laedt} />}
        {fehler && <Meldung art="fehler">{T.allgemein.ladeFehler}</Meldung>}

        {inhalt && !fortschritt.erreicht && (
          <section className="karte mb-5 p-4">
            <p className="beschriftung mb-3">{T.schrank.fortschritt}</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              {(
                [
                  ["Oberteile", fortschritt.oberteile, 5],
                  ["Unterteile", fortschritt.unterteile, 5],
                  ["Schuhe", fortschritt.schuhe, 2],
                ] as const
              ).map(([label, ist, ziel]) => (
                <div key={label}>
                  <div className="font-serif text-[20px]">
                    {Math.min(ist, ziel)} / {ziel}
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sand">
                    <div className="h-full rounded-full bg-mauve" style={{ width: `${Math.min(100, (ist / ziel) * 100)}%` }} />
                  </div>
                  <div className="beschriftung mt-1">{label}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {inhalt && teile.length === 0 && (
          <div className="flex flex-col items-center gap-5 py-10 text-center">
            <p className="text-taupe">{T.schrank.leer}</p>
            <Link href="/hinzufuegen" className="knopf">
              <IconPlus /> {T.schrank.ersteTeil}
            </Link>
          </div>
        )}

        {teile.length > 0 && (
          <>
            <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
              <button className="chip shrink-0" aria-pressed={!filter.kategorie} onClick={() => setFilter({ ...filter, kategorie: null })}>
                {T.schrank.alle} · {teile.length}
              </button>
              {Object.entries(KATEGORIEN).map(([k, label]) => {
                const n = teile.filter((t) => t.category === k).length;
                return (
                  <button key={k} className="chip shrink-0" aria-pressed={filter.kategorie === k} onClick={() => setFilter({ ...filter, kategorie: k })}>
                    {label} · {n}
                  </button>
                );
              })}
            </div>
            {sichtbar.length === 0 ? (
              <p className="py-10 text-center text-taupe">{T.schrank.keineTreffer}</p>
            ) : (
              <div className="grid grid-cols-2 gap-x-3 gap-y-5">
                {sichtbar.map((t) => (
                  <TeilKachel key={t.id} teil={t} />
                ))}
              </div>
            )}
          </>
        )}
      </Seite>

      <BottomSheet
        offen={filterOffen}
        titel={T.schrank.filter}
        onSchliessen={() => setFilterOffen(false)}
        fuss={
          <div className="flex gap-3">
            <button className="knopf-zweit flex-1" onClick={() => setEntwurf({ ...LEERER_FILTER, kategorie: entwurf.kategorie })}>
              {T.schrank.filterZuruecksetzen}
            </button>
            <button
              className="knopf flex-1"
              onClick={() => {
                setFilter(entwurf);
                setFilterOffen(false);
              }}
            >
              {filtere(teile, entwurf).length} {T.schrank.filterAnwenden}
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          <Gruppe titel="Kategorie">
            <ChipAuswahl einzeln optionen={KATEGORIEN} werte={entwurf.kategorie ? [entwurf.kategorie] : []} onChange={(w) => setEntwurf({ ...entwurf, kategorie: w[0] ?? null })} />
          </Gruppe>
          <Gruppe titel="Farbe">
            <ChipAuswahl farben optionen={vorhandeneFarben} werte={entwurf.farben} onChange={(w) => setEntwurf({ ...entwurf, farben: w })} />
          </Gruppe>
          <Gruppe titel="Jahreszeit">
            <ChipAuswahl optionen={JAHRESZEITEN} werte={entwurf.jahreszeiten} onChange={(w) => setEntwurf({ ...entwurf, jahreszeiten: w })} />
          </Gruppe>
          <Gruppe titel="Muster">
            <ChipAuswahl optionen={MUSTER} werte={entwurf.muster} onChange={(w) => setEntwurf({ ...entwurf, muster: w })} />
          </Gruppe>
          <Gruppe titel="Wetter">
            <ChipAuswahl optionen={WETTER_FILTER} werte={entwurf.wetter} onChange={(w) => setEntwurf({ ...entwurf, wetter: w })} />
          </Gruppe>
          <Gruppe titel="Lieblingsteile">
            <ChipAuswahl optionen={{ ja: "Nur Lieblingsteile" }} werte={entwurf.nurFavoriten ? ["ja"] : []} onChange={(w) => setEntwurf({ ...entwurf, nurFavoriten: w.includes("ja") })} />
          </Gruppe>
        </div>
      </BottomSheet>

      <BottomSheet
        offen={ersterLook}
        titel={T.schrank.bereit}
        onSchliessen={ersterLookSchliessen}
        fuss={
          <div className="flex flex-col gap-3">
            <Link href="/outfit" className="knopf w-full" onClick={() => localStorage.setItem(ERSTER_LOOK, "gezeigt")}>
              {T.schrank.bereitKnopf} →
            </Link>
            <button className="knopf-text justify-center py-1 text-sm" onClick={ersterLookSchliessen}>
              {T.schrank.weitereTeile}
            </button>
          </div>
        }
      >
        <p className="pb-2 text-taupe">{T.schrank.bereitText}</p>
      </BottomSheet>

      <BottomSheet offen={hgOffen} titel={T.schrank.hintergrund} onSchliessen={() => setHgOffen(false)}>
        <div className="grid grid-cols-3 gap-3 pb-4">
          {Object.entries(SCHRANK_HINTERGRUENDE).map(([k, { label, farbe }]) => (
            <button
              key={k}
              onClick={() => hintergrundWaehlen(k)}
              className={`flex flex-col items-center gap-2 rounded-[16px] border p-3 ${inhalt?.profil?.wardrobe_bg === k ? "border-mauve" : "border-sand"}`}
            >
              <span className="h-12 w-full rounded-[12px] border border-sand" style={{ background: farbe }} />
              <span className="text-sm">{label}</span>
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}

const ERSTER_LOOK = "smartrobe-erster-look";

function Gruppe({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 font-sans text-sm font-medium">{titel}</h3>
      {children}
    </section>
  );
}
