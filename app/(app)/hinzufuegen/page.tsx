"use client";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Meldung } from "@/components/AuthRahmen";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import { IconBarcode, IconGalerie, IconKamera } from "@/components/Icons";
import { Laden } from "@/components/Laden";
import { Seite } from "@/components/Seite";
import { TeilFormular } from "@/components/TeilFormular";
import { blobZuBase64, verkleinereFoto } from "@/lib/bild";
import { daten } from "@/lib/daten";
import { T } from "@/lib/texte/de";
import type { TeilMerkmale } from "@/lib/typen";

const LEER: TeilMerkmale = {
  name: "",
  category: "oberteile",
  subcategory: "",
  colors: [],
  pattern: "uni",
  material: "",
  styles: [],
  occasions: [],
  seasons: [],
  warmth: 3,
  rain_ok: false,
};

type Schritt = "auswahl" | "analyse" | "pruefen" | "fertig";

export default function Hinzufuegen() {
  const [schritt, setSchritt] = useState<Schritt>("auswahl");
  const [foto, setFoto] = useState<Blob | null>(null);
  const [vorschau, setVorschau] = useState<string>("");
  const [merkmale, setMerkmale] = useState<TeilMerkmale>(LEER);
  const [kiVorschlag, setKiVorschlag] = useState<TeilMerkmale | null>(null);
  const [konfidenz, setKonfidenz] = useState<number | null>(null);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const [barcode, setBarcode] = useState<string | null>(null);
  const [scannen, setScannen] = useState(false);
  const [doppelt, setDoppelt] = useState(false);
  const [speichert, setSpeichert] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const kamera = useRef<HTMLInputElement>(null);
  const galerie = useRef<HTMLInputElement>(null);

  async function fotoGewaehlt(datei?: File | null) {
    if (!datei) return;
    setFehler(null);
    setHinweis(null);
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

    try {
      const res = await fetch("/api/ki/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bild: await blobZuBase64(klein), mime: "image/jpeg" }),
      });
      const d = await res.json();
      if (res.ok) {
        const { confidence, ...m } = d.merkmale;
        setMerkmale(m);
        setKiVorschlag(m);
        setKonfidenz(confidence ?? null);
      } else {
        setMerkmale(LEER);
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

  const codeErkannt = useCallback(async (code: string) => {
    setScannen(false);
    setBarcode(code);
    const teile = await daten.teile();
    setDoppelt(teile.some((t) => t.barcode === code));
  }, []);

  async function speichern() {
    if (!foto) return;
    setSpeichert(true);
    setFehler(null);
    try {
      await daten.teilAnlegen(
        {
          ...merkmale,
          name: merkmale.name.trim() || "Neues Teil",
          barcode,
          ai_confidence: konfidenz,
          user_edited: !kiVorschlag || JSON.stringify(kiVorschlag) !== JSON.stringify({ ...merkmale, occasions: kiVorschlag.occasions }),
        },
        foto,
      );
      setSchritt("fertig");
    } catch (e) {
      setFehler(e instanceof Error && e.message.includes("Demo") ? e.message : T.allgemein.fehler);
    } finally {
      setSpeichert(false);
    }
  }

  function neuStarten() {
    if (vorschau) URL.revokeObjectURL(vorschau);
    setFoto(null);
    setVorschau("");
    setMerkmale(LEER);
    setKiVorschlag(null);
    setKonfidenz(null);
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
          <div className="grid grid-cols-2 gap-3">
            <button className="karte flex aspect-[3/4] flex-col items-center justify-center gap-3 text-mauve" onClick={() => kamera.current?.click()}>
              <IconKamera width={36} height={36} />
              <span className="text-kirsche">{T.hinzufuegen.kamera}</span>
            </button>
            <button className="karte flex aspect-[3/4] flex-col items-center justify-center gap-3 text-mauve" onClick={() => galerie.current?.click()}>
              <IconGalerie width={36} height={36} />
              <span className="text-kirsche">{T.hinzufuegen.galerie}</span>
            </button>
          </div>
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
          {vorschau && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={vorschau} alt="Dein Foto" className="mx-auto aspect-[3/4] w-48 rounded-[16px] border border-sand bg-flaeche object-cover" />
          )}
          {hinweis ? <Meldung art={hinweis === T.hinzufuegen.ohneKi ? "info" : "fehler"}>{hinweis}</Meldung> : <Meldung art="info">{T.hinzufuegen.gegenchecken}</Meldung>}

          <TeilFormular wert={merkmale} onChange={setMerkmale} />

          <section className="karte flex flex-col gap-3 p-4">
            <div className="flex items-center gap-2">
              <IconBarcode />
              <h3 className="font-sans text-sm font-medium">{T.hinzufuegen.barcode}</h3>
            </div>
            <p className="beschriftung">{T.hinzufuegen.barcodeHinweis}</p>
            {scannen ? (
              <BarcodeScanner onErkannt={codeErkannt} onAbbrechen={() => setScannen(false)} />
            ) : barcode ? (
              <div className="flex items-center justify-between gap-2">
                <code className="truncate text-sm">{barcode}</code>
                <button className="knopf-text text-sm" onClick={() => { setBarcode(null); setDoppelt(false); }}>
                  Entfernen
                </button>
              </div>
            ) : (
              <button className="knopf-zweit" onClick={() => setScannen(true)}>
                Scannen
              </button>
            )}
            {doppelt && <Meldung art="fehler">{T.hinzufuegen.doppelt}</Meldung>}
          </section>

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
            <img src={vorschau} alt="" className="aspect-[3/4] w-40 rounded-[16px] border border-sand object-cover" />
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
    </Seite>
  );
}
