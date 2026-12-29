"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Meldung } from "@/components/AuthRahmen";
import { FarbPunkt } from "@/components/FarbPunkt";
import { IconHerz, IconZurueck } from "@/components/Icons";
import { Laden } from "@/components/Laden";
import { Seite } from "@/components/Seite";
import { pflichtfelderOk, TeilFormular } from "@/components/TeilFormular";
import { blobZuBase64, verkleinereFoto } from "@/lib/bild";
import { daten } from "@/lib/daten";
import { artAbleiten, artLabel, beschreibungMitArt } from "@/lib/arten";
import { datumKurz } from "@/lib/datum";
import { FARBEN, JAHRESZEITEN, KATEGORIEN, LAENGEN_JE_KATEGORIE, MUSTER, PASSFORMEN, T, WAERME } from "@/lib/texte/de";
import type { TeilMerkmale } from "@/lib/typen";
import { useLaden } from "@/lib/useLaden";


export default function TeilDetails() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { daten: teil, setDaten, laedt } = useLaden(() => daten.teil(id), id);
  const [bearbeiten, setBearbeiten] = useState<TeilMerkmale | null>(null);
  const [loeschenFrage, setLoeschenFrage] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [erkennt, setErkennt] = useState(false);

  const zurueck = (
    <Link href="/schrank" className="-ml-2 mb-2 inline-flex p-2 text-taupe" aria-label="Zurück zum Schrank">
      <IconZurueck />
    </Link>
  );

  if (laedt && !teil) return <Laden text={T.allgemein.laedt} />;
  if (!teil)
    return (
      <Seite titel="Nicht gefunden" zurueck={zurueck}>
        <p className="text-taupe">Dieses Teil gibt es nicht (mehr).</p>
      </Seite>
    );

  async function favorit() {
    if (!teil) return;
    const neu = !teil.is_favorite;
    setDaten({ ...teil, is_favorite: neu });
    await daten.teilAendern(teil.id, { is_favorite: neu });
  }

  async function speichern() {
    if (!teil || !bearbeiten) return;
    const vorher = { ...teil, description: beschreibungMitArt(teil) }; // so wie das Formular am Anfang aussah
    const neu = { ...bearbeiten, subcategory: artAbleiten(vorher, bearbeiten), user_edited: true };
    try {
      await daten.teilAendern(teil.id, neu);
      setDaten({ ...teil, ...neu });
      setBearbeiten(null);
    } catch {
      setFehler(T.allgemein.fehler);
    }
  }

  async function loeschen() {
    if (!teil) return;
    try {
      await daten.teilLoeschen(teil.id);
      router.replace("/schrank");
    } catch {
      setFehler(T.allgemein.fehler);
    }
  }

  // Foto noch einmal an die KI schicken und nur die Beschreibung übernehmen (für ältere Teile)
  async function beschreibungErkennen() {
    if (!teil?.bild_url) return;
    setErkennt(true);
    setFehler(null);
    try {
      const foto = await verkleinereFoto(await (await fetch(teil.bild_url)).blob());
      const res = await fetch("/api/ki/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bild: await blobZuBase64(foto), mime: "image/jpeg" }),
      });
      const d = await res.json();
      const neu = res.ok ? String(d.merkmale?.description ?? "").trim() : "";
      if (!neu) {
        setFehler(d.fehler === "tageslimit" || d.fehler === "monatslimit" ? T.teil.beschreibungLimit : T.teil.beschreibungFehler);
        return;
      }
      await daten.teilAendern(teil.id, { description: neu });
      setDaten({ ...teil, description: neu });
    } catch {
      setFehler(T.teil.beschreibungFehler);
    } finally {
      setErkennt(false);
    }
  }

  const name = (o: Record<string, string>, werte: string[]) => werte.map((w) => o[w] ?? w).join(", ") || "–";

  return (
    <Seite
      titel={bearbeiten ? T.teil.bearbeiten : teil.name}
      zurueck={zurueck}
      aktion={
        !bearbeiten && (
          <button onClick={favorit} className="rounded-full p-2 text-mauve" aria-pressed={teil.is_favorite} aria-label={T.teil.favorit}>
            <IconHerz gefuellt={teil.is_favorite} width={28} height={28} />
          </button>
        )
      }
    >
      {teil.bild_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={teil.bild_url}
          alt={teil.name}
          className={`mx-auto mb-6 aspect-[3/4] rounded-[16px] border border-sand bg-flaeche object-cover ${bearbeiten ? "w-40" : "w-full"}`}
        />
      )}
      {fehler && <Meldung art="fehler">{fehler}</Meldung>}

      {bearbeiten ? (
        <div className="flex flex-col gap-6">
          <TeilFormular wert={bearbeiten} onChange={setBearbeiten} />
          <div className="sticky bottom-24 flex gap-3">
            <button className="knopf-zweit flex-1" onClick={() => setBearbeiten(null)}>{T.teil.abbrechen}</button>
            <button className="knopf flex-1" onClick={speichern} disabled={!pflichtfelderOk(bearbeiten)}>{T.teil.speichern}</button>
          </div>
        </div>
      ) : (
        <>
          <dl className="karte divide-y divide-sand">
            <Zeile label="Kategorie" wert={`${KATEGORIEN[teil.category]}${teil.subcategory ? " · " + artLabel(teil.subcategory) : ""}`} />
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="beschriftung">Farben</dt>
              <dd className="flex flex-wrap items-center justify-end gap-2 text-right">
                {teil.colors.map((c) => (
                  <span key={c} className="inline-flex items-center gap-1.5">
                    <FarbPunkt farbe={c} /> {FARBEN[c]?.label ?? c}
                  </span>
                ))}
              </dd>
            </div>
            <Zeile label="Muster" wert={MUSTER[teil.pattern] ?? teil.pattern} />
            {(teil.fit || teil.length) && (
              <Zeile
                label="Passform · Länge"
                wert={[teil.fit ? PASSFORMEN[teil.fit] : "", teil.length ? (LAENGEN_JE_KATEGORIE[teil.category]?.[teil.length] ?? teil.length) : ""].filter(Boolean).join(" · ")}
              />
            )}
            <Zeile
              label="Getragen"
              wert={teil.wear_count ? `${teil.wear_count}× · zuletzt ${datumKurz(teil.last_worn_on ?? "")}` : "noch nie"}
            />
            <Zeile label="Material" wert={teil.material || "–"} />
            <Zeile label="Beschreibung" wert={teil.description || "–"} />
            <Zeile label="Jahreszeiten" wert={name(JAHRESZEITEN, teil.seasons)} />
            <Zeile label="Wärme" wert={WAERME[String(teil.warmth) as keyof typeof WAERME] ?? "–"} />
            {teil.barcode && <Zeile label="Etikett-Code" wert={teil.barcode} />}
          </dl>

          <div className="mt-6 flex flex-col gap-3">
            <Link href={`/outfit?mit=${teil.id}`} className="knopf">{T.teil.inOutfit}</Link>
            {teil.bild_url && (
              <div className="flex flex-col gap-1">
                <button className="knopf-zweit" onClick={beschreibungErkennen} disabled={erkennt}>
                  {erkennt ? T.teil.beschreibungLaeuft : teil.description ? T.teil.beschreibungNeu : T.teil.beschreibungErkennen}
                </button>
                <p className="text-center text-xs text-taupe">{T.teil.beschreibungHinweis}</p>
              </div>
            )}
            <button
              className="knopf-zweit"
              onClick={() => {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { id: _i, bild_url, image_path, barcode, ai_confidence, user_edited, is_favorite, created_at, user_id, image_cutout_path, wear_count, last_worn_on, ...m } = teil;
                setBearbeiten({ ...m, description: beschreibungMitArt(m) });
              }}
            >
              {T.teil.bearbeiten}
            </button>
            {loeschenFrage ? (
              <div className="karte flex flex-col gap-3 p-4">
                <p className="text-sm">{T.teil.loeschenFrage}</p>
                <div className="flex gap-3">
                  <button className="knopf-zweit flex-1" onClick={() => setLoeschenFrage(false)}>{T.teil.abbrechen}</button>
                  <button className="knopf flex-1 bg-terrakotta" onClick={loeschen}>{T.teil.loeschen}</button>
                </div>
              </div>
            ) : (
              <button className="knopf-text justify-center py-2 text-terrakotta" onClick={() => setLoeschenFrage(true)}>
                {T.teil.loeschen}
              </button>
            )}
          </div>
        </>
      )}
    </Seite>
  );
}

function Zeile({ label, wert }: { label: string; wert: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="beschriftung">{label}</dt>
      <dd className="text-right">{wert}</dd>
    </div>
  );
}
