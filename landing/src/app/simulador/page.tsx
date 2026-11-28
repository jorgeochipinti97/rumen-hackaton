import type { Metadata } from "next";
import { Simulador } from "@/components/Simulador";
import { Logo } from "@/components/landing/logo";

export const metadata: Metadata = {
  title: "Rumen TAC · Simulá el crédito",
  description: "Cuánto le prestaría el banco a un productor, qué compra con esa plata y cómo queda su campo año por año, con crédito y sin crédito.",
};

export default function PaginaSimulador() {
  return (
    <main className="mx-auto min-h-[100dvh] max-w-[1200px] px-4 pb-20 pt-5 sm:px-6 sm:pt-8 lg:px-10">
      <a href="/reservas" aria-label="Rumen TAC, volver al campo" className="inline-block">
        <Logo height={22} priority />
      </a>
      <h1 className="mt-6 max-w-2xl text-[1.9rem] font-bold leading-[1.02] sm:text-5xl" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}>
        Con crédito y sin crédito, <span className="text-[var(--text-3)]">año por año.</span>
      </h1>
      <p className="mb-8 mt-3 max-w-xl text-[16px] leading-relaxed text-[var(--text-2)] sm:text-[17px]">
        Mové los datos del campo y mirá cuánto le prestaría el banco, qué compra con esa plata y qué le queda cada año.
      </p>
      <Simulador />
    </main>
  );
}
