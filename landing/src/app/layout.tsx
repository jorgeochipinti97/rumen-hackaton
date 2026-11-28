import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["600", "700", "800"] });
const dm = DM_Sans({ variable: "--font-dm", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-mono-jb", subsets: ["latin"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Rumen TAC · Trazabilidad apta crédito",
  description:
    "Caravanas, sondas de silobolsa y medidores de metano con el software incluido. Tu hacienda y tu grano, a la vista de quien presta. Entregas desde marzo: reservá el tuyo.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe4" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1a12" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${jakarta.variable} ${dm.variable} ${mono.variable} antialiased`}>{children}</body>
    </html>
  );
}
