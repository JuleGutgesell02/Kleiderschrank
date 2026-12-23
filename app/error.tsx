"use client";
// Wird angezeigt, wenn eine Seite abstürzt. Der Fehler wird automatisch gemeldet.
import { useEffect } from "react";
import { meldeFehler } from "@/components/FehlerMelder";

export default function Fehler({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => meldeFehler(error), [error]);
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center gap-5 px-5 text-center">
      <h1 className="text-[28px]">Da ist etwas schiefgelaufen</h1>
      <p className="text-taupe">Wir haben den Fehler notiert. Versuch es bitte noch einmal.</p>
      <button className="knopf" onClick={reset}>
        Nochmal versuchen
      </button>
    </main>
  );
}
