// Sichtbare Wartezeit mit ruhiger Animation (UX-Prinzip 4)
export function Laden({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center" role="status" aria-live="polite">
      <div className="atmen h-16 w-12 rounded-[16px] border border-sand bg-rosa" />
      <p className="text-taupe">{text}</p>
    </div>
  );
}
