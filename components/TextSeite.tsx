import Link from "next/link";
import type { ReactNode } from "react";
import { IconZurueck } from "./Icons";

export function TextSeite({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-md px-5 pt-6 pb-16">
      <Link href="/" className="-ml-2 mb-4 inline-flex p-2 text-taupe" aria-label="Zurück">
        <IconZurueck />
      </Link>
      <h1 className="mb-6 text-[28px]">{titel}</h1>
      <div className="flex flex-col gap-4 text-[15px] leading-relaxed [&_h2]:mt-4 [&_h2]:text-[20px] [&_li]:ml-5 [&_li]:list-disc">
        {children}
      </div>
    </main>
  );
}
