import { SectionLabel } from "@/components/landing/landing-ui";
import { Reveal } from "@/components/landing/reveal";
import { Simulacion } from "@/components/Simulacion";

export function Campo() {
  return (
    <section id="campo" className="scroll-mt-16 bg-[var(--bg)]">
      <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 sm:py-24 lg:px-10 lg:py-28">
        <Reveal>
          <SectionLabel index="02">Probalo</SectionLabel>
          <h2
            className="mt-6 max-w-3xl text-[1.85rem] font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-[clamp(2.5rem,3.4vw,3.4rem)]"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.035em" }}
          >
            Un campo con los equipos puestos.
            <span className="text-[var(--text-3)]"> Tocá y mirá qué miden.</span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-2)]">
            Es una simulación con los mismos datos que mandan los equipos: 4 potreros, 42 animales con caravana, 5 medidores de metano y 4 silobolsas con sonda.
          </p>
        </Reveal>
        <div className="mt-10">
          <Simulacion />
        </div>
      </div>
    </section>
  );
}
