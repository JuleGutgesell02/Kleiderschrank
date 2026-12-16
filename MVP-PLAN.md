# MVP-Plan: KI-Kleiderschrank

Stand: 9. Dezember 2026 · Arbeitstitel „Kleiderschrank“ (endgültiger Name: siehe [Abschnitt 10](#10-offene-fragen)).

Dieser Plan ist die zentrale Arbeitsgrundlage für das MVP. Er baut auf dem ausführlichen [Produkt- und Entwicklungsplan](docs/produktplan.md) auf (Konzept, User Journey, Seitenstruktur, Design, Datenstruktur) und übernimmt die Änderungen aus unserer überarbeiteten Tabelle vom Dezember 2026. Wo sich beide widersprechen, gilt dieser Plan.

**Inhalt**

0. [Stand der Umsetzung](#0-stand-der-umsetzung)
1. [Projektziel und App-Beschreibung](#1-projektziel-und-app-beschreibung)
2. [Unsere Entscheidungen](#2-unsere-entscheidungen)
3. [Technologie-Stack: wer macht was?](#3-technologie-stack-wer-macht-was)
4. [Prüfung: passt alles zusammen? Risiken und Kosten](#4-prüfung-passt-alles-zusammen-risiken-und-kosten)
5. [Entwicklungsphasen mit Aufgaben und Meilensteinen](#5-entwicklungsphasen-mit-aufgaben-und-meilensteinen)
6. [Aufgabenteilung: Team und Claude](#6-aufgabenteilung-team-und-claude)
7. [Tests und ihre Voraussetzungen](#7-tests-und-ihre-voraussetzungen)
8. [KI-Budget und Kostenkontrolle](#8-ki-budget-und-kostenkontrolle)
9. [Datenschutz und Recht](#9-datenschutz-und-recht)
10. [Offene Fragen](#10-offene-fragen)
11. [Spätere Erweiterungen](#11-spätere-erweiterungen)

---

## 0. Stand der Umsetzung

Stand: 9. Dezember 2026. Die erste Version der App ist programmiert (siehe Pull Request „Erste Version der Web-App“). Sie läuft sofort im **Demo-Modus** (Daten nur im Browser, KI mit Beispielwerten) und wird mit wenigen Einstellungen zur echten App. Die Einrichtung steht Schritt für Schritt in [docs/einrichtung.md](docs/einrichtung.md).

| Phase | Code (Claude) | Noch zu tun (Team) |
| --- | --- | --- |
| 0 Einrichtung | ✅ Next.js 16, Tailwind, Vercel-Konfiguration (Region Frankfurt), `.env.example` | Vercel-Konto, Projekt importieren (Anleitung Schritt 1) |
| 1 Design-System | ✅ Farben, Fraunces/Inter, Kacheln 3:4, Chips, Bottom Sheets, Navigationsleiste | Look am Handy beurteilen |
| 2 Konto und Datenbank | ✅ Registrierung, Anmelden, Passwort vergessen, Tabellen mit Zugriffsregeln, privater Foto-Speicher pro Person, Konto löschen. Rechte-Test lokal bestanden | SQL in Supabase ausführen (Schritt 2–3), später E-Mail-Versand (Schritt 5) |
| 3 Foto und KI | ✅ Kamera/Galerie, Verkleinern auf 1200 px, KI-Erkennung, Prüf-Formular, Barcode/QR-Scan (läuft auch auf dem iPhone), Tages- und Monatslimits, Protokoll in `ai_usage` | KI-Schlüssel (Schritt 4), 20-Foto-Test |
| 4 Schrank und Filter | ✅ Raster, Kategorie-Reiter, Fortschritt 5/5/2, Filter, Detailseite, Bearbeiten, Löschen, Hintergrundfarbe | Schrank füllen und testen |
| 5 Onboarding und Profil | ✅ Stil-Test zum Wischen (16 Text-Karten als Platzhalter), Farben, No-Gos, neutrale Kleidungswünsche, Anlässe, Wohnort, Profilseite | 30 Stil-Bilder besorgen und in `lib/stiltest.ts` eintragen |
| 6 Wetter und Outfits | ✅ Open-Meteo, manuelles Wetter, Vorfiltern → KI → Prüfen, 3 Vorschläge als Feed. Ohne KI oder bei erreichtem Limit: Vorschläge nach festen Regeln | Vorschläge bewerten |
| 7 Tauschen, Speichern | ✅ Teil tauschen ohne KI, Speichern, Herz, Seite „Gespeichert“ mit „Alle“/„Favoriten“ | – |
| 8 Feinschliff und Recht | 🟡 PWA-Manifest und App-Icon (Entwurf), Entwurf Datenschutzhinweis, Platzhalter Impressum | Datenschutzerklärung und Impressum vor dem öffentlichen Start, App-Name |

### Warum Mistral statt Claude für den Start?

Ihr wolltet die KI in der App möglichst kostenlos betreiben. Wir haben die kostenlosen Angebote geprüft:

| Anbieter | Kostenlos? | Haken |
| --- | --- | --- |
| **Mistral AI** „Experiment“ | Ja, ohne Kreditkarte (Handynummer nötig) | Anfragen dürfen zum Training genutzt werden. Für einen kleinen Test gedacht, Grenzen sind nicht fest veröffentlicht. Firma in der EU. |
| Google Gemini Free | Ja | Laut Googles Nutzungsbedingungen dürfen Apps, die Menschen in der EU nutzen, **nur die bezahlte Stufe** verwenden. Für uns daher nicht erlaubt. Bezahlt wäre es sehr günstig. |
| Groq Free | Ja | Bildverständnis nur bei einzelnen Modellen, Firma in den USA. |
| Anthropic (Claude) | Nein, Prepaid | Sehr gute Qualität, kostet aber Guthaben (siehe Abschnitt 8). |

**Update 16. Dezember 2026:** Mistral bietet den kostenlosen API-Plan nicht mehr an. Die API läuft nur noch mit aufgeladenem Guthaben („Pay-as-you-go“). Das Team hat entschieden, einmalig **10 € Guthaben** bei Mistral aufzuladen (Mindestbetrag, automatisches Nachladen aus). Ein Foto kostet etwa 0,05 Cent, die Bremse in der App begrenzt den Verbrauch auf etwa 2 € im Monat. Ist das Guthaben leer, kann die KI mit `AI_PROVIDER` = `aus` abgeschaltet werden: Dann wird Kleidung per Hand eingetragen, und Outfits kommen aus festen Regeln.

**Ursprüngliche Empfehlung:** Mit Mistral starten (0 €). Nach dem 20-Foto-Test entscheiden: Reicht die Qualität, bleiben wir dabei. Sonst wechseln wir mit einer Einstellung zu Gemini (bezahlt, sehr günstig) oder Claude. Die Kostenbremsen in der App gelten für jeden Anbieter.

---

## 1. Projektziel und App-Beschreibung

**Die App in einem Satz:** Ein digitaler Kleiderschrank, in dem man die eigene Kleidung fotografiert, die KI jedes Teil automatisch einsortiert und daraus passende Outfits für Anlass, Wetter und Stil vorschlägt, und zwar nur aus Kleidung, die man wirklich besitzt.

**Ziel des MVP:** Wir beweisen eine einzige Kette:

> Foto hochladen → KI sortiert ein → KI schlägt ein tragbares Outfit vor.

Alles, was diese Kette nicht braucht, kommt später.

**Erfolgskriterium:** Eine Testperson lädt mindestens **5 Oberteile, 5 Unterteile und 2 Paar Schuhe** hoch (also mindestens 12 Teile) und bekommt danach ein Outfit, das sie tatsächlich anziehen würde.

**Zielgruppe für das MVP:** Studierende und Auszubildende zwischen 18 und 25, danach Berufseinsteiger bis 30. Getestet wird zuerst im Freundeskreis (5–10 Personen).

### Was ins MVP gehört

| Bereich | Funktion |
| --- | --- |
| Konto | Registrierung und Login per E-Mail, Passwort vergessen |
| Onboarding | Stil-Test per Wischen (ca. 30 Stil-Bilder, links = gefällt nicht, rechts = gefällt), Lieblingsfarben, No-Gos, typische Anlässe, Wohnort fürs Wetter |
| Kleiderschrank | Foto aufnehmen oder aus der Galerie wählen, KI erkennt Kategorie, Unterkategorie, Farbe, Muster, Material und Stil, Prüf-Formular mit Hinweis „Bitte kurz gegenchecken“ |
| Kleiderschrank | Optional: Barcode oder QR-Code vom Etikett scannen. Die Nummer wird am Teil gespeichert (z. B. um doppelte Teile zu erkennen), die Angaben zum Teil kommen weiterhin aus dem Foto |
| Kleiderschrank | Anlass wählt die Person selbst (die KI schlägt keinen Anlass vor) |
| Kleiderschrank | Raster-Ansicht nach Kategorien, Detailseite, Bearbeiten, Löschen, Fortschritt bis 5 / 5 / 2 |
| Kleiderschrank | Hintergrund des eigenen Kleiderschranks aus wenigen vorgegebenen Farben wählen (einfache Personalisierung) |
| Filter | Kategorie, Farbe, Anlass, Stil, Wetter, Lieblingsteile |
| Outfit-Generator | Anlass, Wetter (automatisch oder manuell) und Stil wählen, 3 Vorschläge mit kurzer Begründung, untereinander zum Scrollen wie ein Feed |
| Outfit-Generator | Einzelnes Teil austauschen, Outfit speichern und favorisieren |
| Profil | Stilpräferenzen ändern, abmelden, Konto und alle Daten löschen |

### Was bewusst nicht ins MVP gehört

| Funktion | Warum später |
| --- | --- |
| Hintergrund-Freistellung der Fotos | Sieht schön aus, ist zum Testen der Idee aber nicht nötig. Optional in Phase 8. |
| Kleidungsdaten automatisch aus dem Barcode laden | Dafür bräuchten wir eine Produktdatenbank der Händler, die es frei nicht gibt. Im MVP speichern wir nur die gescannte Nummer. |
| Mehrere Teile auf einem Foto | Erhöht die Fehlerquote der KI deutlich. |
| Login mit Google oder Apple | E-Mail reicht für den Test. |
| Daumen hoch/runter, KI lernt daraus | Lohnt sich erst bei regelmäßiger Nutzung. |
| Outfit selbst zusammenstellen, Kalender, Statistik, Wochenplan, Packliste, Teilen | Erweiterungen nach dem MVP. |
| Native App im App Store | Kommt später, die Architektur ist darauf vorbereitet. |

---

## 2. Unsere Entscheidungen

| Thema | Entscheidung | Was das konkret bedeutet |
| --- | --- | --- |
| Plattform | Web-App (PWA) als MVP, native App später möglich | Läuft im Handy-Browser, lässt sich auf den Homescreen legen. Datenbank (Supabase) und KI-Logik (Server-Funktionen) werden so gebaut, dass eine spätere native App sie unverändert nutzen kann. |
| KI-Anbieter | **Neu (16. Dezember 2026):** Mistral AI (Paris) mit einmalig 10 € Guthaben, weil es keinen kostenlosen, in der EU erlaubten Anbieter mehr gibt. Gemini und Anthropic (Claude) sind als Alternativen eingebaut. | Der App-Code spricht nie direkt mit einer KI, sondern mit einer eigenen „Übersetzer-Schicht“ (`lib/ai/`). Ein Wechsel ist nur eine Einstellung in Vercel (`AI_PROVIDER`). Begründung siehe [Abschnitt 0](#0-stand-der-umsetzung). |
| KI-Test | 20 echte Fotos in Phase 3 | Wir messen Treffsicherheit, Dauer und Kosten, zuerst mit Mistral. Reicht die Qualität nicht, vergleichen wir mit Gemini oder Claude. |
| KI-Budget | max. 20–25 € pro Monat | Hartes Limit über Prepaid-Guthaben, zusätzlich Limits pro Person in der App (siehe [Abschnitt 8](#8-ki-budget-und-kostenkontrolle)). |
| Login | Pflicht, per E-Mail und Passwort | Keine Nutzung ohne Konto, damit beim Gerätewechsel nichts verloren geht. |
| Testgruppe | Freundeskreis, 5–10 Personen | Kein öffentlicher Zugang im MVP. |
| Sprache | Nur Deutsch | Alle Texte liegen zentral in einer Datei, damit Englisch später leicht dazukommt. |
| Recht | Datenschutzerklärung und Impressum vor dem öffentlichen Start | Für den Freundeskreis-Test reicht ein kurzer Datenschutzhinweis mit Einwilligung (Phase 8). |
| Konten | Gemeinsame Teamkonten bei Supabase, Vercel und Anthropic | Eine gemeinsame Team-E-Mail ist überall Eigentümerin, zusätzlich werden die Teammitglieder eingeladen, wo das kostenlos geht (siehe [Abschnitt 3](#gemeinsame-teamkonten-so-richten-wir-sie-ein)). |
| Barcode/QR-Scan | Im MVP (Entscheidung vom 9. Dezember 2026) | Optionaler Scan in Phase 3. Die Nummer wird gespeichert, erkannt wird das Teil weiterhin über das Foto. |
| Hintergrund-Freistellung | Nicht im MVP, optional in Phase 8 | Fotos vor hellem Hintergrund mit gleichmäßigem Licht reichen. |

---

## 3. Technologie-Stack: wer macht was?

### Das Bild dazu: ein kleiner Modeladen

| Werkzeug | Rolle im Laden | Rolle in unserer App |
| --- | --- | --- |
| **GitHub** | Archiv mit allen Bauplänen | Speichert jede Version des Codes. Neue Teile kommen als Pull Request, ihr schaut sie an und übernehmt sie. |
| **Vercel** | Ladenlokal mit Verkaufspersonal | Stellt die App ins Internet (eure Web-Adresse) und führt die Server-Funktionen aus, also den Teil des Codes, der geheim bleiben muss, z. B. die Anfrage an die KI. |
| **Supabase** | Lager, Kundenkartei und Türsteher | Datenbank (Kleidungsstücke, Outfits, Profile), Dateispeicher (die Fotos) und Login (wer darf rein, wer sieht welchen Schrank). |
| **Anthropic (Claude)** | Externe Stylistin, die pro Auftrag bezahlt wird | Schaut sich Fotos an und beschreibt sie, stellt aus einer Liste von Teilen Outfits zusammen. |
| **Open-Meteo** | Wetterbericht an der Tür | Liefert kostenlos das aktuelle Wetter, ohne Anmeldung. |

### Wie Vercel und Supabase zusammenarbeiten

Am Beispiel „Lena lädt ein Foto ihrer Jeans hoch“:

1. Lena öffnet die Web-Adresse. **Vercel** schickt ihrem Handy die App.
2. Lena meldet sich an. Die App fragt **Supabase Auth**: „Stimmen E-Mail und Passwort?“ Supabase antwortet mit einem Ausweis (Sitzung).
3. Lena fotografiert die Jeans. Die App verkleinert das Foto im Handy und legt es in **Supabase Storage** in Lenas eigenen Ordner.
4. Die App ruft eine **Server-Funktion auf Vercel** auf: „Bitte dieses Foto analysieren.“ Nur dort liegt der geheime KI-Schlüssel.
5. Die Server-Funktion schickt das Foto an **Claude** und bekommt eine strukturierte Beschreibung zurück (Hose, Jeans, Hellblau, Denim …).
6. Lena prüft das Formular und tippt „Speichern“. Der Eintrag landet in der **Supabase-Datenbank**. Zugriffsregeln (Row Level Security) sorgen dafür, dass nur Lena ihn sehen kann.

Kurz gesagt: **Vercel ist das Gesicht und das Gehirn für geheime Aufgaben, Supabase ist das Gedächtnis.** Die Verbindung zwischen beiden sind ein paar Zugangsdaten (Umgebungsvariablen), die wir einmal in Vercel eintragen.

```
Handy (Browser)
   │  öffnet App, sendet Fotos
   ▼
Vercel ── Next.js-App + Server-Funktionen ──► Anthropic (Claude)
   │                                     └──► Open-Meteo (Wetter)
   ▼
Supabase ── Login · Datenbank · Foto-Speicher (Region Frankfurt)
```

### Was eingerichtet und konfiguriert werden muss

**Supabase**

| Was | Wo | Wer |
| --- | --- | --- |
| Organisation „Kleiderschrank“ anlegen, Free-Plan | supabase.com, mit der Team-E-Mail | Team |
| Projekt anlegen, Region **Frankfurt (eu-central-1)**, Datenbank-Passwort sicher speichern | Supabase-Dashboard | Team |
| Teammitglieder einladen (kostenlos, unbegrenzt) | Organization → Team | Team |
| Tabellen, Zugriffsregeln, Foto-Ordner | als Dateien in `supabase/migrations/` | Claude schreibt sie, Team führt sie aus |
| Login-Einstellungen: Website-Adresse und erlaubte Weiterleitungen (Vercel-Adressen) | Authentication → URL Configuration | Team nach Anleitung |
| Eigener E-Mail-Versand (SMTP) für Bestätigungs-Mails | Authentication → SMTP | Team nach Anleitung (Phase 2) |

**Vercel**

| Was | Wo | Wer |
| --- | --- | --- |
| Konto im kostenlosen Hobby-Plan mit der Team-E-Mail | vercel.com | Team |
| GitHub verbinden und das Repository `kleiderschrank` importieren | Vercel → Add New → Project | Team (Jule muss als Repo-Besitzerin den Zugriff einmal erlauben) |
| Umgebungsvariablen eintragen (Supabase-Adresse und -Schlüssel, Claude-Schlüssel) | Project → Settings → Environment Variables | Team (die Schlüssel nie in den Chat oder auf GitHub kopieren) |
| Server-Region Frankfurt (`fra1`) | Project → Settings → Functions | Claude legt es in der Konfiguration fest |

Tipp: Supabase bietet eine offizielle Vercel-Integration, die die Supabase-Zugangsdaten automatisch in Vercel einträgt. Das erspart Tipparbeit.

**Anthropic**

| Was | Wo | Wer |
| --- | --- | --- |
| Konto in der Claude Console (nicht claude.ai!) mit der Team-E-Mail, Organisation anlegen | platform.claude.com | Team |
| Teammitglieder einladen | Settings → Members | Team |
| Guthaben kaufen (z. B. 10 $ zum Start), **Auto-Reload ausgeschaltet lassen** | Settings → Billing | Team |
| Zwei API-Schlüssel anlegen: `kleiderschrank-dev` (zum Entwickeln) und `kleiderschrank-prod` (für Vercel) | Settings → API Keys | Team |

### Gemeinsame Teamkonten: so richten wir sie ein

1. **Eine gemeinsame Team-E-Mail** anlegen (z. B. ein neues Gmail-Konto nur für das Projekt). Sie wird überall die Eigentümerin.
2. **Passwörter gemeinsam und sicher ablegen**, z. B. in einem geteilten Passwort-Manager. Nicht in WhatsApp oder in einem Dokument.
3. **Zwei-Faktor-Anmeldung** für die Team-E-Mail einschalten und die Wiederherstellungscodes mindestens zwei Personen geben.
4. **Zusätzlich persönliche Zugänge**, wo es kostenlos geht:
   - Supabase: Teammitglieder unbegrenzt kostenlos einladen.
   - Anthropic Console: Teammitglieder einladen.
   - GitHub: Teammitglieder als Collaborators zum Repository hinzufügen.
   - Vercel: Im kostenlosen Hobby-Plan gibt es **keine Team-Mitglieder**. Hier nutzen alle den gemeinsamen Login. Ein echtes Team kostet bei Vercel 20 $ pro Person und Monat, das brauchen wir nicht.

So hängt kein Konto an einer einzelnen Person, und jede von euch kommt an alles heran.

### Architektur für spätere Erweiterungen

- **Native App später:** Alle Logik, die eine native App auch braucht (KI-Analyse, Outfit-Regeln), liegt in Server-Funktionen unter `app/api/` und in `lib/`. Eine spätere App (z. B. mit Expo/React Native) ruft dieselben Adressen auf und nutzt dieselbe Supabase-Datenbank. Nur die Oberfläche wird neu gebaut.
- **KI austauschbar:** In `lib/ai/` gibt es genau zwei Funktionen, die der Rest der App kennt: `analysiereKleidungsstueck(foto)` und `schlageOutfitsVor(teile, anlass, wetter, stil)`. Dahinter steckt eine Datei pro Anbieter (zuerst `anthropic.ts`). Welcher Anbieter und welches Modell genutzt wird, steht in einer Umgebungsvariable (`AI_PROVIDER`, `AI_MODEL`).
- **Hintergrund-Freistellung später:** Das Datenmodell bekommt schon jetzt ein leeres Feld `image_cutout_path`. In Phase 8 wird es befüllt, ohne dass sich sonst etwas ändert.
- **Mehrsprachigkeit später:** Alle Texte liegen in einer Datei (`lib/texte/de.ts`).

---

## 4. Prüfung: passt alles zusammen? Risiken und Kosten

**Gesamturteil:** Die Entscheidungen passen technisch gut zusammen. Web-App, E-Mail-Login, Supabase, Vercel und Claude sind eine erprobte Kombination und bleiben bis zum Freundeskreis-Test bis auf die KI-Aufrufe kostenlos. Es gibt aber einige Stolpersteine, die wir einplanen:

| # | Punkt | Problem | Lösung im Plan |
| --- | --- | --- | --- |
| 1 | **Bestätigungs-Mails beim Login** | Der eingebaute E-Mail-Versand von Supabase schickt Mails nur an Mitglieder des Supabase-Teams und höchstens 2 pro Stunde. Eure Freundinnen würden keine Bestätigungs-Mail bekommen. | In Phase 2 einen kostenlosen E-Mail-Dienst (SMTP, z. B. Brevo) anbinden. Ca. 30 Minuten Aufwand, kostenlos. |
| 2 | **Vercel-Team im Hobby-Plan** | Der kostenlose Plan kennt keine Team-Mitglieder und ist nur für nicht-kommerzielle Nutzung gedacht. | Gemeinsamer Login über die Team-E-Mail. Für ein Seminarprojekt ist der Hobby-Plan passend. Wird die App kommerziell, Wechsel auf Pro (20 $/Monat pro Person). |
| 3 | **Öffentliches Repository** | Das Repository ist öffentlich. Das ist gut für Vercel (Zusammenarbeit kostenlos), aber jeder kann den Code und diesen Plan lesen. | Niemals Schlüssel oder Passwörter ins Repository. Die Datei `.env.local` steht in `.gitignore`. Wenn ihr es lieber privat wollt: geht, aber dann darf im Hobby-Plan nur die Vercel-Kontoinhaberin Änderungen veröffentlichen. |
| 4 | **Supabase pausiert** | Kostenlose Projekte werden nach 1 Woche ohne Nutzung pausiert. | In Testphasen kein Problem. Nach einer Pause im Dashboard auf „Restore“ klicken. |
| 5 | **Barcode/QR-Code scannen** (im MVP) | Auf Etiketten steht meist nur eine EAN-Nummer. Sie verrät nicht, was das Teil ist, dafür bräuchten wir eine Produktdatenbank der Händler. Außerdem unterstützt Safari auf dem iPhone die eingebaute Barcode-Erkennung des Browsers nicht. | Scan als optionaler Zusatz zum Foto: Wir nutzen eine kostenlose Scan-Bibliothek, die auf iPhone und Android läuft, und speichern die Nummer (bzw. den Link aus dem QR-Code) am Teil. Die Angaben kommen weiter aus dem Foto. Später kann eine Produktdatenbank angebunden werden. |
| 6 | **Religion und Kopftuch im Onboarding** | Angaben zur Religion sind nach DSGVO besonders geschützte Daten (Art. 9). Das bedeutet zusätzliche Pflichten. | Nicht nach Religion fragen, sondern neutral nach Kleidungswünschen: z. B. „Ich bevorzuge bedeckte Schultern / lange Ärmel / lange Röcke / Kopfbedeckung passend kombinieren“. Das reicht der KI und ist datenschutzrechtlich einfacher. |
| 7 | **Stil-Test mit 30 Bildern** | Die Bilder brauchen Nutzungsrechte. Fremde Fotos aus dem Internet dürfen wir nicht einfach verwenden. | Eigene Fotos machen oder Bilder mit freier Lizenz (z. B. Unsplash) nutzen und Quelle notieren. Jedes Bild bekommt 1–2 Stil-Etiketten. Das Ergebnis wird per Regel berechnet, das kostet keine KI. |
| 8 | **KI-Daten** | Fotos werden zur Analyse an den KI-Anbieter geschickt (Mistral: Frankreich; im kostenlosen Plan dürfen die Daten zum Training genutzt werden. Bei Anthropic oder Gemini: USA). | In der Datenschutzerklärung nennen, Einwilligung beim Registrieren. Fotos zeigen nur Kleidung, keine Personen (Hinweis in der App). |
| 9 | **Claude-Abo ≠ API** | Ein Claude-Abo auf claude.ai (zum Chatten oder Entwickeln) ist etwas anderes als die API, die unsere App nutzt. Beides wird getrennt bezahlt. | Das 20–25-€-Budget gilt in diesem Plan nur für die API der App. Falls ihr zusätzlich ein Claude-Abo zum Entwickeln nutzt, kommt das obendrauf. |
| 10 | **„Teil austauschen“** | Würde man dafür jedes Mal die KI fragen, steigen die Kosten. | Austausch per Regel: Die App zeigt passende Teile derselben Kategorie, die zu Wetter und Anlass passen. Keine KI nötig. |

### Laufende Kosten im Überblick

| Dienst | Plan | Kosten im MVP | Wann es teurer wird |
| --- | --- | --- | --- |
| GitHub | Free | 0 € | nicht absehbar |
| Vercel | Hobby | 0 € | bei kommerzieller Nutzung oder echtem Team: 20 $/Person/Monat |
| Supabase | Free (500 MB Datenbank, 1 GB Fotos, 50.000 Nutzer/Monat) | 0 € | ab ca. 1 GB Fotos: Pro-Plan 25 $/Monat |
| Open-Meteo | kostenlos | 0 € | bei kommerzieller Nutzung |
| E-Mail-Versand (z. B. Brevo) | Free | 0 € | nicht im Test |
| Anthropic | Prepaid | ca. 5–15 € pro Monat im Test (siehe Abschnitt 8) | mit mehr Nutzerinnen |
| Domain (optional) | – | ca. 1–15 €/Jahr | nur wenn ihr eine eigene Adresse wollt |

Speicher-Rechnung: Ein auf 1200 px verkleinertes Foto hat ca. 150–250 KB. 10 Personen × 40 Teile = 400 Fotos ≈ 100 MB. Das passt locker in 1 GB.

---

## 5. Entwicklungsphasen mit Aufgaben und Meilensteinen

Jede Phase endet mit etwas, das ihr im Browser ausprobieren könnt. Jede Phase bekommt einen eigenen Pull Request. Ihr schaut ihn an (Vercel erstellt dazu automatisch eine Vorschau-Adresse) und gebt frei, bevor die nächste Phase startet.

### Phase 0 – Einrichtung

| Aufgaben | Wer |
| --- | --- |
| Team-E-Mail, Passwort-Manager, Zwei-Faktor-Anmeldung | Team |
| Konten bei Supabase, Vercel und Anthropic anlegen (siehe Abschnitt 3) | Team |
| Next.js-Projekt mit TypeScript und Tailwind im Repository anlegen, `.env.example`, `README` | Claude |
| Repository in Vercel importieren, Umgebungsvariablen eintragen | Team nach Anleitung |
| Verbindung zu Supabase testen (eine Testseite) | Claude |

**Meilenstein M0:** Unter eurer Vercel-Adresse steht „Hallo Kleiderschrank“, und sie aktualisiert sich bei jeder Übernahme auf GitHub von selbst.

### Phase 1 – Design-System und Klick-Entwürfe

| Aufgaben | Wer |
| --- | --- |
| Farben, Schriften (Fraunces, Inter), Bausteine (Kachel, Chip, Knopf, Navigationsleiste) | Claude |
| Seiten Schrank, Teil prüfen, Outfit-Generator und Vorschläge (als Feed untereinander) mit Beispieldaten | Claude |
| Look am Handy beurteilen, Feedback geben | Team |

**Meilenstein M1:** Ihr könnt durch die App klicken und den Look beurteilen, noch ohne echte Funktionen.

### Phase 2 – Konto und Datenbank

| Aufgaben | Wer |
| --- | --- |
| Registrierung, Anmelden, Abmelden, Passwort vergessen | Claude |
| Tabellen `profiles`, `clothing_items`, `outfits`, `outfit_items`, `ai_usage` mit Zugriffsregeln | Claude schreibt, Team führt aus |
| Foto-Speicher mit getrennten Ordnern pro Person | Claude |
| Eigenen E-Mail-Versand (SMTP) in Supabase eintragen | Team nach Anleitung |
| Mit zwei Test-Konten prüfen, dass niemand den Schrank der anderen sieht | Team |

**Meilenstein M2:** Jede Person hat ein eigenes, geschütztes Konto. Bestätigungs-Mails kommen auch bei Nicht-Teammitgliedern an.

### Phase 3 – Foto-Upload, KI-Erkennung und 20-Foto-Test

| Aufgaben | Wer |
| --- | --- |
| Kamera oder Galerie, Foto im Handy auf ca. 1200 px verkleinern, hochladen | Claude |
| KI-Schicht `lib/ai/` mit Anbieter Anthropic (austauschbar) | Claude |
| Prüf-Formular mit vorausgefüllten Werten und Hinweis „Bitte gegenchecken“, Anlass wählt die Person selbst | Claude |
| Optionaler Barcode/QR-Scan vom Etikett, Nummer wird am Teil gespeichert (Feld `barcode`) | Claude |
| Scan an echten Etiketten auf iPhone und Android testen | Team |
| Jeden KI-Aufruf mit Tokens und Kosten in `ai_usage` speichern | Claude |
| Tageslimit pro Person (z. B. 40 Fotos) | Claude |
| Test-Skript, das dieselben 20 Fotos mit mehreren Modellen auswertet und eine Tabelle erstellt | Claude |
| **20 echte Fotos machen** (siehe Abschnitt 7) und die richtigen Angaben in eine Tabelle eintragen | Team |
| Ergebnisse besprechen und Modell festlegen | Team mit Empfehlung von Claude |

**Meilenstein M3:** Ein Foto wird zum fertig beschrifteten Kleidungsstück. Der 20-Foto-Test ist ausgewertet, das Modell steht fest, und die Kosten pro Foto sind gemessen.

### Phase 4 – Kleiderschrank und Filter

| Aufgaben | Wer |
| --- | --- |
| Raster mit echten Daten, Kategorie-Reiter, Fortschritt „5 Oberteile · 5 Unterteile · 2 Schuhe“ | Claude |
| Filter (Kategorie, Farbe, Anlass, Stil, Wetter, Lieblingsteile) | Claude |
| Detailseite, Bearbeiten, Löschen | Claude |
| Hintergrundfarbe des Schranks aus ca. 6 vorgegebenen Farben wählen | Claude |
| Eigenen Schrank füllen und testen | Team |

**Meilenstein M4:** Der digitale Kleiderschrank ist vollständig nutzbar.

### Phase 5 – Onboarding und Profil

| Aufgaben | Wer |
| --- | --- |
| **30 Stil-Bilder** besorgen (eigene oder frei lizenziert) und je 1–2 Stile zuordnen | Team |
| Stil-Test zum Wischen, Auswertung per Regel | Claude |
| Farben, No-Gos, Kleidungswünsche (neutral formuliert), Anlässe, Wohnort | Claude |
| Profilseite, Konto und alle Daten löschen | Claude |

**Meilenstein M5:** Die App kennt Stil, Farben, Wünsche und Wohnort der Person.

### Phase 6 – Wetter und Outfit-Generator

| Aufgaben | Wer |
| --- | --- |
| Wetter von Open-Meteo laden, manuell änderbar | Claude |
| Anlass und Stil wählen | Claude |
| Vorfiltern per Regel, Kombinieren per KI (nur Text, keine Fotos), Prüfen per Regel | Claude |
| 3 Vorschläge als Feed untereinander mit Begründung | Claude |
| Tageslimit pro Person (z. B. 15 Anfragen) | Claude |
| Vorschläge bewerten: Würdet ihr das anziehen? | Team |

**Meilenstein M6:** „Uni, 15 °C, Casual“ ergibt 3 echte, tragbare Outfits.

### Phase 7 – Austauschen, Speichern, Favoriten

| Aufgaben | Wer |
| --- | --- |
| Teil im Vorschlag tauschen (per Regel, ohne KI) | Claude |
| Outfit speichern, Herz, Seite „Gespeichert“ mit Reitern „Alle“ und „Favoriten“ | Claude |

**Meilenstein M7:** Das MVP ist funktional komplett.

### Phase 8 – Feinschliff, Recht und Freundeskreis-Test

| Aufgaben | Wer |
| --- | --- |
| Ladeanimationen, leere Zustände, Fehlermeldungen | Claude |
| Homescreen-Installation (PWA), App-Icon mit endgültigem Namen | Claude (Icon-Idee: Team) |
| Datenschutzhinweis und Einwilligung für den Freundeskreis-Test | Claude entwirft, Team prüft |
| Datenschutzerklärung und Impressum für den öffentlichen Start | Team (mit Generator oder Beratung), Claude baut die Seiten ein |
| Testpersonen einladen, Feedback-Fragebogen | Team |
| Optional: Hintergrund-Freistellung (Feld `image_cutout_path`) | Claude, nur wenn Zeit und Budget bleiben |

**Meilenstein M8:** Eine Version, die ihr guten Gewissens 5–10 Freundinnen und Freunden zeigen könnt. Für einen öffentlichen Start fehlen dann nur noch Datenschutzerklärung und Impressum in finaler Form.

---

## 6. Aufgabenteilung: Team und Claude

**Was nur ihr machen könnt** (weil es Konten, Geld, Entscheidungen oder echte Menschen betrifft):

- Konten anlegen, Passwörter verwalten, Guthaben kaufen, API-Schlüssel erzeugen und in Vercel eintragen.
- Datenbank-Dateien in Supabase ausführen (Claude erklärt jeden Schritt).
- Pull Requests ansehen, auf der Vorschau-Adresse testen und übernehmen.
- 20 Testfotos und 30 Stil-Bilder besorgen.
- Entscheidungen treffen: Modell, Name, offene Fragen.
- Testpersonen einladen und befragen.
- Datenschutzerklärung und Impressum verantworten.

**Was Claude übernimmt:**

- Den gesamten Code schreiben, Phase für Phase, jeweils als Pull Request mit Erklärung.
- Datenbank-Struktur und Zugriffsregeln als Dateien schreiben.
- KI-Prompts entwickeln und die Testauswertung vorbereiten.
- Schritt-für-Schritt-Anleitungen für jede Einrichtung schreiben.
- Kosten schätzen und messen, Entwürfe für Datenschutztexte liefern (keine Rechtsberatung).

**Wichtig:** Schlüssel und Passwörter gebt ihr Claude nie im Chat. Sie gehören nur in Vercel und in eure lokale `.env.local`.

---

## 7. Tests und ihre Voraussetzungen

| Test | Phase | Voraussetzungen | Woran wir Erfolg messen |
| --- | --- | --- | --- |
| Rechte-Test | 2 | Zwei Test-Konten | Konto A sieht keinen einzigen Eintrag von Konto B |
| **20-Foto-Test der KI** | 3 | Phase 2 fertig, Guthaben bei Anthropic, 20 Fotos, Tabelle mit den richtigen Angaben | Kategorie ≥ 95 % richtig, Farbe ≥ 85 %, Muster ≥ 85 %, Antwort unter 6 Sekunden, Kosten pro Foto gemessen |
| Schrank-Test | 4 | Mindestens 12 eigene Teile pro Teammitglied | Alles findet sich über die Filter, Bearbeiten und Löschen funktionieren |
| Outfit-Test | 6 | Volle Schränke im Team (je 5/5/2 oder mehr) | Mindestens 2 von 3 Vorschlägen würdet ihr anziehen, kein erfundenes Teil |
| Freundeskreis-Test | 8 | Datenschutzhinweis, eigener E-Mail-Versand, Limits aktiv, Feedback-Fragebogen | Jede Testperson erfasst 5/5/2 Teile und findet ein tragbares Outfit |

### So machen wir die 20 Testfotos

- **Auswahl:** 5 Oberteile, 5 Unterteile (Hosen, Röcke), 3 Paar Schuhe, 2 Jacken, 2 Kleider, 3 Accessoires oder Taschen. Darunter einfarbige, gestreifte, karierte und gemusterte Teile sowie helle und dunkle Kleidung.
- **Foto:** Teil vollständig im Bild, flach hingelegt oder auf einem Bügel, vor einer hellen Wand oder einem hellen Laken, Tageslicht von vorne, kein Blitz.
- **Vorher notieren:** In einer Tabelle für jedes Foto die richtigen Angaben (Kategorie, Farbe, Muster, Material). Damit vergleichen wir die Antworten der KI.
- **Modelle im Vergleich:** Claude Haiku 5.5 (sehr günstig), Claude Sonnet 5.5 (Mittelklasse), Claude Opus 5.5 (stärkstes Standardmodell). Wir nehmen das günstigste Modell, das die Erfolgskriterien erfüllt.
- **Kosten des Tests:** alle drei Modelle zusammen unter 1 €.

---

## 8. KI-Budget und Kostenkontrolle

### Preise (Stand Dezember 2026, Anthropic, pro 1 Million Tokens)

| Modell | Eingabe | Ausgabe |
| --- | --- | --- |
| Claude Haiku 5.5 | 0,10 $ | 0,50 $ |
| Claude Sonnet 5.5 | 2 $ | 10 $ |
| Claude Opus 5.5 | 4 $ | 20 $ |

Ein Token ist ungefähr ein Wortteil. Ein verkleinertes Foto (ca. 900 × 1200 px) entspricht ungefähr 1.500 Tokens. Preise in Dollar, ohne Mehrwertsteuer.

### Geschätzte Kosten pro Aktion

| Aktion | Haiku 5.5 | Sonnet 5.5 | Opus 5.5 |
| --- | --- | --- | --- |
| 1 Foto analysieren (ca. 2.500 Tokens rein, ca. 1.000 raus) | < 0,1 Cent | ca. 1,5 Cent | ca. 3 Cent |
| 1 Outfit-Anfrage mit 3 Vorschlägen (ca. 5.000 rein, ca. 1.500 raus) | ca. 0,1 Cent | ca. 2,5 Cent | ca. 5 Cent |
| Stil-Test, Teil austauschen, Filter, Wetter | 0 (keine KI) | 0 | 0 |

### Szenario: Freundeskreis-Test mit 10 Personen in einem Monat

Annahme: Jede Person lädt 40 Teile hoch (400 Fotos) und fragt 16-mal nach Outfits (160 Anfragen), dazu 20 % Puffer für eure Tests beim Entwickeln.

| Modell | Kosten pro Monat (ca.) | Passt ins Budget? |
| --- | --- | --- |
| Haiku 5.5 | ca. 1 $ | ja, sehr deutlich |
| Sonnet 5.5 | ca. 12 $ | ja |
| Opus 5.5 | ca. 24 $ | knapp, nur mit Limits |

**Einschätzung:** Das Budget von 20–25 € ist für die Testphase realistisch. Der teuerste Monat ist der erste, weil alle ihren Schrank auf einmal fotografieren. Danach fallen fast nur noch Outfit-Anfragen an. Die Zahlen sind Schätzungen. Nach dem 20-Foto-Test kennen wir die echten Kosten pro Foto und rechnen neu.

### So verhindern wir unerwartete Kosten

1. **Prepaid-Guthaben ohne Auto-Reload (die wichtigste Bremse).** Anthropic rechnet über vorher gekauftes Guthaben ab. Ist es aufgebraucht, antwortet die KI nicht mehr, es entstehen aber keine weiteren Kosten. Startet mit 10 $ und ladet nur bewusst nach. Auto-Reload bleibt aus.
2. **Zwei getrennte Schlüssel** für Entwicklung und App. So seht ihr in der Console, woher die Kosten kommen, und könnt einen Schlüssel sofort sperren, falls er doch einmal in falsche Hände gerät.
3. **Limits in der App:** maximal 40 Foto-Analysen und 15 Outfit-Anfragen pro Person und Tag. Nur angemeldete Personen dürfen die KI nutzen.
4. **Eigenes Kostenprotokoll:** Jeder KI-Aufruf wird mit Tokens und geschätzten Kosten in der Tabelle `ai_usage` gespeichert. Eine einfache Übersicht zeigt euch die Summe des Monats.
5. **Sparsam bauen:** Fotos verkleinern, für Outfits nur Text statt Fotos schicken, Teil austauschen und Stil-Test ohne KI, Antwortlänge begrenzen.
6. **Wöchentlicher Blick** in die Console (Usage) während des Freundeskreis-Tests.

---

## 9. Datenschutz und Recht

| Wann | Was |
| --- | --- |
| Ab Phase 2 | Supabase in der Region Frankfurt, Vercel-Funktionen in Frankfurt, Fotos nur im eigenen Ordner, Konto-Löschung löscht alle Daten und Fotos. |
| Ab Phase 3 | Hinweis in der App: „Bitte nur Kleidung fotografieren, keine Personen.“ |
| Phase 8, vor dem Freundeskreis-Test | Kurzer Datenschutzhinweis mit Einwilligung beim Registrieren: welche Daten, wofür, dass Fotos zur Analyse an Anthropic (USA) gehen, wie man alles löscht. |
| Vor dem öffentlichen Start | Vollständige Datenschutzerklärung (nennt Supabase, Vercel, Anthropic, E-Mail-Dienst, Open-Meteo) und Impressum. Beides als eigene Seiten, von überall erreichbar. Empfehlung: einen seriösen Generator nutzen und bei Unsicherheit die Rechtsberatung der Hochschule fragen. |

Keine Abfrage von Religion oder anderen besonders geschützten Daten (siehe Abschnitt 4, Punkt 6).

---

## 10. Offene Fragen

| # | Frage | Empfehlung |
| --- | --- | --- |
| 1 | Wofür nutzen wir die gescannte Nummer nach dem MVP? | Prüfen, ob es eine bezahlbare Produktdatenbank gibt, die aus der Nummer Marke und Artikel liefert. |
| 2 | Onboarding: „Kopftuch/Religion“ durch neutrale Kleidungswünsche ersetzen? | Ja (DSGVO Art. 9). |
| 3 | Welches Claude-Modell nutzen wir? | Entscheidung nach dem 20-Foto-Test. Vermutung: Sonnet 5.5 für Fotos, für Outfits vielleicht schon Haiku 5.5. |
| 4 | Woher kommen die 30 Stil-Bilder? | Eigene Fotos oder Unsplash mit notierter Quelle. |
| 5 | Endgültiger App-Name? | Bis Phase 8 festlegen, vorher Marke, Domain und App-Store-Namen prüfen. Vorschläge: Ankleide, Fundus, Leinen, Kapsel, Lookbuch, Faltwerk, Garda, Kleiderei. |
| 6 | Eigene Domain (z. B. `name.app` oder `.de`)? | Erst nach der Namenswahl, für den Test reicht die kostenlose Vercel-Adresse. |
| 7 | Filter-Chip-Farbe: im Plan steht einmal „Salbei hell“, im Farbkonzept gibt es nur „Vintage Pink“. | Vintage Pink (#EAD2D7), passend zum Farbkonzept. |

---

## 11. Spätere Erweiterungen

In grober Reihenfolge nach Nutzen:

1. Hintergrund-Freistellung (optional schon in Phase 8)
2. Daumen hoch / runter, die KI lernt den persönlichen Geschmack
3. Outfit selbst zusammenstellen
4. Wochenplan mit Wettervorhersage und Outfits für jeden Tag
5. Outfit-Kalender und Tragehistorie („zuletzt getragen“), Statistik
6. Packliste für Reisen
7. Mehrere Teile auf einem Foto erkennen
8. Freitextsuche („blaue Jeans“)
9. Login mit Google oder Apple, Dunkelmodus, Englisch
10. Produktdaten automatisch aus dem gescannten Barcode laden, falls sich eine Produktdatenbank findet
11. Outfits teilen, Freunde
12. Native App in App Store und Play Store (gleiche Datenbank, gleiche KI-Logik)
