import type { Metadata } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Mismas fuentes y variables que rumen360.
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap", weight: ["300", "400", "500", "600", "700"] });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Rumen TAC · Trazabilidad apta crédito",
  description:
    "Caravanas, sondas de silobolsa y medidores de metano con el software de Rumen incluido. Tu hacienda y tu grano, a la vista de quien presta. Entregas desde marzo: reservá el tuyo.",
};

// Rumen usa la clase `.dark`. Sin selector de tema acá: se sigue al sistema,
// y se aplica antes de pintar para que no parpadee.
const tema = `(function(){try{var d=window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d)}catch(e){}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: tema }} />
      </head>
      <body className={`${dmSans.variable} ${jakarta.variable} min-h-screen bg-[var(--bg)] font-sans text-[var(--text)] antialiased`}>
        {children}
      </body>
    </html>
  );
}
