"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { meldeFehler } from "@/components/FehlerMelder";

/** Lädt Daten beim Öffnen der Seite (und wenn sich `schluessel` ändert) und bietet "neu laden" an. */
export function useLaden<T>(laden: () => Promise<T>, schluessel = "") {
  const [daten, setDaten] = useState<T | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(true);
  const ladenRef = useRef(laden);
  useEffect(() => {
    ladenRef.current = laden;
  });

  const aktualisieren = useCallback(async () => {
    setLaedt(true);
    try {
      setDaten(await ladenRef.current());
      setFehler(null);
    } catch (e) {
      meldeFehler(e);
      setFehler(e instanceof Error ? e.message : String(e));
    } finally {
      setLaedt(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void aktualisieren();
  }, [aktualisieren, schluessel]);

  return { daten, setDaten, fehler, laedt, aktualisieren };
}
