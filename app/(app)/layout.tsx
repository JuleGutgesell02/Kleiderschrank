"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DemoHinweis } from "@/components/DemoHinweis";
import { Navigation } from "@/components/Navigation";
import { daten } from "@/lib/daten";

/** Rahmen für alle Seiten nach dem Login: Navigationsleiste unten, Onboarding-Prüfung. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    let aktiv = true;
    daten
      .profil()
      .then((p) => {
        if (aktiv && p && !p.onboarding_done) router.replace("/onboarding");
      })
      .catch(() => {});
    return () => {
      aktiv = false;
    };
  }, [router]);

  return (
    <>
      <DemoHinweis />
      {children}
      <Navigation />
    </>
  );
}
