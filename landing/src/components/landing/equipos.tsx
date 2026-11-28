import Image from "next/image";
import { SectionLabel } from "@/components/landing/landing-ui";
import { Reveal } from "@/components/landing/reveal";

// Precios de venta de hardware/PRECIOS.md (estimados al 28/11/2026).
const EQUIPOS = [
  {
    nombre: "Caravana inteligente",
    foto: "/home/caravana.jpg",
    para: "Hacienda",
    que: "Va en la oreja. Dice dónde está cada animal, cuánto se mueve y su temperatura. Si una vaca se queda quieta o sale del campo, te avisa.",
    precio: "USD 130 a 150",
  },
  {
    nombre: "Sonda de silobolsa",
    foto: "/home/sonda-en-silobolsa.jpg",
    para: "Grano",
    que: "Se clava en la bolsa y mide CO2, humedad y temperatura. Avisa antes de que el grano se deteriore.",
    precio: "USD 260 a 300",
  },
  {
    nombre: "Medidor de metano",
    foto: "/home/metano.jpg",
    para: "Hacienda",
    que: "Va cerca del morro. Cuenta cada eructo y cuánto metano hubo, para conocer la huella de tu rodeo animal por animal.",
    precio: "USD 80 a 100",
  },
];

export function Equipos() {
  return (
    <section id="equipos" className="scroll-mt-4 border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 sm:py-24 lg:px-10 lg:py-28">
        <Reveal>
          <SectionLabel index="02">Los equipos</SectionLabel>
          <h2
            className="mt-6 max-w-3xl text-[1.85rem] font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-[clamp(2.5rem,3.4vw,3.4rem)]"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.035em" }}
          >
            Tres equipos.
            <span className="text-[var(--text-3)]"> Un solo software.</span>
          </h2>
        </Reveal>
        {/* Primera tarjeta más ancha: la caravana es el equipo que más se vende. */}
        <div className="mt-12 grid gap-4 lg:grid-cols-[1.25fr_1fr_1fr]">
          {EQUIPOS.map((e, i) => (
            <Reveal key={e.nombre} delay={i * 0.08}>
              <article className="h-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
                <div className="relative aspect-[4/3] bg-[var(--surface-up)]">
                  <Image src={e.foto} alt={e.nombre} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
                </div>
                <div className="p-5 sm:p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--green)]">{e.para}</p>
                  <h3 className="mt-2 text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                    {e.nombre}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-2)]">{e.que}</p>
                  <p className="mt-5 border-t border-[var(--border)] pt-4 text-lg font-bold tabular-nums" style={{ fontFamily: "var(--font-display)" }}>
                    {e.precio}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
