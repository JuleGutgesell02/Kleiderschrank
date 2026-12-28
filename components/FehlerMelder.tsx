"use client";
import { useEffect } from "react";

const gemeldet = new Set<string>();

/** Schickt einen Fehler an /api/fehler (höchstens 5 pro Seitenaufruf, jede Meldung nur einmal). */
export function meldeFehler(fehler: unknown) {
  const e = fehler instanceof Error ? fehler : new Error(String(fehler));
  const schluessel = e.message.slice(0, 200);
  if (gemeldet.has(schluessel) || gemeldet.size >= 5) return;
  gemeldet.add(schluessel);
  fetch("/api/fehler", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: e.message, stack: e.stack, url: window.location.pathname }),
    keepalive: true,
  }).catch(() => {});
}

/** Hört auf unerwartete Fehler im Browser und meldet sie. Wird einmal im Layout eingebunden. */
export function FehlerMelder() {
  useEffect(() => {
    const beiFehler = (ev: ErrorEvent) => meldeFehler(ev.error ?? ev.message);
    const beiPromise = (ev: PromiseRejectionEvent) => meldeFehler(ev.reason);
    window.addEventListener("error", beiFehler);
    window.addEventListener("unhandledrejection", beiPromise);
    return () => {
      window.removeEventListener("error", beiFehler);
      window.removeEventListener("unhandledrejection", beiPromise);
    };
  }, []);
  return null;
}
