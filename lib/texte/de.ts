// Alle sichtbaren Texte und Auswahllisten der App an einer Stelle.
// Für eine spätere englische Version kommt eine Datei en.ts mit denselben Schlüsseln dazu.

export const KATEGORIEN = {
  oberteile: "Oberteile",
  blusen: "Blusen",
  hosen: "Hosen",
  roecke: "Röcke",
  kleider: "Kleider",
  blazer: "Blazer",
  jacken_maentel: "Jacken & Mäntel",
  schuhe: "Schuhe",
  taschen: "Taschen",
  accessoires: "Accessoires",
} as const;
export type Kategorie = keyof typeof KATEGORIEN;

export const MUSTER = {
  uni: "Uni",
  gestreift: "Gestreift",
  kariert: "Kariert",
  geblumt: "Geblümt",
  gepunktet: "Gepunktet",
  gemustert: "Gemustert",
} as const;
export type Muster = keyof typeof MUSTER;

export const STILE = {
  casual: "Casual",
  minimalistisch: "Minimalistisch",
  elegant: "Elegant",
  sportlich: "Sportlich",
  streetwear: "Streetwear",
  boho: "Boho",
  klassisch: "Klassisch",
  vintage: "Vintage",
  smart_casual: "Smart Casual",
  business: "Business",
  preppy: "Preppy",
  athleisure: "Athleisure",
  grunge: "Grunge / Edgy",
  romantisch: "Romantic / Feminine",
  y2k: "Y2K",
} as const;
export type Stil = keyof typeof STILE;

/** Auswahl "Keine bestimmte Stilrichtung" bei der Outfit-Erstellung (kein Stil im Sinne von STILE). */
export const KEIN_STIL = "keiner";
export const KEIN_STIL_LABEL = "Keine bestimmte Stilrichtung";

export const ANLAESSE = {
  alltag: "Alltag",
  uni: "Uni",
  arbeit: "Arbeit",
  freizeit: "Freizeit",
  sport: "Sport",
  ausgehen: "Ausgehen",
  party: "Party",
  date: "Date",
  festlich: "Festlich",
} as const;
export type Anlass = keyof typeof ANLAESSE;

export const PASSFORMEN = {
  eng: "Eng",
  normal: "Normal",
  locker: "Locker",
  oversized: "Oversized",
} as const;
export type Passform = keyof typeof PASSFORMEN;

export const LAENGEN = {
  kurz: "Kurz",
  mittel: "Mittel",
  lang: "Lang",
} as const;
export type Laenge = keyof typeof LAENGEN;

/** Was "kurz / mittel / lang" je Kategorie bedeutet (für Formular und KI). Fehlt eine Kategorie, gibt es keine Länge. */
export const LAENGEN_JE_KATEGORIE: Partial<Record<Kategorie, Record<Laenge, string>>> = {
  oberteile: { kurz: "Kurz (cropped)", mittel: "Hüftlang", lang: "Lang (über die Hüfte)" },
  blusen: { kurz: "Kurz (cropped)", mittel: "Hüftlang", lang: "Lang (über die Hüfte)" },
  hosen: { kurz: "Kurz (Shorts)", mittel: "7/8", lang: "Lang" },
  roecke: { kurz: "Mini", mittel: "Midi", lang: "Maxi" },
  kleider: { kurz: "Mini", mittel: "Midi", lang: "Maxi" },
  blazer: { kurz: "Kurz (bis Taille)", mittel: "Hüftlang", lang: "Lang (über die Hüfte)" },
  jacken_maentel: { kurz: "Kurz (bis Taille)", mittel: "Hüftlang", lang: "Lang (Oberschenkel oder länger)" },
};

/** Kategorien, bei denen eine Passform Sinn ergibt */
export const MIT_PASSFORM: Kategorie[] = ["oberteile", "blusen", "hosen", "roecke", "kleider", "blazer", "jacken_maentel"];

export const JAHRESZEITEN = {
  fruehling: "Frühling",
  sommer: "Sommer",
  herbst: "Herbst",
  winter: "Winter",
} as const;
export type Jahreszeit = keyof typeof JAHRESZEITEN;

