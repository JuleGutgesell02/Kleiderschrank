"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Meldung } from "./AuthRahmen";
import { supabaseBrowser } from "@/lib/supabase/client";
import { fehlerText } from "@/lib/supabase/fehler";
import { T } from "@/lib/texte/de";

/** Anmelden mit E-Mail und Passwort (Startseite und Seite /anmelden). */
export function AnmeldeFormular({ hinweis }: { hinweis?: React.ReactNode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [passwort, setPasswort] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    setLaeuft(true);
    setFehler(null);
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim(), password: passwort });
    setLaeuft(false);
    if (error) return setFehler(fehlerText(error.message));
    router.replace("/schrank");
    router.refresh();
  }

  return (
    <form onSubmit={absenden} className="flex flex-col gap-4">
      {hinweis}
      <label className="flex flex-col gap-1.5">
        <span className="beschriftung">{T.auth.email}</span>
        <input className="eingabe" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="beschriftung">{T.auth.passwort}</span>
        <input className="eingabe" type="password" autoComplete="current-password" required value={passwort} onChange={(e) => setPasswort(e.target.value)} />
      </label>
      <Link href="/passwort-vergessen" className="knopf-text self-end text-sm">{T.auth.passwortVergessen}</Link>
      {fehler && <Meldung art="fehler">{fehler}</Meldung>}
      <button className="knopf-zweit" disabled={laeuft}>{laeuft ? T.allgemein.laedt : T.auth.anmelden}</button>
    </form>
  );
}
