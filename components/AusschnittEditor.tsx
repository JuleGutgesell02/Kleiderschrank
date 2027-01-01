"use client";
// Freigestelltes Teil von Hand nachbessern: Hintergrundreste wegmalen oder fälschlich Entferntes zurückholen.
// Gemalt wird nur auf der Maske, das Foto selbst bleibt unverändert. Ein Finger malt, zwei Finger zoomen.
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { setzeZusammen, type Freigestellt } from "@/lib/freistellen";
import { T } from "@/lib/texte/de";
import { IconSchliessen } from "./Icons";

type Punkt = { x: number; y: number };
type Strich = { art: "entfernen" | "zurueckholen"; breite: number; punkte: Punkt[] };
/** "neu" = zurück zur automatischen Erkennung */
type Schritt = Strich | { art: "neu" };
type Ansicht = { s: number; x: number; y: number };

const MAX_ZOOM = 6;
const ENTFERNT = "#ead2d7"; // Rosa der App: hebt Entferntes auch bei weißer Kleidung vor weißer Wand ab
const GANZ: Ansicht = { s: 1, x: 0, y: 0 };

function neueLeinwand(b: number, h: number) {
  const c = document.createElement("canvas");
  c.width = b;
  c.height = h;
  return c;
}

function maleStrich(ctx: CanvasRenderingContext2D, strich: Strich, ab = 0) {
  ctx.globalCompositeOperation = strich.art === "entfernen" ? "destination-out" : "source-over";
  ctx.strokeStyle = "#000";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = strich.breite;
  const start = strich.punkte[ab];
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(start.x, start.y); // ein einzelner Tipp ergibt einen runden Punkt
  for (const p of strich.punkte.slice(ab + 1)) ctx.lineTo(p.x, p.y);
  ctx.stroke();
  ctx.globalCompositeOperation = "source-over";
}

