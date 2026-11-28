import { Check } from "lucide-react";
import { SectionLabel } from "@/components/landing/landing-ui";
import { Reveal } from "@/components/landing/reveal";
import { Producto3D, type Producto } from "@/components/landing/producto-3d";

// Qué mide cada equipo: hardware/README.md. Sin precios: la landing es para pedir información.
const EQUIPOS: Producto[] = [
  {
    equipo: "caravana",
    nombre: "Caravana inteligente",
    lectura: [
      { rotulo: "Temperatura", base: 38.4, paso: 0.1, decimales: 1, unidad: "°C" },
      { rotulo: "Pasos de hoy", base: 4212, paso: 3, decimales: 0, unidad: "pasos" },
      { rotulo: "Batería", base: 87, paso: 0, decimales: 0, unidad: "% bat." },
    ],
    interes: "caravanas",
    specs: [
      { funcion: "Procesador", pieza: "Nordic nRF52840", detalle: "Bajo consumo, firmware sobre Zephyr RTOS", beneficio: "Gasta tan poco que se mantiene con su propia celda solar." },
      { funcion: "Radio", pieza: "Semtech SX1262", detalle: "LoRaWAN 915 MHz hasta la antena del campo", beneficio: "Anda sin 4G: no dependés de la señal del celular." },
      { funcion: "Posición", pieza: "u-blox MAX-M10S", detalle: "GPS por intervalos y ante cada evento", beneficio: "Sabés en qué potrero está cada animal y te avisa si sale del campo." },
      { funcion: "Movimiento", pieza: "ST LIS2DW12", detalle: "Acelerómetro de 3 ejes: pasos, celo, quietud", beneficio: "Te enterás del celo, o si un animal se queda quieto." },
      { funcion: "Temperatura", pieza: "TI TMP117", detalle: "Precisión de ±0,1 °C", beneficio: "Si un animal levanta fiebre, te llega el aviso." },
      { funcion: "Firma", pieza: "Microchip ATECC608B", detalle: "Un animal, una clave: cada lectura firmada", beneficio: "El dato vale ante quien presta: nadie puede inventar una lectura." },
      { funcion: "Energía", pieza: "Celda solar + LiPo", detalle: "Carga con poca luz (TI BQ25570)", beneficio: "Se carga sola con el sol: no hay que sacarla de la oreja." },
    ],
    cta: "Quiero las caravanas",
    foto: "/home/caravana.jpg",
    para: "Hacienda",
    titular: "Cada animal, en el mapa.",
    que: "Va en la oreja. Dice dónde está, cuánto se mueve y su temperatura. Si una vaca se queda quieta o sale del campo, te llega el aviso por WhatsApp.",
    mide: ["Posición GPS", "Pasos y actividad", "Temperatura ±0,1 °C", "Lectura firmada"],
  },
  {
    equipo: "sonda",
    nombre: "Sonda de silobolsa",
    lectura: [
      { rotulo: "CO2", base: 3.1, paso: 0.1, decimales: 1, unidad: "% CO2" },
      { rotulo: "Humedad relativa", base: 63.7, paso: 0.2, decimales: 1, unidad: "% HR" },
      { rotulo: "Temperatura", base: 17.6, paso: 0.1, decimales: 1, unidad: "°C" },
    ],
    interes: "sondas",
    specs: [
      { funcion: "Procesador", pieza: "Espressif ESP32-C3", detalle: "Lee, firma y transmite cada medición", beneficio: "Mide y manda sola: no hace falta ir hasta la bolsa." },
      { funcion: "Radio", pieza: "HopeRF RFM95W", detalle: "LoRaWAN 915 MHz (Semtech SX1276)", beneficio: "Anda sin 4G: no dependés de la señal del celular." },
      { funcion: "CO2", pieza: "Sensirion STC31-C", detalle: "0 a 100 % en volumen, entre los granos", beneficio: "Te avisa cuando el grano empieza a deteriorarse, antes de perderlo." },
      { funcion: "Humedad", pieza: "Sensirion SHT45", detalle: "Humedad relativa y temperatura de la bolsa", beneficio: "Sabés si la bolsa está segura o en riesgo, con los valores del INTA." },
      { funcion: "Firma", pieza: "Microchip ATECC608B", detalle: "ECDSA P-256 en cada lectura", beneficio: "Tu grano sirve de garantía: la lectura no se puede falsificar." },
      { funcion: "Energía", pieza: "Panel 2 W + 18650", detalle: "Cargador solar MPPT CN3791", beneficio: "Sigue midiendo los días sin sol." },
    ],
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

const PAGOS = [
  { cuando: "Hoy", pago: "El kit" },
  { cuando: "Mes 1", pago: "$ 0" },
  { cuando: "Mes 2", pago: "$ 0" },
  { cuando: "Año 1", pago: "$ 0" },
  { cuando: "Siempre", pago: "$ 0" },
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

      </div>

      <div className="mt-4 sm:mt-10">
        {EQUIPOS.map((e, i) => (
          <Producto3D key={e.nombre} producto={e} indice={i} invertido={i % 2 === 1} />
        ))}
      </div>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10">

        <div className="mt-10 pt-14 sm:mt-16 sm:pt-24">
          <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
            <Reveal>
              <SectionLabel>El kit</SectionLabel>
              <p className="mt-6 text-[3.6rem] font-bold leading-[0.9] text-[var(--text)] sm:text-[5.5rem] lg:text-[7rem]" style={{ ...titulo, letterSpacing: "-0.055em" }}>
                Pagás
                <br />
                <span className="text-[var(--green)]">una vez.</span>
              </p>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-[var(--text-2)] sm:text-[19px]">El software va incluido. Sin abono mensual, ni el primer mes ni nunca.</p>

              <ol className="relative mt-12 grid grid-cols-5 sm:mt-16" aria-label="Qué pagás y cuándo">
                <span aria-hidden="true" className="absolute left-[10%] right-[10%] top-[7px] h-px bg-[var(--border)]" />
                {PAGOS.map((p, i) => (
                  <li key={p.cuando} className="relative flex flex-col items-center text-center">
                    <span className={`relative h-[15px] w-[15px] rounded-full border ${i === 0 ? "border-[var(--green)] bg-[var(--green)] shadow-[0_0_0_6px_color-mix(in_srgb,var(--green)_18%,transparent)]" : "border-[var(--border)] bg-[var(--bg)]"}`} />
                    <span className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-3)] sm:text-[11px]">{p.cuando}</span>
                    <span className={`mt-1.5 text-[1.15rem] font-bold tracking-tight sm:text-[1.5rem] ${i === 0 ? "text-[var(--text)]" : "text-[var(--text-3)]"}`} style={titulo}>
                      {p.pago}
                    </span>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={0.08} className="lg:pt-10">
              <ul>
                {KITS.map((k, i) => (
                  <li key={k.nombre} className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-3 py-4 sm:py-5">
                    <span className="font-mono text-[11px] text-[var(--green)]">0{i + 1}</span>
                    <div>
                      <p className="text-[1.7rem] font-bold leading-none text-[var(--text)] sm:text-[2.2rem]" style={titulo}>
                        {k.nombre}
                      </p>
                      <p className="mt-2 text-[15px] text-[var(--text-2)] sm:text-[16px]">{k.trae}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <ul className="grid gap-x-8 gap-y-3 pt-7 sm:grid-cols-2">
                {INCLUYE.map((x) => (
                  <li key={x} className="flex items-center gap-2.5 text-[14px] text-[var(--text-2)]">
                    <Check className="h-4 w-4 shrink-0 text-[var(--green)]" />
                    {x}
                  </li>
                ))}
              </ul>
              <a
                href="#reservar"
                className="mt-9 flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-[var(--hero-cta)] text-[16px] font-semibold text-[var(--hero-cta-on)] shadow-[0_12px_30px_-14px_rgb(22_163_74_/_0.7)] transition hover:brightness-95 active:scale-[0.985]"
              >
                Quiero recibir la información
              </a>
              <p className="mt-3 text-center text-[12px] text-[var(--text-3)]">Las cantidades se arman según tu campo.</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
