// Hintergrund der Startseite: viele Outfit-Kacheln, die langsam nach oben wandern.
// TODO Team: Eigene (oder frei lizenzierte) Outfit-Fotos in public/start/ ablegen und
// unten in START_BILDER eintragen, z. B. "/start/outfit-1.jpg". Solange die Liste leer ist,
// zeigt die App gezeichnete Platzhalter-Kleidungsstücke.

const START_BILDER: string[] = [];

const FORMEN = {
  shirt: "M30 15 L44 10 Q50 19 56 10 L70 15 L88 32 L78 42 L70 36 L70 105 L30 105 L30 36 L22 42 L12 32 Z",
  hose: "M30 10 L70 10 L74 110 L56 110 L50 45 L44 110 L26 110 Z",
  kleid: "M40 8 L60 8 L62 30 L82 110 L18 110 L38 30 Z",
  rock: "M32 28 L68 28 L82 100 L18 100 Z",
  mantel: "M36 8 L50 18 L64 8 L86 24 L88 112 L68 112 L66 52 L64 112 L36 112 L34 52 L32 112 L12 112 L14 24 Z",
  schuh: "M14 68 L40 68 Q55 70 62 78 L86 84 Q94 89 89 98 L14 98 Z",
  tasche: "M20 45 L80 45 L85 105 L15 105 Z M35 45 Q35 18 50 18 Q65 18 65 45 L60 45 Q60 24 50 24 Q40 24 40 45 Z",
} as const;

const KACHELN: { form: keyof typeof FORMEN; hg: string; farbe: string }[] = [
  { form: "mantel", hg: "#EDE4D6", farbe: "#C19A6B" },
  { form: "shirt", hg: "#F4E6E9", farbe: "#FFFFFF" },
  { form: "hose", hg: "#E3E8EE", farbe: "#5B7BA8" },
  { form: "kleid", hg: "#E5EBE1", farbe: "#A3B18A" },
  { form: "schuh", hg: "#F7F4EF", farbe: "#642D38" },
  { form: "tasche", hg: "#EAD2D7", farbe: "#A96F7C" },
  { form: "rock", hg: "#F3EAD7", farbe: "#B5654A" },
  { form: "shirt", hg: "#E6E3EC", farbe: "#B9A7D6" },
  { form: "hose", hg: "#EFE8DC", farbe: "#D9C3A5" },
  { form: "kleid", hg: "#F6E3A1", farbe: "#FFFDF5" },
  { form: "mantel", hg: "#E1E7EC", farbe: "#1D2B4F" },
  { form: "schuh", hg: "#F4E6E9", farbe: "#FFFFFF" },
];

function Kachel({ i }: { i: number }) {
  if (START_BILDER.length) {
    const src = START_BILDER[i % START_BILDER.length];
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="aspect-[3/4] w-full rounded-[16px] object-cover" />;
  }
  const k = KACHELN[i % KACHELN.length];
  return (
    <div className="flex aspect-[3/4] w-full items-center justify-center rounded-[16px]" style={{ background: k.hg }}>
      <svg viewBox="0 0 100 120" className="w-3/5 drop-shadow-sm">
        <path d={FORMEN[k.form]} fill={k.farbe} fillRule="evenodd" stroke="rgba(100,45,56,0.15)" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

export function OutfitCollage() {
  const spalten = [0, 1, 2];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="grid grid-cols-3 gap-3 px-3">
        {spalten.map((s) => (
          <div key={s} className={s === 1 ? "-mt-16" : ""}>
            {/* Inhalt doppelt, damit das Wandern ohne Sprung weiterläuft */}
            <div className="wandern flex flex-col gap-3" style={{ animationDuration: `${55 + s * 12}s` }}>
              {[0, 1].flatMap((runde) =>
                Array.from({ length: 6 }, (_, j) => <Kachel key={`${runde}-${j}`} i={s * 4 + j} />),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
