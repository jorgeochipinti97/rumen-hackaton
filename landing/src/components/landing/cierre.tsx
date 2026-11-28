import Image from "next/image";
import { FormReserva } from "@/components/FormReserva";
import { SectionLabel } from "@/components/landing/landing-ui";
import { Logo } from "@/components/landing/logo";
import { Reveal } from "@/components/landing/reveal";
import { LINK_WHATSAPP, WHATSAPP_DUDAS as WHATSAPP } from "@/lib/preventa";

// Los cuatro de la lámina de reservas del pitch (pitch/vercel_build.py).
const RESERVARON = [
  { nombre: "Octavio Intropido", donde: "Buenos Aires", foto: "/sat/octavio.jpg", cabezas: "245" },
  { nombre: "Juan Bortairy", donde: "Entre Ríos", foto: "/sat/juan.jpg", cabezas: "338" },
  { nombre: "La Cara Negra", donde: "Buenos Aires", foto: "/sat/caranegra.jpg", cabezas: "2.364" },
  { nombre: "Mariano Lanz", donde: "Corrientes", foto: "/sat/mariano.jpg", cabezas: "10.927" },
];


const titulo = { fontFamily: "var(--font-display)", letterSpacing: "-0.04em" } as const;

const PASOS = [
  { que: "Dejás tus datos", detalle: "Un minuto, sin compromiso." },
  { que: "Te escribimos por WhatsApp", detalle: "Cómo funcionan los equipos y cuándo llegan." },
  { que: "Armamos el kit para tu campo", detalle: "Y cómo te ayuda a conseguir crédito." },
];

export function Cierre() {
  return (
    <>
    <section id="hito" className="relative bg-[var(--bg)] text-[var(--text)]">
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-36">
        <Reveal>
          <SectionLabel>Hito</SectionLabel>
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:gap-14">
            <p className="text-[9.5rem] font-bold leading-[0.74] text-[var(--green)] sm:text-[14rem] lg:text-[19rem]" style={{ ...titulo, letterSpacing: "-0.07em" }}>
              {RESERVARON.length}/{RESERVARON.length}
            </p>
            <div className="lg:pb-3">
              <h2 className="text-[2.6rem] font-bold leading-[0.95] sm:text-[3.6rem] lg:text-[4.2rem]" style={{ ...titulo, letterSpacing: "-0.05em" }}>
                Cupos de kit inicial
                <br />
                cubiertos.
              </h2>
              <p className="mt-4 max-w-sm text-[17px] leading-relaxed text-[var(--text-2)] sm:text-[19px]">Salimos con los cuatro reservados.</p>
            </div>
          </div>
        </Reveal>

        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-20 lg:grid-cols-4 lg:gap-x-6">
          {RESERVARON.map((p, i) => (
            <li key={p.nombre}>
              <Reveal delay={0.06 * i}>
                <div className="h-1.5 rounded-full bg-[var(--green)]" />
                <p className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-3)] sm:text-[11px]">
                  <span>Cupo 0{i + 1}</span>
                  <span className="text-[var(--green)]">Cubierto</span>
                </p>
                <Image src={p.foto} alt={`Vista satelital del campo de ${p.nombre}`} width={520} height={390} sizes="(min-width: 1024px) 270px, 50vw" className="mt-4 aspect-[4/3] w-full rounded-2xl object-cover" />
                <p className="mt-4 text-[1.15rem] font-bold leading-tight sm:text-[1.4rem]" style={titulo}>
                  {p.nombre}
                </p>
                <p className="mt-1 text-[14px] text-[var(--text-2)] sm:text-[15px]">
                  {p.donde} · {p.cabezas} cab.
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section id="reservar" className="relative scroll-mt-4 bg-[var(--bg)] text-[var(--text)]">
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-36">
        <Reveal className="text-center">
          <SectionLabel className="justify-center">Información</SectionLabel>
          <h2 className="mt-6 text-[2.9rem] font-bold leading-[0.92] sm:text-[5rem] lg:text-[7.4rem]" style={{ ...titulo, letterSpacing: "-0.055em" }}>
            Tu garantía,
            <br />
            <span className="text-[var(--text-3)]">a la vista de </span>
            <span className="text-[var(--green)]">quien presta.</span>
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-14 lg:mt-24 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <p className="max-w-md text-[18px] leading-relaxed text-[var(--text-2)] sm:text-[20px]">Primeras entregas desde marzo. Esto es lo que pasa cuando nos dejás tus datos:</p>
            <ol className="mt-8">
              {PASOS.map((p, i) => (
                <li key={p.que} className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-3 py-4">
                  <span className="font-mono text-[11px] text-[var(--green)]">0{i + 1}</span>
                  <div>
                    <p className="text-[1.25rem] font-bold leading-tight sm:text-[1.5rem]" style={titulo}>
                      {p.que}
                    </p>
                    <p className="mt-1 text-[15px] text-[var(--text-2)]">{p.detalle}</p>
                  </div>
                </li>
              ))}
            </ol>

            {WHATSAPP && (
              <a
                href={LINK_WHATSAPP}
                target="_blank"
                rel="noreferrer"
                className="mt-10 inline-flex min-h-[52px] items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 text-[15px] font-semibold transition hover:border-[var(--text-3)] active:scale-[0.985]"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-[#25d366]">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2s-1 .2-3.4-.7a12 12 0 0 1-4.7-4.2c-.4-.5-1-1.6-1-2.9s.7-2 1-2.3a1 1 0 0 1 .7-.3h.5c.2 0 .4 0 .6.5l.9 2c0 .2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6a8 8 0 0 0 1.5 1.8 7 7 0 0 0 2.2 1.4c.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l2 1c.3.1.4.2.5.3.1.1.1.6-.1 1.2Z" />
                </svg>
                ¿Dudas? Escribinos por WhatsApp
              </a>
            )}
          </Reveal>

          <Reveal delay={0.08}>
            <FormReserva />
          </Reveal>
        </div>
      </div>
    </section>
    </>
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
