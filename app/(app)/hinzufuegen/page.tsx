"use client";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Meldung } from "@/components/AuthRahmen";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import { IconBarcode, IconGalerie, IconKamera } from "@/components/Icons";
import { Laden } from "@/components/Laden";
import { Seite } from "@/components/Seite";
import { ErlaubnisDialog, kameraErlaubt, kameraErlauben } from "@/components/ErlaubnisDialog";
import { pflichtfelderOk, TeilFormular } from "@/components/TeilFormular";
import { meldeFehler } from "@/components/FehlerMelder";
import { blobZuBase64, verkleinereFoto } from "@/lib/bild";
import { artAbleiten, beschreibungMitArt } from "@/lib/arten";
import type { Rueckfrage, RueckfrageOption } from "@/lib/ai/pruefung";
import { daten } from "@/lib/daten";
import { modellGeladen, stelleFrei } from "@/lib/freistellen";
import { T } from "@/lib/texte/de";
import type { Kategorie, TeilMerkmale } from "@/lib/typen";

const LEER: TeilMerkmale = {
  name: "",
  category: "" as Kategorie, // leer = noch nicht gewählt (Pflichtfeld), keine Vorauswahl
  subcategory: "",
  colors: [],
  pattern: "uni",
  material: "",
  description: "",
  styles: [],
  occasions: [],
  seasons: [],
  warmth: 0, // 0 = noch nicht gewählt (Pflichtfeld)
  rain_ok: false,
};

type Aktion = "kamera" | "galerie" | "scannen";

type Schritt = "auswahl" | "analyse" | "pruefen" | "fertig";

