// Angaben für Impressum und Datenschutzerklärung an EINER Stelle.
// TODO Team: Felder ausfüllen (leere Felder erscheinen in der App rosa markiert als "[bitte eintragen]").
// Diese Texte sind ein sorgfältiger Entwurf, aber keine Rechtsberatung. Vor einem öffentlichen Start
// bitte prüfen lassen, z. B. von der Rechtsberatung oder dem Datenschutz der Hochschule.

export const RECHTLICHES = {
  /** Name der verantwortlichen Person(en) */
  verantwortlich: "",
  /** Straße und Hausnummer (ladungsfähige Anschrift, kein Postfach) */
  strasse: "",
  /** PLZ und Ort */
  ort: "",
  /** Kontakt-E-Mail für Fragen und Datenschutz-Anfragen */
  email: "",
  /** Optional: Hochschule und Kurs, wenn es ein Studienprojekt ist */
  projekt: "",
  /** Stand der Datenschutzerklärung */
  stand: "Dezember 2026",
  /** Welcher KI-Dienst gerade genutzt wird (bei einem Wechsel in lib/ai hier mit anpassen!) */
  kiDienst: "Mistral AI SAS, 15 rue des Halles, 75001 Paris, Frankreich",
  /** Über welchen Dienst die Login-Mails verschickt werden ("" = Supabase selbst) */
  mailDienst: "Google (Gmail), Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland",
};

export const fehlt = (wert: string) => !wert.trim();
