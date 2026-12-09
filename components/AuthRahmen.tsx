import Link from "next/link";
import type { ReactNode } from "react";
import { IconZurueck } from "./Icons";

export function AuthRahmen({ titel, children, fuss }: { titel: string; children: ReactNode; fuss?: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-6 pb-10">
      <Link href="/" className="-ml-2 mb-6 inline-flex w-fit p-2 text-taupe" aria-label="Zurück">
        <IconZurueck />
      </Link>
      <h1 className="mb-6 text-[28px]">{titel}</h1>
      {children}
      {fuss && <div className="mt-auto pt-8 text-center text-sm text-taupe">{fuss}</div>}
    </main>
  );
}

export function Meldung({ art, children }: { art: "fehler" | "info"; children: ReactNode }) {
  return (
    <p
      role={art === "fehler" ? "alert" : "status"}
      className={`rounded-[12px] px-4 py-3 text-sm ${art === "fehler" ? "bg-terrakotta/10 text-terrakotta" : "bg-rosa/60 text-kirsche"}`}
    >
      {children}
    </p>
  );
}
