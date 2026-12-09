"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChipAuswahl } from "@/components/ChipAuswahl";
import { DemoHinweis } from "@/components/DemoHinweis";
import { OrtSuche } from "@/components/OrtSuche";
import { StilTest } from "@/components/StilTest";
import { daten } from "@/lib/daten";
import { werteStilTestAus } from "@/lib/stiltest";
import { ANLAESSE, FARBEN, KATEGORIEN, KLEIDUNGSWUENSCHE, STILE, T } from "@/lib/texte/de";

/** Onboarding: Stil-Test, Lieblingsfarben, No-Gos, Anlässe, Wohnort */
export default function Onboarding() {
  const router = useRouter();
  const [schritt, setSchritt] = useState(0);
  const [nurStil, setNurStil] = useState(false);
  const [stile, setStile] = useState<string[]>([]);
  const [farben, setFarben] = useState<string[]>([]);
  const [noGoFarben, setNoGoFarben] = useState<string[]>([]);
  const [noGoTeile, setNoGoTeile] = useState<string[]>([]);
  const [wuensche, setWuensche] = useState<string[]>([]);
  const [anlaesse, setAnlaesse] = useState<string[]>([]);
  const [ort, setOrt] = useState<{ name: string; lat: number; lon: number } | null>(null);
  const [speichert, setSpeichert] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNurStil(new URLSearchParams(window.location.search).has("nurStil"));
  }, []);

  async function stilTestFertig(b: Record<string, boolean>) {
    const ergebnis = werteStilTestAus(b);
    setStile(ergebnis);
    if (nurStil) {
      await daten.profilSpeichern({ preferred_styles: ergebnis });
      router.replace("/profil");
      return;
    }
    setSchritt(1);
  }

  async function fertig() {
    setSpeichert(true);
    await daten.profilSpeichern({
      preferred_styles: stile,
      favorite_colors: farben,
      disliked_colors: noGoFarben,
      disliked_items: noGoTeile,
      clothing_wishes: wuensche,
      typical_occasions: anlaesse,
      ...(ort ? { city: ort.name, latitude: ort.lat, longitude: ort.lon } : {}),
      onboarding_done: true,
    });
    router.replace("/schrank");
  }

  const SCHRITTE = 5;
  const weiter = () => (schritt + 1 < SCHRITTE ? setSchritt(schritt + 1) : fertig());

  return (
    <>
      <DemoHinweis />
      <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-6 pb-8">
        <div className="mb-6 flex gap-1.5" aria-label={`Schritt ${schritt + 1} von ${SCHRITTE}`}>
          {Array.from({ length: SCHRITTE }).map((_, i) => (
            <span key={i} className={`h-1 flex-1 rounded-full ${i <= schritt ? "bg-mauve" : "bg-sand"}`} />
          ))}
        </div>

        {schritt === 0 && (
          <>
            <h1 className="text-[28px]">{T.onboarding.stilTitel}</h1>
            <p className="mt-2 mb-6 text-taupe">{T.onboarding.stilHinweis}</p>
            <StilTest onFertig={stilTestFertig} />
            <button className="knopf-text mt-6 self-center text-sm" onClick={() => setSchritt(1)}>
              {T.onboarding.ueberspringen}
            </button>
          </>
        )}

        {schritt === 1 && (
          <Schritt titel={T.onboarding.farbenTitel}>
            {stile.length > 0 && (
              <div className="karte mb-6 p-4">
                <p className="beschriftung">{T.onboarding.ergebnis}</p>
                <p className="font-serif text-[20px]">{stile.map((s) => STILE[s as keyof typeof STILE]).join(" · ")}</p>
              </div>
            )}
            <ChipAuswahl farben optionen={FARBEN} werte={farben} onChange={setFarben} />
          </Schritt>
        )}

        {schritt === 2 && (
          <Schritt titel={T.onboarding.noGoTitel}>
            <div className="flex flex-col gap-6">
              <section>
                <h2 className="mb-2 font-sans text-sm font-medium">Farben</h2>
                <ChipAuswahl farben optionen={FARBEN} werte={noGoFarben} onChange={setNoGoFarben} />
              </section>
              <section>
                <h2 className="mb-2 font-sans text-sm font-medium">Teile</h2>
                <ChipAuswahl optionen={KATEGORIEN} werte={noGoTeile} onChange={setNoGoTeile} />
              </section>
              <section>
                <h2 className="mb-2 font-sans text-sm font-medium">{T.profil.wuensche} (optional)</h2>
                <ChipAuswahl optionen={KLEIDUNGSWUENSCHE} werte={wuensche} onChange={setWuensche} />
              </section>
            </div>
          </Schritt>
        )}

        {schritt === 3 && (
          <Schritt titel={T.onboarding.anlaesseTitel}>
            <ChipAuswahl optionen={ANLAESSE} werte={anlaesse} onChange={setAnlaesse} />
          </Schritt>
        )}

        {schritt === 4 && (
          <Schritt titel={T.onboarding.ortTitel}>
            <p className="-mt-3 mb-4 text-taupe">{T.onboarding.ortHinweis}</p>
            <OrtSuche onGewaehlt={(o) => setOrt({ name: o.name, lat: o.lat, lon: o.lon })} />
            {ort && <p className="mt-3 text-sm">✓ {ort.name}</p>}
          </Schritt>
        )}

        {schritt > 0 && (
          <div className="mt-auto flex gap-3 pt-8">
            <button className="knopf-zweit flex-1" onClick={() => setSchritt(schritt - 1)}>
              {T.onboarding.zurueck}
            </button>
            <button className="knopf flex-1" onClick={weiter} disabled={speichert}>
              {schritt + 1 < SCHRITTE ? T.onboarding.weiter : T.onboarding.fertig}
            </button>
          </div>
        )}
      </main>
    </>
  );
}

function Schritt({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section>
      <h1 className="mb-6 text-[28px]">{titel}</h1>
      {children}
    </section>
  );
}
