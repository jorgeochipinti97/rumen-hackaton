"use client";
import { useRef, useState } from "react";
import type { Pedido } from "@/lib/api";
import { nf, useAccion, useGarantia, usePedidos, usePerfil } from "@/lib/api";
import { Ficha } from "./Ficha";
import { Garantia } from "./Garantia";
import { Linea } from "./Linea";
import type { Tono } from "./Tablero";
import { ABIERTOS, destinoDe, Esqueleto, Fila, fotoDe, Indicadores, Portada, recientes, Seccion, SinConexion, suma, Titular } from "./Tablero";
import { Boton, Fallo, Rotulo, Tarjeta } from "./ui";

const entrada = "mt-1 w-24 rounded-lg border border-linea bg-black/20 px-3 py-2 text-lg tabular-nums outline-none focus:border-verde";

function useElegido() {
  const [elegido, setElegido] = useState<number | null>(null);
  const detalle = useRef<HTMLElement>(null);
  const elegir = (id: number) => {
    setElegido(id);
    requestAnimationFrame(() => detalle.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  return { elegido, elegir, detalle };
}

export function Tac() {
  const pedidos = usePedidos();
  const { data: yo } = usePerfil();
  const garantia = useGarantia();
  const cotizar = useAccion<number>((id) => `/pedidos/${id}/cotizar`);
  const enviar = useAccion<number>((id) => `/pedidos/${id}/enviar`);
  const { elegido, elegir, detalle } = useElegido();

  if (pedidos.isLoading) return <Esqueleto />;
  if (!pedidos.data) return <SinConexion onReintentar={() => pedidos.refetch()} />;

  const todos = recientes(pedidos.data);
  const abiertos = todos.filter((p) => ABIERTOS.includes(p.paso));
  const otorgados = todos.filter((p) => p.paso === "activo");
  const rechazados = todos.filter((p) => p.paso === "rechazado");
  const porHacer = abiertos.filter((p) => p.paso === "pedido" || p.paso === "cotizado");
  const p = todos.find((x) => x.id === elegido) ?? porHacer[0] ?? abiertos[0] ?? otorgados[0] ?? null;
  const cabezas = suma(otorgados, (x) => x.cantidad);
  const avisos = garantia.data?.avisos.length ?? 0;

  const ESTADO: Record<string, [string, Tono]> = {
    pedido: ["Para verificar", "ambar"], cotizado: ["Lista para mandar", "ambar"], enviado: ["En quien presta", "gris"],
    aprobado: ["Aprobado · falta el productor", "verde"], activo: ["Otorgado", "verde"], rechazado: ["Rechazado", "rojo"],
  };
  const accion = (x: Pedido, className = "") => {
    const m = x.paso === "pedido" ? cotizar : x.paso === "cotizado" ? enviar : null;
    if (!m) return null;
    const corre = m.isPending && m.variables === x.id;
    return (
      <div className={className}>
        <Boton onClick={() => m.mutate(x.id)} disabled={m.isPending}>
          {x.paso === "pedido" ? (corre ? "Verificando y sellando…" : "Verificar y cotizar") : corre ? "Mandando…" : "Mandar a quien presta"}
        </Boton>
        {m.variables === x.id && <Fallo error={m.error} />}
      </div>
    );
  };
  const fila = (x: Pedido) => (
    <Fila key={x.id} p={x} foto={fotoDe(x, yo?.campos)} estado={ESTADO[x.paso]} elegido={x.id === p?.id} onElegir={() => elegir(x.id)}
      extra={x.oferta ? `${x.oferta.tasa} % anual · ${x.oferta.plazo} años` : `${x.plazo} años`}>
      {accion(x)}
    </Fila>
  );

  return (
    <div className="space-y-7">
      <Titular rotulo="Rumen TAC · Trazabilidad Apta Crédito" titulo="Créditos">
        {porHacer.length > 0 && <p className="text-lg text-ambar">{porHacer.length === 1 ? "1 solicitud espera tu paso" : `${porHacer.length} solicitudes esperan tu paso`}</p>}
      </Titular>

      {todos.length === 0 ? (
        <Portada foto="/img/ganado.jpg" titulo="Todavía no entró ninguna solicitud." texto="Cuando un productor pida un crédito, aparece acá para verificarlo en el Banco Central, cotizarlo en kilos de novillo y sellarlo." />
      ) : (
        <>
          <Indicadores
            foto="/img/ganado.jpg"
            principal={{ rotulo: "Monto otorgado", valor: `$ ${nf(suma(otorgados, (x) => x.cotizacion?.total.pesos ?? 0))}`, nota: `${nf(suma(otorgados, (x) => x.cotizacion?.total.kg ?? 0))} kg de novillo` }}
            resto={[
              { rotulo: "Solicitudes abiertas", valor: abiertos.length, nota: porHacer.length ? `${porHacer.length} para verificar o mandar` : "Ninguna espera tu paso", tono: porHacer.length ? "ambar" : undefined },
              { rotulo: "Créditos otorgados", valor: otorgados.length, nota: rechazados.length ? `${rechazados.length} rechazados` : "Activos" },
              {
                rotulo: "Garantía monitoreada", valor: garantia.data ? garantia.data.animales.length : "—", unidad: `de ${nf(cabezas)} cabezas`,
                nota: garantia.isError ? "Sin lectura de las caravanas" : avisos ? `Caravanas reportando · ${avisos} ${avisos === 1 ? "aviso" : "avisos"}` : "Caravanas reportando · sin avisos",
                tono: avisos ? "rojo" : undefined,
              },
            ]}
          />

          <div className="grid items-start gap-8 lg:grid-cols-2">
            <div className="space-y-8">
              <Seccion titulo="Solicitados" cuenta={abiertos.length} nota="En curso, del pedido a la aprobación" vacio="No hay solicitudes en curso.">{abiertos.map(fila)}</Seccion>
              {rechazados.length > 0 && <Seccion titulo="Rechazados" cuenta={rechazados.length} vacio="">{rechazados.map(fila)}</Seccion>}
            </div>
            <Seccion titulo="Otorgados" cuenta={otorgados.length} nota="Créditos activos" vacio="Todavía no se otorgó ningún crédito.">{otorgados.map(fila)}</Seccion>
          </div>

          {p && (
            <section ref={detalle} className="scroll-mt-24 space-y-5 border-t border-linea pt-7">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <Rotulo>Detalle · solicitud n.º {p.id}</Rotulo>
                  <h2 className="mt-1 text-3xl font-semibold tracking-tight">{p.productor} · {destinoDe(p)}</h2>
                </div>
                {accion(p, "text-right")}
              </div>
              <Linea pedido={p} />
              {p.cotizacion ? <Ficha c={p.cotizacion} /> : (
                <Tarjeta>
                  <p className="text-lg">Todavía no tiene cotización.</p>
                  <p className="mt-1 max-w-[65ch] text-suave">Al verificar se consulta la central de deudores del Banco Central, se cotiza en kilos de novillo y la cotización queda sellada en Blockchain Federal Argentina.</p>
                </Tarjeta>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Decision({ p }: { p: Pedido }) {
  const [tasa, setTasa] = useState(8);
  const [plazo, setPlazo] = useState(p.plazo);
  const resolver = useAccion<boolean>(() => `/pedidos/${p.id}/resolver`, (aprobado) => ({ aprobado, tasa, plazo }));
  return (
    <>
      <div className="flex flex-wrap items-end gap-4">
        <label className="text-sm text-suave">Tasa anual, en kg de novillo (%)<br /><input className={entrada} type="number" min={0} step={0.5} value={tasa} onChange={(e) => setTasa(+e.target.value)} /></label>
        <label className="text-sm text-suave">Plazo (años)<br /><input className={entrada} type="number" min={1} max={10} value={plazo} onChange={(e) => setPlazo(+e.target.value)} /></label>
        <div className="ml-auto flex gap-2">
          <Boton tono="rojo" onClick={() => resolver.mutate(false)} disabled={resolver.isPending}>Rechazar</Boton>
          <Boton onClick={() => resolver.mutate(true)} disabled={resolver.isPending}>{resolver.isPending ? "Guardando…" : "Aprobar"}</Boton>
        </div>
      </div>
      <Fallo error={resolver.error} />
    </>
  );
}

export function Presta() {
  const pedidos = usePedidos();
  const { data: yo } = usePerfil();
  const { elegido, elegir, detalle } = useElegido();

  if (pedidos.isLoading) return <Esqueleto />;
  if (!pedidos.data) return <SinConexion onReintentar={() => pedidos.refetch()} />;

  const todos = recientes(pedidos.data);
  const decidir = todos.filter((p) => p.paso === "enviado");
  const esperando = todos.filter((p) => p.paso === "aprobado");
  const cartera = todos.filter((p) => p.paso === "activo");
  const rechazados = todos.filter((p) => p.paso === "rechazado");
  const mios = [...decidir, ...cartera, ...esperando, ...rechazados];
  const p = mios.find((x) => x.id === elegido) ?? mios[0] ?? null;
  const cuotaKg = suma(cartera, (x) => x.oferta?.cuotaKg ?? 0);
  const cuotaPesos = suma(cartera, (x) => (x.oferta?.cuotaKg ?? 0) * (x.cotizacion?.novillo ?? 0));

  const ESTADO: Record<string, [string, Tono]> = { enviado: ["Para decidir", "ambar"], aprobado: ["Esperando al productor", "gris"], activo: ["Vigente", "verde"], rechazado: ["Rechazado", "rojo"] };
  const fila = (x: Pedido) => (
    <Fila key={x.id} p={x} foto={fotoDe(x, yo?.campos)} estado={ESTADO[x.paso]} elegido={x.id === p?.id} onElegir={() => elegir(x.id)}
      extra={x.oferta ? <>{x.oferta.tasa} % anual · {x.oferta.plazo} años<br />Cuota {nf(x.oferta.cuotaKg)} kg por año</> : x.cotizacion ? <>Pide a {x.plazo} años<br />Garantía {x.cotizacion.garantia.cobertura} %</> : null}>
      {x.paso === "enviado" ? <Decision p={x} /> : null}
    </Fila>
  );

  return (
    <div className="space-y-7">
      <Titular rotulo="Quien presta" titulo="Mi cartera">
        {decidir.length > 0 && <p className="text-lg text-ambar">{decidir.length === 1 ? "1 cotización espera tu decisión" : `${decidir.length} cotizaciones esperan tu decisión`}</p>}
      </Titular>

      {mios.length === 0 ? (
        <Portada foto="/img/ternero.jpg" titulo="Todavía no te llegó ninguna cotización." texto="Rumen TAC te manda cada pedido ya verificado en el Banco Central, cotizado en kilos de novillo y sellado. Acá lo aprobás con tu tasa y tu plazo." />
      ) : (
        <>
          <Indicadores
            foto="/img/ternero.jpg"
            principal={{ rotulo: "Capital prestado", valor: nf(suma(cartera, (x) => x.cotizacion?.total.kg ?? 0)), unidad: "kg de novillo", nota: `$ ${nf(suma(cartera, (x) => x.cotizacion?.total.pesos ?? 0))}` }}
            resto={[
              { rotulo: "Cuota anual a cobrar", valor: nf(cuotaKg), unidad: "kg", nota: cuotaKg ? `$ ${nf(cuotaPesos)} al novillo de la cotización` : "Sin créditos vigentes" },
              { rotulo: "Créditos vigentes", valor: cartera.length, nota: `${nf(suma(cartera, (x) => x.cantidad))} cabezas en garantía` },
              { rotulo: "Para decidir", valor: decidir.length, nota: decidir.length ? `${nf(suma(decidir, (x) => x.cotizacion?.total.kg ?? 0))} kg de novillo pedidos` : esperando.length ? `${esperando.length} esperando al productor` : "Nada pendiente", tono: decidir.length ? "ambar" : undefined },
            ]}
          />

          <div className="grid items-start gap-8 lg:grid-cols-2">
            <div className="space-y-8">
              <Seccion titulo="Para decidir" cuenta={decidir.length} nota="Cotizaciones verificadas y selladas" vacio="No tenés cotizaciones para decidir.">{decidir.map(fila)}</Seccion>
              <Seccion titulo="Esperando al productor" cuenta={esperando.length} nota="Aprobados, sin aceptar todavía" vacio="Ninguna oferta espera respuesta.">{esperando.map(fila)}</Seccion>
              {rechazados.length > 0 && <Seccion titulo="Rechazados" cuenta={rechazados.length} vacio="">{rechazados.map(fila)}</Seccion>}
            </div>
            <Seccion titulo="Mi cartera" cuenta={cartera.length} nota="Créditos vigentes, con garantía en vivo" vacio="Todavía no tenés créditos vigentes.">{cartera.map(fila)}</Seccion>
          </div>

          {p && (
            <section ref={detalle} className="scroll-mt-24 space-y-5 border-t border-linea pt-7">
              <div>
                <Rotulo>{p.paso === "activo" ? "Crédito" : "Detalle · solicitud"} n.º {p.id}</Rotulo>
                <h2 className="mt-1 text-3xl font-semibold tracking-tight">{p.productor} · {destinoDe(p)}</h2>
              </div>
              <Linea pedido={p} />
              {p.paso === "activo" && <Garantia comprometidos={p.cantidad} campo={p.campo} />}
              {p.cotizacion && <Ficha c={p.cotizacion} />}
            </section>
          )}
        </>
      )}
    </div>
  );
}
