"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Meldung } from "@/components/AuthRahmen";
import { ChipAuswahl } from "@/components/ChipAuswahl";
import { Laden } from "@/components/Laden";
import { OrtSuche } from "@/components/OrtSuche";
import { Seite } from "@/components/Seite";
import { daten, demoModus } from "@/lib/daten";
import { IconKamera } from "@/components/Icons";
import { ErlaubnisDialog, kameraErlaubt, kameraErlauben } from "@/components/ErlaubnisDialog";
import { verkleinereFoto } from "@/lib/bild";
import { FARBEN, STILE, T } from "@/lib/texte/de";
import { listeZuText, textZuListe } from "@/lib/textliste";
import type { KiVerbrauchHeute, Profil } from "@/lib/typen";
import { useLaden } from "@/lib/useLaden";

export default function ProfilSeite() {
  const { daten: inhalt, laedt, fehler: ladeFehler } = useLaden(async () => {
    const [profil, person] = await Promise.all([daten.profil(), daten.person()]);
    return { profil, person };
  });
  const [profil, setProfil] = useState<Profil | null>(null);
  const [verbrauch, setVerbrauch] = useState<(KiVerbrauchHeute & { ki: string }) | null>(null);
  const [gespeichert, setGespeichert] = useState(false);
  const [loeschenFrage, setLoeschenFrage] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [bildUrl, setBildUrl] = useState<string | null>(null);
  const [bildLaedt, setBildLaedt] = useState(false);
  const [kameraFrage, setKameraFrage] = useState(false);
  const bildWahl = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (inhalt?.profil) setProfil(inhalt.profil);
    daten.profilbildUrl(inhalt?.profil?.avatar_path).then(setBildUrl).catch(() => {});
  }, [inhalt]);

  useEffect(() => {
    fetch("/api/ki/verbrauch")
      .then((r) => (r.ok ? r.json() : null))
      .then(setVerbrauch)
      .catch(() => {});
  }, []);

  if (ladeFehler && !profil)
    return (
      <Seite titel={T.profil.titel}>
        <Meldung art="fehler">{T.allgemein.ladeFehler}</Meldung>
      </Seite>
    );
  if ((laedt && !inhalt) || !profil) return <Laden text={T.allgemein.laedt} />;

  const setze = <K extends keyof Profil>(k: K, v: Profil[K]) => {
    setProfil({ ...profil, [k]: v });
    setGespeichert(false);
  };

  async function speichern() {
    if (!profil) return;
    try {
      // Das Profilbild wird separat gespeichert
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { avatar_path, ...rest } = profil;
      await daten.profilSpeichern(rest);
      setGespeichert(true);
    } catch {
      setFehler(T.allgemein.fehler);
    }
  }

  async function profilbildGewaehlt(datei?: File | null) {
    if (!datei) return;
    setBildLaedt(true);
    setFehler(null);
    try {
      setBildUrl(await daten.profilbildSpeichern(await verkleinereFoto(datei, 600)));
    } catch {
      setFehler(T.profil.profilbildFehler);
    } finally {
      setBildLaedt(false);
    }
  }

  function profilbildWaehlen() {
    if (kameraErlaubt()) bildWahl.current?.click();
    else setKameraFrage(true);
  }

  async function abmelden() {
    await daten.abmelden();
    window.location.href = demoModus ? "/" : "/anmelden";
  }

  async function kontoLoeschen() {
    try {
      await daten.kontoLoeschen();
      window.location.href = "/";
    } catch {
      setFehler("Das Konto konnte nicht gelöscht werden. Bitte versuche es noch einmal.");
    }
  }

  return (
    <Seite titel={T.profil.titel}>
      <input ref={bildWahl} type="file" accept="image/*" hidden onChange={(e) => profilbildGewaehlt(e.target.files?.[0])} />
      <div className="-mt-2 mb-6 flex items-center gap-4">
        <button onClick={profilbildWaehlen} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-sand bg-rosa" aria-label={T.profil.profilbild}>
          {bildUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={bildUrl} alt="Dein Profilbild" className="h-full w-full object-cover" />
          ) : (
            <span className="font-serif text-[28px] text-kirsche">{(profil.display_name || inhalt?.person?.email || "?").slice(0, 1).toUpperCase()}</span>
          )}
          <span className="absolute right-0 bottom-0 rounded-full bg-flaeche p-1.5 text-mauve shadow">
            <IconKamera width={14} height={14} />
          </span>
          {bildLaedt && <span className="absolute inset-0 animate-pulse bg-flaeche/60" />}
        </button>
        <div className="min-w-0">
          {profil.display_name && <p className="font-serif text-[20px]">{profil.display_name}</p>}
          <p className="truncate text-taupe">{inhalt?.person?.email ?? (demoModus ? "Demo-Modus" : "")}</p>
          <button className="knopf-text text-sm" onClick={profilbildWaehlen}>{T.profil.profilbild}</button>
        </div>
      </div>
      <ErlaubnisDialog
        offen={kameraFrage}
        titel={T.erlaubnis.kameraTitel}
        text={T.erlaubnis.kamera}
        onAblehnen={() => setKameraFrage(false)}
        onErlauben={() => {
          kameraErlauben();
          setKameraFrage(false);
          bildWahl.current?.click();
        }}
      />

      <div className="flex flex-col gap-6">
        <Bereich titel={T.profil.stile}>
          <ChipAuswahl optionen={STILE} werte={profil.preferred_styles} onChange={(w) => setze("preferred_styles", w)} />
          <Link href="/onboarding?nurStil=1" className="knopf-text mt-3 text-sm">
            {T.profil.stilTestWiederholen}
          </Link>
        </Bereich>
        <Bereich titel={T.statistik.titel}>
          <Link href="/statistik" className="knopf-text text-sm">
            {T.statistik.link}
          </Link>
        </Bereich>
        <Bereich titel={T.profil.farben}>
          <ChipAuswahl farben optionen={FARBEN} werte={profil.favorite_colors} onChange={(w) => setze("favorite_colors", w)} />
        </Bereich>
        <Bereich titel={T.profil.noGoFarben}>
          <ChipAuswahl farben optionen={FARBEN} werte={profil.disliked_colors} onChange={(w) => setze("disliked_colors", w)} />
        </Bereich>
        <Bereich titel={T.profil.noGoTeile}>
          <textarea className="eingabe min-h-20" maxLength={300} placeholder={T.onboarding.noGoTeilePlatzhalter} value={listeZuText(profil.disliked_items)} onChange={(e) => setze("disliked_items", textZuListe(e.target.value))} />
        </Bereich>
        <Bereich titel={T.profil.wuensche}>
          <textarea className="eingabe min-h-20" maxLength={300} placeholder={T.onboarding.wuenschePlatzhalter} value={listeZuText(profil.clothing_wishes)} onChange={(e) => setze("clothing_wishes", textZuListe(e.target.value))} />
        </Bereich>
        <Bereich titel={`${T.profil.ort}${profil.city ? ": " + profil.city : ""}`}>
          <OrtSuche onGewaehlt={(o) => setProfil({ ...profil, city: o.name, latitude: o.lat, longitude: o.lon })} />
        </Bereich>

        {fehler && <Meldung art="fehler">{fehler}</Meldung>}
        <button className="knopf" onClick={speichern}>
          {gespeichert ? "Gespeichert ✓" : T.teil.speichern}
        </button>

        {verbrauch && (
          <section className="karte p-4">
            <h2 className="mb-2 text-[20px]">{T.profil.kiVerbrauch}</h2>
            <p className="text-sm">
              Fotos: {verbrauch.fotos} von {verbrauch.limitFotos} · Outfits: {verbrauch.outfits} von {verbrauch.limitOutfits}
            </p>
            <p className="beschriftung mt-1">KI: {verbrauch.ki}</p>
          </section>
        )}

        <div className="flex flex-col gap-3 border-t border-sand pt-6">
          <button className="knopf-zweit" onClick={abmelden}>
            {T.auth.abmelden}
          </button>
          {loeschenFrage ? (
            <div className="karte flex flex-col gap-3 p-4">
              <p className="text-sm">{T.profil.kontoLoeschenFrage}</p>
              <div className="flex gap-3">
                <button className="knopf-zweit flex-1" onClick={() => setLoeschenFrage(false)}>
                  {T.teil.abbrechen}
                </button>
                <button className="knopf flex-1 bg-terrakotta" onClick={kontoLoeschen}>
                  Endgültig löschen
                </button>
              </div>
            </div>
          ) : (
            <button className="knopf-text justify-center py-2 text-terrakotta" onClick={() => setLoeschenFrage(true)}>
              {T.profil.kontoLoeschen}
            </button>
          )}
          <div className="mt-2 flex justify-center gap-4 text-[13px] text-taupe">
            <Link href="/datenschutz">{T.allgemein.datenschutz}</Link>
            <Link href="/impressum">{T.allgemein.impressum}</Link>
          </div>
        </div>
      </div>
    </Seite>
  );
}

function Bereich({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-[20px]">{titel}</h2>
      {children}
    </section>
  );
}
