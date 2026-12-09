import { TextSeite } from "@/components/TextSeite";

// ENTWURF für den Freundeskreis-Test (Phase 8). Keine Rechtsberatung.
// Vor einem öffentlichen Start durch eine vollständige Datenschutzerklärung ersetzen
// (z. B. mit einem seriösen Generator oder der Rechtsberatung der Hochschule).
export default function Datenschutz() {
  return (
    <TextSeite titel="Datenschutzhinweis">
      <p className="rounded-[12px] bg-rosa/60 px-4 py-3 text-sm">
        Entwurf für unseren Test im Freundeskreis. Vor einer öffentlichen Veröffentlichung ersetzen wir diesen Hinweis durch eine
        vollständige Datenschutzerklärung.
      </p>
      <h2>Wer ist verantwortlich?</h2>
      <p>[Name und Kontakt des Projektteams eintragen]</p>
      <h2>Welche Daten speichern wir?</h2>
      <ul>
        <li>E-Mail-Adresse und Passwort (verschlüsselt) für dein Konto</li>
        <li>Fotos deiner Kleidungsstücke und die Angaben dazu</li>
        <li>Deine Stil-Vorlieben, Anlässe und deinen Wohnort (nur für das Wetter)</li>
        <li>Gespeicherte Outfits</li>
        <li>Wie oft du die KI genutzt hast (für Nutzungsgrenzen)</li>
      </ul>
      <h2>Wo liegen die Daten?</h2>
      <ul>
        <li>Datenbank, Login und Fotos: Supabase, Rechenzentrum in Frankfurt (EU)</li>
        <li>App und Server-Funktionen: Vercel, Server-Region Frankfurt</li>
        <li>Wetter: Open-Meteo (nur die Koordinaten deines Orts, keine persönlichen Daten)</li>
      </ul>
      <h2>Künstliche Intelligenz</h2>
      <p>
        Damit die App deine Kleidung erkennt, wird jedes Foto an einen KI-Dienst geschickt: [Anbieter eintragen, z. B. Mistral AI, Frankreich].
        Für Outfit-Vorschläge schicken wir nur eine Textliste deiner Teile (keine Fotos). Bitte fotografiere nur Kleidung, keine Personen.
      </p>
      <h2>Deine Rechte</h2>
      <p>
        Du kannst jedes Teil jederzeit löschen. Unter Profil → „Konto und alle Daten löschen“ entfernst du dein Konto mit allen Fotos und
        Angaben endgültig. Fragen? Schreib uns: [E-Mail eintragen]
      </p>
    </TextSeite>
  );
}
