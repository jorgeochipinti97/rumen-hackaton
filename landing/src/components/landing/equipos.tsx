import { Check } from "lucide-react";
import { LandingPhoto } from "@/components/landing/landing-photo";
import { Grain, SectionLabel } from "@/components/landing/landing-ui";
import { Reveal } from "@/components/landing/reveal";
import { BotonInteres } from "@/components/landing/boton-interes";
import { FotoFlip, type Especificacion } from "@/components/landing/foto-flip";

// Qué mide cada equipo: hardware/README.md. Sin precios: la landing es para pedir información.
const EQUIPOS = [
  {
    nombre: "Caravana inteligente",
    interes: "caravanas",
    specs: [
      { funcion: "Procesador", pieza: "Nordic nRF52840", detalle: "Bajo consumo, firmware sobre Zephyr RTOS" },
      { funcion: "Radio", pieza: "Semtech SX1262", detalle: "LoRaWAN 915 MHz hasta la antena del campo" },
      { funcion: "Posición", pieza: "u-blox MAX-M10S", detalle: "GPS por intervalos y ante cada evento" },
      { funcion: "Movimiento", pieza: "ST LIS2DW12", detalle: "Acelerómetro de 3 ejes: pasos, celo, quietud" },
      { funcion: "Temperatura", pieza: "TI TMP117", detalle: "Precisión de ±0,1 °C" },
      { funcion: "Firma", pieza: "Microchip ATECC608B", detalle: "Un animal, una clave: cada lectura firmada" },
      { funcion: "Energía", pieza: "Celda solar + LiPo", detalle: "Carga con poca luz (TI BQ25570)" },
    ] as Especificacion[],
    cta: "Quiero las caravanas",
    foto: "/home/caravana.jpg",
    para: "Hacienda",
    titular: "Cada animal, en el mapa.",
    que: "Va en la oreja. Dice dónde está, cuánto se mueve y su temperatura. Si una vaca se queda quieta o sale del campo, te llega el aviso por WhatsApp.",
    mide: ["Posición GPS", "Pasos y actividad", "Temperatura ±0,1 °C", "Lectura firmada"],
  },
  {
    nombre: "Sonda de silobolsa",
    interes: "sondas",
    specs: [
      { funcion: "Procesador", pieza: "Espressif ESP32-C3", detalle: "Lee, firma y transmite cada medición" },
      { funcion: "Radio", pieza: "HopeRF RFM95W", detalle: "LoRaWAN 915 MHz (Semtech SX1276)" },
      { funcion: "CO2", pieza: "Sensirion STC31-C", detalle: "0 a 100 % en volumen, entre los granos" },
      { funcion: "Humedad", pieza: "Sensirion SHT45", detalle: "Humedad relativa y temperatura de la bolsa" },
      { funcion: "Firma", pieza: "Microchip ATECC608B", detalle: "ECDSA P-256 en cada lectura" },
      { funcion: "Energía", pieza: "Panel 2 W + 18650", detalle: "Cargador solar MPPT CN3791" },
    ] as Especificacion[],
    cta: "Quiero las sondas",
    foto: "/home/sonda-en-silobolsa.jpg",
    para: "Grano",
    titular: "La bolsa avisa antes.",
    que: "Se clava en la bolsa y mide lo que el INTA recomienda seguir. Cuando el CO2 sube, te enterás antes de que el grano se deteriore, no cuando ya es tarde.",
    mide: ["CO2 0 a 100 %", "Humedad", "Temperatura", "Panel solar"],
  },

];

const KITS = [
  { nombre: "Kit grano", trae: "1 antena + sondas para tus silobolsas" },
  { nombre: "Kit hacienda", trae: "1 antena + caravanas para tu rodeo" },
];

const INCLUYE = ["Software de Rumen incluido", "Sin abono mensual", "Antena LoRaWAN: anda sin 4G", "Avisos por WhatsApp", "Lecturas firmadas para el banco", "Se paga en cuotas dentro del crédito"];

const titulo = { fontFamily: "var(--font-display)", letterSpacing: "-0.035em" } as const;

export function Equipos() {
  return (
    <section id="equipos" className="relative scroll-mt-4 bg-[var(--bg)] pb-20 pt-5 sm:pb-28 sm:pt-20 lg:pb-32">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10">
        {/* En el teléfono esto asoma debajo del 3D: la flecha dice que se sigue bajando por acá. */}
        <a href="#equipos" aria-hidden="true" tabIndex={-1} className="mx-auto mb-3 flex h-6 w-10 items-center justify-center text-[var(--text-3)] sm:hidden">
          <svg viewBox="0 0 24 24" className="h-5 w-5 animate-bounce" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </a>
        <Reveal className="text-center">
          <SectionLabel className="justify-center">Los equipos</SectionLabel>
          <h2 className="mt-6 text-[1.85rem] font-bold leading-[1.05] tracking-tight text-[var(--text)] sm:text-4xl lg:text-[3.4rem]" style={titulo}>
            Lo que acabás de ver,
            <span className="text-[var(--text-3)]"> lo miden estos dos.</span>
          </h2>
        </Reveal>

        <div className="mt-10 space-y-5 sm:mt-20 sm:space-y-8">
          {EQUIPOS.map((e, i) => (
            <Reveal key={e.nombre} delay={0.04}>
              <article className="grid overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] lg:grid-cols-2">
                <FotoFlip
                  foto={e.foto}
                  nombre={e.nombre}
                  specs={e.specs}
                  className={`aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[38rem] ${i % 2 ? "lg:order-2" : ""}`}
                />
                <div className="flex flex-col justify-center p-5 sm:p-10 lg:p-14">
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
                  <div>
                    <BotonInteres interes={e.interes}>{e.cta}</BotonInteres>
                  </div>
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
                  Pagás una vez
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
                Quiero recibir la información
              </a>
              <p className="mt-3 text-center text-[12px] text-[var(--text-3)]">Las cantidades se arman según tu campo.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