export function AusschnittEditor({
  foto,
  maske,
  automatik,
  onAbbrechen,
  onFertig,
}: {
  foto: Blob;
  /** Bisheriger Ausschnitt; null = noch keiner, dann ist zuerst das ganze Foto zu sehen */
  maske: HTMLCanvasElement | null;
  /** Ausschnitt der automatischen Erkennung (Ziel von "Von vorn") */
  automatik: HTMLCanvasElement | null;
  onAbbrechen: () => void;
  onFertig: (ergebnis: Freigestellt) => void;
}) {
  const flaeche = useRef<HTMLDivElement>(null);
  const anzeige = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  // Arbeitsflächen in Fotogröße: das Foto, die Maske und das ausgeschnittene Teil
  const arbeit = useRef<{ foto: ImageBitmap; maske: HTMLCanvasElement; teil: HTMLCanvasElement } | null>(null);
  const finger = useRef(new Map<number, Punkt>());
  const strich = useRef<Strich | null>(null);
  const zoomStart = useRef<{ abstand: number; anker: Punkt; s: number } | null>(null);
  const bildAnfrage = useRef(0);

  const [groesse, setGroesse] = useState<{ b: number; h: number } | null>(null);
  const [schritte, setSchritte] = useState<Schritt[]>([]);
  const [art, setArt] = useState<Strich["art"]>("entfernen");
  const [pinsel, setPinsel] = useState(36); // Durchmesser auf dem Bildschirm
  const [ansicht, setAnsicht] = useState<Ansicht>(GANZ);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  function zeichne() {
    cancelAnimationFrame(bildAnfrage.current);
    bildAnfrage.current = requestAnimationFrame(() => {
      const a = arbeit.current;
      const ctx = anzeige.current?.getContext("2d");
      const t = a?.teil.getContext("2d");
      if (!a || !ctx || !t) return;
      const { width: b, height: h } = a.maske;
      t.globalCompositeOperation = "copy";
      t.drawImage(a.foto, 0, 0);
      t.globalCompositeOperation = "destination-in";
      t.drawImage(a.maske, 0, 0);
      ctx.fillStyle = ENTFERNT;
      ctx.fillRect(0, 0, b, h);
      ctx.globalAlpha = 0.22; // Entferntes bleibt blass sichtbar, damit man es zurückholen kann
      ctx.drawImage(a.foto, 0, 0);
      ctx.globalAlpha = 1;
      ctx.drawImage(a.teil, 0, 0);
    });
  }

  /** Maske aus dem Ausgangszustand und allen Schritten neu aufbauen (für "Rückgängig") */
  function baueMaske(liste: Schritt[]) {
    const a = arbeit.current;
    const ctx = a?.maske.getContext("2d");
    if (!a || !ctx) return;
    const { width: b, height: h } = a.maske;
    const neuAb = liste.findLastIndex((s) => s.art === "neu");
    const start = neuAb >= 0 ? automatik : maske;
    ctx.clearRect(0, 0, b, h);
    ctx.imageSmoothingQuality = "high";
    if (start) ctx.drawImage(start, 0, 0, b, h);
    else ctx.fillRect(0, 0, b, h);
    for (const s of liste.slice(neuAb + 1)) if (s.art !== "neu") maleStrich(ctx, s);
    zeichne();
  }

  const starten = useEffectEvent((bild: ImageBitmap) => {
    arbeit.current = { foto: bild, maske: neueLeinwand(bild.width, bild.height), teil: neueLeinwand(bild.width, bild.height) };
    setGroesse({ b: bild.width, h: bild.height });
    baueMaske([]);
  });

  useEffect(() => {
    let aktiv = true;
    createImageBitmap(foto).then(
      (bild) => (aktiv ? starten(bild) : bild.close()),
      () => aktiv && setFehler(T.allgemein.fehler),
    );
    return () => {
      aktiv = false;
      cancelAnimationFrame(bildAnfrage.current);
      arbeit.current?.foto.close();
      arbeit.current = null;
    };
  }, [foto]);

  // Erst zeichnen, wenn die Anzeige ihre endgültige Größe hat (eine Größenänderung leert die Leinwand)
  const ersteAnzeige = useEffectEvent(() => zeichne());
  useEffect(() => {
    if (groesse) ersteAnzeige();
  }, [groesse]);

  const taste = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape" && !laeuft) onAbbrechen();
  });
  useEffect(() => {
    const runter = (e: KeyboardEvent) => taste(e);
    window.addEventListener("keydown", runter);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", runter);
      document.body.style.overflow = "";
    };
  }, []);

  function aendere(liste: Schritt[]) {
    setSchritte(liste);
    setFehler(null);
    baueMaske(liste);
  }

  /** Bildschirm-Punkt → Punkt im Foto */
  function imFoto(p: Punkt): Punkt {
    const r = anzeige.current!.getBoundingClientRect();
    const f = anzeige.current!.width / r.width;
    return { x: (p.x - r.left) * f, y: (p.y - r.top) * f };
  }

  /** Zoomen, sodass die Stelle `anker` (in Anzeige-Einheiten ohne Zoom) unter dem Punkt `p` bleibt */
  function zoome(s: number, anker: Punkt, p: Punkt) {
    const c = anzeige.current!;
    const r = c.parentElement!.getBoundingClientRect();
    const neu = Math.min(MAX_ZOOM, Math.max(1, s));
    const rand = (wert: number, laenge: number) => Math.min(0, Math.max(-(neu - 1) * laenge, wert));
    setAnsicht({
      s: neu,
      x: rand(p.x - r.left - neu * anker.x, c.offsetWidth),
      y: rand(p.y - r.top - neu * anker.y, c.offsetHeight),
    });
  }

  function ankerUnter(p: Punkt): Punkt {
    const r = anzeige.current!.getBoundingClientRect();
    return { x: (p.x - r.left) / ansicht.s, y: (p.y - r.top) / ansicht.s };
  }

  function zeigeRing(p: Punkt | null) {
    const el = ring.current;
    if (!el) return;
    el.style.display = p ? "block" : "none";
    if (!p) return;
    const r = flaeche.current!.getBoundingClientRect();
    el.style.transform = `translate(${p.x - r.left - pinsel / 2}px, ${p.y - r.top - pinsel / 2}px)`;
  }

  const zweiFinger = () => {
    const [a, b] = [...finger.current.values()];
    return { abstand: Math.hypot(a.x - b.x, a.y - b.y) || 1, mitte: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  };

  function runter(e: PointerEvent<HTMLDivElement>) {
    if (!arbeit.current || laeuft || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = { x: e.clientX, y: e.clientY };
    finger.current.set(e.pointerId, p);
    if (finger.current.size === 1) {
      const r = anzeige.current!.getBoundingClientRect();
      strich.current = { art, breite: (pinsel * anzeige.current!.width) / r.width, punkte: [imFoto(p)] };
      maleStrich(arbeit.current.maske.getContext("2d")!, strich.current);
      zeigeRing(p);
      zeichne();
    } else if (finger.current.size === 2) {
      // Zweiter Finger: angefangenen Strich verwerfen und stattdessen zoomen
      if (strich.current) {
        strich.current = null;
        baueMaske(schritte);
      }
      zeigeRing(null);
      const { abstand, mitte } = zweiFinger();
      zoomStart.current = { abstand, anker: ankerUnter(mitte), s: ansicht.s };
    }
  }

  function bewegen(e: PointerEvent<HTMLDivElement>) {
    const p = { x: e.clientX, y: e.clientY };
    if (!finger.current.has(e.pointerId)) {
      if (e.pointerType === "mouse") zeigeRing(p);
      return;
    }
    finger.current.set(e.pointerId, p);
    if (zoomStart.current && finger.current.size === 2) {
      const { abstand, mitte } = zweiFinger();
      zoome((zoomStart.current.s * abstand) / zoomStart.current.abstand, zoomStart.current.anker, mitte);
    } else if (strich.current && arbeit.current) {
      strich.current.punkte.push(imFoto(p));
      maleStrich(arbeit.current.maske.getContext("2d")!, strich.current, strich.current.punkte.length - 2);
      zeigeRing(p);
      zeichne();
    }
  }

  function hoch(e: PointerEvent<HTMLDivElement>) {
    if (!finger.current.delete(e.pointerId)) return;
    zoomStart.current = null; // nach dem Zoomen erst wieder malen, wenn neu angesetzt wird
    if (strich.current) {
      setSchritte([...schritte, strich.current]);
      setFehler(null);
      strich.current = null;
    }
    if (e.pointerType !== "mouse") zeigeRing(null);
  }

  async function uebernehmen() {
    const a = arbeit.current;
    if (!a) return;
    setLaeuft(true);
    setFehler(null);
    try {
      const bild = await setzeZusammen(foto, a.maske);
      if (bild) return onFertig({ bild, maske: a.maske });
      setFehler(T.ausschnitt.leer);
    } catch (e) {
      console.error("Ausschnitt fehlgeschlagen:", e);
      setFehler(T.allgemein.fehler);
    }
    setLaeuft(false);
  }

  const bildStil: CSSProperties = {
    transform: `translate(${ansicht.x}px, ${ansicht.y}px) scale(${ansicht.s})`,
    transformOrigin: "0 0",
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-leinen" role="dialog" aria-modal="true" aria-label={T.ausschnitt.titel}>
      <div className="flex h-dvh w-full max-w-md flex-col pt-[env(safe-area-inset-top)]">
        <div className="flex items-center justify-between px-5 py-3">
          <h2 className="text-[20px]">{T.ausschnitt.titel}</h2>
          <button type="button" onClick={onAbbrechen} disabled={laeuft} className="rounded-full p-2 text-taupe" aria-label={T.teil.abbrechen}>
            <IconSchliessen />
          </button>
        </div>
        <p className="beschriftung px-5 pb-3">{T.ausschnitt.hinweis}</p>

        <div
          ref={flaeche}
          className="relative min-h-0 flex-1 cursor-crosshair touch-none overflow-hidden border-y border-sand bg-sand/40 select-none"
          onPointerDown={runter}
          onPointerMove={bewegen}
          onPointerUp={hoch}
          onPointerCancel={hoch}
          onPointerLeave={(e) => !finger.current.has(e.pointerId) && zeigeRing(null)}
          onWheel={(e) => {
            const p = { x: e.clientX, y: e.clientY };
            if (groesse) zoome(ansicht.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), ankerUnter(p), p);
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex max-h-full max-w-full" style={{ aspectRatio: groesse ? `${groesse.b} / ${groesse.h}` : undefined }}>
              <canvas
                ref={anzeige}
                width={groesse?.b ?? 1}
                height={groesse?.h ?? 1}
                className="block max-h-full max-w-full"
                style={bildStil}
                data-testid="ausschnitt"
              />
            </div>
          </div>
          <div
            ref={ring}
            className="pointer-events-none absolute top-0 left-0 hidden rounded-full border-2 border-white shadow-[0_0_0_1px_var(--color-kirsche)]"
            style={{ width: pinsel, height: pinsel }}
          />
        </div>

        <div className="flex flex-col gap-3 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {fehler && <p className="text-sm text-terrakotta" role="alert">{fehler}</p>}
          <div className="flex gap-2">
            {(["entfernen", "zurueckholen"] as const).map((a) => (
              <button key={a} type="button" className="chip min-h-11 flex-1 justify-center" aria-pressed={art === a} onClick={() => setArt(a)}>
                {T.ausschnitt[a]}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-3">
            <span className="beschriftung shrink-0">{T.ausschnitt.pinsel}</span>
            <input type="range" min={10} max={100} value={pinsel} onChange={(e) => setPinsel(Number(e.target.value))} className="h-8 w-full accent-mauve" />
          </label>
          <div className="flex justify-between">
            <button type="button" className="knopf-text py-2 text-sm disabled:opacity-40" disabled={!schritte.length || laeuft} onClick={() => aendere(schritte.slice(0, -1))}>
              {T.ausschnitt.rueckgaengig}
            </button>
            <button
              type="button"
              className="knopf-text py-2 text-sm disabled:opacity-40"
              disabled={laeuft || (maske === automatik && !schritte.length) || schritte.at(-1)?.art === "neu"}
              onClick={() => {
                aendere([...schritte, { art: "neu" }]);
                setAnsicht(GANZ);
              }}
            >
              {T.ausschnitt.zuruecksetzen}
            </button>
          </div>
          <div className="flex gap-3">
            <button type="button" className="knopf-zweit flex-1" onClick={onAbbrechen} disabled={laeuft}>{T.teil.abbrechen}</button>
            <button type="button" className="knopf flex-1" onClick={uebernehmen} disabled={laeuft || !groesse}>
              {laeuft ? T.allgemein.laedt : T.ausschnitt.uebernehmen}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
