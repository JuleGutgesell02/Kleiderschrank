"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Meldung } from "@/components/AuthRahmen";
import { meldeFehler } from "@/components/FehlerMelder";
import { BottomSheet } from "@/components/BottomSheet";
import { ChipAuswahl } from "@/components/ChipAuswahl";
import { IconNeu } from "@/components/Icons";
import { Laden } from "@/components/Laden";
import { OrtSuche } from "@/components/OrtSuche";
import { OutfitKarte } from "@/components/OutfitKarte";
import { Seite } from "@/components/Seite";
import { daten, demoModus } from "@/lib/daten";
import { alternativen, outfitMoeglich, tausche, type OutfitKontext } from "@/lib/outfit/regeln";
import { ANLAESSE, KEIN_STIL, KEIN_STIL_LABEL, STILE, T } from "@/lib/texte/de";
import type { Kleidungsstueck, OutfitTeil, OutfitVorschlag, Wetter } from "@/lib/typen";
import { useLaden } from "@/lib/useLaden";
import { ladeWetter, wetterText } from "@/lib/wetter";

const neuerSeed = () => Date.now();
// "Keine bestimmte Stilrichtung" steht als erste Wahl vor den Stilen
const STIL_OPTIONEN: Record<string, string> = { [KEIN_STIL]: KEIN_STIL_LABEL, ...STILE };
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const ohneBild = ({ bild_url, ...t }: Kleidungsstueck) => t;

type Ergebnis = OutfitVorschlag & { gespeichertId?: string; favorit?: boolean; bewertung?: 1 | -1; getragen?: boolean };

