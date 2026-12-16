import Link from "next/link";
import { AnmeldeFormular } from "@/components/AnmeldeFormular";
import { OutfitCollage } from "@/components/OutfitCollage";
import { supabaseEingerichtet } from "@/lib/supabase/config";
import { T } from "@/lib/texte/de";

/** Startseite: Outfit-Collage im Hintergrund, Name und Slogan, Konto anlegen oder direkt anmelden. */
export default function Willkommen() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-leinen">
      <OutfitCollage />
      {/* Verlauf, damit die Schrift auf den Bildern gut lesbar bleibt */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-leinen/30 via-leinen/70 to-leinen" aria-hidden />

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-24 pb-8">
        <div className="flex flex-1 flex-col justify-center text-center">
          <h1 className="text-[48px] leading-none">{T.appName}</h1>
          <p className="mt-3 font-serif text-[22px] text-kirsche/90 italic">{T.claim}</p>
        </div>

        <div className="karte mt-10 flex flex-col gap-4 bg-flaeche/95 p-5 backdrop-blur">
          {supabaseEingerichtet ? (
            <>
              <p className="text-center text-sm text-taupe">{T.start.neuHier}</p>
              <Link href="/registrieren" className="knopf w-full">
                {T.losGehts}
              </Link>
              <div className="flex items-center gap-3 text-[13px] text-taupe">
                <span className="h-px flex-1 bg-sand" />
                {T.start.oder}
                <span className="h-px flex-1 bg-sand" />
              </div>
              <AnmeldeFormular />
            </>
          ) : (
            <>
              <Link href="/onboarding" className="knopf w-full">
                {T.onboarding.starten}
              </Link>
              <Link href="/schrank" className="knopf-zweit w-full">
                Demo ansehen
              </Link>
            </>
          )}
        </div>
        <div className="mt-4 flex justify-center gap-4 text-[13px] text-taupe">
          <Link href="/datenschutz">{T.allgemein.datenschutz}</Link>
          <Link href="/impressum">{T.allgemein.impressum}</Link>
        </div>
      </div>
    </main>
  );
}
