// Übersetzt typische Fehlermeldungen von Supabase ins Deutsche.
export function fehlerText(msg?: string | null): string {
  const m = (msg ?? "").toLowerCase();
  if (m.includes("invalid login")) return "E-Mail oder Passwort stimmen nicht. Hast du dich schon früher mit dieser E-Mail registriert? Dann gilt dein erstes Passwort.";
  if (m.includes("email not confirmed")) return "Bitte bestätige zuerst deine E-Mail-Adresse (Link in deinem Postfach).";
  if (m.includes("already registered") || m.includes("already been registered")) return "Mit dieser E-Mail gibt es schon ein Konto.";
  if (m.includes("password") && m.includes("characters")) return "Das Passwort ist zu kurz (mindestens 8 Zeichen).";
  if (m.includes("email rate limit")) return "Gerade wurden zu viele E-Mails verschickt. Bitte warte etwa eine Stunde und versuche es dann noch einmal.";
  if (m.includes("rate limit") || m.includes("too many")) return "Zu viele Versuche. Bitte warte ein paar Minuten.";
  if (m.includes("email") && m.includes("invalid")) return "Diese E-Mail-Adresse sieht nicht gültig aus.";
  if (m.includes("same password")) return "Das neue Passwort muss sich vom alten unterscheiden.";
  return "Das hat nicht geklappt. Bitte versuche es noch einmal.";
}
