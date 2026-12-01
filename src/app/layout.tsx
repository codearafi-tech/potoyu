import type { Metadata } from "next";
import {
  Caveat,
  Plus_Jakarta_Sans,
  Shrikhand,
  Space_Mono,
} from "next/font/google";
import "./globals.css";

const shrikhand = Shrikhand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const caveat = Caveat({
  weight: ["600", "700"],
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "potoyu. — Retro 80s-90s Online Photobooth",
  description:
    "Capture your favorite moments and turn them into timeless retro photo strips with vintage filters, custom frames, and playful stickers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${shrikhand.variable} ${plusJakarta.variable} ${spaceMono.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen bg-[#F5EBD7] text-[#352A25] font-sans antialiased selection:bg-[#C83D36] selection:text-[#FFF9EF] overflow-x-hidden">
        {/* Subtle Paper & Film Grain Overlay */}
        <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.045] film-grain-overlay" />
        <div className="pointer-events-none fixed inset-0 z-0 paper-dots-bg opacity-60" />

        <div className="relative z-10 flex min-h-screen flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
