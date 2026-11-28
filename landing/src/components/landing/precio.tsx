import { SectionLabel } from "@/components/landing/landing-ui";
import { Reveal } from "@/components/landing/reveal";

const KITS = [
  { nombre: "Kit grano", trae: "1 antena + 3 sondas", precio: "USD 1.180 a 1.400" },
  { nombre: "Kit hacienda", trae: "1 antena + 50 caravanas", precio: "USD 6.900 a 8.000" },
  { nombre: "Kit hacienda con metano", trae: "Kit hacienda + 5 medidores de metano", precio: "USD 7.300 a 8.500" },
];

export function Precio() {
  return (
    <section className="border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.15fr] lg:px-10 lg:py-28">
        <Reveal>
          <SectionLabel index="04">Precio</SectionLabel>
          <h2
            className="mt-6 text-[1.85rem] font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-[clamp(2.5rem,3.4vw,3.4rem)]"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.035em" }}
          >
            El kit se paga una vez.
            <span className="text-[var(--text-3)]"> El software va incluido.</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--text-2)]">
            Sin abono mensual. Si sacás crédito con nosotros, el kit entra en las cuotas.
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {KITS.map((k) => (
              <li key={k.nombre} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                <div>
                  <p className="text-lg font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                    {k.nombre}
                  </p>
                  <p className="text-sm text-[var(--text-3)]">{k.trae}</p>
                </div>
                <p className="font-mono text-[15px] font-semibold tabular-nums">{k.precio}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-[var(--text-3)]">Precios estimados en dólares. Las cantidades se ajustan a tu campo.</p>
        </Reveal>
      </div>
    </section>
  );
}
