"use client";
import { useState } from "react";
import type { Pedido } from "@/lib/api";
import { nf, useAccion } from "@/lib/api";
import { Ficha } from "./Ficha";
import { Garantia } from "./Garantia";
import { Boton, Dato, Fallo, Rotulo, Tarjeta } from "./ui";

const NOVILLO = 4061;
const campo = "mt-1 w-full rounded-lg border border-linea bg-black/20 px-3 py-2.5 text-lg outline-none focus:border-verde";
const Espera = ({ children }: { children: React.ReactNode }) => <Tarjeta><p className="text-lg text-suave">{children}</p></Tarjeta>;

export function Productor({ pedido }: { pedido: Pedido | null }) {
  const [f, setF] = useState({ cuit: "", cantidad: 10, precio: 2500000, plazo: 5, kit: true });
  const crear = useAccion<typeof f>(() => "/pedidos", (v) => v);
  const aceptar = useAccion<number>((id) => `/pedidos/${id}/aceptar`);
  const nuevo = !pedido || pedido.paso === "rechazado" || pedido.paso === "activo";
  const [otro, setOtro] = useState(false);

  if (pedido?.paso === "aprobado" && pedido.oferta)
    return (
      <Tarjeta realce>
        <Rotulo>Te aprobaron el crédito</Rotulo>
        <div className="mt-5 grid grid-cols-3 gap-6">
          <Dato rotulo="Recibís" valor={`$ ${nf(pedido.cotizacion!.hacienda.pesos)}`} nota={`Para ${pedido.cantidad} vientres, más el kit`} />
          <Dato rotulo="Pagás por año" valor={`${nf(pedido.oferta.cuotaKg)} kg de novillo`} nota={`${pedido.oferta.plazo} años · ${pedido.oferta.tasa} % anual`} />
          <Dato rotulo="En total" valor={`${nf(pedido.oferta.totalKg)} kg`} nota="Con los terneros de cada año" />
        </div>
        <Boton className="mt-6" onClick={() => aceptar.mutate(pedido.id)} disabled={aceptar.isPending}>Aceptar la oferta</Boton>
        <Fallo error={aceptar.error} />
      </Tarjeta>
    );

  if (pedido?.paso === "activo" && !otro)
    return (
      <div className="space-y-5">
        <Tarjeta realce>
          <div className="flex items-center justify-between">
            <div>
              <Rotulo>Crédito activo</Rotulo>
              <p className="mt-2 text-2xl font-semibold tracking-tight">Pagás {nf(pedido.oferta!.cuotaKg)} kg de novillo por año, {pedido.oferta!.plazo} años.</p>
            </div>
            <Boton tono="borde" onClick={() => setOtro(true)}>Pedir otro crédito</Boton>
          </div>
        </Tarjeta>
        <Garantia cantidad={pedido.cantidad} />
      </div>
    );

  if (!nuevo && !otro) return <Espera>{pedido!.paso === "enviado" ? "Tu pedido ya está en manos de quien presta." : "Estamos verificando tus datos y armando la cotización."}</Espera>;

  const total = f.cantidad * f.precio;
  return (
    <Tarjeta>
      <Rotulo>Pedir un crédito · Comprar vientres</Rotulo>
      <form className="mt-5 grid grid-cols-4 gap-5" onSubmit={(e) => { e.preventDefault(); crear.mutate(f, { onSuccess: () => setOtro(false) }); }}>
        <label className="text-sm text-suave">Tu CUIT<input className={campo} inputMode="numeric" placeholder="11 números" value={f.cuit} onChange={(e) => setF({ ...f, cuit: e.target.value.replace(/\D/g, "").slice(0, 11) })} /></label>
        <label className="text-sm text-suave">Vientres a comprar<input className={campo} type="number" min={1} max={50} value={f.cantidad} onChange={(e) => setF({ ...f, cantidad: +e.target.value })} /></label>
        <label className="text-sm text-suave">Precio por vientre ($)<input className={campo} type="number" min={1} step={50000} value={f.precio} onChange={(e) => setF({ ...f, precio: +e.target.value })} /></label>
        <label className="text-sm text-suave">Plazo (años)<input className={campo} type="number" min={1} max={10} value={f.plazo} onChange={(e) => setF({ ...f, plazo: +e.target.value })} /></label>
        <label className="col-span-4 flex items-center gap-3 text-[15px]">
          <input type="checkbox" className="size-4 accent-[#4ee3a2]" checked={f.kit} onChange={(e) => setF({ ...f, kit: e.target.checked })} />
          Sumar el kit hacienda al crédito: 1 antena y {f.cantidad} caravanas, una por vientre.
        </label>
        <div className="col-span-4 flex items-center justify-between border-t border-linea pt-5">
          <Dato rotulo="Vas a pedir" valor={`${nf(Math.round(total / NOVILLO))} kg de novillo`} nota={`$ ${nf(total)} en vientres${f.kit ? ", más el kit" : ""}`} />
          <Boton type="submit" disabled={crear.isPending || f.cuit.length !== 11}>Pedir el crédito</Boton>
        </div>
      </form>
      <Fallo error={crear.error} />
    </Tarjeta>
  );
}

export function Tac({ pedido }: { pedido: Pedido | null }) {
  const cotizar = useAccion<number>((id) => `/pedidos/${id}/cotizar`);
  const enviar = useAccion<number>((id) => `/pedidos/${id}/enviar`);
  if (!pedido) return <Espera>Todavía no entró ningún pedido.</Espera>;

  if (pedido.paso === "pedido")
    return (
      <Tarjeta>
        <Rotulo>Pedido nuevo</Rotulo>
        <p className="mt-2 text-2xl font-semibold tracking-tight">CUIT {pedido.cuit} quiere comprar {pedido.cantidad} vientres a {pedido.plazo} años.</p>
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
      {pedido.paso === "activo" && <Garantia cantidad={pedido.cantidad} conControles />}
      {pedido.cotizacion && <Ficha c={pedido.cotizacion} />}
    </div>
  );
}
