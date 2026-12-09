import { demoModus } from "@/lib/daten";
import { T } from "@/lib/texte/de";

export function DemoHinweis() {
  if (!demoModus) return null;
  return <div className="bg-rosa px-5 py-2 text-center text-[13px] text-kirsche">{T.demo.banner}</div>;
}
