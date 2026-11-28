import { LandingPhoto } from "@/components/landing/landing-photo";
import { Grain, SectionLabel } from "@/components/landing/landing-ui";
import { Reveal } from "@/components/landing/reveal";

// Fuentes en el pitch: Bichos de Campo 14/08/2026 (16 de 100) y BICE vía Bichos de Campo 03/09/2026 (440 productores).
const HOY = [
  { n: "16", donde: "de cada 100", que: "productores tienen crédito en un banco." },
  { n: "0", donde: "visibilidad", que: "El que presta no ve el grano ni los animales, y pide avales que casi nadie tiene." },
  { n: "440", donde: "productores", que: "tomaron el crédito del Estado en kilos de novillo. Ninguno dejó de pagar." },
];

export function Problema() {
  return (
    <section className="relative isolate overflow-hidden bg-[var(--ink)] text-[var(--on-ink)]">
      <Grain opacity={0.04} />
      <div className="lg:absolute lg:inset-y-0 lg:left-0 lg:w-[38%]">
        <div className="relative aspect-[16/10] w-full sm:aspect-[21/9] lg:aspect-auto lg:h-full">
          <LandingPhoto src="/home/rodeo.webp" alt="Rodeo en el potrero" scrim={false} fallback={<div className="absolute inset-0 bg-[var(--ink-2)]" />} />
          <div aria-hidden="true" className="absolute inset-0 lg:hidden" style={{ backgroundImage: "linear-gradient(to top, var(--ink) 2%, transparent 70%)" }} />
          <div aria-hidden="true" className="absolute inset-0 hidden lg:block" style={{ backgroundImage: "linear-gradient(to left, var(--ink) 2%, transparent 55%)" }} />
        </div>
      </div>

      <div className="relative mx-auto max-w-[1400px] px-4 py-20 sm:px-6 sm:py-24 lg:px-10 lg:py-32">
        <div className="lg:ml-auto lg:w-[56%]">
          <Reveal>
            <SectionLabel index="01" onInk>
              Hoy
            </SectionLabel>
            <h2
              className="mt-6 max-w-2xl text-[1.85rem] font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-[clamp(2.5rem,3.4vw,3.4rem)]"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.035em" }}
            >
              El crédito para crecer existe.
              <span className="text-[var(--on-ink-dim)]"> Casi nadie lo consigue.</span>
            </h2>
          </Reveal>

          <dl className="mt-12 sm:mt-14">
            {HOY.map(({ n, donde, que }, i) => (
              <Reveal key={donde} delay={i * 0.08}>
                <div className="grid grid-cols-[4.5rem_1fr] gap-x-5 gap-y-1 border-t border-[var(--ink-border)] py-6 sm:grid-cols-[5rem_1fr_1.6fr] sm:gap-x-8 sm:py-7">
                  <span className="text-2xl font-bold tabular-nums text-[var(--on-ink-green)]" style={{ fontFamily: "var(--font-display)" }}>
                    {n}
                  </span>
                  <dt className="text-xl font-semibold tracking-tight sm:text-2xl" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>
                    {donde}
                  </dt>
                  <dd className="col-start-2 max-w-md text-[15px] leading-relaxed text-[var(--on-ink-2)] sm:col-start-3 sm:row-start-1">{que}</dd>
                </div>
              </Reveal>
            ))}
          </dl>

          <Reveal delay={0.1}>
            <p className="mt-10 max-w-xl border-t border-[var(--ink-border)] pt-8 text-lg leading-relaxed sm:text-xl">
              Rumen TAC pone tu campo a la vista de quien presta.
              <span className="text-[var(--on-ink-dim)]"> Lo que medís todos los días se vuelve garantía.</span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
