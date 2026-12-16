"use client";
import { BottomSheet } from "./BottomSheet";
import { T } from "@/lib/texte/de";

/**
 * Eigenes Pop-up, bevor der Browser bzw. das Handy nach einer Berechtigung fragt
 * (Kamera/Fotos oder Standort). Erklärt in einem Satz, wofür wir den Zugriff brauchen.
 */
export function ErlaubnisDialog({
  offen,
  titel,
  text,
  onErlauben,
  onAblehnen,
  ablehnenText = T.erlaubnis.nichtJetzt,
}: {
  offen: boolean;
  titel: string;
  text: string;
  onErlauben: () => void;
  onAblehnen: () => void;
  ablehnenText?: string;
}) {
  return (
    <BottomSheet
      offen={offen}
      titel={titel}
      onSchliessen={onAblehnen}
      fuss={
        <div className="flex gap-3">
          <button className="knopf-zweit flex-1" onClick={onAblehnen}>
            {ablehnenText}
          </button>
          <button className="knopf flex-1" onClick={onErlauben}>
            {T.erlaubnis.erlauben}
          </button>
        </div>
      }
    >
      <p className="pb-2">
        <strong className="font-medium">{T.appName}</strong> {text}
      </p>
    </BottomSheet>
  );
}

const SCHLUESSEL = "smartrobe-kamera-erlaubt";
export const kameraErlaubt = () => typeof window !== "undefined" && localStorage.getItem(SCHLUESSEL) === "ja";
export const kameraErlauben = () => localStorage.setItem(SCHLUESSEL, "ja");