// Farbnamen mit Farbwert für die Farbpunkte in der App
export const FARBEN: Record<string, { label: string; hex: string }> = {
  schwarz: { label: "Schwarz", hex: "#1F1F1F" },
  weiss: { label: "Weiß", hex: "#FFFFFF" },
  creme: { label: "Creme", hex: "#F3EAD7" },
  beige: { label: "Beige", hex: "#D9C3A5" },
  braun: { label: "Braun", hex: "#7A5232" },
  grau: { label: "Grau", hex: "#9A9A9A" },
  hellblau: { label: "Hellblau", hex: "#A9C8E8" },
  blau: { label: "Blau", hex: "#2F5DA8" },
  dunkelblau: { label: "Dunkelblau", hex: "#1D2B4F" },
  gruen: { label: "Grün", hex: "#4E8A57" },
  oliv: { label: "Oliv", hex: "#6B6B3A" },
  gelb: { label: "Gelb", hex: "#EBC94B" },
  orange: { label: "Orange", hex: "#E58A3A" },
  rot: { label: "Rot", hex: "#B83A3A" },
  bordeaux: { label: "Bordeaux", hex: "#6E1F2E" },
  rosa: { label: "Rosa", hex: "#EDB8C4" },
  lila: { label: "Lila", hex: "#7D5BA6" },
  silber: { label: "Silber", hex: "#C9CCD1" },
  gold: { label: "Gold", hex: "#C9A54A" },
  // Trendfarben
  buttergelb: { label: "Butter Yellow", hex: "#F6E3A1" },
  senf: { label: "Senf", hex: "#C99A2E" },
  apricot: { label: "Apricot", hex: "#F4B98C" },
  koralle: { label: "Koralle", hex: "#EE7F6A" },
  terrakotta: { label: "Terrakotta", hex: "#B5654A" },
  kirschrot: { label: "Kirschrot", hex: "#8E1B2B" },
  pink: { label: "Pink", hex: "#E0528A" },
  puder: { label: "Puderrosa", hex: "#EAD2D7" },
  flieder: { label: "Flieder", hex: "#C8A2C8" },
  lavendel: { label: "Lavendel", hex: "#B9A7D6" },
  babyblau: { label: "Babyblau", hex: "#C4DBF0" },
  tuerkis: { label: "Türkis", hex: "#3FB8AF" },
  petrol: { label: "Petrol", hex: "#1F5E66" },
  mint: { label: "Mint", hex: "#A8DCC4" },
  salbei: { label: "Salbei", hex: "#A3B18A" },
  pistazie: { label: "Pistazie", hex: "#C5D89D" },
  khaki: { label: "Khaki", hex: "#B5A77A" },
  camel: { label: "Camel", hex: "#C19A6B" },
  schoko: { label: "Schokobraun", hex: "#4B2E22" },
  bunt: { label: "Bunt", hex: "conic-gradient(#e66,#ec6,#6c6,#6ae,#a6e,#e66)" },
};

// Neutrale Kleidungswünsche statt Fragen nach Religion (DSGVO Art. 9)
export const KLEIDUNGSWUENSCHE = {
  bedeckte_schultern: "Bedeckte Schultern",
  lange_aermel: "Lange Ärmel",
  lange_roecke: "Lange Röcke oder Hosen",
  kopfbedeckung: "Kopfbedeckung passend kombinieren",
  keine_tiefen_ausschnitte: "Keine tiefen Ausschnitte",
} as const;

// Hintergründe für den eigenen Kleiderschrank
export const SCHRANK_HINTERGRUENDE: Record<string, { label: string; farbe: string }> = {
  leinen: { label: "Leinen", farbe: "#F7F4EF" },
  weiss: { label: "Weiß", farbe: "#FFFFFF" },
  rose: { label: "Rosé", farbe: "#F4E6E9" },
  salbei: { label: "Salbei", farbe: "#E5EBE1" },
  sand: { label: "Sand", farbe: "#EDE4D6" },
  nebel: { label: "Nebelblau", farbe: "#E3E8EE" },
};

// Wärme eines Teils (1–5), Pflichtangabe beim Hinzufügen
export const WAERME = {
  "1": "Sehr luftig",
  "2": "Luftig",
  "3": "Mittel",
  "4": "Warm",
  "5": "Sehr warm",
} as const;

