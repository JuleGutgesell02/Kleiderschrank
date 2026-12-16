// Alle sichtbaren Texte und Auswahllisten der App an einer Stelle.
// Für eine spätere englische Version kommt eine Datei en.ts mit denselben Schlüsseln dazu.

export const KATEGORIEN = {
  oberteile: "Oberteile",
  hosen: "Hosen",
  roecke: "Röcke",
  kleider: "Kleider",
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
} as const;
export type Stil = keyof typeof STILE;

export const ANLAESSE = {
  uni: "Uni",
  arbeit: "Arbeit",
  freizeit: "Freizeit",
  sport: "Sport",
  party: "Party",
  date: "Date",
} as const;
export type Anlass = keyof typeof ANLAESSE;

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

export const T = {
  appName: "Kleiderschrank",
  claim: "Dein Kleiderschrank. Digital.",
  untertitel:
    "Fotografiere deine Kleidung, die KI sortiert sie ein und schlägt dir Outfits aus deinen eigenen Sachen vor.",
  losGehts: "Los geht’s",
  habeKonto: "Ich habe schon ein Konto",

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
    bereit: "Dein erster Look wartet.",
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
  },

  hinzufuegen: {
    titel: "Teil hinzufügen",
    kamera: "Foto aufnehmen",
    galerie: "Aus Galerie wählen",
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
    anlassSelbst: "Wofür trägst du das? (wählst du selbst)",
    barcode: "Etikett scannen (optional)",
    barcodeHinweis: "Barcode oder QR-Code vom Etikett. Wird nur gespeichert, z. B. um doppelte Teile zu erkennen.",
    gespeichert: "Gespeichert! Noch ein Teil?",
    nochEins: "Noch ein Teil",
    zumSchrank: "Zum Schrank",
    fehlerKi: "Die KI konnte das Foto gerade nicht auswerten. Du kannst die Angaben selbst ausfüllen.",
    ohneKi: "Die automatische Erkennung ist gerade ausgeschaltet. Bitte fülle die Angaben selbst aus.",
    limit: "Für heute ist das Foto-Limit erreicht. Du kannst die Angaben selbst ausfüllen oder morgen weitermachen.",
    doppelt: "Achtung: Ein Teil mit diesem Code ist schon in deinem Schrank.",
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
    limit: "Für heute ist das Outfit-Limit erreicht. Die Vorschläge kommen jetzt aus festen Regeln statt von der KI.",
    ortWaehlen: "Ort ändern",
    manuell: "Wetter selbst einstellen",
  },

  gespeichert: {
    titel: "Gespeichert",
    alle: "Alle",
    favoriten: "Favoriten",
    leer: "Noch keine gespeicherten Outfits. Tippe bei einem Vorschlag auf das Herz.",
  },

  profil: {
    titel: "Profil",
    stile: "Meine Stile",
    farben: "Lieblingsfarben",
    noGoFarben: "Farben, die ich nicht trage",
    noGoTeile: "Teile, die ich nicht mag",
    wuensche: "Kleidungswünsche",
    anlaesse: "Typische Anlässe",
    ort: "Wohnort fürs Wetter",
    kiVerbrauch: "KI-Nutzung heute",
    kontoLoeschen: "Konto und alle Daten löschen",
    kontoLoeschenFrage:
      "Wirklich alles löschen? Dein Konto, alle Fotos, Teile und Outfits werden endgültig entfernt.",
    stilTestWiederholen: "Stil-Test wiederholen",
  },

  onboarding: {
    stilTitel: "Welche Stile gefallen dir?",
    stilHinweis: "Wische nach rechts, wenn dir ein Look gefällt, nach links, wenn nicht.",
    gefaellt: "Gefällt mir",
    gefaelltNicht: "Nicht meins",
    farbenTitel: "Welche Farben trägst du gern?",
    noGoTitel: "Was trägst du gar nicht?",
    anlaesseTitel: "Wofür ziehst du dich meistens an?",
    ortTitel: "Wo wohnst du?",
    ortHinweis: "Nur für das Wetter. Du kannst den Ort jederzeit ändern.",
    weiter: "Weiter",
    zurueck: "Zurück",
    fertig: "Fertig",
    ueberspringen: "Überspringen",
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
