import { FormReserva } from "@/components/FormReserva";
import { SectionLabel } from "@/components/landing/landing-ui";
import { Logo } from "@/components/landing/logo";
import { Reveal } from "@/components/landing/reveal";
import { LINK_WHATSAPP, WHATSAPP_DUDAS as WHATSAPP } from "@/lib/preventa";

const titulo = { fontFamily: "var(--font-display)", letterSpacing: "-0.04em" } as const;

const PASOS = [
  { que: "Dejás tus datos", detalle: "Un minuto, sin compromiso." },
  { que: "Te escribimos por WhatsApp", detalle: "Cómo funcionan los equipos y cuándo llegan." },
  { que: "Armamos el kit para tu campo", detalle: "Y cómo te ayuda a conseguir crédito." },
];

export function Cierre() {
  return (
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
  );
}

const COLUMNAS = [
  {
    titulo: "Rumen TAC",
    links: [
      { href: "#campo", texto: "El campo en 3D" },
      { href: "#equipos", texto: "Los equipos" },
      { href: "#reservar", texto: "Pedir información" },
    ],
  },
  {
    titulo: "Rumen360",
    links: [
      { href: "https://rumen360.com", texto: "rumen360.com", afuera: true },
      { href: "https://rumen360.com/login", texto: "Ingresar", afuera: true },
    ],
  },
  {
    titulo: "Contacto",
    links: [{ href: LINK_WHATSAPP, texto: "WhatsApp", afuera: true }],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative bg-[var(--ink)] text-[var(--on-ink-2)]">
      <div className="mx-auto max-w-[1200px] px-4 pb-28 pt-16 sm:px-6 sm:pt-20 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr] lg:gap-20">
          <div>
            <Logo height={28} forceDark />
            <p className="mt-6 max-w-xs text-[1.5rem] font-bold leading-[1.1] text-[var(--on-ink)] sm:text-[1.8rem]" style={titulo}>
              Trazabilidad apta crédito.
            </p>
            <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-[var(--on-ink-dim)]">Caravanas y sondas de silobolsa con el software de Rumen. Primeras entregas desde marzo.</p>
            <a
              href="#reservar"
              className="mt-7 inline-flex min-h-[48px] items-center rounded-xl bg-[var(--hero-cta)] px-5 text-[15px] font-semibold text-[var(--hero-cta-on)] transition hover:brightness-95 active:scale-[0.985]"
            >
              Quiero info
            </a>
          </div>

          <nav aria-label="Pie de página" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {COLUMNAS.map((c) => (
              <div key={c.titulo}>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--on-ink-dim)] sm:text-[11px]">{c.titulo}</p>
                <ul className="mt-5 grid gap-1">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        {...("afuera" in l ? { target: "_blank", rel: "noreferrer" } : {})}
                        className="inline-flex min-h-[40px] items-center text-[15px] text-[var(--on-ink-2)] transition-colors hover:text-[var(--on-ink)]"
                      >
                        {l.texto}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 pt-6 text-[12px] text-[var(--on-ink-dim)] sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Rumen360. Todos los derechos reservados.</p>
          <p>Rumen TAC es un producto de Rumen360 · Hecho en Argentina</p>
        </div>
      </div>
    </footer>
  );
}
