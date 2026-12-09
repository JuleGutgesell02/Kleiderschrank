import { TextSeite } from "@/components/TextSeite";

// PLATZHALTER: Vor dem öffentlichen Start mit echten Angaben füllen.
export default function Impressum() {
  return (
    <TextSeite titel="Impressum">
      <p className="rounded-[12px] bg-rosa/60 px-4 py-3 text-sm">
        Platzhalter. Ein vollständiges Impressum ergänzen wir vor der öffentlichen Veröffentlichung.
      </p>
      <p>
        Kleiderschrank – ein Seminarprojekt
        <br />
        [Hochschule, Seminar]
        <br />
        [Namen des Teams]
        <br />
        Kontakt: [E-Mail]
      </p>
    </TextSeite>
  );
}
