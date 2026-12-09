import Link from "next/link";
import { supabaseEingerichtet } from "@/lib/supabase/config";
import { T } from "@/lib/texte/de";

/** Willkommen: kurzer Pitch, Knopf "Los geht's", Login-Link */
export default function Willkommen() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-16 pb-10">
      <div className="flex flex-1 flex-col justify-center">
        <div className="mx-auto mb-10 grid w-56 grid-cols-2 gap-3" aria-hidden>
          <div className="aspect-[3/4] rounded-[16px] border border-sand bg-flaeche" />
          <div className="mt-8 aspect-[3/4] rounded-[16px] border border-sand bg-rosa" />
          <div className="-mt-8 aspect-[3/4] rounded-[16px] border border-sand bg-[#E5EBE1]" />
          <div className="aspect-[3/4] rounded-[16px] border border-sand bg-flaeche" />
        </div>
        <p className="beschriftung mb-2 tracking-[0.2em] uppercase">{T.appName}</p>
        <h1 className="text-[40px] leading-[1.05]">{T.claim}</h1>
        <p className="mt-4 text-taupe">{T.untertitel}</p>
      </div>
      <div className="flex flex-col gap-3">
        <Link href={supabaseEingerichtet ? "/registrieren" : "/onboarding"} className="knopf w-full">
          {T.losGehts}
        </Link>
        {supabaseEingerichtet ? (
          <Link href="/anmelden" className="knopf-zweit w-full">
            {T.habeKonto}
          </Link>
        ) : (
          <Link href="/schrank" className="knopf-zweit w-full">
            Demo ansehen
          </Link>
        )}
        <div className="mt-2 flex justify-center gap-4 text-[13px] text-taupe">
          <Link href="/datenschutz">{T.allgemein.datenschutz}</Link>
          <Link href="/impressum">{T.allgemein.impressum}</Link>
        </div>
      </div>
    </main>
  );
}
