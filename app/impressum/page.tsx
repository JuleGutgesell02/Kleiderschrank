import type { Metadata } from "next";
import { Angabe } from "@/components/Angabe";
import { TextSeite } from "@/components/TextSeite";
import { RECHTLICHES as R } from "@/lib/rechtliches";

// Impressum nach § 5 Digitale-Dienste-Gesetz (DDG) und § 18 Abs. 2 Medienstaatsvertrag (MStV).
// Die Angaben selbst stehen in lib/rechtliches.ts.
export const metadata: Metadata = { title: "Impressum · smartrobe" };

export default function Impressum() {
  return (
    <TextSeite titel="Impressum">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        <Angabe wert={R.verantwortlich} platzhalter="Vor- und Nachname" />
        <br />
        {R.einrichtung}
        <br />
        <Angabe wert={R.strasse} platzhalter="Straße und Hausnummer" />
        <br />
        <Angabe wert={R.ort} platzhalter="PLZ und Ort" />
      </p>
      <h2>Kontakt</h2>
      <p>
        E-Mail: <Angabe wert={R.email} platzhalter="E-Mail-Adresse" />
      </p>
      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>
        <Angabe wert={R.verantwortlich} platzhalter="Vor- und Nachname" />, Anschrift wie oben
      </p>
      {R.projekt && (
        <>
          <h2>Über das Projekt</h2>
          <p>smartrobe ist ein nicht-kommerzielles Studienprojekt: {R.projekt}.</p>
        </>
      )}
      <h2>Haftung für Inhalte und Links</h2>
      <p>
        Wir erstellen die Inhalte dieser App mit Sorgfalt. Outfit-Vorschläge und die Erkennung von Kleidung entstehen teilweise automatisch mit
        künstlicher Intelligenz und können Fehler enthalten. Für Inhalte externer Seiten, auf die wir verlinken, sind deren Betreiber
        verantwortlich.
      </p>
    </TextSeite>
  );
}
