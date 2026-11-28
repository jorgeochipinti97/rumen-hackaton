import type { Metadata } from "next";
import { FuentesSimulador, Simulador } from "@/components/Simulador";
import { Logo } from "@/components/landing/logo";

export const metadata: Metadata = {
  title: "Rumen TAC · Con crédito y sin crédito",
  description: "Cuánto le prestaría el banco a un productor, qué compra con esa plata y qué le queda cada año, con crédito y sin crédito.",
};

// Una sola vista para el pitch: en escritorio entra sin scroll.
export default function PaginaSimulador() {
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[1280px] flex-col gap-4 px-4 py-4 sm:px-6 lg:h-[100dvh] lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h1 className="text-[26px] font-bold leading-none sm:text-[32px]" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}>
          Con crédito y sin crédito, <span className="text-[var(--text-3)]">año por año.</span>
        </h1>
        <a href="/reservas" aria-label="Rumen TAC, volver al campo">
          <Logo height={20} priority />
        </a>
      </header>
      <Simulador />
      <FuentesSimulador />
    </main>
  );
}
