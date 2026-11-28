import Image from "next/image";
import { Check } from "lucide-react";
import { LandingPhoto } from "@/components/landing/landing-photo";
import { Grain, SectionLabel } from "@/components/landing/landing-ui";
import { Reveal } from "@/components/landing/reveal";

// Precios de venta y piezas de hardware/PRECIOS.md y hardware/README.md (estimados al 28/11/2026).
const EQUIPOS = [
  {
    nombre: "Caravana inteligente",
    foto: "/home/caravana.jpg",
    para: "Hacienda",
    titular: "Cada animal, en el mapa.",
    que: "Va en la oreja. Dice dónde está, cuánto se mueve y su temperatura. Si una vaca se queda quieta o sale del campo, te llega el aviso por WhatsApp.",
    mide: ["Posición GPS", "Pasos y actividad", "Temperatura ±0,1 °C", "Lectura firmada"],
    precio: "USD 130 a 150",
  },
  {
    nombre: "Sonda de silobolsa",
    foto: "/home/sonda-en-silobolsa.jpg",
    para: "Grano",
    titular: "La bolsa avisa antes.",
    que: "Se clava en la bolsa y mide lo que el INTA recomienda seguir. Cuando el CO2 sube, te enterás antes de que el grano se deteriore, no cuando ya es tarde.",
    mide: ["CO2 0 a 100 %", "Humedad", "Temperatura", "Panel solar"],
    precio: "USD 260 a 300",
  },
  {
    nombre: "Medidor de metano",
    foto: "/home/metano.jpg",
    para: "Hacienda",
    titular: "La huella, animal por animal.",
    que: "Va cerca del morro. Cuenta cada eructo y cuánto metano hubo. Sirve para conocer la huella de tu rodeo y ver qué animales emiten menos.",
    mide: ["Eructos por hora", "Metano por día", "Comparación del rodeo"],
    precio: "USD 80 a 100",
  },
];

const KITS = [
  { nombre: "Kit grano", trae: "1 antena + 3 sondas", precio: "USD 1.180 a 1.400" },
  { nombre: "Kit hacienda", trae: "1 antena + 10 caravanas", precio: "USD 1.700 a 2.000" },
  { nombre: "Kit hacienda con metano", trae: "Kit hacienda + 5 medidores", precio: "USD 2.100 a 2.500" },
];

const INCLUYE = ["Software de Rumen incluido", "Sin abono mensual", "Antena LoRaWAN: anda sin 4G", "Avisos por WhatsApp", "Lecturas firmadas para el banco", "Se paga en cuotas dentro del crédito"];

const titulo = { fontFamily: "var(--font-display)", letterSpacing: "-0.035em" } as const;

export function Equipos() {
  return (
    <section id="equipos" className="relative z-10 -mt-6 scroll-mt-4 rounded-t-[1.5rem] bg-[var(--bg)] pb-20 pt-16 sm:-mt-8 sm:rounded-t-[2rem] sm:pb-28 sm:pt-20 lg:-mt-10 lg:rounded-t-[2.5rem] lg:pb-32">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10">
        <Reveal className="text-center">
          <SectionLabel className="justify-center">Los equipos</SectionLabel>
          <h2 className="mt-6 text-[1.85rem] font-bold leading-[1.05] tracking-tight text-[var(--text)] sm:text-4xl lg:text-[3.4rem]" style={titulo}>
            Lo que acabás de ver,
            <span className="text-[var(--text-3)]"> lo miden estos tres.</span>
          </h2>
        </Reveal>

        <div className="mt-14 space-y-6 sm:mt-20 sm:space-y-8">
          {EQUIPOS.map((e, i) => (
            <Reveal key={e.nombre} delay={0.04}>
              <article className="grid overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] lg:grid-cols-2">
                <div className={`relative aspect-[4/3] bg-[var(--surface-up)] lg:aspect-auto lg:min-h-[30rem] ${i % 2 ? "lg:order-2" : ""}`}>
                  <Image src={e.foto} alt={e.nombre} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--green)]">
                    {e.para} · {e.nombre}
                  </p>
                  <h3 className="mt-4 text-[1.6rem] font-bold leading-[1.05] tracking-tight sm:text-[2.2rem]" style={titulo}>
                    {e.titular}
                  </h3>
                  <p className="mt-4 max-w-md text-[16px] leading-relaxed text-[var(--text-2)]">{e.que}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {e.mide.map((m) => (
                      <li key={m} className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-2)]">
                        {m}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-8 flex items-baseline gap-2 border-t border-[var(--border)] pt-6">
                    <span className="text-[1.6rem] font-bold tabular-nums sm:text-[2rem]" style={titulo}>
                      {e.precio}
                    </span>
                    <span className="text-[13px] text-[var(--text-3)]">por equipo</span>
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Los kits, en la tarjeta de precio del home de rumen360: banda ink arriba, cuerpo claro abajo. */}
        <Reveal delay={0.06}>
          <div className="mx-auto mt-16 max-w-3xl overflow-hidden rounded-3xl border border-[var(--border)] shadow-[0_24px_60px_-30px_rgb(15_42_29_/_0.45)] sm:mt-24">
            <div className="relative isolate overflow-hidden bg-[var(--ink)] px-5 py-10 text-center text-[var(--on-ink)] sm:px-8 sm:py-12">
              <div aria-hidden="true" className="absolute inset-0 opacity-30">
                <LandingPhoto src="/home/rodeo.webp" alt="" sizes="768px" scrim={false} />
              </div>
              <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "linear-gradient(to bottom, var(--ink) 0%, color-mix(in srgb, var(--ink) 30%, transparent) 40%, var(--ink) 100%)" }} />
              <Grain opacity={0.05} />
              <div className="relative">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--on-ink-dim)]">El kit</p>
                <p className="mt-3 text-[2.6rem] font-bold leading-none sm:text-[3.6rem]" style={titulo}>
                  Se paga una vez
                </p>
                <p className="mt-3 text-[15px] text-[var(--on-ink-2)]">El software va incluido. Sin abono mensual.</p>
              </div>
            </div>
            <div className="bg-[var(--surface)] px-5 py-6 sm:px-8 sm:py-8">
              <ul className="divide-y divide-[var(--border)]">
                {KITS.map((k) => (
                  <li key={k.nombre} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                    <div>
                      <p className="text-[17px] font-bold tracking-tight" style={titulo}>
                        {k.nombre}
                      </p>
                      <p className="text-[13px] text-[var(--text-3)]">{k.trae}</p>
                    </div>
                    <p className="font-mono text-[15px] font-semibold tabular-nums">{k.precio}</p>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 grid gap-x-6 gap-y-2.5 border-t border-[var(--border)] pt-6 sm:grid-cols-2">
                {INCLUYE.map((x) => (
                  <li key={x} className="flex items-center gap-2.5 text-[14px] text-[var(--text-2)]">
                    <Check className="h-4 w-4 shrink-0 text-[var(--green)]" />
                    {x}
                  </li>
                ))}
              </ul>
              <a
                href="#reservar"
                className="mt-8 flex min-h-[52px] w-full items-center justify-center rounded-xl bg-[var(--hero-cta)] text-[15px] font-semibold text-[var(--hero-cta-on)] transition hover:brightness-95 active:scale-[0.985]"
              >
                Reservar mi kit
              </a>
              <p className="mt-3 text-center text-[12px] text-[var(--text-3)]">Precios estimados en dólares. Las cantidades se ajustan a tu campo.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
