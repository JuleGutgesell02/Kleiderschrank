"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnmeldeFormular } from "@/components/AnmeldeFormular";
import { AuthRahmen, Meldung } from "@/components/AuthRahmen";
import { T } from "@/lib/texte/de";

export default function Anmelden() {
  const [linkFehler, setLinkFehler] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLinkFehler(new URLSearchParams(window.location.search).get("fehler") === "link");
  }, []);

  return (
    <AuthRahmen
      titel={T.auth.anmelden}
      fuss={
        <>
          Noch kein Konto? <Link className="knopf-text" href="/registrieren">{T.auth.registrieren}</Link>
        </>
      }
    >
      <AnmeldeFormular
        hinweis={linkFehler && <Meldung art="fehler">Der Link ist abgelaufen oder ungültig. Bitte melde dich an oder fordere einen neuen an.</Meldung>}
      />
    </AuthRahmen>
  );
}
