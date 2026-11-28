import Image from "next/image";
import { FormReserva } from "@/components/FormReserva";
import { Simulacion } from "@/components/Simulacion";

const EQUIPOS = [
  {
    nombre: "Caravana inteligente",
    foto: "/caravana.png",
    para: "Hacienda",
    que: "Va en la oreja. Dice dónde está cada animal, cuánto se mueve y su temperatura. Si una vaca se queda quieta o sale del campo, te avisa.",
    precio: "USD 130 a 150",
  },
  {
    nombre: "Sonda de silobolsa",
    foto: "/sonda-en-silobolsa.png",
    para: "Grano",
    que: "Se clava en la bolsa y mide CO2, humedad y temperatura. Avisa antes de que el grano se deteriore, no cuando ya es tarde.",
    precio: "USD 260 a 300",
  },
  {
    nombre: "Medidor de metano",
    foto: "/metano.png",
    para: "Hacienda",
    que: "Va cerca del morro. Cuenta cada eructo y cuánto metano hubo, para conocer la huella de tu rodeo animal por animal.",
    precio: "USD 80 a 100",
  },
];

const KITS = [
  { nombre: "Kit grano", trae: "1 antena + 3 sondas", precio: "USD 1.180 a 1.400" },
  { nombre: "Kit hacienda", trae: "1 antena + 50 caravanas", precio: "USD 6.900 a 8.000" },
  { nombre: "Kit hacienda con metano", trae: "Kit hacienda + 5 medidores", precio: "USD 7.300 a 8.500" },
];

const PREGUNTAS = [
  { p: "¿Cuándo llegan los equipos?", r: "Las primeras entregas son desde marzo. La lista de espera define el orden." },
  { p: "¿Pago algo ahora?", r: "No. Dejás tus datos, te escribimos por WhatsApp y armamos el kit según tu campo. Recién ahí se paga." },
  { p: "¿Necesito señal de celular en el campo?", r: "No. La antena LoRaWAN del kit cubre el campo y manda los datos aunque no haya 4G en los potreros." },
  { p: "¿Hay que pagar un abono?", r: "No. El kit se paga una vez y el software de Rumen va incluido. Lo podés pagar en cuotas dentro del crédito." },
  { p: "¿Cómo me ayuda a conseguir crédito?", r: "Los datos que mide el kit van firmados por cada equipo. Con eso le mostramos a un banco o a un privado que tu hacienda y tu grano existen y están bien, todos los días, y le llevamos tu pedido con la cotización armada." },
];

export default function Reservas() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-borde/60 bg-fondo/85 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <a href="#" className="font-display text-lg font-extrabold tracking-tight">
            Rumen <span className="text-acento">TAC</span>
          </a>
          <a href="#reservar" className="inline-flex min-h-11 items-center rounded-full bg-acento px-5 text-sm font-semibold text-acento-texto active:scale-[0.98]">
            Reservar
          </a>
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:pt-20">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-acento">Trazabilidad apta crédito · entregas desde marzo</p>
          <h1 className="mt-4 max-w-4xl font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-7xl">
            Tu hacienda vale. <span className="text-suave">Que el banco lo vea.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-suave">
            Caravanas, sondas de silobolsa y medidores de metano con el software de Rumen incluido. Lo que medís todos los días se convierte en garantía para conseguir crédito y agrandar el rodeo sin vender lo tuyo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#reservar" className="inline-flex min-h-12 items-center rounded-full bg-acento px-6 font-semibold text-acento-texto active:scale-[0.98]">
              Reservar mi lugar
            </a>
            <a href="#campo" className="inline-flex min-h-12 items-center rounded-full border border-borde px-6 font-semibold active:scale-[0.98]">
              Probar el campo en vivo
            </a>
          </div>
        </section>

        <section id="campo" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Probalo antes de reservar.</h2>
          <p className="mt-2 max-w-2xl text-suave">Este campo es una simulación con los mismos datos que mandan los equipos. Tocá una vaca o una silobolsa y mirá qué mide.</p>
          <div className="mt-6">
            <Simulacion />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Tres equipos. Un solo software.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {EQUIPOS.map((e) => (
              <article key={e.nombre} className="overflow-hidden rounded-2xl border border-borde bg-tarjeta">
                <Image src={e.foto} alt={e.nombre} width={1600} height={1200} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[4/3] w-full object-cover" />
                <div className="p-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-acento">{e.para}</p>
                  <h3 className="mt-1 font-display text-xl font-bold">{e.nombre}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-suave">{e.que}</p>
                  <p className="mt-4 font-display text-lg font-bold">{e.precio}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-borde bg-fondo-2">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">El kit se paga una vez.</h2>
              <p className="mt-3 text-suave">El software va incluido y no hay abono mensual. Si sacás crédito con nosotros, el kit entra en las cuotas.</p>
            </div>
            <ul className="divide-y divide-borde">
              {KITS.map((k) => (
                <li key={k.nombre} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                  <div>
                    <p className="font-display text-lg font-bold">{k.nombre}</p>
                    <p className="text-sm text-suave">{k.trae}</p>
                  </div>
                  <p className="font-mono font-semibold tabular-nums">{k.precio}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="reservar" className="mx-auto grid max-w-6xl scroll-mt-20 gap-10 px-4 py-16 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Reservá tu kit.</h2>
            <p className="mt-3 text-suave">Las primeras entregas son desde marzo y van por orden de lista. Te lleva 30 segundos.</p>
            <dl className="mt-8 divide-y divide-borde">
              {PREGUNTAS.map((q) => (
                <div key={q.p} className="py-4">
                  <dt className="font-semibold">{q.p}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-suave">{q.r}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <FormReserva />
          </div>
        </section>
      </main>

      <footer className="border-t border-borde">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-suave">
          <p>
            Rumen <span className="font-semibold text-texto">TAC</span> · de Rumen360
          </p>
          <p>Precios estimados en dólares. Pueden cambiar hasta la entrega.</p>
        </div>
      </footer>
    </>
  );
}
