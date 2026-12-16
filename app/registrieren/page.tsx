"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthRahmen, Meldung } from "@/components/AuthRahmen";
import { supabaseBrowser } from "@/lib/supabase/client";
import { fehlerText } from "@/lib/supabase/fehler";
import { T } from "@/lib/texte/de";

export default function Registrieren() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [passwort, setPasswort] = useState("");
  const [einwilligung, setEinwilligung] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [fertig, setFertig] = useState(false);
  const [laeuft, setLaeuft] = useState(false);

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    if (passwort.length < 8) return setFehler("Das Passwort ist zu kurz (mindestens 8 Zeichen).");
    setLaeuft(true);
    setFehler(null);
    const { data, error } = await supabaseBrowser().auth.signUp({
      email: email.trim(),
      password: passwort,
      options: {
        data: { display_name: name.trim(), privacy_accepted_at: new Date().toISOString() },
        emailRedirectTo: `${window.location.origin}/auth/bestaetigen?next=/onboarding`,
      },
    });
    setLaeuft(false);
    if (error) return setFehler(fehlerText(error.message));
    // Gibt es die E-Mail schon, meldet Supabase aus Datenschutzgründen keinen Fehler,
    // legt aber auch nichts neu an (das alte Passwort bleibt gültig).
    if (data.user && data.user.identities?.length === 0)
      return setFehler("Mit dieser E-Mail gibt es schon ein Konto. Bitte melde dich mit deinem bisherigen Passwort an oder nutze „Passwort vergessen“.");
    // Ist die E-Mail-Bestätigung in Supabase ausgeschaltet, sind wir direkt angemeldet
    if (data.session) window.location.href = "/onboarding";
    else setFertig(true);
  }

  if (fertig)
    return (
      <AuthRahmen titel="Schau in dein Postfach">
        <Meldung art="info">{T.auth.bestaetigen}</Meldung>
        <p className="mt-4 text-sm text-taupe">Keine Mail bekommen? Schau auch im Spam-Ordner nach.</p>
      </AuthRahmen>
    );

  return (
    <AuthRahmen
      titel={T.auth.registrieren}
      fuss={
        <>
          Schon dabei? <Link className="knopf-text" href="/anmelden">{T.auth.anmelden}</Link>
        </>
      }
    >
      <form onSubmit={absenden} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="beschriftung">{T.auth.name}</span>
          <input className="eingabe" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="beschriftung">{T.auth.email}</span>
          <input className="eingabe" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="beschriftung">{T.auth.passwort} · {T.auth.passwortHinweis}</span>
          <input className="eingabe" type="password" autoComplete="new-password" minLength={8} required value={passwort} onChange={(e) => setPasswort(e.target.value)} />
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-5 w-5 accent-[#A96F7C]" required checked={einwilligung} onChange={(e) => setEinwilligung(e.target.checked)} />
          <span>
            {T.auth.einwilligung} <Link href="/datenschutz" className="knopf-text" target="_blank">Datenschutzhinweis</Link>
          </span>
        </label>
        {fehler && <Meldung art="fehler">{fehler}</Meldung>}
        <button className="knopf mt-2" disabled={laeuft || !einwilligung}>{laeuft ? T.allgemein.laedt : T.auth.registrieren}</button>
      </form>
    </AuthRahmen>
  );
}
