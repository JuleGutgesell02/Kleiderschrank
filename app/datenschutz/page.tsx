import type { Metadata } from "next";
import { Angabe } from "@/components/Angabe";
import { TextSeite } from "@/components/TextSeite";
import { RECHTLICHES as R } from "@/lib/rechtliches";

// Datenschutzerklärung nach Art. 13 DSGVO. Sorgfältiger Entwurf, keine Rechtsberatung.
// Die Angaben (Name, Anschrift, Dienste) stehen in lib/rechtliches.ts.
// WICHTIG: Kommt ein neuer Dienst dazu (z. B. anderer KI-Anbieter, Mail-Dienst, Statistik-Tool), diese Seite anpassen.
export const metadata: Metadata = { title: "Datenschutz · smartrobe" };

export default function Datenschutz() {
  return (
    <TextSeite titel="Datenschutzerklärung">
      <p className="text-sm text-taupe">Stand: {R.stand}</p>

      <h2>1. Wer ist verantwortlich?</h2>
      <p>
        <Angabe wert={R.verantwortlich} platzhalter="Vor- und Nachname" />
        <br />
        {R.einrichtung}
        <br />
        <Angabe wert={R.strasse} platzhalter="Straße und Hausnummer" />, <Angabe wert={R.ort} platzhalter="PLZ und Ort" />
        <br />
        E-Mail: <Angabe wert={R.email} platzhalter="E-Mail-Adresse" />
      </p>
      <p>Wir sind nicht verpflichtet, eine Datenschutzbeauftragte oder einen Datenschutzbeauftragten zu benennen. Schreib uns einfach direkt.</p>

      <h2>2. Kurz gesagt</h2>
      <ul>
        <li>Wir speichern nur, was die App zum Funktionieren braucht.</li>
        <li>Deine Daten sieht nur dein eigenes Konto. Es gibt keine Werbung, kein Tracking und keinen Verkauf von Daten.</li>
        <li>Alle Server stehen in der EU. Du kannst dein Konto jederzeit selbst mit allen Daten löschen.</li>
      </ul>

      <h2>3. Konto und Anmeldung</h2>
      <p>
        Für dein Konto speichern wir deine E-Mail-Adresse, dein Passwort (nur verschlüsselt, wir können es nicht lesen) und den Zeitpunkt deiner
        Zustimmung zu diesen Hinweisen. Rechtsgrundlage ist die Erfüllung des Nutzungsvertrags (Art. 6 Abs. 1 lit. b DSGVO).
      </p>
      <p>
        Bestätigungs- und Passwort-Mails verschicken wir über {R.mailDienst}. Dabei werden deine E-Mail-Adresse und der Inhalt der Mail
        übertragen. Google kann Daten auch in den USA verarbeiten; Google ist nach dem EU-US Data Privacy Framework zertifiziert
        (Angemessenheitsbeschluss nach Art. 45 DSGVO).
      </p>

      <h2>4. Dein Kleiderschrank und dein Profil</h2>
      <p>Damit die App funktioniert, speichern wir:</p>
      <ul>
        <li>Fotos deiner Kleidungsstücke (der Hintergrund wird direkt auf deinem Gerät entfernt) und optional ein Profilbild</li>
        <li>Angaben zu den Teilen: Name, Kategorie, Farben, Material, Passform, Länge, Stil, Saison, Notizen</li>
        <li>Dein Stil-Profil: Lieblingsstile, Lieblings- und Nicht-Farben, Anlässe, Wünsche, Anzeigename</li>
        <li>Gespeicherte und geplante Outfits, wann du etwas getragen hast, und deine 👍/👎-Bewertungen von Vorschlägen</li>
        <li>Deinen Ort (Stadt und Koordinaten) für das Wetter</li>
      </ul>
      <p>
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Bitte fotografiere nur Kleidung und keine Personen. Die Daten bleiben gespeichert, bis du
        sie oder dein Konto löschst.
      </p>

      <h2>5. Künstliche Intelligenz</h2>
      <p>
        Wenn du ein Teil hinzufügst, schicken wir das Foto an {R.kiDienst}, damit Kategorie, Farbe, Stil und eine kurze Beschreibung des Teils erkannt werden. Das passiert auch, wenn du bei einem Teil „Beschreibung erkennen lassen“ tippst. Für Outfit-Vorschläge
        schicken wir eine reine Textliste deiner Teile, deine Stil-Vorlieben, den Anlass und das Wetter, aber keine Fotos, keinen Namen und keine
        E-Mail-Adresse. Die Server stehen in der EU. Wir nutzen den kostenpflichtigen Zugang (API); laut Anbieter werden diese Daten nicht zum
        Trainieren der KI verwendet. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.
      </p>
      <p>
        Wie oft du die KI nutzt, speichern wir ohne Inhalte (Zeitpunkt, Art der Anfrage, Anzahl Tokens), um Tages- und Monatsgrenzen einzuhalten
        und die Kosten zu kontrollieren (berechtigtes Interesse, Art. 6 Abs. 1 lit. f DSGVO).
      </p>

      <h2>6. Wetter und Standort</h2>
      <p>
        Für wetterpassende Outfits fragen wir das Wetter bei Open-Meteo (Schweiz) ab. Dabei werden nur die Koordinaten des Orts und deine
        IP-Adresse übertragen, keine Konto-Daten. Wenn du „Standort verwenden“ wählst, fragt dein Browser vorher um Erlaubnis
        (Einwilligung, Art. 6 Abs. 1 lit. a DSGVO). Du kannst den Ort jederzeit im Profil ändern oder eine Stadt eintippen.
      </p>

      <h2>7. Hosting, Datenbank und Fotos</h2>
      <ul>
        <li>
          Die App läuft bei Vercel Inc. (USA) mit Server-Region Frankfurt. Beim Aufruf verarbeitet Vercel technisch nötige Daten wie IP-Adresse,
          Uhrzeit und Browser-Typ in kurzzeitigen Server-Protokollen.
        </li>
        <li>Datenbank, Anmeldung und Fotos liegen bei Supabase Inc. im Rechenzentrum Frankfurt (EU).</li>
      </ul>
      <p>
        Mit beiden Anbietern besteht ein Auftragsverarbeitungsvertrag nach Art. 28 DSGVO mit EU-Standardvertragsklauseln. Rechtsgrundlage ist Art. 6
        Abs. 1 lit. b und f DSGVO (sicherer, stabiler Betrieb).
      </p>

      <h2>8. Fehlerberichte</h2>
      <p>
        Stürzt eine Seite ab oder klappt eine Anfrage nicht, speichern wir automatisch einen kurzen Fehlerbericht: Fehlermeldung, technische
        Stelle im Code, aufgerufene Seite (ohne Zusatzangaben), Browser-Typ, Uhrzeit und dein Konto. E-Mail-Adressen werden vorher herausgefiltert.
        So können wir Fehler finden und beheben (berechtigtes Interesse, Art. 6 Abs. 1 lit. f DSGVO). Die Berichte werden nach 90 Tagen
        automatisch gelöscht.
      </p>

      <h2>9. Cookies und Speicher im Browser</h2>
      <p>
        Wir verwenden nur technisch notwendige Cookies, damit du angemeldet bleibst, und speichern Einstellungen im Speicher deines Browsers. Es gibt
        keine Analyse-, Werbe- oder Tracking-Cookies. Dafür ist keine Einwilligung nötig (§ 25 Abs. 2 Nr. 2 TDDDG).
      </p>

      <h2>10. Deine Rechte</h2>
      <p>Du hast das Recht auf</p>
      <ul>
        <li>Auskunft über deine Daten (Art. 15 DSGVO)</li>
        <li>Berichtigung (Art. 16) und Löschung (Art. 17)</li>
        <li>Einschränkung der Verarbeitung (Art. 18) und Datenübertragbarkeit (Art. 20)</li>
        <li>Widerspruch gegen Verarbeitungen aus berechtigtem Interesse (Art. 21)</li>
        <li>Widerruf einer Einwilligung, z. B. für den Standort, mit Wirkung für die Zukunft (Art. 7 Abs. 3)</li>
      </ul>
      <p>
        Die meisten Rechte kannst du direkt in der App nutzen: Teile bearbeiten oder löschen, und unter Profil → „Konto und alle Daten löschen“
        entfernst du dein Konto mit allen Fotos und Angaben endgültig. Für alles andere schreib an <Angabe wert={R.email} platzhalter="E-Mail-Adresse" />.
      </p>
      <p>
        Du kannst dich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei der Landesbeauftragten für den Datenschutz
        Niedersachsen, Prinzenstraße 5, 30159 Hannover.
      </p>

      <h2>11. Pflicht zur Angabe</h2>
      <p>
        Ohne E-Mail-Adresse und Passwort können wir kein Konto anlegen. Alle Angaben im Stil-Profil sind freiwillig; ohne sie werden die Vorschläge
        nur weniger persönlich.
      </p>
    </TextSeite>
  );
}
