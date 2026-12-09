"use client";
// Optionaler Scan von Barcode oder QR-Code auf dem Etikett.
// Nutzt die eingebaute Erkennung des Browsers, sonst eine kostenlose Bibliothek (läuft auch auf dem iPhone).
import { useEffect, useRef, useState } from "react";

type Erkenner = { detect: (quelle: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

async function erkennerLaden(): Promise<Erkenner> {
  const nativ = (globalThis as { BarcodeDetector?: new (o: { formats: string[] }) => Erkenner }).BarcodeDetector;
  const formate = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "qr_code", "data_matrix"];
  if (nativ) {
    try {
      return new nativ({ formats: formate });
    } catch {
      /* weiter mit der Bibliothek */
    }
  }
  const { BarcodeDetector, prepareZXingModule } = await import("barcode-detector/ponyfill");
  prepareZXingModule({
    overrides: { locateFile: (pfad: string, prefix: string) => (pfad.endsWith(".wasm") ? `/zxing/${pfad}` : prefix + pfad) },
  });
  return new BarcodeDetector({ formats: formate as never }) as unknown as Erkenner;
}

export function BarcodeScanner({ onErkannt, onAbbrechen }: { onErkannt: (code: string) => void; onAbbrechen: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [manuell, setManuell] = useState("");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let aktiv = true;

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (!aktiv || !video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        const erkenner = await erkennerLaden();
        const suchen = async () => {
          if (!aktiv || !video.current) return;
          try {
            const treffer = await erkenner.detect(video.current);
            if (treffer[0]?.rawValue) {
              onErkannt(treffer[0].rawValue.trim().slice(0, 200));
              return;
            }
          } catch {
            /* nächster Versuch */
          }
          timer = setTimeout(suchen, 300);
        };
        void suchen();
      } catch {
        setFehler("Die Kamera ist nicht verfügbar. Du kannst die Nummer auch eintippen.");
      }
    })();

    return () => {
      aktiv = false;
      if (timer) clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onErkannt]);

  return (
    <div className="flex flex-col gap-4">
      {!fehler && (
        <div className="relative aspect-[3/4] overflow-hidden rounded-[16px] bg-kirsche">
          <video ref={video} className="h-full w-full object-cover" playsInline muted />
          <div className="pointer-events-none absolute inset-x-8 top-1/2 h-24 -translate-y-1/2 rounded-[12px] border-2 border-white/80" />
        </div>
      )}
      {fehler && <p className="text-sm text-terrakotta">{fehler}</p>}
      <div className="flex gap-2">
        <input className="eingabe" inputMode="numeric" placeholder="Nummer eintippen" value={manuell} onChange={(e) => setManuell(e.target.value)} />
        <button className="knopf-zweit shrink-0" disabled={!manuell.trim()} onClick={() => onErkannt(manuell.trim())}>
          OK
        </button>
      </div>
      <button className="knopf-text self-center" onClick={onAbbrechen}>
        Abbrechen
      </button>
    </div>
  );
}
