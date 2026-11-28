import Image from "next/image";
import { SectionLabel } from "@/components/landing/landing-ui";
import { Reveal } from "@/components/landing/reveal";

// Los mismos cuatro de la lámina de reservas del pitch (pitch/vercel_build.py).
const PRODUCTORES = [
  { nombre: "Octavio Intropido", donde: "Buenos Aires", foto: "/sat/octavio.jpg", campos: 2, cabezas: "245", desde: "09/2026" },
  { nombre: "Juan Bortairy", donde: "Entre Ríos", foto: "/sat/juan.jpg", campos: 2, cabezas: "338", desde: "10/2026" },
  { nombre: "La Cara Negra", donde: "Buenos Aires", foto: "/sat/caranegra.jpg", campos: 4, cabezas: "2.364", desde: "03/2026" },
  { nombre: "Mariano Lanz", donde: "Corrientes", foto: "/sat/mariano.jpg", campos: 1, cabezas: "10.927", desde: "09/2026" },
];

export function Reservaron() {
  return (
    <section className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 sm:py-24 lg:px-10 lg:py-28">
        <Reveal>
          <SectionLabel index="05">Ya reservaron</SectionLabel>
          <h2
            className="mt-6 max-w-3xl text-[1.85rem] font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-[clamp(2.5rem,3.4vw,3.4rem)]"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.035em" }}
          >
            Cuatro productores
            <span className="text-[var(--text-3)]"> ya reservaron su kit.</span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-2)]">Todos ya usan Rumen360 en su campo.</p>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTORES.map((p, i) => (
            <Reveal key={p.nombre} delay={i * 0.06}>
              <article className="h-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
                <div className="relative aspect-[4/3] bg-[var(--surface-up)]">
                  <Image src={p.foto} alt={`Campo de ${p.nombre} por satélite`} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                  <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "linear-gradient(to top, rgba(16,18,8,.85) 0%, transparent 60%)" }} />
                  <p className="absolute left-3 top-3 rounded-full bg-[rgba(16,18,8,.6)] px-2 py-0.5 font-mono text-[10px] text-[var(--on-ink-2)]">Su campo, por satélite</p>
                  <div className="absolute inset-x-4 bottom-3 text-[var(--on-ink)]">
                    <h3 className="text-lg font-bold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
                      {p.nombre}
                    </h3>
                    <p className="text-[13px] text-[var(--on-ink-2)]">{p.donde}</p>
                  </div>
                </div>
                <dl className="grid grid-cols-3 divide-x divide-[var(--border)] border-b border-[var(--border)]">
                  {[
                    ["Campos", String(p.campos)],
                    ["Cabezas", p.cabezas],
                    ["En Rumen", p.desde],
                  ].map(([k, v]) => (
                    <div key={k} className="px-3 py-3">
                      <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--text-3)]">{k}</dt>
                      <dd className="mt-1 text-[15px] font-bold tabular-nums" style={{ fontFamily: "var(--font-display)" }}>
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="flex items-center gap-2 px-4 py-3 text-[13px] font-semibold text-[var(--green)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
                  Reservó 1 kit hacienda
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
