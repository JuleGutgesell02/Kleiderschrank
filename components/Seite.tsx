import type { ReactNode } from "react";

/** Einheitlicher Seitenkopf mit Titel (Fraunces 28 px) und optionaler Aktion rechts. */
export function Seite({ titel, aktion, children, zurueck }: { titel: string; aktion?: ReactNode; children: ReactNode; zurueck?: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6 pb-32">
      {zurueck}
      <header className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-[28px] leading-tight">{titel}</h1>
        {aktion}
      </header>
      {children}
    </main>
  );
}
