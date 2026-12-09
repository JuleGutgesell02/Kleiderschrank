"use client";
import { useEffect, type ReactNode } from "react";
import { IconSchliessen } from "./Icons";

/** Schiebt sich von unten herein, damit man den Kontext nicht verliert. */
export function BottomSheet({
  offen,
  titel,
  onSchliessen,
  children,
  fuss,
}: {
  offen: boolean;
  titel: string;
  onSchliessen: () => void;
  children: ReactNode;
  fuss?: ReactNode;
}) {
  useEffect(() => {
    if (!offen) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onSchliessen();
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [offen, onSchliessen]);

  if (!offen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={titel}>
      <button className="absolute inset-0 bg-kirsche/25" aria-label="Schließen" onClick={onSchliessen} />
      <div className="hochschieben relative flex max-h-[85vh] w-full max-w-md flex-col rounded-t-[24px] bg-leinen">
        <div className="flex items-center justify-between border-b border-sand px-5 py-4">
          <h2 className="text-[20px]">{titel}</h2>
          <button onClick={onSchliessen} className="rounded-full p-2 text-taupe" aria-label="Schließen">
            <IconSchliessen />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {fuss && <div className="border-t border-sand px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{fuss}</div>}
      </div>
    </div>
  );
}
