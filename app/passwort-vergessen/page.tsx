"use client";
import { useState } from "react";
import { AuthRahmen, Meldung } from "@/components/AuthRahmen";
import { supabaseBrowser } from "@/lib/supabase/client";
import { fehlerText } from "@/lib/supabase/fehler";
import { T } from "@/lib/texte/de";

export default function PasswortVergessen() {
  const [email, setEmail] = useState("");
  const [gesendet, setGesendet] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    setLaeuft(true);
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/bestaetigen?next=/passwort-neu`,
    });
    setLaeuft(false);
    if (error) setFehler(fehlerText(error.message));
    else setGesendet(true);
  }

  return (
    <AuthRahmen titel={T.auth.passwortVergessen}>
      {gesendet ? (
        <Meldung art="info">{T.auth.linkGesendet}</Meldung>
      ) : (
        <form onSubmit={absenden} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="beschriftung">{T.auth.email}</span>
            <input className="eingabe" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {fehler && <Meldung art="fehler">{fehler}</Meldung>}
          <button className="knopf" disabled={laeuft}>{T.auth.linkSenden}</button>
        </form>
      )}
    </AuthRahmen>
  );
}
