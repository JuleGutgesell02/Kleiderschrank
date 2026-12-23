import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { FehlerMelder } from "@/components/FehlerMelder";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "smartrobe",
  description: "style more own less – dein digitaler Kleiderschrank mit Outfits aus deinen eigenen Sachen.",
  applicationName: "smartrobe",
  appleWebApp: { capable: true, title: "smartrobe", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#F7F4EF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${fraunces.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full">
        <FehlerMelder />
        {children}
      </body>
    </html>
  );
}