export const T = {
  appName: "smartrobe",
  claim: "style more own less",
  untertitel:
    "Fotografiere deine Kleidung, die KI sortiert sie ein und schlägt dir Outfits aus deinen eigenen Sachen vor.",
  losGehts: "Konto erstellen",
  habeKonto: "Ich habe schon ein Konto",
  start: {
    neuHier: "Neu hier? Leg zuerst dein Konto an.",
    oder: "oder anmelden",
  },

  erlaubnis: {
    kameraTitel: "Kamera und Fotos",
    kamera: "möchte auf deine Kamera und deine Fotos zugreifen, damit du Kleidungsstücke fotografieren oder aus deiner Galerie hochladen kannst. Deine Fotos werden nur für deinen Kleiderschrank verwendet.",
    standortTitel: "Standort",
    standort: "möchte deinen Standort verwenden, um dir das passende Wetter für deine Outfits anzuzeigen. Dein Standort wird nur dafür gespeichert.",
    erlauben: "Erlauben",
    nichtJetzt: "Nicht jetzt",
    selbstEingeben: "Lieber selbst eingeben",
    standortFehler: "Dein Standort konnte nicht ermittelt werden. Bitte gib deinen Ort unten ein.",
    meinStandort: "Mein Standort",
  },

  nav: {
    schrank: "Schrank",
    outfit: "Outfit",
    hinzufuegen: "Hinzufügen",
    gespeichert: "Gespeichert",
    profil: "Profil",
  },

  demo: {
    banner: "Demo-Modus: Daten bleiben nur in diesem Browser, die KI antwortet mit Beispielwerten.",
  },

  auth: {
    registrieren: "Konto erstellen",
    anmelden: "Anmelden",
    abmelden: "Abmelden",
    email: "E-Mail",
    passwort: "Passwort",
    passwortNeu: "Neues Passwort",
    passwortHinweis: "Mindestens 8 Zeichen",
    name: "Wie sollen wir dich nennen?",
    passwortVergessen: "Passwort vergessen?",
    linkSenden: "Link zum Zurücksetzen senden",
    linkGesendet: "Falls ein Konto mit dieser E-Mail existiert, ist ein Link unterwegs. Schau in dein Postfach.",
    bestaetigen:
      "Fast geschafft! Wir haben dir eine E-Mail geschickt. Klicke auf den Link darin, um dein Konto zu bestätigen.",
    passwortGespeichert: "Dein neues Passwort ist gespeichert.",
    einwilligung:
      "Ich habe den Datenschutzhinweis gelesen und bin einverstanden, dass meine Kleidungsfotos zur Erkennung an einen KI-Dienst geschickt werden.",
    fehler: "Das hat nicht geklappt. Bitte prüfe E-Mail und Passwort.",
  },

  schrank: {
    titel: "Mein Schrank",
    alle: "Alle",
    leer: "Dein Schrank ist noch leer. Füge mindestens 5 Oberteile, 5 Unterteile und 2 Paar Schuhe hinzu, dann kann ich dir Outfits vorschlagen.",
    ersteTeil: "Erstes Teil hinzufügen",
    fortschritt: "Bis zum ersten Outfit",
    bereit: "Dein erster Look wartet",
    bereitText: "Du hast genug Oberteile, Unterteile und Schuhe hochgeladen. Jetzt kann ich dir Outfits vorschlagen.",
    bereitKnopf: "Zum ersten Look",
    weitereTeile: "Erst weitere Teile hochladen",
    filter: "Filter",
    filterZuruecksetzen: "Zurücksetzen",
    filterAnwenden: "Anzeigen",
    keineTreffer: "Keine Teile passen zu diesen Filtern.",
    hintergrund: "Hintergrund",
  },

  teil: {
    bearbeiten: "Bearbeiten",
    loeschen: "Löschen",
    loeschenFrage: "Dieses Teil wirklich löschen? Es verschwindet auch aus gespeicherten Outfits.",
    speichern: "Speichern",
    abbrechen: "Abbrechen",
    favorit: "Lieblingsteil",
    inOutfit: "In Outfits verwenden",
    beschreibungTipp: "Je genauer die Beschreibung, desto besser passen deine Outfits.",
    kategoriePasstNicht: "Name und Kategorie passen nicht zusammen.",
    beschreibungErkennen: "Beschreibung von der KI erkennen lassen",
    beschreibungNeu: "Beschreibung neu erkennen lassen",
    beschreibungLaeuft: "Die KI sieht sich das Foto an …",
    beschreibungHinweis: "Zählt wie ein neues Foto für dein Tageslimit.",
    beschreibungFehler: "Die Beschreibung konnte gerade nicht erkannt werden. Versuch es später noch einmal.",
    beschreibungLimit: "Für heute ist das Foto-Limit erreicht. Morgen geht es wieder.",
  },

  hinzufuegen: {
    titel: "Teil hinzufügen",
    kamera: "Foto aufnehmen",
    galerie: "Aus Galerie wählen",
    freistellen: "Hintergrund wird entfernt …",
    freistellenErstes: "Beim ersten Mal lädt dein Handy dafür einmalig ein kleines Programm (ca. 20 MB).",
    freigestellt: "Hintergrund entfernt",
    originalNutzen: "Original verwenden",
    freigestelltNutzen: "Freigestellt verwenden",
    nachbessern: "Ausschnitt nachbessern",
    selbstAusschneiden: "Hintergrund selbst entfernen",
    freistellenFehler: "Der Hintergrund konnte nicht automatisch entfernt werden.",
    pflicht: "Bitte fülle alle Pflichtfelder (*) aus: Kategorie, mindestens eine Farbe und Wärme.",
    tipps: "Tipps für gute Fotos",
    tippListe: [
      "Ein Teil pro Foto, vollständig im Bild",
      "Heller, ruhiger Hintergrund (Wand oder Laken)",
      "Tageslicht von vorne, kein Blitz",
      "Bitte nur Kleidung fotografieren, keine Personen",
    ],
    analysiert: "Ich schaue mir dein Teil an …",
    pruefen: "Teil prüfen",
    gegenchecken: "Bitte kurz gegenchecken: Die KI kann sich irren, vor allem bei Material und Jahreszeit.",
    rueckfrage: "Ich bin mir nicht sicher. Was ist das für ein Teil?",
    rueckfrageAndere: "Etwas anderes",
    unsicher: "Ich bin mir bei diesem Teil nicht sicher. Bitte prüfe Kategorie, Name und Beschreibung.",
    gespeichert: "Gespeichert! Noch ein Teil?",
    nochEins: "Noch ein Teil",
    zumSchrank: "Zum Schrank",
    fehlerKi: "Die KI konnte das Foto gerade nicht auswerten. Du kannst die Angaben selbst ausfüllen.",
    ohneKi: "Die automatische Erkennung ist gerade ausgeschaltet. Bitte fülle die Angaben selbst aus.",
    limit: "Für heute ist das Foto-Limit erreicht. Du kannst die Angaben selbst ausfüllen oder morgen weitermachen.",
  },

  ausschnitt: {
    titel: "Ausschnitt nachbessern",
    hinweis: "Male mit dem Finger über das Foto. Rosa Stellen sind entfernt. Mit zwei Fingern zoomst du.",
    entfernen: "Entfernen",
    zurueckholen: "Zurückholen",
    pinsel: "Pinselgröße",
    rueckgaengig: "Rückgängig",
    zuruecksetzen: "Von vorn",
    uebernehmen: "Übernehmen",
    leer: "Es ist fast nichts mehr vom Teil übrig. Hole erst etwas zurück.",
  },

  outfit: {
    titel: "Outfit für heute",
    anlass: "Anlass",
    stil: "Stil",
    wetter: "Wetter",
    vorschlagen: "Outfits vorschlagen",
    laedt: "Ich stelle Outfits für dich zusammen …",
    neu: "Neu generieren",
    zuWenig: "Für Outfit-Vorschläge brauche ich mindestens 5 Oberteile, 5 Unterteile und 2 Paar Schuhe (oder Kleider statt Ober- und Unterteil).",
    austauschen: "Teil austauschen",
    keineAlternative: "Keine passende Alternative im Schrank.",
    speichern: "Speichern",
    gespeichert: "Gespeichert",
    wieFindest: "Wie findest du das Outfit?",
    danke: "Danke! Das merke ich mir für die nächsten Vorschläge.",
    gefaellt: "Gefällt mir",
    gefaelltNicht: "Gefällt mir nicht",
    heuteGetragen: "Heute getragen",
    getragen: "Heute getragen",
    wiederholt: "Mit deinen Teilen gibt es gerade kaum neue Kombinationen. Ein paar Vorschläge kennst du schon. Neue Teile bringen mehr Abwechslung.",
    ortWaehlen: "Ort ändern",
    manuell: "Wetter selbst einstellen",
  },

  gespeichert: {
    geplant: "Geplant",
    geplantLeer: "Noch nichts geplant. Wähle bei einem Outfit unter „Planen für“ einen Tag aus.",
    planen: "Planen für",
    titel: "Gespeichert",
    alle: "Alle",
    favoriten: "Favoriten",
    leer: "Noch keine gespeicherten Outfits. Tippe bei einem Vorschlag auf das Herz.",
    notiz: "Notiz",
    notizPlatzhalter: "z. B. für Freitag, Geburtstag von Lena …",
    notizGespeichert: "Notiz gespeichert",
    notizFehler: "Die Notiz konnte nicht gespeichert werden.",
  },

  statistik: {
    titel: "Statistik",
    link: "Statistik: Was trage ich, was nie?",
    teile: "Teile im Schrank",
    anteil: "in den letzten 30 Tagen getragen",
    erklaerung: "Gezählt wird, wenn du bei einem Outfit auf „Heute getragen“ tippst.",
    jeKategorie: "Teile pro Kategorie",
    oft: "Am häufigsten getragen",
    nie: "Noch nie getragen",
    nieHinweis: "Vielleicht Zeit für ein neues Outfit damit, oder zum Verkaufen oder Spenden?",
    nieLeer: "Super, du hast jedes Teil schon mindestens einmal getragen.",
  },

  profil: {
    titel: "Profil",
    stile: "Meine Stile",
    farben: "Lieblingsfarben",
    noGoFarben: "Farben, die ich nicht trage",
    noGoTeile: "Was ich nicht trage",
    wuensche: "Kleidungswünsche",
    profilbild: "Profilbild ändern",
    profilbildFehler: "Das Profilbild konnte nicht gespeichert werden.",
    ort: "Wohnort fürs Wetter",
    kiVerbrauch: "KI-Nutzung heute",
    kontoLoeschen: "Konto und alle Daten löschen",
    kontoLoeschenFrage:
      "Wirklich alles löschen? Dein Konto, alle Fotos, Teile und Outfits werden endgültig entfernt.",
    stilTestWiederholen: "Stil-Test wiederholen",
  },

  onboarding: {
    introTitel: "Lass uns deinen digitalen Kleiderschrank einrichten",
    introText: "Damit wir dir Outfits vorschlagen können, die wirklich zu dir passen, lernen wir dich in vier kurzen Schritten kennen.",
    introSchritte: [
      "Wir zeigen dir ein paar Stile. Du wischst nach rechts, wenn sie dir gefallen.",
      "Du wählst deine Lieblingsfarben.",
      "Du sagst uns, was du gar nicht trägst.",
      "Du verrätst uns deinen Wohnort, damit die Outfits zum Wetter passen.",
    ],
    introDanach: "Danach fotografierst du deine Kleidung, und dein Schrank füllt sich.",
    starten: "Los geht’s",
    stilTitel: "Welche Stile gefallen dir?",
    stilHinweis: "Wische nach rechts, wenn dir ein Look gefällt, nach links, wenn nicht.",
    gefaellt: "Gefällt mir",
    gefaelltNicht: "Nicht meins",
    farbenTitel: "Welche Farben trägst du gern?",
    noGoTitel: "Was trägst du gar nicht?",
    noGoTeile: "Teile oder Schnitte",
    noGoTeilePlatzhalter: "z. B. Miniröcke, Crop Tops, Skinny Jeans …",
    wuenschePlatzhalter: "z. B. lange Ärmel, bedeckte Schultern, keine tiefen Ausschnitte …",
    ortTitel: "Wo wohnst du?",
    ortHinweis: "Nur für das Wetter. Du kannst den Ort jederzeit ändern.",
    weiter: "Weiter",
    zurueck: "Zurück",
    fertig: "Fertig",
    ergebnis: "Dein Stil",
  },

  allgemein: {
    laedt: "Lädt …",
    fehler: "Da ist etwas schiefgelaufen. Bitte versuche es noch einmal.",
    ladeFehler: "Deine Daten konnten nicht geladen werden. Bitte lade die Seite neu. Wenn es so bleibt, ist die Datenbank wahrscheinlich noch nicht vollständig eingerichtet.",
    datenschutz: "Datenschutz",
    impressum: "Impressum",
  },
};
