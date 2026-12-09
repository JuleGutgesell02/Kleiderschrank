// Schlichte Linien-Icons (24×24), passend zum ruhigen Design.
import type { SVGProps } from "react";

const basis = (props: SVGProps<SVGSVGElement>) => ({
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...props,
});

export const IconSchrank = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M12 6a2 2 0 1 1 2 2c-1 .4-2 1-2 2v.5" /><path d="M12 10.5 3.5 17a1 1 0 0 0 .6 1.8h15.8a1 1 0 0 0 .6-1.8L12 10.5Z" /></svg>
);
export const IconOutfit = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" /><path d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" /></svg>
);
export const IconPlus = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconHerz = ({ gefuellt, ...p }: SVGProps<SVGSVGElement> & { gefuellt?: boolean }) => (
  <svg {...basis(p)} fill={gefuellt ? "currentColor" : "none"}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
);
export const IconProfil = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" /></svg>
);
export const IconFilter = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M4 6h16M7 12h10M10 18h4" /></svg>
);
export const IconKamera = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M4 8h3l2-3h6l2 3h3v11H4V8Z" /><circle cx="12" cy="13" r="3.5" /></svg>
);
export const IconGalerie = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><rect x="4" y="4" width="16" height="16" rx="3" /><circle cx="9" cy="9" r="1.5" /><path d="m20 15-4.5-4.5L6 20" /></svg>
);
export const IconBarcode = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M4 6v12M7 6v12M11 6v12M14 6v12M17 6v12M20 6v12" /></svg>
);
export const IconZurueck = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M15 5l-7 7 7 7" /></svg>
);
export const IconSchliessen = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const IconTauschen = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M4 8h13l-3-3M20 16H7l3 3" /></svg>
);
export const IconNeu = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5" /><path d="M20 4v4.5h-4.5" /></svg>
);
export const IconWolke = (p: SVGProps<SVGSVGElement>) => (
  <svg {...basis(p)}><path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.3 1.5A3.3 3.3 0 0 0 7 18Z" /></svg>
);
