import type { Pedido } from "@/lib/api";
import { hora } from "@/lib/api";
import { ROL } from "@/lib/estados";

const ETAPAS = [
  { nombre: "Solicitud", quien: ROL.productor, hecha: "pedido", enCurso: [] as string[] },
  { nombre: "Cotización", quien: ROL.tac, hecha: "enviado", enCurso: ["pedido", "cotizado"] },
  { nombre: "Aprobación", quien: ROL.presta, hecha: "aprobado", enCurso: ["enviado"] },
  { nombre: "Aceptación", quien: ROL.productor, hecha: "activo", enCurso: ["aprobado"] },
];

export function Linea({ pedido }: { pedido: Pedido | null }) {
  return (
    <ol className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {ETAPAS.map((e, i) => {
        const evento = pedido?.eventos.find((x) => x.paso === e.hecha);
        const enCurso = !evento && !!pedido && e.enCurso.includes(pedido.paso);
        const rechazada = !evento && pedido?.paso === "rechazado" && e.hecha === "aprobado";
        const marca = evento ? `Hecha · ${hora(evento.ts)}` : rechazada ? "Rechazada" : enCurso ? "En curso" : "Pendiente";
        return (
          <li key={e.nombre} className={`rounded-2xl border px-4 py-3 backdrop-blur ${evento ? "border-verde/50 bg-verde/[0.06]" : rechazada ? "border-rojo/50 bg-rojo/[0.06]" : enCurso ? "border-ambar/60 bg-ambar/[0.06]" : "border-linea opacity-60"}`}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-medium">{i + 1}. {e.nombre}</span>
              <span className={`font-mono text-xs uppercase tracking-wide ${evento ? "text-verde" : rechazada ? "text-rojo" : enCurso ? "text-ambar" : "text-suave"}`}>{marca}</span>
            </div>
            <div className="mt-1 text-sm text-suave">{e.quien}</div>
          </li>
        );
      })}
    </ol>
  );
}
