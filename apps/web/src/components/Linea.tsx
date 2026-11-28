import type { Pedido } from "@/lib/api";
import { hora } from "@/lib/api";

const PASOS = [
  ["pedido", "Pedido"],
  ["cotizado", "Cotizado"],
  ["enviado", "Enviado"],
  ["aprobado", "Aprobado"],
  ["activo", "Activo"],
] as const;

/** Dónde está el pedido y quién hizo cada paso. */
export function Linea({ pedido }: { pedido: Pedido | null }) {
  const hecho = (paso: string) => pedido?.eventos.find((e) => e.paso === paso);
  return (
    <ol className="grid grid-cols-5 gap-3">
      {PASOS.map(([paso, nombre], i) => {
        const e = hecho(paso);
        return (
          <li key={paso} className={`rounded-xl border px-4 py-3 ${e ? "border-verde/50 bg-verde/[0.06]" : "border-linea"}`}>
            <div className="flex items-baseline justify-between">
              <span className={`text-[15px] font-medium ${e ? "text-verde" : "text-suave"}`}>{i + 1}. {nombre}</span>
              {e && <span className="font-mono text-xs text-suave">{hora(e.ts)}</span>}
            </div>
            <div className="mt-1 truncate text-sm text-suave">{e ? e.quien : "—"}</div>
          </li>
        );
      })}
    </ol>
  );
}
