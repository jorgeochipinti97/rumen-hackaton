import Link from "next/link";
import { Fondo } from "@/components/Shell";

const ROLES = [
  { href: "/productor", n: "01", nombre: "Productor", que: "Pide el crédito y sigue su hacienda y su grano.", hace: ["Solicita", "Acepta la oferta", "Ve su garantía en vivo"], foto: "/img/ganado.jpg", foco: "50% 62%" },
  { href: "/tac", n: "02", nombre: "Rumen TAC", que: "Verifica al productor y arma el legajo sellado.", hace: ["Consulta las fuentes", "Cotiza y sella", "Lo manda a quien presta"], foto: "/img/caravana.jpg", foco: "50% 45%" },
  { href: "/presta", n: "03", nombre: "Prestamista", que: "Banco o privado: decide y ve la garantía todos los días.", hace: ["Define tasa y plazo", "Sigue los cobros", "Vigila la garantía"], foto: "/img/silobolsa.jpg", foco: "40% 50%" },
];

export default function Entrada() {
  return (
    <>
      <Fondo />
      <main className="entra mx-auto flex min-h-[100dvh] max-w-[1500px] flex-col gap-6 px-4 py-6 md:gap-8 md:px-10 md:py-9">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-verde md:text-sm">Trazabilidad Apta Crédito</p>
            <h1 className="mt-2 text-5xl font-semibold leading-none tracking-tighter md:text-7xl">Rumen <span className="text-verde">TAC</span></h1>
          </div>
          <p className="max-w-[34ch] text-lg leading-snug text-suave md:text-right md:text-xl">Crédito al ritmo del campo. <span className="text-tinta">Elegí cómo querés entrar.</span></p>
        </header>

        <div className="flex flex-1 flex-col gap-3 md:min-h-[520px] md:flex-row md:gap-4">
          {ROLES.map((r) => (
            <Link key={r.href} href={r.href} className="group relative flex min-h-[200px] flex-1 flex-col justify-end overflow-hidden rounded-[30px] border border-white/15 shadow-[0_30px_70px_-30px_rgba(0,0,0,.8)] outline-none transition-[flex-grow,border-color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-verde/60 focus-visible:border-verde active:scale-[0.99]">
              <img src={r.foto} alt="" width={1600} height={900} className="absolute inset-0 size-full object-cover transition duration-[900ms] ease-out" style={{ objectPosition: r.foco }} />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,20,15,.15)_0%,rgba(6,20,15,.28)_38%,rgba(6,20,15,.9)_78%,#06140f_100%)]" />
              <div className="absolute inset-0 bg-verde/[0.06] mix-blend-overlay" />
              <span className="absolute left-5 top-5 rounded-full border border-white/25 bg-black/30 px-3 py-1 font-mono text-xs tracking-wider text-white/85 backdrop-blur-md md:left-7 md:top-7">{r.n}</span>
              <div className="relative p-5 md:p-8">
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-verde">Entrar como</div>
                <div className="mt-1 flex items-end justify-between gap-4">
                  <h2 className="text-4xl font-semibold leading-none tracking-tighter md:text-5xl">{r.nombre}</h2>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-verde text-xl text-[#06201a] shadow-[0_10px_30px_rgba(78,227,162,.35)] transition duration-300 group-hover:translate-x-1 md:size-14">→</span>
                </div>
                <p className="mt-3 max-w-[36ch] text-[17px] leading-snug text-white/80">{r.que}</p>
                <ul className="mt-4 flex flex-wrap gap-2 max-md:hidden">
                  {r.hace.map((h) => <li key={h} className="whitespace-nowrap rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-sm text-white/85 backdrop-blur-md">{h}</li>)}
                </ul>
              </div>
            </Link>
          ))}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-suave">
          <span>Hacienda y grano, a la vista de quien presta.</span>
          <Link href="/wpp" className="vidrio rounded-full px-4 py-2 font-medium text-tinta transition hover:bg-white/15">Vincular WhatsApp →</Link>
        </footer>
      </main>
    </>
  );
}
