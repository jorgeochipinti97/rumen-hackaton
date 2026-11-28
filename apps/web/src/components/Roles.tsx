"use client";
import { useState } from "react";
import type { Pedido } from "@/lib/api";
import { useAccion } from "@/lib/api";
import { Ficha } from "./Ficha";
import { Garantia } from "./Garantia";
import { Boton, Dato, Fallo, Rotulo, Tarjeta } from "./ui";

const campo = "mt-1 w-full rounded-lg border border-linea bg-black/20 px-3 py-2.5 text-lg outline-none focus:border-verde";
const Espera = ({ children }: { children: React.ReactNode }) => <Tarjeta><p className="text-lg text-suave">{children}</p></Tarjeta>;

export function Tac({ pedido }: { pedido: Pedido | null }) {
  const cotizar = useAccion<number>((id) => `/pedidos/${id}/cotizar`);
  const enviar = useAccion<number>((id) => `/pedidos/${id}/enviar`);
  if (!pedido) return <Espera>Todavía no entró ningún pedido.</Espera>;

  if (pedido.paso === "pedido")
    return (
      <Tarjeta>
        <Rotulo>Pedido nuevo</Rotulo>
        <p className="mt-2 text-2xl font-semibold tracking-tight">{pedido.productor} quiere comprar {pedido.cantidad} vientres a {pedido.plazo} años.</p>
        <p className="mt-1 text-suave">{pedido.campo} · CUIT {pedido.cuit}</p>
        <p className="mt-2 text-suave">Al armar la cotización se consulta la central de deudores del Banco Central y se sella en Blockchain Federal Argentina.</p>
        <Boton className="mt-5" onClick={() => cotizar.mutate(pedido.id)} disabled={cotizar.isPending}>{cotizar.isPending ? "Verificando y sellando…" : "Verificar y armar la cotización"}</Boton>
        <Fallo error={cotizar.error} />
      </Tarjeta>
    );

  return (
    <div className="space-y-5">
      {pedido.paso === "cotizado" && (
        <Tarjeta realce>
          <div className="flex items-center justify-between">
            <p className="text-lg">La cotización está lista y sellada.</p>
            <Boton onClick={() => enviar.mutate(pedido.id)} disabled={enviar.isPending}>Mandar a quien presta</Boton>
          </div>
          <Fallo error={enviar.error} />
        </Tarjeta>
      )}
      {pedido.cotizacion && <Ficha c={pedido.cotizacion} />}
    </div>
  );
}

export function Presta({ pedido }: { pedido: Pedido | null }) {
  const [tasa, setTasa] = useState(8);
  const [plazo, setPlazo] = useState<number | null>(null);
  const resolver = useAccion<boolean>(() => `/pedidos/${pedido!.id}/resolver`, (aprobado) => ({ aprobado, tasa, plazo: plazo ?? pedido!.plazo }));
  if (!pedido || pedido.paso === "pedido" || pedido.paso === "cotizado") return <Espera>Todavía no te llegó ninguna cotización.</Espera>;
  if (pedido.paso === "rechazado") return <Espera>Rechazaste este pedido.</Espera>;

  return (
    <div className="space-y-5">
      {pedido.paso === "enviado" && (
        <Tarjeta realce>
          <Rotulo>Tu decisión</Rotulo>
          <div className="mt-4 flex items-end gap-5">
            <label className="text-sm text-suave">Tasa anual, en kilos de novillo (%)<input className={campo} type="number" min={0} step={0.5} value={tasa} onChange={(e) => setTasa(+e.target.value)} /></label>
            <label className="text-sm text-suave">Plazo (años)<input className={campo} type="number" min={1} max={10} value={plazo ?? pedido.plazo} onChange={(e) => setPlazo(+e.target.value)} /></label>
            <Boton onClick={() => resolver.mutate(true)} disabled={resolver.isPending}>Aprobar</Boton>
            <Boton tono="rojo" onClick={() => resolver.mutate(false)} disabled={resolver.isPending}>Rechazar</Boton>
          </div>
          <Fallo error={resolver.error} />
        </Tarjeta>
      )}
      {pedido.paso === "aprobado" && <Espera>Aprobaste el crédito. Falta que el productor acepte la oferta.</Espera>}
      {pedido.paso === "activo" && <Garantia comprometidos={pedido.cantidad} campo={pedido.campo} conControles />}
      {pedido.cotizacion && <Ficha c={pedido.cotizacion} />}
    </div>
  );
}
