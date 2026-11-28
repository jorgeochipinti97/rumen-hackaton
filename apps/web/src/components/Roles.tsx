"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ESTADO } from "@/lib/estados";
import type { Pedido } from "@/lib/api";
import { nf, useAccion, useGarantia, usePedidos, usePerfil } from "@/lib/api";
import { Ficha } from "./Ficha";
import { Garantia } from "./Garantia";
import { Linea } from "./Linea";
import type { Tono } from "./Tablero";
import { ABIERTOS, destinoDe, Esqueleto, Fila, fotoDe, Indicadores, Portada, recientes, Seccion, SinConexion, suma, Titular } from "./Tablero";
import { Boton, Fallo, Rotulo, Tarjeta } from "./ui";
import { Segmento } from "./ds";

const entrada = "mt-1 w-24 tabular-nums rounded-2xl border border-linea bg-black/25 px-4 py-2.5 text-lg outline-none transition focus:border-verde focus:shadow-[0_0_0_4px_rgba(78,227,162,.14)]";

function useElegido() {
  const [elegido, setElegido] = useState<number | null>(null);
  const detalle = useRef<HTMLElement>(null);
  const elegir = (id: number) => {
    setElegido(id);
    requestAnimationFrame(() => detalle.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  return { elegido, elegir, detalle };
}

const PUNTO: Record<string, string> = { verde: "bg-verde", ambar: "bg-ambar", rojo: "bg-rojo", gris: "bg-white/40" };
const LEGAJO = "56px minmax(0, 1.8fr) 1fr 1fr 0.8fr 1.1fr 330px";
const ETAPA: Record<string, [string, string]> = {
  pedido: ["Con Rumen TAC", "falta verificar y cotizar"],
  cotizado: ["Con Rumen TAC", "lista para mandar"],
  enviado: ["Con el prestamista", "la está evaluando"],
  aprobado: ["Con el productor", "falta que acepte la oferta"],
  activo: ["Otorgado", "garantía en seguimiento"],
  terminado: ["Cerrado", "pagado, garantía liberada"],
  rechazado: ["Cerrado", "el prestamista lo rechazó"],
};
const GRUPO: Record<string, string> = { pedido: "verificar", cotizado: "mandar", enviado: "prestamista", aprobado: "prestamista", activo: "vigentes", terminado: "cerrados", rechazado: "cerrados" };

function exportar(legajos: Pedido[]) {
  const cab = ["Legajo", "Productor", "CUIT", "Campo", "Destino", "Estado", "Dónde está", "Monto ($)", "Monto (kg)", "Especie", "Precio por kg ($)", "Mercado", "Tasa anual (%)", "Plazo", "Cuotas", "Cuota (kg)", "Total a devolver (kg)", "Garantía", "Fuentes verificadas", "Detalle de verificaciones", "Sello", "Huella SHA-256", "Fecha de cotización", "Último movimiento"];
  const filas = legajos.map((x) => {
    const c = x.cotizacion, o = x.oferta, u = x.eventos[x.eventos.length - 1];
    return [
      x.id, x.productor, x.cuit, x.campo ?? "", x.titulo, ESTADO[x.paso][0], ETAPA[x.paso].join(": "),
      c ? c.total.pesos : x.cantidad * x.precio, c?.total.kg ?? "", c?.especie ?? "", c?.novillo ?? "", c?.mercado ?? "",
      o?.tasa ?? "", o?.plazoTexto ?? (x.plazoTexto || `${x.plazo} ${x.plazoUnidad}`), o?.cuotas ?? "", o?.cuotaKg ?? "", o?.totalKg ?? "",
      c?.garantia.que ?? `${x.cantidad} ${x.unidad}`,
      c ? `${c.verificacion.filter((v) => v.estado === "ok").length} de ${c.verificacion.length}` : "sin verificar",
      c ? c.verificacion.map((v) => `${v.fuente}: ${(v.datos ?? []).map((d) => `${d.rotulo} ${d.valor}`).join(", ") || v.texto}`).join(" | ") : "",
      c ? (c.sello.ok ? "Sellada en Blockchain Federal Argentina" : "Sin sello") : "", c?.huella ?? "",
      c ? new Date(c.fecha).toLocaleString("es-AR") : "", u ? `${new Date(u.ts).toLocaleString("es-AR")} · ${u.quien}: ${u.texto}` : "",
    ];
  });
  const celda = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = "\uFEFF" + [cab, ...filas].map((f) => f.map(celda).join(";")).join("\r\n");
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  enlace.download = `rumen-tac-legajos-${new Date().toISOString().slice(0, 10)}.csv`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

export function Tac() {
  const pedidos = usePedidos();
  const { data: yo } = usePerfil();
  const cotizar = useAccion<number>((id) => `/pedidos/${id}/cotizar`);
  const enviar = useAccion<number>((id) => `/pedidos/${id}/enviar`);
  const [grupo, setGrupo] = useState("todos");
  const [texto, setTexto] = useState("");
  const [abierto, setAbierto] = useState<number | null | undefined>(undefined);

  if (pedidos.isLoading) return <Esqueleto />;
  if (!pedidos.data) return <SinConexion onReintentar={() => pedidos.refetch()} />;

  const todos = recientes(pedidos.data);
  const cuenta = (g: string) => todos.filter((x) => GRUPO[x.paso] === g).length;
  const vigentes = todos.filter((x) => x.paso === "activo");
  const porHacer = todos.filter((x) => x.paso === "pedido" || x.paso === "cotizado");
  const visibles = todos
    .filter((x) => grupo === "todos" || GRUPO[x.paso] === grupo)
    .filter((x) => !texto || `${x.productor} ${x.titulo} ${x.campo} ${x.cuit} ${x.id}`.toLowerCase().includes(texto.toLowerCase()));
  const abiertoId = abierto === undefined ? porHacer[0]?.id ?? null : abierto;

  const accion = (x: Pedido) => {
    const m = x.paso === "pedido" ? cotizar : x.paso === "cotizado" ? enviar : null;
    if (!m) return null;
    const corre = m.isPending && m.variables === x.id;
    return <Boton className="!h-10 !px-4" onClick={() => m.mutate(x.id)} disabled={m.isPending}>{x.paso === "pedido" ? (corre ? "Verificando…" : "Verificar y cotizar") : corre ? "Mandando…" : "Mandar al prestamista"}</Boton>;
  };

  return (
    <div className="space-y-5">
      <Titular rotulo="Rumen TAC · Trazabilidad Apta Crédito" titulo="Legajos de crédito">
        {porHacer.length > 0 && <p className="text-lg text-ambar">{porHacer.length === 1 ? "1 legajo espera tu paso" : `${porHacer.length} legajos esperan tu paso`}</p>}
      </Titular>

      {todos.length === 0 ? (
        <Portada foto="/img/ganado.jpg" titulo="Todavía no entró ninguna solicitud." texto="Cuando un productor pida un crédito, acá se arma su legajo: verificaciones, cotización sellada y garantía, listo para el prestamista." />
      ) : (
        <>
          <div className="vidrio grid grid-cols-2 divide-white/10 rounded-[26px] md:grid-cols-4 md:divide-x">
            {([
              ["Por verificar", cuenta("verificar"), "consultar fuentes y cotizar", "verificar"],
              ["Por mandar", cuenta("mandar"), "legajo sellado, listo", "mandar"],
              ["Con el prestamista", cuenta("prestamista"), "en evaluación o esperando aceptación", "prestamista"],
              ["Vigentes", cuenta("vigentes"), `$ ${nf(suma(vigentes, (x) => x.cotizacion?.total.pesos ?? 0))} otorgados`, "vigentes"],
            ] as [string, number, string, string][]).map(([rotulo, n, nota, g]) => (
              <button key={g} onClick={() => setGrupo(grupo === g ? "todos" : g)} className={`p-5 text-left transition hover:bg-white/[0.05] md:p-6 ${grupo === g ? "bg-white/[0.07]" : ""}`}>
                <div className="font-mono text-xs uppercase tracking-wider text-suave">{rotulo}</div>
                <div className={`mt-1 text-4xl font-semibold tracking-tight tabular-nums ${n && (g === "verificar" || g === "mandar") ? "text-ambar" : ""}`}>{n}</div>
                <div className="mt-1 text-sm text-suave">{nota}</div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Segmento opciones={[["todos", "Todos"], ["verificar", "Por verificar"], ["mandar", "Por mandar"], ["prestamista", "Con el prestamista"], ["vigentes", "Vigentes"], ["cerrados", "Cerrados"]]} valor={grupo} onCambio={setGrupo} />
            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar productor, CUIT o campo" aria-label="Buscar" className="vidrio h-11 w-[280px] rounded-full px-4 text-[15px] font-medium outline-none transition placeholder:text-suave focus:border-verde max-md:flex-1" />
            <span className="ml-auto whitespace-nowrap font-mono text-xs uppercase tracking-wider text-suave">{visibles.length} de {todos.length}</span>
            <button onClick={() => exportar(visibles)} disabled={!visibles.length} className="vidrio h-11 whitespace-nowrap rounded-full px-5 text-[15px] font-medium transition hover:bg-white/15 active:scale-[0.97] disabled:opacity-40">Exportar {visibles.length === todos.length ? "todo" : `${visibles.length}`} ↓</button>
          </div>

          <div className="vidrio overflow-hidden rounded-[26px]">
            <div className="grid items-center gap-x-6 border-b border-white/10 px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-suave max-md:hidden" style={{ gridTemplateColumns: LEGAJO }}>
              <span /><span>Legajo</span><span>Monto</span><span>Verificación</span><span>Sello</span><span>Dónde está</span><span />
            </div>
            <div className="divide-y divide-white/10">
              {visibles.length === 0 && <div className="px-5 py-8 text-center text-suave">Ningún legajo coincide con esos filtros.</div>}
              {visibles.map((x) => {
                const c = x.cotizacion, bien = c ? c.verificacion.filter((v) => v.estado === "ok").length : 0;
                const ult = x.eventos[x.eventos.length - 1];
                return (
                  <div key={x.id}>
                    <div className="fila-m grid items-center gap-x-6 px-5 py-4" style={{ gridTemplateColumns: LEGAJO }}>
                      <img src={fotoDe(x, yo?.campos)} alt="" width={112} height={112} className="size-14 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <div className="truncate text-lg font-semibold tracking-tight">{x.productor} <span className="font-normal text-suave">· N.° {x.id}</span></div>
                        <div className="flex items-center gap-2 truncate text-sm text-suave"><span className={`size-1.5 shrink-0 rounded-full ${PUNTO[ESTADO[x.paso][1]]}`} /><span className="font-medium text-tinta">{ESTADO[x.paso][0]}</span> · {x.titulo} · {x.campo}</div>
                      </div>
                      <div data-r="Monto">
                        <div className="whitespace-nowrap text-lg font-semibold tabular-nums">$ {nf(c ? c.total.pesos : x.cantidad * x.precio)}</div>
                        <div className="whitespace-nowrap text-sm text-suave">{c ? `${nf(c.total.kg)} kg de ${c.especie ?? "novillo"}` : "sin cotizar"}</div>
                      </div>
                      <div data-r="Verificación">
                        <div className={`text-lg font-semibold ${c ? (bien === c.verificacion.length ? "" : "text-ambar") : "text-suave"}`}>{c ? `${bien} de ${c.verificacion.length} fuentes` : "Pendiente"}</div>
                        <div className="text-sm text-suave">{c ? (bien === c.verificacion.length ? "todo en orden" : `${c.verificacion.length - bien} para revisar`) : "sin consultar"}</div>
                      </div>
                      <div data-r="Sello">
                        <div className={`text-lg font-semibold ${c?.sello.ok ? "" : "text-suave"}`}>{c ? (c.sello.ok ? "Sellada" : "Sin sello") : "—"}</div>
                        <div className="truncate font-mono text-xs text-suave">{c ? `${c.huella.slice(0, 10)}…` : "Blockchain Federal"}</div>
                      </div>
                      <div className="min-w-0" data-r="Dónde está">
                        <div className="truncate text-lg font-semibold">{ETAPA[x.paso][0]}</div>
                        <div className="truncate text-sm text-suave">{x.paso === "activo" && x.oferta ? `${x.oferta.tasa} % · ${x.oferta.plazoTexto}` : ETAPA[x.paso][1]}{ult ? ` · ${new Date(ult.ts).toLocaleDateString("es-AR", { day: "numeric", month: "numeric" })}` : ""}</div>
                      </div>
                      <div className="flex items-center gap-2 justify-self-end max-md:flex-wrap">
                        <button onClick={() => setAbierto(abiertoId === x.id ? null : x.id)} aria-expanded={abiertoId === x.id} className={`h-10 whitespace-nowrap rounded-full px-4 text-[15px] font-medium transition active:scale-[0.97] ${abiertoId === x.id ? "bg-white/15 text-tinta" : "vidrio text-suave hover:text-tinta"}`}>Legajo <span className={`inline-block transition ${abiertoId === x.id ? "rotate-180" : ""}`}>⌄</span></button>
                        {accion(x)}
                        {x.paso === "activo" && <Link href={`/tac/vivo?id=${x.id}`} className="flex h-10 items-center whitespace-nowrap rounded-full bg-verde px-4 text-[15px] font-medium text-[#06201a] transition hover:brightness-110 active:scale-[0.97]">En vivo →</Link>}
                      </div>
                    </div>
                    {abiertoId === x.id && (
                      <div className="entra space-y-5 border-t border-white/10 bg-black/20 px-5 pb-6 pt-5">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-3"><Rotulo>Legajo N.° {x.id} · lo que recibe el prestamista</Rotulo><button onClick={() => exportar([x])} className="rounded-full border border-white/20 px-3 py-1 text-sm font-medium text-suave transition hover:bg-white/10 hover:text-tinta">Exportar este legajo ↓</button></div>
                            <h2 className="mt-1 text-2xl font-semibold tracking-tight">{x.productor} · {destinoDe(x)}</h2>
                            <p className="text-sm text-suave">CUIT {x.cuit} · {x.campo} · pide {nf(x.cantidad)} {x.unidad} a {x.plazoTexto || `${x.plazo} ${x.plazoUnidad}`}</p>
                          </div>
                        </div>
                        <Linea pedido={x} />
                        {c ? <Ficha c={c} /> : <p className="max-w-[70ch] text-suave">Todavía no tiene cotización. Al verificar se consultan ARCA, el Banco Central, el registro del campo, el satélite y el clima; se cotiza en la especie que corresponde a la categoría del préstamo y la cotización queda sellada en Blockchain Federal Argentina.</p>}
                        {(cotizar.variables === x.id || enviar.variables === x.id) && <Fallo error={cotizar.error ?? enviar.error} />}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Decision({ p }: { p: Pedido }) {
  const [tasa, setTasa] = useState(8);
  const [plazo, setPlazo] = useState(p.plazo);
  const resolver = useAccion<boolean>(() => `/pedidos/${p.id}/resolver`, (aprobado) => ({ aprobado, tasa, plazo }));
  const c = p.cotizacion!, anual = p.plazoUnidad === "años", i = tasa / 100, n = Math.max(plazo, 1);
  const cuota = Math.round(anual ? (i ? (c.total.kg * i) / (1 - (1 + i) ** -n) : c.total.kg / n) : c.total.kg * (1 + (i * n) / 12));
  const total = cuota * (anual ? n : 1), de = c.especie ?? "novillo";
  return (
    <div className="rounded-3xl border border-verde/35 bg-verde/[0.07] p-5">
      <Rotulo>Tu decisión</Rotulo>
      <div className="mt-3 flex flex-wrap items-end gap-4">
        <label className="text-sm text-suave">Tasa anual, en kg de {de} (%)<br /><input className={entrada} type="number" min={0} step="any" value={tasa} onChange={(e) => setTasa(+e.target.value)} /></label>
        <label className="text-sm text-suave">Plazo ({p.plazoUnidad})<br /><input className={entrada} type="number" min={1} max={24} value={plazo} onChange={(e) => setPlazo(+e.target.value)} /></label>
        <div className="min-w-[220px] flex-1">
          <div className="font-mono text-[11px] uppercase tracking-wider text-suave">Con esa oferta cobrás</div>
          <div className="text-2xl font-semibold tracking-tight tabular-nums">{nf(cuota)} kg de {de} <span className="text-base font-normal text-suave">{anual ? "por año" : "al final"}</span></div>
          <div className="text-sm text-suave">{nf(total)} kg en total · {nf(total - c.total.kg)} kg de ganancia · $ {nf(total * c.novillo)} a precio de hoy</div>
        </div>
        <div className="flex gap-2">
          <Boton tono="borde" onClick={() => resolver.mutate(false)} disabled={resolver.isPending}>Rechazar</Boton>
          <Boton onClick={() => resolver.mutate(true)} disabled={resolver.isPending}>{resolver.isPending ? "Guardando…" : "Aprobar y ofrecer"}</Boton>
        </div>
      </div>
      <Fallo error={resolver.error} />
    </div>
  );
}

const CARTERA = "56px minmax(0, 1.45fr) 0.95fr 1.3fr 1.25fr 1.1fr 230px";
const GRUPO_P: Record<string, string> = { enviado: "decidir", aprobado: "esperando", activo: "vigentes", terminado: "cerrados", rechazado: "cerrados" };
const hoy = new Date();
const mes = (d: Date) => d.toLocaleDateString("es-AR", { month: "short", year: "numeric" });
const cobro = (x: Pedido, k: number) => {
  const d = x.oferta?.desde ? new Date(x.oferta.desde) : hoy;
  return x.plazoUnidad === "años" ? new Date(d.getFullYear() + k, d.getMonth(), 1) : new Date(d.getFullYear(), d.getMonth() + (x.oferta?.plazo ?? x.plazo), 1);
};
const dato = (x: Pedido, fuente: string, rotulo: string) => x.cotizacion?.verificacion.find((v) => v.fuente === fuente)?.datos?.find((d) => d.rotulo.startsWith(rotulo))?.valor;

function GarantiaViva({ id, base }: { id: number; base: string }) {
  const { data } = useGarantia(id);
  if (!data) return <span className="text-suave">leyendo equipos…</span>;
  const n = data.animales.length + data.bolsas.filter((b) => b.senal).length, total = data.animales.length + data.bolsas.length;
  if (data.avisos.length) return <span className="font-medium text-rojo">{data.avisos[0].texto}</span>;
  return <span className={n === total && total ? "text-verde" : "text-ambar"}>{total ? `${n} de ${total} equipos reportando` : base}</span>;
}

const Cuadro = ({ r, v, n, tono = "" }: { r: string; v: React.ReactNode; n?: React.ReactNode; tono?: string }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
    <div className="font-mono text-[10px] uppercase tracking-wider text-suave">{r}</div>
    <div className={`mt-0.5 text-xl font-semibold tabular-nums ${tono}`}>{v}</div>
    {n && <div className="text-sm text-suave">{n}</div>}
  </div>
);

export function Presta() {
  const pedidos = usePedidos();
  const { data: yo } = usePerfil();
  const [grupo, setGrupo] = useState("todos");
  const [abierto, setAbierto] = useState<number | null | undefined>(undefined);

  if (pedidos.isLoading) return <Esqueleto />;
  if (!pedidos.data) return <SinConexion onReintentar={() => pedidos.refetch()} />;

  const mios = recientes(pedidos.data).filter((x) => GRUPO_P[x.paso]);
  const de = (g: string) => mios.filter((x) => GRUPO_P[x.paso] === g);
  const decidir = de("decidir"), cartera = de("vigentes");
  const orden = ["decidir", "vigentes", "esperando", "cerrados"];
  const visibles = mios.filter((x) => grupo === "todos" || GRUPO_P[x.paso] === grupo).sort((a, b) => orden.indexOf(GRUPO_P[a.paso]) - orden.indexOf(GRUPO_P[b.paso]));
  const abiertoId = abierto === undefined ? decidir[0]?.id ?? null : abierto;
  const capital = suma(cartera, (x) => x.cotizacion?.total.pesos ?? 0);
  const proximo = suma(cartera, (x) => (x.oferta?.cuotaKg ?? 0) * (x.cotizacion?.novillo ?? 0));
  const vuelve = suma(cartera, (x) => (x.oferta?.totalKg ?? 0) * (x.cotizacion?.novillo ?? 0));

  return (
    <div className="space-y-5">
      <Titular rotulo="Prestamista" titulo="Mi cartera">
        <p className={`text-lg ${decidir.length ? "text-ambar" : "text-suave"}`}>{decidir.length ? (decidir.length === 1 ? "1 solicitud espera tu decisión" : `${decidir.length} solicitudes esperan tu decisión`) : "No tenés nada pendiente de decidir"}</p>
      </Titular>

      {mios.length === 0 ? (
        <Portada foto="/img/ternero.jpg" titulo="Todavía no te llegó ninguna solicitud." texto="Rumen TAC te manda cada pedido ya verificado, cotizado y sellado. Vos decidís tasa y plazo, y seguís la garantía en vivo." />
      ) : (
        <>
          <div className="vidrio grid grid-cols-2 divide-white/10 rounded-[26px] md:grid-cols-4 md:divide-x">
            <div className="p-5 md:p-6"><div className="font-mono text-xs uppercase tracking-wider text-suave">Prestaste</div><div className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">$ {nf(capital)}</div><div className="mt-1 text-sm text-suave">en {cartera.length} {cartera.length === 1 ? "crédito vigente" : "créditos vigentes"}</div></div>
            <div className="p-5 md:p-6"><div className="font-mono text-xs uppercase tracking-wider text-suave">Te vuelve</div><div className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-verde">$ {nf(vuelve)}</div><div className="mt-1 text-sm text-suave">a precio de hoy · se cobra en kilos</div></div>
            <div className="p-5 md:p-6"><div className="font-mono text-xs uppercase tracking-wider text-suave">Próximos cobros</div><div className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">$ {nf(proximo)}</div><div className="mt-1 text-sm text-suave">{cartera.length ? `el primero en ${mes(cartera.map((x) => cobro(x, 1)).sort((a, b) => +a - +b)[0])}` : "sin créditos vigentes"}</div></div>
            <button onClick={() => setGrupo(grupo === "decidir" ? "todos" : "decidir")} className={`p-5 text-left transition hover:bg-white/[0.05] md:p-6 ${grupo === "decidir" ? "bg-white/[0.07]" : ""}`}><div className="font-mono text-xs uppercase tracking-wider text-suave">Para decidir</div><div className={`mt-1 text-3xl font-semibold tracking-tight tabular-nums ${decidir.length ? "text-ambar" : ""}`}>{decidir.length}</div><div className="mt-1 text-sm text-suave">{decidir.length ? `$ ${nf(suma(decidir, (x) => x.cotizacion?.total.pesos ?? 0))} pedidos` : "nada pendiente"}</div></button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Segmento opciones={[["todos", "Todos"], ["decidir", "Para decidir"], ["vigentes", "Vigentes"], ["esperando", "Esperando al productor"], ["cerrados", "Cerrados"]]} valor={grupo} onCambio={setGrupo} />
            <span className="ml-auto whitespace-nowrap font-mono text-xs uppercase tracking-wider text-suave">{visibles.length} de {mios.length}</span>
          </div>

          <div className="vidrio overflow-hidden rounded-[26px]">
            <div className="grid items-center gap-x-6 border-b border-white/10 px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-suave max-md:hidden" style={{ gridTemplateColumns: CARTERA }}>
              <span /><span>Crédito</span><span>Monto</span><span>Quién es</span><span>Garantía</span><span>Qué cobrás</span><span />
            </div>
            <div className="divide-y divide-white/10">
              {visibles.length === 0 && <div className="px-5 py-8 text-center text-suave">No hay créditos en esta etapa.</div>}
              {visibles.map((x) => {
                const c = x.cotizacion!, o = x.oferta, bien = c.verificacion.filter((v) => v.estado === "ok").length, especie = c.especie ?? "novillo";
                const situacion = dato(x, "Banco Central", "Situación"), vivo = x.paso === "activo";
                return (
                  <div key={x.id}>
                    <div className="fila-m grid items-center gap-x-6 px-5 py-4" style={{ gridTemplateColumns: CARTERA }}>
                      <img src={fotoDe(x, yo?.campos)} alt="" width={112} height={112} className="size-14 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <div className="truncate text-lg font-semibold tracking-tight">{x.productor} <span className="font-normal text-suave">· N.° {x.id}</span></div>
                        <div className="flex items-center gap-2 truncate text-sm text-suave"><span className={`size-1.5 shrink-0 rounded-full ${PUNTO[ESTADO[x.paso][1]]}`} /><span className="font-medium text-tinta">{x.paso === "enviado" ? "Para decidir" : ESTADO[x.paso][0]}</span> · {x.titulo}</div>
                      </div>
                      <div data-r="Monto">
                        <div className="whitespace-nowrap text-lg font-semibold tabular-nums">$ {nf(c.total.pesos)}</div>
                        <div className="whitespace-nowrap text-sm text-suave">{nf(c.total.kg)} kg de {especie}</div>
                      </div>
                      <div className="min-w-0" data-r="Quién es">
                        <div className="truncate text-lg font-semibold">{situacion ? `Situación ${situacion}` : "Sin deudas informadas"}</div>
                        <div className={`truncate text-sm ${bien === c.verificacion.length ? "text-suave" : "text-ambar"}`}>Banco Central · {bien} de {c.verificacion.length} fuentes en orden</div>
                      </div>
                      <div className="min-w-0" data-r="Garantía">
                        <div className="truncate text-lg font-semibold">{nf(x.cantidad)} {x.unidad}</div>
                        <div className="truncate text-sm">{vivo ? <GarantiaViva id={x.id} base={`cubre el ${c.garantia.cobertura} %`} /> : <span className="text-suave">{x.paso === "terminado" ? "liberada" : `cubre el ${c.garantia.cobertura} % del monto`}</span>}</div>
                      </div>
                      <div className="min-w-0" data-r="Qué cobrás">
                        <div className="truncate text-lg font-semibold tabular-nums">{o ? (x.paso === "terminado" ? "Cobrado" : `${nf(o.cuotaKg)} kg`) : "A definir"}</div>
                        <div className="truncate text-sm text-suave">{o ? (x.paso === "terminado" ? `${nf(o.totalKg)} kg de ${especie}` : `${vivo ? `${mes(cobro(x, 1))} · ` : ""}${o.tasa} % · ${o.plazoTexto}`) : `pide ${x.plazoTexto || `${x.plazo} ${x.plazoUnidad}`}`}</div>
                      </div>
                      <div className="flex items-center gap-2 justify-self-end max-md:flex-wrap">
                        <button onClick={() => setAbierto(abiertoId === x.id ? null : x.id)} aria-expanded={abiertoId === x.id} className={`h-10 whitespace-nowrap rounded-full px-4 text-[15px] font-medium transition active:scale-[0.97] ${x.paso === "enviado" && abiertoId !== x.id ? "bg-verde text-[#06201a] hover:brightness-110" : abiertoId === x.id ? "bg-white/15 text-tinta" : "vidrio text-suave hover:text-tinta"}`}>{x.paso === "enviado" ? "Decidir" : "Detalle"} <span className={`inline-block transition ${abiertoId === x.id ? "rotate-180" : ""}`}>⌄</span></button>
                        {vivo && <Link href={`/presta/vivo?id=${x.id}`} className="flex h-10 items-center whitespace-nowrap rounded-full bg-verde px-4 text-[15px] font-medium text-[#06201a] transition hover:brightness-110 active:scale-[0.97]">En vivo →</Link>}
                      </div>
                    </div>
                    {abiertoId === x.id && (
                      <div className="entra space-y-5 border-t border-white/10 bg-black/20 px-5 pb-6 pt-5">
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                          <Cuadro r="Pide" v={`$ ${nf(c.total.pesos)}`} n={`${nf(c.total.kg)} kg de ${especie} · ${x.plazoTexto || `${x.plazo} ${x.plazoUnidad}`}`} />
                          <Cuadro r="Garantía" v={`Cubre el ${c.garantia.cobertura} %`} n={c.garantia.que} tono={c.garantia.cobertura >= 100 ? "text-verde" : ""} />
                          <Cuadro r="Banco Central" v={situacion ? `Situación ${situacion}` : "Sin deudas"} n={`${dato(x, "Banco Central", "Entidades") ?? "0"} entidades · ${dato(x, "ARCA", "Estado") ? `clave ${String(dato(x, "ARCA", "Estado")).toLowerCase()}` : "ARCA sin dato"}`} />
                          <Cuadro r="Cotización" v={c.sello.ok ? "Sellada" : "Sin sello"} n={`${bien} de ${c.verificacion.length} fuentes · ${c.huella.slice(0, 10)}…`} />
                        </div>
                        {x.paso === "enviado" && <Decision p={x} />}
                        {o && x.paso !== "enviado" && (
                          <div>
                            <Rotulo>Plan de cobros · en kilos de {especie}</Rotulo>
                            <div className="mt-3 divide-y divide-white/10 border-y border-white/10">
                              {Array.from({ length: o.cuotas }, (_, k) => (
                                <div key={k} className="apila2 grid items-center gap-x-6 gap-y-1 py-2.5" style={{ gridTemplateColumns: "150px 1fr 1fr auto" }}>
                                  <span className="font-mono text-xs uppercase tracking-wider text-suave">{o.cuotas > 1 ? `Cuota ${k + 1} de ${o.cuotas}` : "Pago único"}</span>
                                  <span className="text-[15px] font-medium capitalize">{mes(cobro(x, k + 1))}</span>
                                  <span className="text-[15px] font-medium tabular-nums">{nf(o.cuotaKg)} kg <span className="font-normal text-suave">· $ {nf(o.cuotaKg * c.novillo)}</span></span>
                                  <span className={`font-mono text-[11px] uppercase tracking-wider ${x.paso === "terminado" ? "text-verde" : "text-suave"}`}>{x.paso === "terminado" ? "Cobrada" : x.paso === "aprobado" ? "Si acepta" : "Pendiente"}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <Ficha c={c} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
