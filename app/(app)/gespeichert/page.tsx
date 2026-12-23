"use client";
import { useMemo, useState } from "react";
import { Meldung } from "@/components/AuthRahmen";
import { Laden } from "@/components/Laden";
import { OutfitKarte } from "@/components/OutfitKarte";
import { Seite } from "@/components/Seite";
import { daten } from "@/lib/daten";
import { datumKurz, heuteIso } from "@/lib/datum";
import { ANLAESSE, STILE, T } from "@/lib/texte/de";
import { useLaden } from "@/lib/useLaden";

export default function Gespeichert() {
  const { daten: inhalt, setDaten, laedt, fehler: ladeFehler } = useLaden(async () => {
    const [outfits, teile] = await Promise.all([daten.outfits(), daten.teile()]);
    return { outfits, teile };
  });
  const [reiter, setReiter] = useState<"alle" | "favoriten" | "geplant">("alle");
  const nachId = useMemo(() => new Map((inhalt?.teile ?? []).map((t) => [t.id, t])), [inhalt]);

  if (laedt && !inhalt) return <Laden text={T.allgemein.laedt} />;
  const alle = inhalt?.outfits ?? [];
  const heute = heuteIso();
  const geplant = alle
    .filter((o) => o.planned_for && o.planned_for >= heute)
    .sort((a, b) => (a.planned_for ?? "").localeCompare(b.planned_for ?? ""));
  const sichtbar = reiter === "favoriten" ? alle.filter((o) => o.is_favorite) : reiter === "geplant" ? geplant : alle;

  async function planen(id: string, tag: string | null) {
    if (!inhalt) return;
    setDaten({ ...inhalt, outfits: inhalt.outfits.map((o) => (o.id === id ? { ...o, planned_for: tag } : o)) });
    await daten.outfitAendern(id, { planned_for: tag });
  }

  async function getragen(id: string) {
    if (!inhalt) return;
    await daten.outfitGetragen(id, heute);
    setDaten({ ...inhalt, outfits: inhalt.outfits.map((o) => (o.id === id ? { ...o, worn_on: heute } : o)) });
  }

  async function favorit(id: string, wert: boolean) {
    if (!inhalt) return;
    setDaten({ ...inhalt, outfits: inhalt.outfits.map((o) => (o.id === id ? { ...o, is_favorite: wert } : o)) });
    await daten.outfitAendern(id, { is_favorite: wert });
  }

  async function notizSpeichern(id: string, note: string) {
    if (!inhalt) return;
    const wert = note.trim() || null;
    if ((inhalt.outfits.find((o) => o.id === id)?.note ?? null) === wert) return true;
    await daten.outfitAendern(id, { note: wert });
    setDaten({ ...inhalt, outfits: inhalt.outfits.map((o) => (o.id === id ? { ...o, note: wert } : o)) });
    return true;
  }

  async function loeschen(id: string) {
    if (!inhalt) return;
    setDaten({ ...inhalt, outfits: inhalt.outfits.filter((o) => o.id !== id) });
    await daten.outfitLoeschen(id);
  }

  return (
    <Seite titel={T.gespeichert.titel}>
      <div className="mb-5 flex gap-2">
        <button className="chip" aria-pressed={reiter === "alle"} onClick={() => setReiter("alle")}>
          {T.gespeichert.alle} · {alle.length}
        </button>
        <button className="chip" aria-pressed={reiter === "favoriten"} onClick={() => setReiter("favoriten")}>
          {T.gespeichert.favoriten} · {alle.filter((o) => o.is_favorite).length}
        </button>
        <button className="chip" aria-pressed={reiter === "geplant"} onClick={() => setReiter("geplant")}>
          {T.gespeichert.geplant} · {geplant.length}
        </button>
      </div>
      {ladeFehler ? (
        <Meldung art="fehler">{T.allgemein.ladeFehler}</Meldung>
      ) : sichtbar.length === 0 ? (
        <p className="py-10 text-center text-taupe">{reiter === "geplant" ? T.gespeichert.geplantLeer : T.gespeichert.leer}</p>
      ) : (
        <div className="flex flex-col gap-6">
          {sichtbar.map((o) => (
            <div key={o.id} className="flex flex-col gap-2">
            {reiter === "geplant" && o.planned_for && <h2 className="font-serif text-[20px]">{datumKurz(o.planned_for)}</h2>}
            <OutfitKarte
              name={o.name}
              begruendung={o.reasoning}
              teile={o.teile}
              alleTeile={nachId}
              favorit={o.is_favorite}
              onFavorit={() => favorit(o.id, !o.is_favorite)}
              fuss={
                <div className="flex flex-col gap-3">
                <NotizFeld start={o.note ?? ""} onSpeichern={(n) => notizSpeichern(o.id, n)} />
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                  <label className="flex items-center gap-2">
                    <span className="beschriftung">{T.gespeichert.planen}</span>
                    <input
                      type="date"
                      className="eingabe w-auto px-3 py-1.5 text-sm"
                      min={heute}
                      value={o.planned_for ?? ""}
                      onChange={(e) => planen(o.id, e.target.value || null)}
                    />
                  </label>
                  {o.worn_on === heute ? (
                    <span className="text-mauve">{T.outfit.getragen} ✓</span>
                  ) : (
                    <button className="knopf-text" onClick={() => getragen(o.id)}>
                      {T.outfit.heuteGetragen}
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="beschriftung">
                    {[ANLAESSE[o.occasion as keyof typeof ANLAESSE], STILE[o.style as keyof typeof STILE], o.weather_summary]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <button className="knopf-text text-terrakotta" onClick={() => loeschen(o.id)}>
                    {T.teil.loeschen}
                  </button>
                </div>
                </div>
              }
            />
            </div>
          ))}
        </div>
      )}
    </Seite>
  );
}

/** Freies Textfeld unter einem gespeicherten Outfit, speichert beim Verlassen des Feldes. */
function NotizFeld({ start, onSpeichern }: { start: string; onSpeichern: (notiz: string) => Promise<boolean | undefined> }) {
  const [text, setText] = useState(start);
  const [status, setStatus] = useState<"" | "ok" | "fehler">("");
  return (
    <label className="flex flex-col gap-1.5">
      <span className="beschriftung">
        {T.gespeichert.notiz}
        {status === "ok" && <span className="text-mauve"> · {T.gespeichert.notizGespeichert} ✓</span>}
        {status === "fehler" && <span className="text-terrakotta"> · {T.gespeichert.notizFehler}</span>}
      </span>
      <textarea
        className="eingabe min-h-16 text-sm"
        maxLength={300}
        placeholder={T.gespeichert.notizPlatzhalter}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setStatus("");
        }}
        onBlur={async () => {
          try {
            if (await onSpeichern(text)) setStatus(text.trim() === start.trim() ? "" : "ok");
          } catch {
            setStatus("fehler");
          }
        }}
      />
    </label>
  );
}
