import Image from "next/image";
import { FormReserva } from "@/components/FormReserva";
import { LandingPhoto } from "@/components/landing/landing-photo";
import { Grain, SectionLabel } from "@/components/landing/landing-ui";
import { Logo } from "@/components/landing/logo";
import { Reveal } from "@/components/landing/reveal";
import { LINK_WHATSAPP, UNIDADES_PREVENTA, WHATSAPP_DUDAS as WHATSAPP } from "@/lib/preventa";

// Los cuatro de la lámina de reservas del pitch (pitch/vercel_build.py).
const RESERVARON = [
  { nombre: "Octavio Intropido", donde: "Buenos Aires", foto: "/sat/octavio.jpg", cabezas: "245" },
  { nombre: "Juan Bortairy", donde: "Entre Ríos", foto: "/sat/juan.jpg", cabezas: "338" },
  { nombre: "La Cara Negra", donde: "Buenos Aires", foto: "/sat/caranegra.jpg", cabezas: "2.364" },
  { nombre: "Mariano Lanz", donde: "Corrientes", foto: "/sat/mariano.jpg", cabezas: "10.927" },
];


const titulo = { fontFamily: "var(--font-display)", letterSpacing: "-0.04em" } as const;

export function Cierre() {
  return (
    <section id="reservar" className="relative isolate scroll-mt-4 overflow-hidden bg-[var(--ink)] text-[var(--on-ink)]">
      <div aria-hidden="true" className="absolute inset-0 opacity-25">
        <LandingPhoto src="/home/campo.webp" alt="" scrim={false} />
      </div>
      <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "linear-gradient(to bottom, var(--ink) 0%, transparent 40%, var(--ink) 92%)" }} />
      <Grain opacity={0.05} />

      <div className="relative mx-auto grid max-w-[1200px] gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-10 lg:py-32">
        <Reveal className="lg:sticky lg:top-12 lg:self-start">
          <div className="flex flex-wrap items-center gap-3">
            <SectionLabel onInk>Información</SectionLabel>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e0a84a] px-3 py-1 text-[12px] font-bold text-[#1c1a12]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1c1a12]" />
              Preventa: solo {UNIDADES_PREVENTA} unidades
            </span>
          </div>
          <h2 className="mt-6 text-[2.2rem] font-bold leading-[1] tracking-tight sm:text-5xl lg:text-[4rem]" style={titulo}>
            Tu campo,
            <br />
            <span className="text-[var(--on-ink-dim)]">a la vista de quien presta.</span>
          </h2>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-[var(--on-ink-2)]">
            Dejanos tus datos y te contamos cómo funcionan los equipos, cuándo llegan y cómo te ayudan a conseguir crédito. Primeras entregas desde marzo.
          </p>

          <div className="mt-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--on-ink-dim)]">Ya se anotaron</p>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {RESERVARON.map((p) => (
                <li key={p.nombre} className="flex items-center gap-3 rounded-2xl border border-[var(--ink-border)] bg-white/[0.04] p-2.5">
                  <Image src={p.foto} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold">{p.nombre}</p>
                    <p className="truncate text-[12px] text-[var(--on-ink-dim)]">
                      {p.donde} · {p.cabezas} cab.
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {WHATSAPP && (
            <a
              href={LINK_WHATSAPP}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex min-h-[52px] items-center gap-3 rounded-xl border border-[var(--ink-border)] bg-white/[0.06] px-5 text-[15px] font-semibold transition hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-[#25d366]">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2s-1 .2-3.4-.7a12 12 0 0 1-4.7-4.2c-.4-.5-1-1.6-1-2.9s.7-2 1-2.3a1 1 0 0 1 .7-.3h.5c.2 0 .4 0 .6.5l.9 2c0 .2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6a8 8 0 0 0 1.5 1.8 7 7 0 0 0 2.2 1.4c.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l2 1c.3.1.4.2.5.3.1.1.1.6-.1 1.2Z" />
              </svg>
              ¿Dudas? Escribinos por WhatsApp
            </a>
          )}
        </Reveal>

        <Reveal delay={0.08}>
          <div className="text-[var(--text)]">
            <FormReserva />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative border-t border-[var(--ink-border)] bg-[var(--ink)] px-4 py-10 text-[var(--on-ink-2)] sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <Logo height={24} forceDark />
        <p className="text-center text-[12px] text-[var(--on-ink-dim)] sm:text-right">
          © {new Date().getFullYear()} Rumen360 · Rumen TAC, trazabilidad apta crédito · Primeras entregas desde marzo
        </p>
      </div>
    </footer>
  );
}
