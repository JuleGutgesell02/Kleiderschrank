import type { MetadataRoute } from "next";

// Damit sich die Web-App wie eine App auf den Homescreen legen lässt (PWA)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "smartrobe",
    short_name: "smartrobe",
    description: "style more own less – dein digitaler Kleiderschrank.",
    start_url: "/schrank",
    display: "standalone",
    background_color: "#F7F4EF",
    theme_color: "#F7F4EF",
    lang: "de",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
