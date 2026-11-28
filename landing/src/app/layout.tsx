import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Mismas fuentes y variables que rumen360 (Geist, servida local).
const geist = localFont({ src: "./fonts/geist-latin-wght-normal.woff2", variable: "--font-dm-sans", display: "swap", weight: "100 900" });
const geistDisplay = localFont({ src: "./fonts/geist-latin-wght-normal.woff2", variable: "--font-display", display: "swap", weight: "100 900" });
const geistMono = localFont({ src: "./fonts/geist-mono-latin-wght-normal.woff2", variable: "--font-geist-mono", display: "swap", weight: "100 900" });

export const metadata: Metadata = {
  title: "Rumen TAC · Trazabilidad apta crédito",
  description:
    "Caravanas, sondas de silobolsa y medidores de metano con el software de Rumen incluido. Tu hacienda y tu grano, a la vista de quien presta. Entregas desde marzo: reservá el tuyo.",
};

// Rumen usa la clase `.dark`. Sin selector de tema acá: se sigue al sistema, antes de pintar.
const tema = `(function(){try{document.documentElement.classList.toggle('dark',window.matchMedia('(prefers-color-scheme: dark)').matches)}catch(e){}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${geist.variable} ${geistDisplay.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: tema }} />
      </head>
      <body className="min-h-screen bg-[var(--bg)] font-sans text-[var(--text)] antialiased">{children}</body>
    </html>
  );
}
