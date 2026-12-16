"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChipAuswahl } from "@/components/ChipAuswahl";
import { DemoHinweis } from "@/components/DemoHinweis";
import { ErlaubnisDialog } from "@/components/ErlaubnisDialog";
import { OrtSuche } from "@/components/OrtSuche";
import { StilTest } from "@/components/StilTest";
import { daten } from "@/lib/daten";
import { werteStilTestAus } from "@/lib/stiltest";
import { FARBEN, STILE, T } from "@/lib/texte/de";
import { textZuListe } from "@/lib/textliste";

type Ort = { name: string; lat: number; lon: number };

/** Onboarding: Erklärung, Stil-Test, Lieblingsfarben, No-Gos, Wohnort */
export default function Onboarding() {
  const router = useRouter();
  const [schritt, setSchritt] = useState(0);
  const [nurStil, setNurStil] = useState(false);
  const [stile, setStile] = useState<string[]>([]);
  const [farben, setFarben] = useState<string[]>([]);
  const [noGoFarben, setNoGoFarben] = useState<string[]>([]);
  const [noGoTeile, setNoGoTeile] = useState("");
  const [wuensche, setWuensche] = useState("");
  const [ort, setOrt] = useState<Ort | null>(null);
  const [standortFrage, setStandortFrage] = useState(false);
  const [standortFehler, setStandortFehler] = useState(false);
  const [speichert, setSpeichert] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("nurStil")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNurStil(true);
      setSchritt(1);
    }
  }, []);

  async function stilTestFertig(b: Record<string, boolean>) {
    const ergebnis = werteStilTestAus(b);
    setStile(ergebnis);
    if (nurStil) {
      await daten.profilSpeichern({ preferred_styles: ergebnis });
      router.replace("/profil");
      return;
    }
    setSchritt(2);
  }

  function zuSchritt(n: number) {
    setSchritt(n);
    // Auf der Wohnort-Seite fragen wir zuerst, ob wir den Standort verwenden dürfen
    if (n === SCHRITTE && !ort) setStandortFrage(true);
  }

  function standortHolen() {
    setStandortFrage(false);
    if (!("geolocation" in navigator)) return setStandortFehler(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setStandortFehler(false);
        setOrt({ name: T.erlaubnis.meinStandort, lat: Math.round(p.coords.latitude * 100) / 100, lon: Math.round(p.coords.longitude * 100) / 100 });
      },
      () => setStandortFehler(true),
      { timeout: 15000, maximumAge: 600000 },
    );
  }

  async function fertig() {
    setSpeichert(true);
    await daten.profilSpeichern({
      preferred_styles: stile,
      favorite_colors: farben,
      disliked_colors: noGoFarben,
      disliked_items: textZuListe(noGoTeile),
      clothing_wishes: textZuListe(wuensche),
      ...(ort ? { city: ort.name, latitude: ort.lat, longitude: ort.lon } : {}),
      onboarding_done: true,
    });
    router.replace("/schrank");
  }

  // Schritt 0 = Erklärung, 1 = Stil-Test, 2 = Farben, 3 = No-Gos, 4 = Wohnort
  const SCHRITTE = 4;
  const weiter = () => (schritt < SCHRITTE ? zuSchritt(schritt + 1) : fertig());

  return (
    <>
      <DemoHinweis />
      <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-6 pb-8">
        {schritt > 0 && (
          <div className="mb-6 flex gap-1.5" aria-label={`Schritt ${schritt} von ${SCHRITTE}`}>
            {Array.from({ length: SCHRITTE }).map((_, i) => (
              <span key={i} className={`h-1 flex-1 rounded-full ${i < schritt ? "bg-mauve" : "bg-sand"}`} />
            ))}
          </div>
        )}

        {schritt === 0 && (
          <section className="flex flex-1 flex-col justify-center">
            <p className="beschriftung mb-3 tracking-[0.2em] uppercase">{T.appName}</p>
            <h1 className="text-[32px] leading-tight">{T.onboarding.introTitel}</h1>
            <p className="mt-4 text-taupe">{T.onboarding.introText}</p>
            <ol className="mt-8 flex flex-col gap-4">
              {T.onboarding.introSchritte.map((text, i) => (
                <li key={text} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rosa font-serif text-kirsche">{i + 1}</span>
                  <span className="pt-1">{text}</span>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-sm text-taupe">{T.onboarding.introDanach}</p>
            <button className="knopf mt-10 w-full" onClick={() => zuSchritt(1)}>
              {T.onboarding.starten}
            </button>
          </section>
        )}

        {schritt === 1 && (
          <>
            <h1 className="text-[28px]">{T.onboarding.stilTitel}</h1>
            <p className="mt-2 mb-6 text-taupe">{T.onboarding.stilHinweis}</p>
            <StilTest onFertig={stilTestFertig} />
          </>
        )}

        {schritt === 2 && (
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

        {schritt === 3 && (
          <Schritt titel={T.onboarding.noGoTitel}>
            <div className="flex flex-col gap-6">
              <section>
                <h2 className="mb-2 font-sans text-sm font-medium">Farben</h2>
                <ChipAuswahl farben optionen={FARBEN} werte={noGoFarben} onChange={setNoGoFarben} />
              </section>
              <label className="flex flex-col gap-2">
                <span className="font-sans text-sm font-medium">{T.onboarding.noGoTeile}</span>
                <textarea className="eingabe min-h-24" maxLength={300} placeholder={T.onboarding.noGoTeilePlatzhalter} value={noGoTeile} onChange={(e) => setNoGoTeile(e.target.value)} />
              </label>
              <label className="flex flex-col gap-2">
                <span className="font-sans text-sm font-medium">{T.profil.wuensche} (optional)</span>
                <textarea className="eingabe min-h-24" maxLength={300} placeholder={T.onboarding.wuenschePlatzhalter} value={wuensche} onChange={(e) => setWuensche(e.target.value)} />
              </label>
            </div>
          </Schritt>
        )}

        {schritt === 4 && (
          <Schritt titel={T.onboarding.ortTitel}>
            <p className="-mt-3 mb-4 text-taupe">{T.onboarding.ortHinweis}</p>
            {!ort && (
              <button className="knopf-zweit mb-4 w-full" onClick={() => setStandortFrage(true)}>
                📍 Standort verwenden
              </button>
            )}
            {standortFehler && <p className="mb-4 text-sm text-terrakotta">{T.erlaubnis.standortFehler}</p>}
            <OrtSuche onGewaehlt={(o) => setOrt({ name: o.name, lat: o.lat, lon: o.lon })} />
            {ort && <p className="mt-3 text-sm">✓ {ort.name}</p>}
          </Schritt>
        )}

        {schritt > 1 && (
          <div className="mt-auto flex gap-3 pt-8">
            <button className="knopf-zweit flex-1" onClick={() => setSchritt(schritt - 1)}>
              {T.onboarding.zurueck}
            </button>
            <button className="knopf flex-1" onClick={weiter} disabled={speichert}>
              {schritt < SCHRITTE ? T.onboarding.weiter : T.onboarding.fertig}
            </button>
          </div>
        )}
      </main>

      <ErlaubnisDialog
        offen={standortFrage}
        titel={T.erlaubnis.standortTitel}
        text={T.erlaubnis.standort}
        ablehnenText={T.erlaubnis.selbstEingeben}
        onErlauben={standortHolen}
        onAblehnen={() => setStandortFrage(false)}
      />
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
