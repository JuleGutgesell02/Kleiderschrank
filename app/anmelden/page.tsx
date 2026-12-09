"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthRahmen, Meldung } from "@/components/AuthRahmen";
import { supabaseBrowser } from "@/lib/supabase/client";
import { fehlerText } from "@/lib/supabase/fehler";
import { T } from "@/lib/texte/de";

export default function Anmelden() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [passwort, setPasswort] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [linkFehler, setLinkFehler] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLinkFehler(new URLSearchParams(window.location.search).get("fehler") === "link");
  }, []);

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
    <AuthRahmen
      titel={T.auth.anmelden}
      fuss={
        <>
          Noch kein Konto? <Link className="knopf-text" href="/registrieren">{T.auth.registrieren}</Link>
        </>
      }
    >
      <form onSubmit={absenden} className="flex flex-col gap-4">
        {linkFehler && <Meldung art="fehler">Der Link ist abgelaufen oder ungültig. Bitte melde dich an oder fordere einen neuen an.</Meldung>}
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
        <button className="knopf mt-2" disabled={laeuft}>{laeuft ? T.allgemein.laedt : T.auth.anmelden}</button>
      </form>
    </AuthRahmen>
  );
}
