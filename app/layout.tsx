import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, DM_Mono } from "next/font/google";
import "./globals.css";

const display = Funnel_Display({ variable: "--font-display", subsets: ["latin", "latin-ext"], display: "swap", adjustFontFallback: true });
const text = Funnel_Sans({ variable: "--font-text", subsets: ["latin", "latin-ext"], display: "swap", adjustFontFallback: true });
const mono = DM_Mono({ variable: "--font-mono", subsets: ["latin", "latin-ext"], weight: ["400", "500"], display: "swap", preload: false });

export const metadata: Metadata = {
  title: "OwoBook · Credit book for market traders",
  description: "Type or talk what happened, in Pidgin or English. OwoBook writes the slip; it goes in your book only when you confirm it.",
  applicationName: "OwoBook",
};

export const viewport: Viewport = { themeColor: "#0c0a08", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
