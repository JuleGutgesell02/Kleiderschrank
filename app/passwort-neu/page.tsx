"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthRahmen, Meldung } from "@/components/AuthRahmen";
import { supabaseBrowser } from "@/lib/supabase/client";
import { fehlerText } from "@/lib/supabase/fehler";
import { T } from "@/lib/texte/de";

export default function PasswortNeu() {
  const [passwort, setPasswort] = useState("");
  const [fertig, setFertig] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabaseBrowser().auth.updateUser({ password: passwort });
    if (error) setFehler(fehlerText(error.message));
    else setFertig(true);
  }

  return (
    <AuthRahmen titel={T.auth.passwortNeu}>
      {fertig ? (
        <div className="flex flex-col gap-4">
          <Meldung art="info">{T.auth.passwortGespeichert}</Meldung>
          <Link href="/schrank" className="knopf">Zum Schrank</Link>
        </div>
      ) : (
        <form onSubmit={absenden} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="beschriftung">{T.auth.passwortNeu} · {T.auth.passwortHinweis}</span>
            <input className="eingabe" type="password" autoComplete="new-password" minLength={8} required value={passwort} onChange={(e) => setPasswort(e.target.value)} />
          </label>
          {fehler && <Meldung art="fehler">{fehler}</Meldung>}
          <button className="knopf">{T.teil.speichern}</button>
        </form>
      )}
    </AuthRahmen>
  );
}
