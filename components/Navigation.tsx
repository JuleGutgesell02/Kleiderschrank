"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { T } from "@/lib/texte/de";
import { IconHerz, IconOutfit, IconPlus, IconProfil, IconSchrank } from "./Icons";

const PUNKTE = [
  { href: "/schrank", label: T.nav.schrank, Icon: IconSchrank },
  { href: "/outfit", label: T.nav.outfit, Icon: IconOutfit },
  { href: "/hinzufuegen", label: T.nav.hinzufuegen, Icon: IconPlus, gross: true },
  { href: "/gespeichert", label: T.nav.gespeichert, Icon: IconHerz },
  { href: "/profil", label: T.nav.profil, Icon: IconProfil },
];

/** Navigationsleiste unten: Schrank · Outfit · + · Gespeichert · Profil */
export function Navigation() {
  const pfad = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-sand bg-leinen/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md items-end justify-around px-2 pt-2 pb-2">
        {PUNKTE.map(({ href, label, Icon, gross }) => {
          const aktiv = pfad === href || pfad.startsWith(href + "/");
          if (gross)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-label={label}
                  className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-mauve text-white shadow-[0_0_0_6px_var(--color-leinen)]"
                >
                  <Icon width={28} height={28} />
                </Link>
              </li>
            );
          return (
            <li key={href}>
              <Link
                href={href}
                className={`flex min-w-14 flex-col items-center gap-0.5 px-1 py-1 text-[11px] ${aktiv ? "text-mauve" : "text-taupe"}`}
                aria-current={aktiv ? "page" : undefined}
              >
                <Icon />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
