"use client";
// Freistellen von Kleidungsfotos: Hintergrund entfernen und das Teil auf einen
// ruhigen, cremeweißen Untergrund mit leichtem Schatten legen (Flatlay-Look).
//
// Läuft komplett im Browser (kostenlos, kein Foto verlässt das Handy):
//  - Modell: U²-Netp (Apache 2.0), liegt in public/modelle/u2netp.onnx (4,6 MB)
//  - Laufzeit: onnxruntime-web (MIT), WebAssembly liegt in public/ort/
// Das Kleidungsstück selbst wird nicht verändert, nur der Hintergrund.

import type { InferenceSession } from "onnxruntime-web";

const GROESSE = 320; // Eingabegröße des Modells
export const HINTERGRUND = "#F6F2EC"; // Cremeweiß
const AUSGABE = { breite: 900, hoehe: 1200 }; // 3:4 wie alle Bilder der App

let sitzung: Promise<{ ort: typeof import("onnxruntime-web/wasm"); s: InferenceSession }> | null = null;

function laden() {
  sitzung ??= (async () => {
    const ort = await import("onnxruntime-web/wasm");
    ort.env.wasm.wasmPaths = "/ort/";
    ort.env.wasm.numThreads = 1; // ohne besondere Server-Einstellungen geht nur ein Thread
    const s = await ort.InferenceSession.create("/modelle/u2netp.onnx", { executionProviders: ["wasm"] });
    return { ort, s };
  })();
  sitzung.catch(() => (sitzung = null)); // beim nächsten Versuch neu laden
  return sitzung;
}

/** Wurde das Modell in dieser Sitzung schon geladen? (Dann geht es schnell.) */
export const modellGeladen = () => sitzung !== null;

function leinwand(b: number, h: number) {
  const c = document.createElement("canvas");
  c.width = b;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas nicht verfügbar");
  return { c, ctx };
}

export type Freigestellt = { bild: Blob; maske: HTMLCanvasElement };

/**
 * Erkennt das Teil und stellt es frei. Gibt das fertige Bild und die Maske zurück (die Maske lässt sich
 * von Hand nachbessern), oder null, wenn das Ergebnis unbrauchbar ist (z. B. nichts erkannt oder fast
 * das ganze Bild ausgewählt).
 */
export async function stelleFrei(foto: Blob): Promise<Freigestellt | null> {
  const maske = await erkenneMaske(foto);
  const bild = maske && (await setzeZusammen(foto, maske));
  return maske && bild ? { bild, maske } : null;
}

/** Maske des Modells: 320×320, deckend = gehört zum Teil, durchsichtig = Hintergrund. */
async function erkenneMaske(foto: Blob): Promise<HTMLCanvasElement | null> {
  const { ort, s } = await laden();
  const bild = await createImageBitmap(foto);

  // 1. Foto auf 320×320 verkleinern und für das Modell vorbereiten
  const klein = leinwand(GROESSE, GROESSE);
  klein.ctx.drawImage(bild, 0, 0, GROESSE, GROESSE);
  bild.close();
  const px = klein.ctx.getImageData(0, 0, GROESSE, GROESSE).data;
  const n = GROESSE * GROESSE;
  const mittel = [0.485, 0.456, 0.406];
  const abw = [0.229, 0.224, 0.225];
  const eingabe = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) eingabe[k * n + i] = (px[i * 4 + k] / 255 - mittel[k]) / abw[k];
  }

  // 2. Modell fragen: Wie wahrscheinlich gehört jeder Bildpunkt zum Kleidungsstück?
  const aus = await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", eingabe, [1, 3, GROESSE, GROESSE]) });
  const roh = aus[s.outputNames[0]].data as Float32Array;
  let min = Infinity;
  let max = -Infinity;
  for (const v of roh) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const spanne = max - min || 1;

  // 3. Maske mit weichen, aber klaren Kanten; dabei die Fläche bestimmen
  const maske = leinwand(GROESSE, GROESSE);
  const md = maske.ctx.createImageData(GROESSE, GROESSE);
  let flaeche = 0;
  for (let i = 0; i < n; i++) {
    const m = (roh[i] - min) / spanne;
    const t = Math.min(1, Math.max(0, (m - 0.25) / 0.5));
    const a = t * t * (3 - 2 * t); // weicher Übergang
    md.data[i * 4 + 3] = Math.round(a * 255);
    if (m > 0.5) flaeche++;
  }
  const anteil = flaeche / n;
  if (anteil < 0.03 || anteil > 0.97) return null;
  maske.ctx.putImageData(md, 0, 0);

  return maske.c;
}

/**
 * Schneidet das Teil mit der Maske aus (beliebige Größe, gleicher Bildausschnitt wie das Foto) und legt es
 * auf den cremeweißen Hintergrund. Gibt null zurück, wenn von der Maske fast nichts übrig ist.
 */
export async function setzeZusammen(foto: Blob, maske: HTMLCanvasElement): Promise<Blob | null> {
  // Umriss der Maske bestimmen
  const MB = maske.width;
  const MH = maske.height;
  const kopie = leinwand(MB, MH);
  kopie.ctx.drawImage(maske, 0, 0);
  const md = kopie.ctx.getImageData(0, 0, MB, MH).data;
  let flaeche = 0;
  let x0 = MB;
  let y0 = MH;
  let x1 = 0;
  let y1 = 0;
  for (let y = 0; y < MH; y++) {
    for (let x = 0; x < MB; x++) {
      if (md[(y * MB + x) * 4 + 3] < 128) continue;
      flaeche++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (flaeche / (MB * MH) < 0.005) return null;

  // Maske auf Fotogröße bringen und das Teil ausschneiden
  const bild = await createImageBitmap(foto);
  const { width: B, height: H } = bild;
  const teil = leinwand(B, H);
  teil.ctx.drawImage(bild, 0, 0);
  bild.close();
  teil.ctx.globalCompositeOperation = "destination-in";
  teil.ctx.imageSmoothingQuality = "high";
  teil.ctx.drawImage(maske, 0, 0, B, H);

  // Auf cremeweißen Hintergrund legen: mittig, mit Abstand zum Rand, leichter Schatten
  const sx = (x0 / MB) * B;
  const sy = (y0 / MH) * H;
  const sb = ((x1 - x0 + 1) / MB) * B;
  const sh = ((y1 - y0 + 1) / MH) * H;
  const rand = 0.06;
  const qx = Math.max(0, sx - sb * rand);
  const qy = Math.max(0, sy - sh * rand);
  const qb = Math.min(B - qx, sb * (1 + 2 * rand));
  const qh = Math.min(H - qy, sh * (1 + 2 * rand));

  const ziel = leinwand(AUSGABE.breite, AUSGABE.hoehe);
  ziel.ctx.fillStyle = HINTERGRUND;
  ziel.ctx.fillRect(0, 0, AUSGABE.breite, AUSGABE.hoehe);
  const faktor = Math.min((AUSGABE.breite * 0.82) / qb, (AUSGABE.hoehe * 0.82) / qh);
  const zb = qb * faktor;
  const zh = qh * faktor;
  ziel.ctx.shadowColor = "rgba(70, 50, 40, 0.16)";
  ziel.ctx.shadowBlur = 28;
  ziel.ctx.shadowOffsetY = 8;
  ziel.ctx.imageSmoothingQuality = "high";
  ziel.ctx.drawImage(teil.c, qx, qy, qb, qh, (AUSGABE.breite - zb) / 2, (AUSGABE.hoehe - zh) / 2, zb, zh);

  return new Promise((ok) => ziel.c.toBlob((b) => ok(b), "image/jpeg", 0.88));
}
