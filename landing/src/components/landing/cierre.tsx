import { FormReserva } from "@/components/FormReserva";
import { LandingPhoto } from "@/components/landing/landing-photo";
import { Grain, SectionLabel } from "@/components/landing/landing-ui";
import { Logo } from "@/components/landing/logo";
import { Reveal } from "@/components/landing/reveal";

const PREGUNTAS = [
  { p: "¿Cuándo llegan los equipos?", r: "Las primeras entregas son desde marzo. La lista de espera define el orden." },
  { p: "¿Pago algo ahora?", r: "No. Dejás tus datos, te escribimos por WhatsApp y armamos el kit según tu campo. Recién ahí se paga." },
  { p: "¿Necesito señal en el campo?", r: "No. La antena LoRaWAN del kit cubre el campo y manda los datos aunque no haya 4G en los potreros." },
  { p: "¿Cómo me ayuda a conseguir crédito?", r: "Cada lectura va firmada por el equipo que la tomó. Con eso le mostramos a un banco o a un privado que tu hacienda y tu grano existen y están bien, y le llevamos tu pedido con la cotización armada." },
];

/** Cierre en banda ink, como en rumen360: acá va el formulario. */
export function Cierre() {
  return (
    <section id="reservar" className="relative isolate scroll-mt-16 overflow-hidden bg-[var(--ink)] text-[var(--on-ink)]">
      <div aria-hidden="true" className="absolute inset-0 opacity-25">
        <LandingPhoto src="/home/campo.webp" alt="" scrim={false} />
      </div>
      <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "linear-gradient(to bottom, var(--ink) 0%, transparent 45%, var(--ink) 95%)" }} />
      <Grain opacity={0.05} />

      <div className="relative mx-auto grid max-w-[1400px] gap-12 px-4 py-24 sm:px-6 sm:py-28 lg:grid-cols-2 lg:gap-20 lg:px-10 lg:py-32">
        <Reveal>
          <SectionLabel index="05" onInk>
            Reservá
          </SectionLabel>
          <h2
            className="mt-6 text-[2.1rem] font-bold leading-[1.02] tracking-tight sm:text-5xl lg:text-[clamp(3rem,4.2vw,4.2rem)]"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}
          >
            Entregas desde marzo.
            <br />
            <span className="text-[var(--on-ink-dim)]">Por orden de lista.</span>
          </h2>
          <dl className="mt-10">
            {PREGUNTAS.map((q) => (
              <div key={q.p} className="border-t border-[var(--ink-border)] py-5">
                <dt className="font-semibold">{q.p}</dt>
                <dd className="mt-1.5 max-w-lg text-[15px] leading-relaxed text-[var(--on-ink-2)]">{q.r}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <Reveal delay={0.08} className="lg:sticky lg:top-24 lg:self-start">
          <FormReserva />
        </Reveal>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative border-t border-[var(--ink-border)] bg-[var(--ink)] px-4 py-10 text-[var(--on-ink-2)] sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <Logo height={24} forceDark />
        <p className="text-center text-[12px] text-[var(--on-ink-dim)] sm:text-right">
          © {new Date().getFullYear()} Rumen360 · Rumen TAC, trazabilidad apta crédito · Argentina
        </p>
      </div>
    </footer>
  );
}
