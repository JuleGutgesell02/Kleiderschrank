// Fotos im Handy verkleinern, bevor sie hochgeladen oder an die KI geschickt werden.
// Spart Speicher, Datenvolumen und KI-Kosten.

export const MAX_KANTE = 1200;

export async function verkleinereFoto(datei: Blob, maxKante = MAX_KANTE, qualitaet = 0.82): Promise<Blob> {
  const bild = await createImageBitmap(datei, { imageOrientation: "from-image" });
  const faktor = Math.min(1, maxKante / Math.max(bild.width, bild.height));
  const breite = Math.round(bild.width * faktor);
  const hoehe = Math.round(bild.height * faktor);
  const canvas = document.createElement("canvas");
  canvas.width = breite;
  canvas.height = hoehe;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas nicht verfügbar");
  ctx.fillStyle = "#ffffff"; // transparente PNGs bekommen weißen Grund
  ctx.fillRect(0, 0, breite, hoehe);
  ctx.drawImage(bild, 0, 0, breite, hoehe);
  bild.close();
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Foto konnte nicht umgewandelt werden"))), "image/jpeg", qualitaet),
  );
}

export function blobZuDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export async function blobZuBase64(blob: Blob): Promise<string> {
  const url = await blobZuDataUrl(blob);
  return url.slice(url.indexOf(",") + 1);
}
