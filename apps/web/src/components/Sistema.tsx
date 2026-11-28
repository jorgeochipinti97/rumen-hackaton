"use client";
import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { API_URL } from "@/lib/api";
import { Pastilla, Rotulo, Tarjeta } from "./ui";

type Conexion = { nombre: string; tipo: string; para: string; estado: "ok" | "alerta" | "apagado"; detalle: string };
const ESTADO = { ok: ["Conectado", "verde"], alerta: ["Revisar", "ambar"], apagado: ["Apagado", "gris"] } as const;
const punto = { ok: "bg-verde shadow-[0_0_12px_#4ee3a2]", alerta: "bg-ambar shadow-[0_0_12px_#f2b84b]", apagado: "bg-white/30" };
const GRUPOS = ["Gestión ganadera", "Estado", "Satélite", "Hardware", "Sello", "Agentes"];
const HACE = [
  ["Verifica", "Quién es el productor, qué debe y qué tiene declarado."],
  ["Cotiza", "El pedido en kilos de novillo, con la garantía valuada."],
  ["Sella", "La cotización queda con fecha cierta en Blockchain Federal."],
  ["Monitorea", "Cada animal y cada bolsa en garantía, con lecturas firmadas."],
];
const VEN = [
  ["Productor", "Sus préstamos, su garantía en vivo y cada dato que se consultó sobre él."],
  ["Rumen TAC", "Las solicitudes, las cotizaciones y el estado de cada conexión."],
  ["Prestamista", "La cotización verificada y la misma garantía en vivo."],
];
const leer = async () => (await fetch(`${API_URL}/conexiones`)).json() as Promise<Conexion[]>;
const useConexiones = () => useQuery({ queryKey: ["conexiones"], queryFn: leer, refetchInterval: 30000 });

function Carril({ children, paso }: { children: React.ReactNode; paso: number }) {
  const caja = useRef<HTMLDivElement>(null);
  const mover = (signo: number) => caja.current?.scrollBy({ left: signo * paso, behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={caja} className="carril -mx-8 flex gap-5 overflow-x-auto px-8 pb-6 pt-1">{children}<div className="w-3 shrink-0" /></div>
      <div className="absolute -top-12 right-0 flex gap-2">
        {[-1, 1].map((s) => (
          <button key={s} onClick={() => mover(s)} aria-label={s < 0 ? "Anterior" : "Siguiente"} className="vidrio flex size-10 items-center justify-center rounded-full text-lg transition hover:bg-white/15 active:scale-95">{s < 0 ? "←" : "→"}</button>
        ))}
      </div>
    </div>
  );
}

export function Conexiones() {
  const { data, isLoading, isError } = useConexiones();
  if (isLoading) return <div className="h-64 animate-pulse rounded-3xl bg-white/[0.04]" />;
  if (isError || !data) return <Tarjeta><p className="text-rojo">No se pudo leer el estado de las conexiones.</p></Tarjeta>;
  return (
    <Carril paso={380}>
      {data.map((c) => (
        <article key={c.nombre} className="vidrio flex h-60 w-[360px] shrink-0 flex-col rounded-3xl p-6 transition duration-300 hover:-translate-y-1">
          <div className="flex items-start justify-between gap-3">
            <div className="font-mono text-xs uppercase tracking-wider text-suave">{c.tipo}</div>
            <Pastilla tono={ESTADO[c.estado][1]}>{ESTADO[c.estado][0]}</Pastilla>
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight">{c.nombre}</div>
          <p className="mt-1 text-sm text-suave">{c.para}</p>
          <p className="mt-auto border-t border-white/10 pt-3 text-[15px] leading-snug">{c.detalle}</p>
        </article>
      ))}
    </Carril>
  );
}

export function Sistema() {
  const { data = [] } = useConexiones();
  const conectadas = data.filter((c) => c.estado === "ok").length;
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-x-40 -top-24 h-[900px] overflow-hidden">
        <div className="aurora left-[8%] top-10 size-[460px] bg-verde/35" />
        <div className="aurora right-[10%] top-52 size-[520px] bg-[#2a9d8f]/30" style={{ animationDelay: "-6s" }} />
        <div className="aurora left-[40%] top-[420px] size-[420px] bg-[#f2b84b]/15" style={{ animationDelay: "-10s" }} />
      </div>

      <div className="relative space-y-6">
        <div className="flex items-end justify-between gap-8">
          <div>
            <Rotulo>Todos ven lo mismo</Rotulo>
            <h1 className="mt-1 text-5xl font-semibold tracking-tighter">Cómo está armado el sistema</h1>
            <p className="mt-3 max-w-2xl text-lg text-suave">El productor, Rumen TAC y el prestamista miran las mismas fuentes, con el mismo estado.</p>
          </div>
          <div className="vidrio rounded-3xl px-7 py-5 text-right">
            <div className="text-5xl font-semibold tracking-tighter text-verde">{conectadas}<span className="text-2xl text-suave"> de {data.length}</span></div>
            <div className="font-mono text-xs uppercase tracking-wider text-suave">conexiones activas</div>
          </div>
        </div>

        <div className="pt-8">
          <Carril paso={560}>
            <section className="vidrio flex min-h-[470px] w-[540px] shrink-0 flex-col rounded-[28px] p-8">
              <Rotulo>1 · De dónde sale cada dato</Rotulo>
              <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-5">
                {GRUPOS.map((g) => (
                  <div key={g}>
                    <div className="font-mono text-xs uppercase tracking-wider text-suave">{g}</div>
                    <ul className="mt-2 space-y-2">
                      {data.filter((c) => c.tipo === g).map((c) => (
                        <li key={c.nombre} className="flex items-center gap-2.5 text-[15px]"><span className={`size-2 shrink-0 rounded-full ${punto[c.estado]}`} />{c.nombre}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
            <section className="vidrio vidrio-verde flex min-h-[470px] w-[540px] shrink-0 flex-col rounded-[28px] p-8">
              <Rotulo>2 · Qué hace Rumen TAC</Rotulo>
              <ol className="mt-5 space-y-5">
                {HACE.map(([que, como], k) => (
                  <li key={que} className="flex gap-4">
                    <span className="font-mono text-sm text-verde">0{k + 1}</span>
                    <div><div className="text-2xl font-semibold tracking-tight">{que}</div><p className="text-suave">{como}</p></div>
                  </li>
                ))}
              </ol>
              <p className="mt-auto border-t border-verde/25 pt-4 font-mono text-xs uppercase tracking-wider text-verde">API · servidor MCP · base de datos</p>
            </section>
            <section className="vidrio flex min-h-[470px] w-[540px] shrink-0 flex-col rounded-[28px] p-8">
              <Rotulo>3 · Quién lo ve</Rotulo>
              <ul className="mt-5 space-y-5">
                {VEN.map(([quien, que]) => (
                  <li key={quien}><div className="text-2xl font-semibold tracking-tight">{quien}</div><p className="text-suave">{que}</p></li>
                ))}
              </ul>
              <p className="mt-auto border-t border-white/10 pt-4 text-suave">Ninguno ve un dato que el otro no pueda ver.</p>
            </section>
          </Carril>
        </div>

        <div className="pt-6"><Rotulo>Estado de cada conexión, en vivo</Rotulo></div>
        <div className="pt-4"><Conexiones /></div>
      </div>
    </div>
  );
}