export default function Hinzufuegen() {
  const [schritt, setSchritt] = useState<Schritt>("auswahl");
  const [foto, setFoto] = useState<Blob | null>(null);
  const [vorschau, setVorschau] = useState<string>("");
  const [merkmale, setMerkmale] = useState<TeilMerkmale>(LEER);
  const [kiVorschlag, setKiVorschlag] = useState<TeilMerkmale | null>(null);
  const [konfidenz, setKonfidenz] = useState<number | null>(null);
  const [rueckfrage, setRueckfrage] = useState<Rueckfrage | null>(null);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const [barcode, setBarcode] = useState<string | null>(null);
  const [scannen, setScannen] = useState(false);
  const [doppelt, setDoppelt] = useState(false);
  const [speichert, setSpeichert] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [frei, setFrei] = useState<{ status: "" | "laeuft" | "fertig" | "fehler"; url?: string; blob?: Blob }>({ status: "" });
  const [nutzeFrei, setNutzeFrei] = useState(true);
  const [erlaubnisFuer, setErlaubnisFuer] = useState<Aktion | null>(null);
  const [ersterDownload, setErsterDownload] = useState(false);
  const freiArbeit = useRef<Promise<Blob | null> | null>(null);
  const kamera = useRef<HTMLInputElement>(null);
  const galerie = useRef<HTMLInputElement>(null);

  function ausfuehren(a: Aktion) {
    if (a === "kamera") kamera.current?.click();
    else if (a === "galerie") galerie.current?.click();
    else setScannen(true);
  }

  /** Vor dem ersten Zugriff auf Kamera/Fotos erklären wir kurz, wofür. */
  function starte(a: Aktion) {
    if (kameraErlaubt()) ausfuehren(a);
    else setErlaubnisFuer(a);
  }

  function freistellenStarten(klein: Blob) {
    setFrei({ status: "laeuft" });
    setNutzeFrei(true);
    setErsterDownload(!modellGeladen());
    const arbeit = stelleFrei(klein).catch((e) => {
      console.error("Freistellen fehlgeschlagen:", e);
      return null;
    });
    freiArbeit.current = arbeit;
    arbeit.then((blob) => {
      if (freiArbeit.current !== arbeit) return; // inzwischen neues Foto
      setFrei(blob ? { status: "fertig", blob, url: URL.createObjectURL(blob) } : { status: "fehler" });
    });
  }

  async function fotoGewaehlt(datei?: File | null) {
    if (!datei) return;
    setFehler(null);
    setHinweis(null);
    setRueckfrage(null);
    setSchritt("analyse");
    let klein: Blob;
    try {
      klein = await verkleinereFoto(datei);
    } catch {
      setFehler("Dieses Foto konnte nicht gelesen werden. Bitte versuche ein anderes (JPG oder PNG).");
      setSchritt("auswahl");
      return;
    }
    setFoto(klein);
    setVorschau(URL.createObjectURL(klein));
    freistellenStarten(klein);

    try {
      const res = await fetch("/api/ki/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bild: await blobZuBase64(klein), mime: "image/jpeg" }),
      });
      const d = await res.json();
      if (res.ok) {
        const { confidence, ...roh } = d.merkmale;
        const m: TeilMerkmale = { ...roh, description: beschreibungMitArt(roh) };
        setRueckfrage(d.rueckfrage ?? null);
        setMerkmale(m);
        setKiVorschlag(m);
        setKonfidenz(confidence ?? null);
      } else {
        setMerkmale({ ...LEER });
        setKiVorschlag(null);
        setHinweis(
          d.fehler === "ki_aus"
            ? T.hinzufuegen.ohneKi
            : d.fehler === "tageslimit" || d.fehler === "monatslimit"
              ? T.hinzufuegen.limit
              : T.hinzufuegen.fehlerKi,
        );
      }
    } catch {
      setHinweis(T.hinzufuegen.fehlerKi);
    }
    setSchritt("pruefen");
  }

  /** Antwort auf die Rückfrage der KI. Gilt danach wie ein KI-Vorschlag. */
  function rueckfrageBeantworten(o: RueckfrageOption) {
    const { label: _label, ...angaben } = o;
    void _label;
    setMerkmale((alt) => ({ ...alt, ...angaben }));
    setKiVorschlag((alt) => (alt ? { ...alt, ...angaben } : alt));
    setRueckfrage(null);
  }

  const codeErkannt = useCallback(async (code: string) => {
    setScannen(false);
    setBarcode(code);
    const teile = await daten.teile();
    setDoppelt(teile.some((t) => t.barcode === code));
  }, []);

  async function speichern() {
    if (!foto) return;
    if (!pflichtfelderOk(merkmale)) return setFehler(T.hinzufuegen.pflicht);
    setSpeichert(true);
    setFehler(null);
    try {
      // Läuft das Freistellen noch, kurz darauf warten
      const freiBlob = nutzeFrei ? (frei.blob ?? (frei.status === "laeuft" ? await freiArbeit.current : null)) : null;
      await daten.teilAnlegen(
        {
          ...merkmale,
          subcategory: artAbleiten(kiVorschlag ?? LEER, merkmale),
          name: merkmale.name.trim() || "Neues Teil",
          barcode,
          ai_confidence: konfidenz,
          user_edited: !kiVorschlag || JSON.stringify(kiVorschlag) !== JSON.stringify(merkmale),
        },
        freiBlob ?? foto,
      );
      setSchritt("fertig");
    } catch (e) {
      meldeFehler(e);
      setFehler(e instanceof Error && e.message.includes("Demo") ? e.message : T.allgemein.fehler);
    } finally {
      setSpeichert(false);
    }
  }

  function neuStarten() {
    if (vorschau) URL.revokeObjectURL(vorschau);
    if (frei.url) URL.revokeObjectURL(frei.url);
    freiArbeit.current = null;
    setFrei({ status: "" });
    setFoto(null);
    setVorschau("");
    setMerkmale(LEER);
    setKiVorschlag(null);
    setKonfidenz(null);
    setRueckfrage(null);
    setBarcode(null);
    setDoppelt(false);
    setHinweis(null);
    setSchritt("auswahl");
  }

  return (
    <Seite titel={schritt === "pruefen" ? T.hinzufuegen.pruefen : T.hinzufuegen.titel}>
      <input ref={kamera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => fotoGewaehlt(e.target.files?.[0])} />
      <input ref={galerie} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden onChange={(e) => fotoGewaehlt(e.target.files?.[0])} />

      {schritt === "auswahl" && (
        <div className="flex flex-col gap-5">
          {scannen ? (
            <section className="karte flex flex-col gap-3 p-4">
              <BarcodeScanner onErkannt={codeErkannt} onAbbrechen={() => setScannen(false)} />
            </section>
          ) : (
            <>
              {barcode && (
                <>
                  <Meldung art="info">{T.hinzufuegen.codeGespeichert}</Meldung>
                  {doppelt && <Meldung art="fehler">{T.hinzufuegen.doppelt}</Meldung>}
                </>
              )}
              <div className="grid grid-cols-2 gap-3">
                <button className="karte flex aspect-[3/4] flex-col items-center justify-center gap-3 px-2 text-center text-mauve" onClick={() => starte("kamera")}>
                  <IconKamera width={36} height={36} />
                  <span className="text-kirsche">{T.hinzufuegen.kamera}</span>
                </button>
                <button className="karte flex aspect-[3/4] flex-col items-center justify-center gap-3 px-2 text-center text-mauve" onClick={() => starte("galerie")}>
                  <IconGalerie width={36} height={36} />
                  <span className="text-kirsche">{T.hinzufuegen.galerie}</span>
                </button>
              </div>
              {!barcode && (
                <button className="karte flex items-center justify-center gap-3 p-4 text-mauve" onClick={() => starte("scannen")}>
                  <IconBarcode />
                  <span className="text-kirsche">{T.hinzufuegen.scannen}</span>
                </button>
              )}
            </>
          )}
          {fehler && <Meldung art="fehler">{fehler}</Meldung>}
          <section className="karte p-4">
            <h2 className="mb-2 text-[20px]">{T.hinzufuegen.tipps}</h2>
            <ul className="flex flex-col gap-1.5 text-sm text-taupe">
              {T.hinzufuegen.tippListe.map((t) => (
                <li key={t}>· {t}</li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {schritt === "analyse" && (
        <div>
          {vorschau && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={vorschau} alt="" className="mx-auto aspect-[3/4] w-40 rounded-[16px] border border-sand object-cover" />
          )}
          <Laden text={T.hinzufuegen.analysiert} />
        </div>
      )}

      {schritt === "pruefen" && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={nutzeFrei && frei.url ? frei.url : vorschau}
              alt="Dein Foto"
              className="aspect-[3/4] w-48 rounded-[16px] border border-sand bg-flaeche object-cover"
            />
            {frei.status === "laeuft" && (
              <p className="beschriftung text-center">
                {T.hinzufuegen.freistellen}
                {ersterDownload && <><br />{T.hinzufuegen.freistellenErstes}</>}
              </p>
            )}
            {frei.status === "fertig" && (
              <button className="knopf-text text-sm" onClick={() => setNutzeFrei(!nutzeFrei)}>
                {nutzeFrei ? T.hinzufuegen.originalNutzen : T.hinzufuegen.freigestelltNutzen}
              </button>
            )}
          </div>
          {hinweis ? (
            <Meldung art={hinweis === T.hinzufuegen.ohneKi ? "info" : "fehler"}>{hinweis}</Meldung>
          ) : rueckfrage && rueckfrage.optionen.length > 1 ? (
            <section className="karte order-first flex flex-col gap-3 p-4" role="status">
              <h2 className="text-[20px]">{T.hinzufuegen.rueckfrage}</h2>
              <div className="flex flex-wrap gap-2">
                {rueckfrage.optionen.map((o) => (
                  <button key={o.subcategory} type="button" className="chip" onClick={() => rueckfrageBeantworten(o)}>
                    {o.label}
                  </button>
                ))}
                <button type="button" className="chip" onClick={() => setRueckfrage({ optionen: [] })}>
                  {T.hinzufuegen.rueckfrageAndere}
                </button>
              </div>
            </section>
          ) : (
            <Meldung art="info">{rueckfrage ? T.hinzufuegen.unsicher : T.hinzufuegen.gegenchecken}</Meldung>
          )}

          <TeilFormular wert={merkmale} onChange={setMerkmale} />

          {barcode && (
            <section className="karte flex items-center justify-between gap-2 p-4">
              <div className="flex min-w-0 items-center gap-2">
                <IconBarcode />
                <code className="truncate text-sm">{barcode}</code>
              </div>
              <button className="knopf-text text-sm" onClick={() => { setBarcode(null); setDoppelt(false); }}>
                Entfernen
              </button>
            </section>
          )}

          {fehler && <Meldung art="fehler">{fehler}</Meldung>}
          <div className="sticky bottom-24 flex gap-3">
            <button className="knopf-zweit flex-1" onClick={neuStarten}>
              {T.teil.abbrechen}
            </button>
            <button className="knopf flex-1" onClick={speichern} disabled={speichert}>
              {speichert ? T.allgemein.laedt : T.teil.speichern}
            </button>
          </div>
        </div>
      )}

      {schritt === "fertig" && (
        <div className="flex flex-col items-center gap-5 py-10 text-center">
          {vorschau && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={nutzeFrei && frei.url ? frei.url : vorschau} alt="" className="aspect-[3/4] w-40 rounded-[16px] border border-sand object-cover" />
          )}
          <h2 className="text-[20px]">{T.hinzufuegen.gespeichert}</h2>
          <div className="flex w-full gap-3">
            <Link href="/schrank" className="knopf-zweit flex-1">
              {T.hinzufuegen.zumSchrank}
            </Link>
            <button className="knopf flex-1" onClick={neuStarten}>
              {T.hinzufuegen.nochEins}
            </button>
          </div>
        </div>
      )}
      <ErlaubnisDialog
        offen={erlaubnisFuer !== null}
        titel={T.erlaubnis.kameraTitel}
        text={T.erlaubnis.kamera}
        onAblehnen={() => setErlaubnisFuer(null)}
        onErlauben={() => {
          kameraErlauben();
          const a = erlaubnisFuer;
          setErlaubnisFuer(null);
          if (a) ausfuehren(a);
        }}
      />
    </Seite>
  );
}
