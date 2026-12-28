/** Zeigt eine Angabe aus lib/rechtliches.ts oder, solange sie fehlt, einen gelben Platzhalter. */
export function Angabe({ wert, platzhalter = "bitte eintragen" }: { wert: string; platzhalter?: string }) {
  return wert.trim() ? <>{wert}</> : <mark className="rounded bg-rosa px-1">[{platzhalter}]</mark>;
}
