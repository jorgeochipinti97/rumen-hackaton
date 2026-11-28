import type { Metadata } from "next";
import Image from "next/image";
import { FormReserva } from "@/components/FormReserva";
import { Flotantes } from "@/components/landing/flotantes";
import { LandingPhoto } from "@/components/landing/landing-photo";
import { Grain } from "@/components/landing/landing-ui";
import { Logo } from "@/components/landing/logo";
import { UNIDADES_PREVENTA } from "@/lib/preventa";

export const metadata: Metadata = {
  title: "Rumen TAC · Recibí la información",
  description: "Caravanas y sondas de silobolsa con el software de Rumen. Dejá tus datos y te mandamos la información por WhatsApp.",
};

// Los cuatro de la lámina de reservas del pitch (pitch/vercel_build.py).
const ANOTADOS = [
  { nombre: "Octavio Intropido", foto: "/sat/octavio.jpg" },
  { nombre: "Juan Bortairy", foto: "/sat/juan.jpg" },
  { nombre: "La Cara Negra", foto: "/sat/caranegra.jpg" },
  { nombre: "Mariano Lanz", foto: "/sat/mariano.jpg" },
];

/**
 * Página para la pauta: el formulario es lo primero que se ve, sin el 3D (pesa y
 * tarda desde un anuncio). Los parámetros del anuncio (utm) se guardan solos.
 */
export default function Info() {
  return (
    <div className="min-h-[100svh] bg-[var(--ink)] text-[var(--on-ink)]">
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 opacity-30">
          <LandingPhoto src="/home/campo.webp" alt="" priority scrim={false} />
        </div>
        <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "linear-gradient(to bottom, var(--ink) 0%, transparent 35%, var(--ink) 90%)" }} />
        <Grain opacity={0.05} />

        <div className="relative mx-auto grid max-w-[1200px] gap-6 px-4 pb-24 pt-5 sm:px-6 sm:pt-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:px-10 lg:pb-28 lg:pt-10">
          <div className="lg:pt-12">
            <div className="flex items-center justify-between gap-3">
              <Logo height={22} forceDark priority />
              <span className="inline-flex items-center gap-2 rounded-full bg-[#e0a84a] px-3 py-1 text-[12px] font-bold text-[#1c1a12]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1c1a12]" />
                Preventa: {UNIDADES_PREVENTA} unidades
              </span>
            </div>
            <h1
              className="mt-6 text-[1.9rem] font-bold leading-[1.02] tracking-tight sm:text-5xl lg:mt-10 lg:text-[3.6rem]"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}
            >
              Tu hacienda y tu grano,
              <span className="text-[var(--on-ink-dim)]"> a la vista de quien presta.</span>
            </h1>
            <p className="mt-3 max-w-md text-[16px] leading-relaxed text-[var(--on-ink-2)] sm:mt-5 sm:text-[17px]">
              Caravanas y sondas de silobolsa con el software de Rumen. Te mandamos toda la información por WhatsApp.
            </p>

            {/* En escritorio, la prueba social acompaña al lado; en el teléfono va abajo del formulario. */}
            <Anotados className="mt-10 hidden lg:block" />
          </div>

          <div className="text-[var(--text)]">
            <FormReserva />
          </div>

          <Anotados className="lg:hidden" />
        </div>
      </section>

      <footer className="border-t border-[var(--ink-border)] px-4 py-8 text-center text-[13px] text-[var(--on-ink-dim)]">
        <a href="/reservas" className="font-semibold text-[var(--on-ink-2)] underline-offset-4 hover:underline">
          Probá el campo en 3D con los equipos puestos →
        </a>
      </footer>
      <Flotantes soloWhatsapp />
    </div>
  );
}

function Anotados({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--on-ink-dim)]">Ya se anotaron</p>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex shrink-0 -space-x-3 pr-1">
          {ANOTADOS.map((a) => (
            <Image key={a.nombre} src={a.foto} alt={a.nombre} width={44} height={44} className="h-11 w-11 rounded-full border-2 border-[var(--ink)] object-cover" />
          ))}
        </div>
        <p className="text-[14px] leading-snug text-[var(--on-ink-2)]">
          {ANOTADOS.slice(0, 3).map((a) => a.nombre).join(", ")} y {ANOTADOS[3].nombre}
        </p>
      </div>
    </div>
  );
}
