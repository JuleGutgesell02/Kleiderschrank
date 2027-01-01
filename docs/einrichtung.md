# Einrichtung: Schritt für Schritt

Diese Anleitung ist für euch, nicht für Profis. Ihr macht immer nur **einen Schritt** und erst dann den nächsten, wenn Claude euch darum bittet. Die App funktioniert schon vorher im **Demo-Modus** (Daten bleiben nur im eigenen Browser, die KI antwortet mit Beispielwerten).

| Schritt | Wann? | Dauer |
| --- | --- | --- |
| [1. Vercel: App online stellen](#1-vercel-app-online-stellen) | jetzt | ca. 10 Min. |
| [2. Supabase: Datenbank anlegen](#2-supabase-datenbank-anlegen) | danach | ca. 10 Min. |
| [3. Supabase mit Vercel verbinden](#3-supabase-mit-vercel-verbinden) | danach | ca. 5 Min. |
| [4. KI-Schlüssel (kostenlos)](#4-ki-schlüssel-kostenlos) | wenn Login klappt | ca. 10 Min. |
| [5. E-Mail-Versand für Freundinnen und Freunde](#5-e-mail-versand-für-freundinnen-und-freunde) | vor dem Freundeskreis-Test | ca. 30 Min. |

**Goldene Regel:** Geheime Schlüssel (alles, wo „secret“ oder „API key“ steht) niemals in den Chat, in WhatsApp oder auf GitHub kopieren. Sie gehören nur in Vercel.

---

## 1. Vercel: App online stellen

1. Öffnet [vercel.com/signup](https://vercel.com/signup).
2. Wählt **Hobby** (kostenlos) und klickt auf **Continue with GitHub**.
3. Meldet euch mit dem GitHub-Konto an, dem das Repository `kleiderschrank` gehört (Jule).
4. Klickt oben rechts auf **Add New…** → **Project**.
5. Bei `kleiderschrank` auf **Import** klicken. (Falls es nicht in der Liste steht: **Adjust GitHub App Permissions** klicken und das Repository freigeben.)
6. Nichts ändern, einfach **Deploy** klicken.
7. Nach ca. 1–2 Minuten seht ihr Konfetti und eine Adresse wie `kleiderschrank-xyz.vercel.app`. Das ist eure App im Demo-Modus.

Ab jetzt baut Vercel die App bei jeder Übernahme (Merge) auf GitHub automatisch neu. Zu jedem Pull Request gibt es außerdem eine eigene **Vorschau-Adresse**.

---

## 2. Supabase: Datenbank anlegen

Euer Supabase-Projekt (Region Frankfurt) gibt es schon. Jetzt kommen die Tabellen und Sicherheitsregeln hinein:

1. Öffnet [supabase.com/dashboard](https://supabase.com/dashboard) und klickt auf euer Projekt.
2. Links in der Leiste auf **SQL Editor** klicken (Symbol mit `>_`).
3. Oben auf **+ New query** klicken.
4. Öffnet auf GitHub die Datei [`supabase/migrations/20261209000000_grundstruktur.sql`](../supabase/migrations/20261209000000_grundstruktur.sql), klickt rechts oben auf das Symbol **Copy raw file**.
5. Zurück in Supabase: in das leere Feld klicken, einfügen (Strg+V bzw. Cmd+V).
6. Unten rechts auf **Run** klicken. Es sollte „Success. No rows returned“ erscheinen. (Falls eine Warnung „destructive operation“ kommt: das ist normal, auf **Run this query** klicken.)

7. Wiederholt die Schritte 3 bis 6 mit der zweiten Datei [`supabase/migrations/20261216000000_rechte_fuer_app.sql`](../supabase/migrations/20261216000000_rechte_fuer_app.sql). Sie gibt die Tabellen für angemeldete Personen frei (seit Mai 2026 macht Supabase das nicht mehr automatisch).
8. Und noch einmal mit der dritten Datei [`supabase/migrations/20261216120000_profilbild_und_notizen.sql`](../supabase/migrations/20261216120000_profilbild_und_notizen.sql). Sie ergänzt das Profilbild und die Notizen zu gespeicherten Outfits.

Prüfen: Links auf **Table Editor**. Dort stehen jetzt `profiles`, `clothing_items`, `outfits`, `outfit_items` und `ai_usage`.

---

## 3. Supabase mit Vercel verbinden

Die App braucht zwei Angaben von Supabase. **Beide sind nicht geheim.**

**Werte in Supabase finden**

1. In Supabase links unten auf **Project Settings** (Zahnrad).
2. Auf **Data API** klicken: Dort steht die **Project URL** (`https://….supabase.co`). Kopieren.
3. Auf **API Keys** klicken: Dort steht der **Publishable key** (beginnt mit `sb_publishable_…`). Kopieren.
   - Falls ihr nur „anon public“ seht: diesen Schlüssel nehmen, das ist dasselbe.
   - **Nicht** den „secret“- oder „service_role“-Schlüssel nehmen. Den braucht die App nicht.

**In Vercel eintragen**

1. In Vercel euer Projekt öffnen → oben **Settings** → links **Environment Variables**.
2. Bei **Key** eintragen: `NEXT_PUBLIC_SUPABASE_URL`, bei **Value** die Project URL. **Save**.
3. Bei **Key** eintragen: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, bei **Value** den Publishable key. **Save**.
4. Oben auf **Deployments** → beim obersten Eintrag rechts auf **⋯** → **Redeploy** → **Redeploy**. (Neue Einstellungen wirken erst nach einem neuen Build.)

**Login-Adressen in Supabase eintragen**

1. In Supabase links auf **Authentication** → **URL Configuration**.
2. Bei **Site URL** eure Vercel-Adresse eintragen, z. B. `https://kleiderschrank-xyz.vercel.app`. **Save**.
3. Bei **Redirect URLs** auf **Add URL** und eure Hauptadresse mit `/**` am Ende eintragen, z. B. `https://kleiderschrank-xyz.vercel.app/**`. **Save**. (Für die Vorschau-Adressen der Pull Requests ergänzt ihr später eine zweite Zeile; Claude sagt euch dann den genauen Wert.)

Fertig: Jetzt gibt es auf eurer Seite „Konto erstellen“. Bis Schritt 5 erledigt ist, kommen Bestätigungs-Mails nur bei Mitgliedern eures Supabase-Teams an (höchstens 2 pro Stunde). Zum Testen im Team reicht das.

---

## 4. KI mit Mistral (Guthaben)

Stand 16. Dezember 2026: Mistral hat den kostenlosen API-Plan abgeschafft, und Googles kostenlose Gemini-Stufe ist für Apps in der EU nicht erlaubt. Ihr habt entschieden, bei Mistral einmalig **10 €** Guthaben aufzuladen (das ist dort der Mindestbetrag).

1. Auf [admin.mistral.ai](https://admin.mistral.ai) unter **Abonnement** bei „API Pay-as-you-go“ auf **Aktivieren**, 10 € Guthaben aufladen, automatisches Nachladen **ausschalten**.
2. Links auf **API Keys** → **Create new key**, Name `kleiderschrank-prod`. Den Schlüssel kopieren (er wird nur einmal angezeigt).
3. In Vercel → **Settings** → **Environment Variables**: `AI_PROVIDER` = `mistral` und `MISTRAL_API_KEY` = euer Schlüssel.
4. **Redeploy** ausführen.

Kontrolle: In der App unter **Profil** steht bei „KI-Nutzung heute“ jetzt `mistral · mistral-small-latest · Fotos: mistral-large-latest`. Fotos laufen über das große Modell, weil es Kleidung genauer erkennen soll, Outfits über das kleine. Mit `AI_MODEL_FOTO` lässt sich das Foto-Modell in Vercel ändern (z. B. `mistral-small-latest`, wenn es günstiger sein soll).

**Kosten:** Ein Foto kostet geschätzt etwa 0,5 bis 1 Cent (das große Modell denkt vor jeder Antwort kurz nach), ein Outfit-Vorschlag etwa 0,1 Cent. Ist sich die KI unsicher, schaut sie ein zweites Mal hin, dann kostet das Foto etwa das Doppelte. 10 € reichen damit für grob 500 bis 2.000 Fotos. Die Bremse in der App (höchstens 2.000 KI-Anfragen im Monat) begrenzt nur die Anzahl: Wären alle davon Fotos, könnten es 10 € und mehr im Monat werden. Die echten Kosten stehen in Supabase in der Tabelle `ai_usage`.

**KI ausschalten** (z. B. wenn das Guthaben leer ist): `AI_PROVIDER` auf `aus` setzen und **Redeploy**. Dann füllt man die Angaben selbst aus, und Outfits kommen aus festen Regeln.

**Gut zu wissen:**
- Der Anbieter lässt sich mit einer einzigen Einstellung wechseln: `AI_PROVIDER` = `mistral`, `gemini` oder `anthropic` und der passende Schlüssel (`MISTRAL_API_KEY`, `GEMINI_API_KEY` bzw. `ANTHROPIC_API_KEY`).
- Nur Kleidung fotografieren, keine Personen.

---

## 5. E-Mail-Versand für alle (Gmail, kostenlos)

Ohne eigenen Mail-Dienst schickt Supabase Bestätigungs-Mails nur an euer Team. Mit einem Gmail-Konto geht es an alle (bis 30 Mails pro Stunde).

1. Gmail-Konto fürs Team anlegen und unter https://myaccount.google.com/security die **Bestätigung in zwei Schritten** einschalten.
2. Unter https://myaccount.google.com/apppasswords ein **App-Passwort** erstellen (Name: smartrobe). Das 16-stellige Passwort nur in Supabase eintragen, **nie in den Chat oder ins Repository**.
3. Supabase → **Authentication** → **Emails** → **SMTP Settings** → **Enable custom SMTP**:
   - Sender email: eure Gmail-Adresse · Sender name: `smartrobe`
   - Host: `smtp.gmail.com` · Port: `465`
   - Username: eure Gmail-Adresse · Password: das App-Passwort
4. Speichern, dann unter **Authentication** → **Sign In / Providers** → **Email** wieder **Confirm email** einschalten.
5. Testen: mit einer anderen Adresse registrieren und schauen, ob die Mail ankommt (auch im Spam-Ordner).

---

## 6. Neue Datenbank-Datei (Dezember 2026)

Für 👍/👎, „Heute getragen“, Planen, Passform/Länge und Fehlerberichte braucht die Datenbank neue Felder.
**Wichtig: zuerst diese Datei ausführen, dann den Pull Request mergen.** Sonst schlägt das Speichern neuer Teile fehl.

1. Datei `supabase/migrations/20261223120000_feedback_getragen_planung.sql` auf GitHub öffnen und den Inhalt kopieren.
2. Supabase → **SQL Editor** → **New query** → einfügen → **Run**. Die Datei darf mehrmals ausgeführt werden.
3. Erscheint der Hinweis „automatisches Löschen nicht eingerichtet“: Supabase → **Database** → **Extensions** → `pg_cron` einschalten und die Datei noch einmal ausführen. (Dann werden Fehlerberichte nach 90 Tagen automatisch gelöscht.)

**Neu (29.12.2026): Beschreibung je Teil.** Bitte auch die Datei `supabase/migrations/20261229120000_beschreibung.sql` genauso ausführen, **bevor** der Pull Request gemergt wird. Sie ergänzt das Feld „Beschreibung“. Ohne sie schlägt das Speichern neuer Teile fehl.

**Neu (1.1.2027): Blusen, Blazer, Gepunktet.** Bitte auch die Datei `supabase/migrations/20270101120000_blazer_blusen_gepunktet.sql` genauso ausführen, **bevor** der Pull Request gemergt wird. Ohne sie lassen sich Blusen, Blazer und gepunktete Teile nicht speichern.

**Fehlerberichte ansehen:** Supabase → **Table Editor** → `error_logs`. `source = browser` heißt: Fehler im Handy/Browser, `server` heißt: Fehler bei der KI-Anfrage.

---

## 7. Impressum und Datenschutz ausfüllen

Alle Angaben stehen in **einer** Datei: `lib/rechtliches.ts` (Name, Anschrift, E-Mail, Projekt). Solange etwas fehlt, ist es in der App rosa als „[bitte eintragen]“ markiert.
Vor dem öffentlichen Start:
- Angaben eintragen (Impressum braucht eine echte Anschrift, kein Postfach).
- In der Mistral-Konsole unter **Admin → Privacy** prüfen, dass eure Daten **nicht zum Training** verwendet werden (so steht es in der Datenschutzerklärung).
- Kommt ein neuer Dienst dazu (anderer KI-Anbieter, anderer Mail-Dienst), `lib/rechtliches.ts` und die Datenschutzseite anpassen.
- Die Texte sind ein sorgfältiger Entwurf, aber keine Rechtsberatung: am besten vom Datenschutz eurer Hochschule kurz drüberschauen lassen.

---

## Kosten im Blick behalten

- **Mistral (Prepaid-Guthaben), Vercel Hobby, Supabase Free:** nur das Mistral-Guthaben (geschätzt ca. 0,5 bis 1 Cent pro Foto, bei zweiter Prüfung das Doppelte; 0,1 Cent pro Outfit-Anfrage).
- **Begrenzungen in der App** (in Vercel änderbar, ohne Code):
  - `AI_LIMIT_FOTOS_PRO_TAG` (Standard 40 Fotos pro Person und Tag)
  - `AI_LIMIT_OUTFITS_PRO_TAG` (Standard 30 Outfit-Anfragen pro Person und Tag; danach kommen die Vorschläge ohne Meldung aus festen Regeln)
  - `AI_LIMIT_GESAMT_PRO_MONAT` (Standard 2000 KI-Aufrufe für alle zusammen pro Monat)
- Ist das Mistral-Guthaben leer, antwortet Mistral mit einem Fehler. Die App macht dann 10 Minuten Pause mit der KI und zeigt Regel-Vorschläge. Es entstehen keine weiteren Kosten.
- **Wer hat wie viel genutzt?** In Supabase → **Table Editor** → `ai_usage`. Jede Zeile ist ein KI-Aufruf mit Datum, Tokens und Kosten in US-Dollar.
- Wechselt ihr später zu einem bezahlten Anbieter: immer **Prepaid-Guthaben ohne automatisches Nachladen** wählen.
