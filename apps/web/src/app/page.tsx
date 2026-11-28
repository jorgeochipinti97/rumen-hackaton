import Link from "next/link";

const ROLES = [
  { href: "/productor", nombre: "Productor", que: "Pide el crédito y sigue su hacienda.", foto: "/img/ganado.jpg" },
  { href: "/tac", nombre: "Rumen TAC", que: "Verifica al productor y arma la cotización.", foto: "/img/caravana.jpg" },
  { href: "/presta", nombre: "Quien presta", que: "Aprueba y ve la garantía todos los días.", foto: "/img/silobolsa.jpg" },
];

/** La entrada: con qué rol se usa la plataforma. */
export default function Entrada() {
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[1360px] flex-col justify-center px-8 py-12">
      <p className="font-mono text-sm uppercase tracking-wider text-verde">Trazabilidad Apta Crédito</p>
      <h1 className="mt-3 text-7xl font-semibold tracking-tighter">Rumen <span className="text-verde">TAC</span></h1>
      <p className="mt-4 max-w-xl text-xl text-suave">Crédito al ritmo del campo. Hacienda y grano, a la vista de quien presta.</p>
      <div className="mt-12 grid grid-cols-[1.4fr_1fr_1fr] gap-5">
        {ROLES.map((r) => (
          <Link key={r.href} href={r.href} className="group relative h-[340px] overflow-hidden rounded-2xl border border-linea transition hover:border-verde/60 active:scale-[0.99]">
            <img src={r.foto} alt="" width={1600} height={900} className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06140f] via-[#06140f]/55 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7">
              <div className="font-mono text-xs uppercase tracking-wider text-verde">Entrar como</div>
              <div className="mt-1 text-3xl font-semibold tracking-tight">{r.nombre}</div>
              <p className="mt-1 text-suave">{r.que}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
