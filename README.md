# Kleiderschrank – KI-gestützter digitaler Kleiderschrank

Ein Seminarprojekt unserer Vierergruppe: eine App, in der man die eigene Kleidung fotografiert, eine KI sie automatisch erkennt und einsortiert und daraus passende Outfits für Anlass, Wetter und Stil vorschlägt. Vorgeschlagen werden nur Kleidungsstücke, die man wirklich besitzt.

## Projektstand

Die erste Version der App ist programmiert (Phasen 0–7, Teile von Phase 8). Sie läuft ohne Einrichtung im **Demo-Modus**. Details und offene Aufgaben: [MVP-Plan, Abschnitt 0](MVP-PLAN.md#0-stand-der-umsetzung).

**Als Nächstes:** [Einrichtung Schritt für Schritt](docs/einrichtung.md) (Vercel, Supabase, kostenlose KI).

## Dokumente

- [Produkt- und Entwicklungsplan](docs/produktplan.md): Konzept, Zielgruppen, Funktionen, MVP, User Journey, Seitenstruktur, Design, Technik, Datenstruktur und Phasen.
- [Einrichtung Schritt für Schritt](docs/einrichtung.md): Vercel, Supabase, KI-Schlüssel, Kosten im Blick.
- [Architektur-Skizze](docs/architektur.png)

## Technik

- **Frontend:** Next.js 16 (React, TypeScript) mit Tailwind CSS, als mobile Web-App (PWA)
- **Backend, Datenbank, Login, Fotos:** Supabase (Region Frankfurt)
- **KI:** austauschbar über `lib/ai/` – Mistral (kostenlos, Standard), Gemini oder Anthropic
- **Wetter:** Open-Meteo (kostenlos, ohne Schlüssel)
- **Veröffentlichung:** Vercel (Hobby, Region Frankfurt)

## Für Entwicklerinnen: Wo liegt was?

| Ordner | Inhalt |
| --- | --- |
| `app/` | Seiten der App. Jede Adresse ist ein Ordner, z. B. `app/(app)/schrank/` = `/schrank` |
| `app/api/ki/` | Server-Funktionen für die KI (Foto analysieren, Outfits, Verbrauch). Nur hier werden geheime Schlüssel benutzt |
| `components/` | Bausteine der Oberfläche (Teil-Kachel, Outfit-Karte, Bottom Sheet …) |
| `lib/ai/` | Übersetzer-Schicht zur KI: ein Ordner `anbieter/` pro KI-Anbieter, `prompts.ts` mit den Anweisungen an die KI |
| `lib/outfit/regeln.ts` | Feste Outfit-Regeln (Vorfiltern, Prüfen, Tauschen, Vorschläge ohne KI) |
| `lib/daten/` | Datenzugriff: Supabase oder Demo-Modus (Browser-Speicher) |
| `lib/texte/de.ts` | Alle Texte und Auswahllisten der App (für spätere Übersetzungen) |
| `lib/stiltest.ts` | Karten für den Stil-Test (hier kommen die 30 Stil-Bilder hinein) |
| `supabase/migrations/` | Datenbank-Tabellen und Zugriffsregeln |
| `tests/` | Automatische Tests der Logik |

Lokal starten (optional, braucht Node.js 22): `npm install`, dann `npm run dev` und http://localhost:3000 öffnen. Tests: `npm test`.

## Wie wir mit GitHub arbeiten

- Der Hauptstand liegt auf dem Zweig `main`.
- Neue Inhalte (Pläne oder Code) kommen als **Pull Request**. Ihr seht dort genau, was sich ändert, und übernehmt es mit dem grünen Knopf „Merge pull request“.
- Geheime Schlüssel (z. B. für die KI) kommen nie ins Repository, sondern in eine lokale Datei `.env.local` und in die Einstellungen von Vercel.