export default function OutfitGenerator() {
  const { daten: inhalt, laedt, setDaten, fehler: ladeFehler } = useLaden(async () => {
    const [teile, profil] = await Promise.all([daten.teile(), daten.profil()]);
    return { teile, profil };
  });
  const [wetter, setWetter] = useState<Wetter | null>(null);
  const [wetterOffen, setWetterOffen] = useState(false);
  const [anlass, setAnlass] = useState<string>("");
  const [stil, setStil] = useState<string>("");
  const [mit, setMit] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [ergebnisse, setErgebnisse] = useState<Ergebnis[] | null>(null);
  const [hinweis, setHinweis] = useState<{ text: string; art: "fehler" | "info" } | null>(null);
  const [tausch, setTausch] = useState<{ index: number; itemId: string } | null>(null);
  // Outfits, die in dieser Sitzung schon gezeigt wurden (gegen Wiederholungen, max. 30)
  const [bisher, setBisher] = useState<OutfitTeil[][]>([]);

  const teile = useMemo(() => inhalt?.teile ?? [], [inhalt]);
  const nachId = useMemo(() => new Map(teile.map((t) => [t.id, t])), [teile]);
  const profil = inhalt?.profil;

  // Voreinstellungen aus dem Profil und dem Link ("In Outfits verwenden")
  useEffect(() => {
    if (!profil) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    setAnlass((a) => a || (profil.typical_occasions[0] in ANLAESSE ? profil.typical_occasions[0] : "alltag"));
    // Standard: keine bestimmte Stilrichtung (das Stilprofil fließt trotzdem als Orientierung ein)
    setStil((s) => s || KEIN_STIL);
    setMit(new URLSearchParams(window.location.search).get("mit"));
    /* eslint-enable react-hooks/set-state-in-effect */
    if (profil.latitude != null && profil.longitude != null) {
      ladeWetter(profil.latitude, profil.longitude, profil.city ?? "")
        .then(setWetter)
        .catch(() => setWetter({ ort: profil.city ?? "", temperatur: 15, regen: false, beschreibung: "Wetter nicht verfügbar", symbol: "🌥️", manuell: true }));
    } else {
      setWetter({ ort: "", temperatur: 15, regen: false, beschreibung: "bitte Ort wählen", symbol: "🌥️", manuell: true });
    }
  }, [profil]);

  const kontext: OutfitKontext | null =
    wetter && anlass && stil ? { anlass, stil, temperatur: wetter.temperatur, regen: wetter.regen } : null;

  async function vorschlagen() {
    if (!kontext) return;
    setLaeuft(true);
    setHinweis(null);
    try {
      // Im Demo-Modus kennt der Server die gespeicherten Outfits nicht, deshalb schickt der Browser sie mit
      const gespeichert = demoModus ? (await daten.outfits()).slice(0, 30).map((o) => o.teile) : [];
      const res = await fetch("/api/ki/outfits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kontext,
          mit,
          seed: neuerSeed(),
          bisher: [...gespeichert.reverse(), ...bisher].slice(-60),
          // Daumen hoch/runter: im Demo-Modus aus dem Browser, sonst lädt der Server sie selbst
          ...(demoModus ? { feedback: await daten.feedbackListe() } : {}),
          // Nur im Demo-Modus schickt der Browser die Teile mit (ohne Fotos)
          ...(demoModus ? { teile: teile.map(ohneBild), profil } : {}),
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setHinweis({ art: "fehler", text: d.fehler === "zu_wenig_teile" ? T.outfit.zuWenig : T.allgemein.fehler });
        setErgebnisse(null);
      } else {
        setErgebnisse(d.vorschlaege);
        if (d.fehlt) {
          setHinweis({ art: "info", text: `Für den Anlass „${ANLAESSE[kontext.anlass as keyof typeof ANLAESSE] ?? kontext.anlass}“ fehlen dir passende ${d.fehlt}. Füge welche hinzu oder wähle einen anderen Anlass.` });
          return;
        }
        setBisher((b) => [...b, ...d.vorschlaege.map((v: OutfitVorschlag) => v.teile)].slice(-30));
        if (d.wiederholt && d.vorschlaege.length) setHinweis({ art: "info", text: T.outfit.wiederholt });
        if (!d.vorschlaege.length) setHinweis({ art: "info", text: "Mit diesen Einstellungen habe ich kein vollständiges Outfit gefunden. Probiere einen anderen Anlass oder füge mehr Teile hinzu." });
      }
    } catch (e) {
      meldeFehler(e);
      setHinweis({ art: "fehler", text: T.allgemein.fehler });
    } finally {
      setLaeuft(false);
    }
  }

  async function speichern(i: number, favorit: boolean) {
    if (!ergebnisse || !kontext || !wetter) return;
    const e = ergebnisse[i];
    const neu = [...ergebnisse];
    try {
      if (e.gespeichertId) {
        await daten.outfitAendern(e.gespeichertId, { is_favorite: favorit });
        neu[i] = { ...e, favorit };
      } else {
        const id = await daten.outfitSpeichern(e, { occasion: kontext.anlass, style: kontext.stil, weather_summary: wetterText(wetter) }, favorit);
        neu[i] = { ...e, gespeichertId: id, favorit };
      }
      setErgebnisse(neu);
    } catch (e) {
      meldeFehler(e);
      setHinweis({ art: "fehler", text: T.allgemein.fehler });
    }
  }

  /** Daumen hoch/runter: wird gespeichert und bei den nächsten Vorschlägen berücksichtigt */
  async function bewerten(i: number, rating: 1 | -1) {
    if (!ergebnisse || !kontext) return;
    const e = ergebnisse[i];
    if (e.bewertung === rating) return;
    try {
      await daten.feedbackGeben({ item_ids: e.teile.map((t) => t.item_id), rating, occasion: kontext.anlass, style: kontext.stil });
      setErgebnisse((alt) => alt && alt.map((x, j) => (j === i ? { ...x, bewertung: rating } : x)));
    } catch (e) {
      meldeFehler(e);
      setHinweis({ art: "fehler", text: T.allgemein.fehler });
    }
  }

  /** "Heute getragen": speichert das Outfit (falls nötig) und zählt die Teile als getragen */
  async function heuteGetragen(i: number) {
    if (!ergebnisse || !kontext || !wetter) return;
    const e = ergebnisse[i];
    try {
      const id = e.gespeichertId ?? (await daten.outfitSpeichern(e, { occasion: kontext.anlass, style: kontext.stil, weather_summary: wetterText(wetter) }, false));
      await daten.outfitGetragen(id);
      setErgebnisse((alt) => alt && alt.map((x, j) => (j === i ? { ...x, gespeichertId: id, getragen: true } : x)));
    } catch (e) {
      meldeFehler(e);
      setHinweis({ art: "fehler", text: T.allgemein.fehler });
    }
  }

  const tauschOptionen: Kleidungsstueck[] =
    tausch && ergebnisse && kontext ? alternativen(tausch.itemId, ergebnisse[tausch.index], teile, kontext, profil) : [];

  if (laedt && !inhalt) return <Laden text={T.allgemein.laedt} />;

  const mitTeil = mit ? nachId.get(mit) : undefined;

  return (
    <Seite titel={T.outfit.titel}>
      {ladeFehler ? (
        <Meldung art="fehler">{T.allgemein.ladeFehler}</Meldung>
      ) : !outfitMoeglich(teile) ? (
        <div className="flex flex-col items-center gap-5 py-10 text-center">
          <p className="text-taupe">{T.outfit.zuWenig}</p>
          <Link href="/hinzufuegen" className="knopf">
            Teile hinzufügen
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Wetter-Karte: antippbar zum manuellen Ändern */}
          <button className="karte flex items-center gap-4 p-4 text-left" onClick={() => setWetterOffen(true)}>
            <span className="text-4xl" aria-hidden>
              {wetter?.symbol ?? "🌥️"}
            </span>
            <span className="flex-1">
              <span className="block font-serif text-[20px]">{wetter ? `${wetter.temperatur} °C` : "…"}</span>
              <span className="beschriftung">
                {wetter ? [wetter.ort, wetter.beschreibung, wetter.regen ? "Regen" : null].filter(Boolean).join(" · ") : T.allgemein.laedt}
              </span>
            </span>
            <span className="knopf-text text-sm">Ändern</span>
          </button>

          <section>
            <h2 className="mb-2 font-sans text-sm font-medium">{T.outfit.anlass}</h2>
            <ChipAuswahl einzeln optionen={ANLAESSE} werte={[anlass]} onChange={(w) => w[0] && setAnlass(w[0])} />
          </section>
          <section>
            <h2 className="mb-2 font-sans text-sm font-medium">{T.outfit.stil}</h2>
            <ChipAuswahl einzeln optionen={STIL_OPTIONEN} werte={[stil]} onChange={(w) => w[0] && setStil(w[0])} />
          </section>
          {mitTeil && (
            <div className="chip chip-aktiv self-start">
              Mit: {mitTeil.name}
              <button aria-label="Entfernen" className="ml-1 text-taupe" onClick={() => setMit(null)}>
                ✕
              </button>
            </div>
          )}

          <button className="knopf" onClick={vorschlagen} disabled={!kontext || laeuft}>
            {ergebnisse ? (
              <>
                <IconNeu width={20} height={20} /> {T.outfit.neu}
              </>
            ) : (
              T.outfit.vorschlagen
            )}
          </button>

          {hinweis && <Meldung art={hinweis.art}>{hinweis.text}</Meldung>}
          {laeuft && <Laden text={T.outfit.laedt} />}

          {/* Vorschläge als Feed untereinander */}
          {!laeuft && ergebnisse && (
            <div className="flex flex-col gap-6">
              {ergebnisse.map((e, i) => (
                <OutfitKarte
                  key={i + e.teile.map((t) => t.item_id).join()}
                  name={e.name}
                  begruendung={e.reasoning}
                  teile={e.teile}
                  alleTeile={nachId}
                  favorit={e.favorit}
                  onFavorit={() => speichern(i, !e.favorit)}
                  onTeilTippen={(itemId) => setTausch({ index: i, itemId })}
                  fuss={
                    <div className="flex flex-col gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="beschriftung flex-1">{e.bewertung ? T.outfit.danke : T.outfit.wieFindest}</span>
                        <button
                          aria-label={T.outfit.gefaellt}
                          aria-pressed={e.bewertung === 1}
                          className={`chip px-3 ${e.bewertung === 1 ? "chip-aktiv" : ""}`}
                          onClick={() => bewerten(i, 1)}
                        >
                          👍
                        </button>
                        <button
                          aria-label={T.outfit.gefaelltNicht}
                          aria-pressed={e.bewertung === -1}
                          className={`chip px-3 ${e.bewertung === -1 ? "chip-aktiv" : ""}`}
                          onClick={() => bewerten(i, -1)}
                        >
                          👎
                        </button>
                      </div>
                    <div className="flex items-center justify-between gap-3">
                      {e.getragen ? (
                        <span className="text-mauve">{T.outfit.getragen} ✓</span>
                      ) : (
                        <button className="knopf-text" onClick={() => heuteGetragen(i)}>
                          {T.outfit.heuteGetragen}
                        </button>
                      )}
                      {e.gespeichertId ? (
                        <Link href="/gespeichert" className="knopf-text">
                          {T.outfit.gespeichert} ✓
                        </Link>
                      ) : (
                        <button className="knopf-text" onClick={() => speichern(i, false)}>
                          {T.outfit.speichern}
                        </button>
                      )}
                    </div>
                      <span className="beschriftung">Tippe auf ein Teil, um es zu tauschen</span>
                    </div>
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}

      <BottomSheet offen={wetterOffen} titel={T.outfit.wetter} onSchliessen={() => setWetterOffen(false)}>
        <div className="flex flex-col gap-6 pb-4">
          <section>
            <h3 className="mb-2 font-sans text-sm font-medium">{T.outfit.ortWaehlen}</h3>
            <OrtSuche
              start={profil?.city ?? ""}
              onGewaehlt={async (o) => {
                const w = await ladeWetter(o.lat, o.lon, o.name).catch(() => null);
                if (w) setWetter(w);
                await daten.profilSpeichern({ city: o.name, latitude: o.lat, longitude: o.lon });
                if (inhalt?.profil) setDaten({ ...inhalt, profil: { ...inhalt.profil, city: o.name, latitude: o.lat, longitude: o.lon } });
              }}
            />
          </section>
          <section>
            <h3 className="mb-2 font-sans text-sm font-medium">{T.outfit.manuell}</h3>
            <label className="flex items-center gap-4">
              <input
                type="range"
                min={-10}
                max={35}
                value={wetter?.temperatur ?? 15}
                onChange={(e) =>
                  setWetter((w) => ({ ...(w ?? { ort: "", beschreibung: "", symbol: "🌥️", regen: false }), temperatur: Number(e.target.value), manuell: true }))
                }
                className="flex-1 accent-[#A96F7C]"
                aria-label="Temperatur"
              />
              <span className="w-16 text-right font-serif text-[20px]">{wetter?.temperatur ?? 15} °C</span>
            </label>
            <label className="mt-4 flex items-center justify-between">
              <span>Regen</span>
              <input
                type="checkbox"
                className="h-6 w-6 accent-[#A96F7C]"
                checked={wetter?.regen ?? false}
                onChange={(e) => setWetter((w) => (w ? { ...w, regen: e.target.checked, manuell: true } : w))}
              />
            </label>
          </section>
          <button className="knopf" onClick={() => setWetterOffen(false)}>
            Übernehmen
          </button>
        </div>
      </BottomSheet>

      <BottomSheet offen={!!tausch} titel={T.outfit.austauschen} onSchliessen={() => setTausch(null)}>
        {tauschOptionen.length === 0 ? (
          <p className="pb-4 text-taupe">{T.outfit.keineAlternative}</p>
        ) : (
          <div className="grid grid-cols-3 gap-3 pb-4">
            {tauschOptionen.map((t) => (
              <button
                key={t.id}
                className="text-left"
                onClick={() => {
                  if (!tausch || !ergebnisse) return;
                  const neu = [...ergebnisse];
                  // Nach dem Tauschen ist es ein neues, noch nicht gespeichertes Outfit
                  neu[tausch.index] = { ...tausche(ergebnisse[tausch.index], tausch.itemId, t), gespeichertId: undefined, favorit: false };
                  setErgebnisse(neu);
                  setTausch(null);
                }}
              >
                <div className="aspect-[3/4] overflow-hidden rounded-[12px] border border-sand bg-flaeche">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {t.bild_url && <img src={t.bild_url} alt={t.name} className="h-full w-full object-cover" />}
                </div>
                <span className="mt-1 block truncate text-xs">{t.name}</span>
              </button>
            ))}
          </div>
        )}
      </BottomSheet>
    </Seite>
  );
}
