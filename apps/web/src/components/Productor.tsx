"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Campo, Pedido } from "@/lib/api";
import { nf, useAccion, useGarantia, usePedidos, usePerfil } from "@/lib/api";
import { Garantia } from "./Garantia";
import { Conexiones } from "./Sistema";
import { Sellos, Verificaciones } from "./Verificaciones";
import { Segmento } from "./ds";
import { ESTADO } from "@/lib/estados";
import { Linea } from "./Linea";
import { Boton, Dato, Fallo, Rotulo, Tarjeta } from "./ui";

const NOVILLO = 4061, DOLAR = 1625;
const entrada = "mt-1 w-full rounded-2xl border border-linea bg-black/25 px-4 py-2.5 text-lg outline-none transition focus:border-verde focus:shadow-[0_0_0_4px_rgba(78,227,162,.14)]";
const hoy = new Date();
const mesDe = (d: Date) => d.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
const desde = (p: Pedido) => (p.oferta?.desde ? new Date(p.oferta.desde) : hoy);
const vence = (p: Pedido, k: number) => mesDe(p.plazoUnidad === "años" ? new Date(desde(p).getFullYear() + k, desde(p).getMonth(), 1) : new Date(desde(p).getFullYear(), desde(p).getMonth() + (p.oferta?.plazo ?? p.plazo), 1));
const fin = (p: Pedido) => p.paso === "terminado";
const pagadas = (p: Pedido) => (fin(p) ? p.oferta!.cuotas : 0);
const otorgado = (p: Pedido) => p.paso === "activo" || fin(p);
const COLOR: Record<string, string> = { verde: "bg-verde", ambar: "bg-ambar", rojo: "bg-rojo", gris: "bg-white/40" };
const entero = (v: string) => Number(v.replace(/\D/g, "")) || 0;
const COLUMNAS = "56px minmax(0, 2fr) 0.85fr 1.1fr 0.95fr 0.8fr minmax(0, 0.9fr) 240px";
const filtro = "vidrio h-11 rounded-full px-4 text-[15px] font-medium outline-none transition focus:border-verde";
const Hueco = ({ alto }: { alto: string }) => <div className={`esqueleto rounded-[28px] ${alto}`} />;
const campoDe = (p: Pedido | undefined, campos: Campo[] = []) => campos.find((c) => p?.campo?.startsWith(c.nombre));

function Foto({ src, alto, children, className = "" }: { src?: string; alto: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[28px] border border-white/15 bg-panel shadow-[0_18px_50px_rgba(2,14,9,.45)] ${alto} ${className}`}>
      {src && <img src={src} alt="" width={1200} height={700} className="absolute inset-0 size-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-[#06140f] via-[#06140f]/45 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-7">{children}</div>
    </div>
  );
}

function Reportando({ id }: { id: number }) {
  const { data } = useGarantia(id);
  if (!data) return <>Cargando…</>;
  const equipos = data.tipo === "grano" ? data.bolsas.length : data.animales.length;
  if (data.tipo === null) return <>Seguimiento por satélite</>;
  const reportan = data.tipo === "grano" ? data.bolsas.filter((b) => b.senal).length : equipos;
  return <>{reportan} de {equipos} {data.tipo === "grano" ? "sondas" : "caravanas"} reportando{data.avisos.length ? " · hay avisos" : ""}</>;
}

export function Inicio() {
  const { data: yo } = usePerfil();
  const { data: pedidos, isLoading } = usePedidos();
  const aceptar = useAccion<number>((id) => `/pedidos/${id}/aceptar`);
  const [ver, setVer] = useState<number | null | undefined>(undefined);
  const [tipo, setTipo] = useState("todos");
  const [estado, setEstado] = useState("todos");
  const [campo, setCampo] = useState("");
  const [orden, setOrden] = useState("vence");
  const [texto, setTexto] = useState("");
  if (isLoading || !yo) return <><Hueco alto="h-[340px]" /><Hueco alto="h-40" /></>;

  const activos = (pedidos ?? []).filter((p) => p.paso === "activo");
  const todos = pedidos ?? [];
  const esGrano = (p: Pedido) => ["grano", "sembrar"].includes(p.destino);
  const meses = (p: Pedido) => (p.oferta?.plazo ?? p.plazo) * (p.plazoUnidad === "años" ? 12 : 1);
  const rango = (p: Pedido) => (fin(p) ? 2 : p.paso === "activo" ? 1 : 0);
  const campos = [...new Set(todos.map((p) => p.campo ?? ""))].filter(Boolean);
  const visibles = todos
    .filter((p) => estado === "todos" || estado === ["tramite", "vigente", "terminado"][rango(p)])
    .filter((p) => tipo === "todos" || (tipo === "grano") === esGrano(p))
    .filter((p) => !campo || p.campo === campo)
    .filter((p) => !texto || `${p.titulo} ${p.campo} ${p.id}`.toLowerCase().includes(texto.toLowerCase()))
    .sort((a, b) => (orden === "vence" ? rango(a) - rango(b) || desde(a).getTime() + meses(a) * 2.63e9 - desde(b).getTime() - meses(b) * 2.63e9 : orden === "monto" ? b.cantidad * b.precio - a.cantidad * a.precio : b.id - a.id));
  const verId = ver === undefined ? (todos.find((p) => !otorgado(p) && p.paso !== "rechazado") ?? activos[0])?.id ?? null : ver;

  return (
    <>
      <div className="flex items-end justify-between">
        <div>
          <Rotulo>{yo.nombre} · {yo.provincia}</Rotulo>
          <h1 className="mt-1 text-4xl font-semibold tracking-tighter">Tus préstamos</h1>
        </div>
        <Link href="/productor/solicitar" className="vidrio rounded-full px-5 py-2.5 font-medium transition hover:bg-white/15 active:scale-[0.97]">Solicitar otro crédito</Link>
      </div>

      {todos.length === 0 && (
        <Foto src={yo.campos[0]?.foto} alto="h-72">
          <h2 className="text-4xl font-semibold tracking-tighter">Todavía no tenés un préstamo.</h2>
          <Link href="/productor/solicitar" className="mt-4 w-fit rounded-full bg-verde px-6 py-3 font-medium text-[#06201a]">Solicitar crédito</Link>
        </Foto>
      )}

      {todos.length > 0 && (
        <>
          <div className="vidrio grid grid-cols-3 divide-x divide-white/10 rounded-[26px]">
            <div className="p-6"><Dato rotulo="Préstamos vigentes" valor={activos.length} nota={`en ${new Set(activos.map((p) => p.campo)).size} campos`} /></div>
            <div className="p-6"><Dato rotulo="Te prestaron" valor={`${nf(activos.reduce((s, p) => s + p.cotizacion!.total.kg, 0))} kg`} nota={`$ ${nf(activos.reduce((s, p) => s + p.cotizacion!.total.pesos, 0))} · en kilos de novillo`} /></div>
            <div className="p-6"><Dato rotulo="Falta devolver" valor={`${nf(activos.reduce((s, p) => s + p.oferta!.cuotaKg * p.oferta!.cuotas, 0))} kg`} nota={`próximo pago: ${nf(activos.reduce((s, p) => s + p.oferta!.cuotaKg, 0))} kg`} /></div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Segmento opciones={[["todos", "Todos"], ["tramite", "Solicitados"], ["vigente", "Vigentes"], ["terminado", "Terminados"]]} valor={estado} onCambio={setEstado} />
            <Segmento opciones={[["todos", "Todo destino"], ["hacienda", "Hacienda"], ["grano", "Grano"]]} valor={tipo} onCambio={setTipo} />
            <select value={campo} onChange={(e) => setCampo(e.target.value)} aria-label="Campo" className={`${filtro} selector`}>
              <option value="" className="bg-fondo">Todos los campos</option>
              {campos.map((x) => <option key={x} value={x} className="bg-fondo">{x}</option>)}
            </select>
            <select value={orden} onChange={(e) => setOrden(e.target.value)} aria-label="Orden" className={`${filtro} selector`}>
              <option value="vence" className="bg-fondo">Vence primero</option>
              <option value="monto" className="bg-fondo">Mayor monto</option>
              <option value="nuevo" className="bg-fondo">Más reciente</option>
            </select>
            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar" aria-label="Buscar" className={`${filtro} w-[170px] placeholder:text-suave`} />
            <span className="ml-auto whitespace-nowrap font-mono text-xs uppercase tracking-wider text-suave">{visibles.length} de {todos.length}</span>
          </div>

          <div className="vidrio overflow-hidden rounded-[26px]">
            <div className="grid items-center gap-x-6 border-b border-white/10 px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-suave" style={{ gridTemplateColumns: COLUMNAS }}>
              <span /><span>Préstamo</span><span>Monto</span><span>Devuelto</span><span>Próximo pago</span><span>Vence</span><span>Garantía</span><span />
            </div>
            <div className="divide-y divide-white/10">
              {visibles.length === 0 && <div className="px-5 py-8 text-center text-suave">Ningún préstamo coincide con esos filtros.</div>}
              {visibles.map((p) => {
                const c = p.cotizacion, o = p.oferta, dado = otorgado(p) && !!c && !!o;
                const kg = c ? c.total.kg : Math.round((p.cantidad * p.precio) / NOVILLO);
                return (
                  <div key={p.id}>
                    <div className="grid items-center gap-x-6 px-5 py-4" style={{ gridTemplateColumns: COLUMNAS }}>
                      <img src={campoDe(p, yo.campos)?.foto} alt="" width={112} height={112} className="size-14 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <div className="truncate text-lg font-semibold tracking-tight">{p.titulo}</div>
                        <div className="flex items-center gap-2 truncate text-sm text-suave"><span className={`size-1.5 shrink-0 rounded-full ${COLOR[ESTADO[p.paso][1]]}`} /><span className={otorgado(p) ? "" : "font-medium text-tinta"}>{ESTADO[p.paso][0]}</span> · N.° {p.id} · {p.campo}</div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold tabular-nums">{nf(kg)} kg</div>
                        <div className="text-sm tabular-nums text-suave">$ {nf(c ? c.total.pesos : p.cantidad * p.precio)}</div>
                      </div>
                      {dado ? (
                        <div>
                          <div className="whitespace-nowrap text-lg font-semibold tabular-nums">{nf(o.cuotaKg * pagadas(p))} <span className="text-sm font-normal text-suave">de {nf(o.cuotaKg * o.cuotas)} kg</span></div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-verde" style={{ width: `${(pagadas(p) / o.cuotas) * 100}%` }} /></div>
                          <div className="mt-1 text-sm text-suave">{pagadas(p)} de {o.cuotas} {o.cuotas > 1 ? "cuotas" : "pago"}</div>
                        </div>
                      ) : (
                        <div><div className="text-lg font-semibold text-suave">—</div><div className="text-sm text-suave">Todavía no otorgado</div></div>
                      )}
                      <div>
                        <div className="text-lg font-semibold tabular-nums">{o && !fin(p) ? `${nf(o.cuotaKg)} kg` : "—"}</div>
                        <div className="whitespace-nowrap text-sm text-suave">{fin(p) ? "Nada pendiente" : dado ? vence(p, 1) : o ? "según la oferta" : "falta la oferta"}</div>
                      </div>
                      <div>
                        <div className={`whitespace-nowrap text-lg font-semibold ${dado ? "capitalize" : ""}`}>{dado ? vence(p, o.cuotas).replace(" de ", " ").replace(/^(\p{L}{3})\p{L}*/u, "$1") : `${o?.plazo ?? p.plazo} ${p.plazoUnidad}`}</div>
                        <div className="whitespace-nowrap text-sm text-suave">{fin(p) && o?.pagado ? `Pagado el ${new Date(o.pagado).toLocaleDateString("es-AR")}` : dado ? `${o.plazoTexto} · ${o.tasa} %` : o ? `oferta al ${o.tasa} %` : "plazo pedido"}</div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-lg font-semibold">{nf(p.cantidad)} {p.unidad}</div>
                        <div className="truncate text-sm text-suave">{fin(p) ? "Garantía liberada" : p.paso === "activo" ? <Reportando id={p.id} /> : "a comprometer"}</div>
                      </div>
                      <div className="flex items-center gap-2 justify-self-end">
                        <button onClick={() => setVer(verId === p.id ? null : p.id)} aria-expanded={verId === p.id} className={`whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-medium transition active:scale-[0.97] ${verId === p.id ? "bg-white/15 text-tinta" : "vidrio text-suave hover:text-tinta"}`}>{dado ? "Verificaciones" : "Ver estado"} <span className={`inline-block transition ${verId === p.id ? "rotate-180" : ""}`}>⌄</span></button>
                        {dado && <Link href={`/productor/creditos?id=${p.id}`} className="whitespace-nowrap rounded-full bg-verde px-4 py-2 text-[15px] font-medium text-[#06201a] transition hover:brightness-110 active:scale-[0.97]">{fin(p) ? "Detalle →" : "En vivo →"}</Link>}
                        {p.paso === "aprobado" && <Boton onClick={() => aceptar.mutate(p.id)} disabled={aceptar.isPending}>Aceptar oferta</Boton>}
                      </div>
                    </div>
                    {verId === p.id && (
                      <div className="entra space-y-5 border-t border-white/10 bg-black/20 px-5 pb-5 pt-4">
                        {!dado && (
                          <div>
                            <div className="mb-3 font-mono text-xs uppercase tracking-wider text-verde">Cómo viene tu solicitud</div>
                            {p.paso === "aprobado" && o && <p className="mb-3 text-lg">Te ofrecen pagar <b className="font-semibold">{nf(o.cuotaKg)} kg de novillo</b> {o.cuotas > 1 ? "por año" : "al final"}, a {o.plazoTexto}, al {o.tasa} % anual.</p>}
                            <Linea pedido={p} />
                          </div>
                        )}
                        {c && (
                          <div>
                            <div className="mb-3 font-mono text-xs uppercase tracking-wider text-verde">Lo que se consultó · {new Date(c.fecha).toLocaleDateString("es-AR")}</div>
                            <Sellos c={c} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
      <Fallo error={aceptar.error} />
    </>
  );
}

export function Creditos() {
  const { data: yo } = usePerfil();
  const { data: pedidos, isLoading } = usePedidos();
  const activos = (pedidos ?? []).filter((p) => p.paso === "activo" || fin(p));
  const [elegido, setElegido] = useState<number | null>(() => (typeof location === "undefined" ? null : Number(new URLSearchParams(location.search).get("id")) || null));
  if (isLoading) return <><Hueco alto="h-32" /><Hueco alto="h-[560px]" /></>;
  if (!activos.length)
    return (
      <Foto src="/img/ganado.jpg" alto="h-80">
        <h1 className="text-4xl font-semibold tracking-tighter">No tenés créditos vigentes.</h1>
        <p className="mt-2 text-suave">Cuando te aprueben uno, acá vas a ver tu hacienda y tus silobolsas en vivo.</p>
        <Link href="/productor/solicitar" className="mt-5 w-fit rounded-full bg-verde px-6 py-3 font-medium text-[#06201a]">Solicitar crédito</Link>
      </Foto>
    );
  const p = activos.find((x) => x.id === elegido) ?? activos[0];
  const o = p.oferta!, c = p.cotizacion!;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Rotulo>{fin(p) ? "Crédito terminado" : "Crédito vigente"} · {p.campo}</Rotulo>
          <h1 className="mt-1 text-4xl font-semibold tracking-tighter">{p.titulo}</h1>
          <p className="mt-1 text-lg text-suave">Préstamo N.° {p.id} · otorgado el {desde(p).toLocaleDateString("es-AR")}{fin(p) && o.pagado ? ` · pagado el ${new Date(o.pagado).toLocaleDateString("es-AR")}` : ""}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/productor" className="vidrio rounded-full px-4 py-2 text-[15px] font-medium text-suave transition hover:text-tinta">← Todos los préstamos</Link>
          {activos.length > 1 && activos.length <= 3 && <Segmento opciones={activos.map((x) => [String(x.id), `Préstamo ${x.id} · ${x.unidad}`] as [string, string])} valor={String(p.id)} onCambio={(v) => setElegido(Number(v))} />}
          {activos.length > 3 && (
            <select value={p.id} onChange={(e) => setElegido(Number(e.target.value))} className="vidrio selector rounded-full px-4 py-2 text-[15px] font-medium outline-none">
              {activos.map((x) => <option key={x.id} value={x.id} className="bg-fondo">Préstamo {x.id} · {x.titulo}</option>)}
            </select>
          )}
        </div>
      </div>

      <Tarjeta realce>
        <div className="grid items-end gap-8" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <div>
            <Rotulo>Te prestaron</Rotulo>
            <div className="mt-2 text-6xl font-semibold tracking-tighter tabular-nums">{nf(c.total.kg)} kg <span className="text-3xl font-medium text-suave">de novillo</span></div>
            <div className="mt-2 text-xl text-suave"><b className="font-semibold text-tinta">$ {nf(c.total.pesos)}</b> · a $ {nf(c.novillo)} el kilo de novillo · dólar $ {nf(c.dolar)}</div>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-5">
            <Dato rotulo="Tasa" valor={`${o.tasa} % anual`} nota="en kilos de novillo" />
            <Dato rotulo="Plazo" valor={o.plazoTexto} nota={`${fin(p) ? "terminó" : "termina"} en ${vence(p, o.cuotas)}`} />
            <Dato rotulo={o.cuotas > 1 ? `Cuota · ${o.cuotas} en total` : "Pago único"} valor={`${nf(o.cuotaKg)} kg`} nota={`$ ${nf(o.cuotaKg * c.novillo)} al novillo de hoy`} />
            <Dato rotulo="Devolvés en total" valor={`${nf(o.totalKg)} kg`} nota={`${nf(o.totalKg - c.total.kg)} kg de interés`} />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-6 border-t border-white/10 pt-5 text-[15px]">
          <div><div className="font-mono text-[11px] uppercase tracking-wider text-suave">Para {p.titulo.toLowerCase()}</div><div className="mt-1 font-medium tabular-nums">{nf(c.hacienda.kg)} kg · $ {nf(c.hacienda.pesos)}</div></div>
          <div><div className="font-mono text-[11px] uppercase tracking-wider text-suave">Kit de equipos</div><div className="mt-1 font-medium tabular-nums">{c.kit.usd ? `${nf(c.kit.kg)} kg · USD ${nf(c.kit.usd)} · $ ${nf(c.kit.pesos)}` : "No incluido"}</div></div>
          <div><div className="font-mono text-[11px] uppercase tracking-wider text-suave">Garantía</div><div className="mt-1 font-medium tabular-nums">{c.garantia.que} · {nf(c.garantia.kg)} kg · cubre el {nf(c.garantia.cobertura)} %</div></div>
        </div>
      </Tarjeta>

      {!fin(p) && <Garantia pedidoId={p.id} comprometidos={p.cantidad} unidad={p.unidad} campo={p.campo} />}

      <Tarjeta>
        <div className="flex items-end justify-between gap-6">
          <div>
            <Rotulo>Plan de pagos · en kilos de novillo</Rotulo>
            <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">Devolviste {nf(o.cuotaKg * pagadas(p))} de {nf(o.cuotaKg * o.cuotas)} kg</div>
          </div>
          <div className="text-right text-suave">{fin(p) ? "Terminó en" : "Termina en"} <b className="font-medium text-tinta">{vence(p, o.cuotas)}</b> · {o.plazoTexto} al {o.tasa} % anual</div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-verde" style={{ width: `${(pagadas(p) / o.cuotas) * 100}%` }} /></div>
        <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
          {Array.from({ length: o.cuotas }, (_, k) => (
            <div key={k} className="grid items-center gap-x-6 py-3" style={{ gridTemplateColumns: "140px 1fr 1fr auto" }}>
              <span className="font-mono text-xs uppercase tracking-wider text-suave">{o.cuotas > 1 ? `Cuota ${k + 1} de ${o.cuotas}` : "Pago único"}</span>
              <span className="text-[15px] font-medium">{vence(p, k + 1)}</span>
              <span className="text-[15px] font-medium tabular-nums">{nf(o.cuotaKg)} kg <span className="font-normal text-suave">· $ {nf(o.cuotaKg * NOVILLO)} al novillo de hoy</span></span>
              <span className={`flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider ${k < pagadas(p) ? "text-verde" : k === pagadas(p) ? "text-ambar" : "text-suave"}`}><span className={`size-1.5 rounded-full ${k < pagadas(p) ? "bg-verde" : k === pagadas(p) ? "bg-ambar" : "bg-white/30"}`} />{k < pagadas(p) ? "Pagada" : k === pagadas(p) ? "Próxima" : "Pendiente"}</span>
            </div>
          ))}
        </div>
      </Tarjeta>

      <Tarjeta>
        <Verificaciones c={c} />
      </Tarjeta>

    </>
  );
}

const DESTINOS = [
  { id: "vientres", nombre: "Comprar vientres", que: "Se paga con los terneros de cada año.", foto: "/img/ganado.jpg", cuantos: "Vientres a comprar", unidad: "vientres", porUnidad: "Precio por vientre ($)", precio: 2500000, plazo: 5, plazoUnidad: "años", kit: "caravanas", garantia: "Los vientres que comprás" },
  { id: "novillo", nombre: "Sumar kilos al novillo", que: "Se paga al vender el novillo, con más kilos.", foto: "/img/ternero.jpg", cuantos: "Novillos a engordar", unidad: "novillos", porUnidad: "Costo de engorde por cabeza ($)", precio: 450000, plazo: 7, plazoUnidad: "meses", kit: "caravanas", garantia: "Los novillos, cada uno con su caravana" },
  { id: "grano", nombre: "Guardar el grano", que: "Se paga al vender, cuando el precio sirve.", foto: "/img/silobolsa.jpg", cuantos: "Silobolsas en garantía", unidad: "silobolsas", porUnidad: "Monto por silobolsa ($)", precio: 20000000, plazo: 9, plazoUnidad: "meses", kit: "sondas", garantia: "El grano embolsado, con sonda" },
  { id: "sembrar", nombre: "Sembrar", que: "Se paga con la cosecha.", foto: "/img/soja.jpg", cuantos: "Hectáreas a sembrar", unidad: "hectáreas", porUnidad: "Costo por hectárea ($)", precio: 600000, plazo: 8, plazoUnidad: "meses", kit: "", garantia: "El cultivo en pie, por satélite" },
];

export function Solicitar() {
  const router = useRouter();
  const { data: yo } = usePerfil();
  const [id, setId] = useState<string | null>(null);
  const [f, setF] = useState({ campoId: 0, cantidad: 10, precio: 2500000, plazo: 5, kit: true });
  const crear = useAccion<typeof f & { destino: string }>(() => "/pedidos", (v) => v);
  if (!yo) return <Hueco alto="h-[520px]" />;
  const d = DESTINOS.find((x) => x.id === id);

  if (!d)
    return (
      <>
        <h1 className="text-4xl font-semibold tracking-tighter">¿Para qué necesitás el crédito?</h1>
        <div className="grid grid-cols-2 gap-5">
          {DESTINOS.map((x) => (
            <button key={x.id} onClick={() => { setId(x.id); setF({ ...f, precio: x.precio, plazo: x.plazo, cantidad: x.id === "sembrar" ? 100 : x.id === "grano" ? 3 : 10 }); }} className="group text-left">
              <Foto src={x.foto} alto="h-60" className="transition group-hover:border-verde/70 group-active:scale-[0.99]">
                <div className="text-3xl font-semibold tracking-tight">{x.nombre}</div>
                <p className="text-tinta/80">{x.que}</p>
              </Foto>
            </button>
          ))}
        </div>
      </>
    );

  const campoId = f.campoId || yo.campos[0]?.id || 0;
  const monto = f.cantidad * f.precio;
  const kitUsd = d.kit ? 318 + (d.kit === "sondas" ? 127 : 64) * f.cantidad : 0;
  const conKit = !!d.kit && f.kit;
  const totalKg = Math.round(monto / NOVILLO) + (conKit ? Math.round((kitUsd * DOLAR) / NOVILLO) : 0);

  return (
    <>
      <div className="flex items-end justify-between">
        <h1 className="text-4xl font-semibold tracking-tighter">{d.nombre}</h1>
        <Boton tono="borde" onClick={() => setId(null)}>Cambiar el destino</Boton>
      </div>
      <form noValidate className="grid grid-cols-[1.5fr_1fr] gap-5" onSubmit={(e) => { e.preventDefault(); crear.mutate({ ...f, campoId, destino: d.id, kit: conKit }, { onSuccess: () => router.push("/productor") }); }}>
        <div className="space-y-5">
          <Tarjeta>
            <Rotulo>¿En qué campo?</Rotulo>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {yo.campos.map((c) => (
                <button type="button" key={c.id} onClick={() => setF({ ...f, campoId: c.id })} className={`relative h-32 overflow-hidden rounded-xl border text-left transition active:scale-[0.99] ${campoId === c.id ? "border-verde ring-2 ring-verde/40" : "border-linea hover:border-white/40"}`}>
                  <img src={c.foto} alt="" width={1200} height={700} className="absolute inset-0 size-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06140f] via-[#06140f]/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <div className="text-lg font-semibold tracking-tight">{c.nombre}</div>
                    <div className="text-sm text-tinta/75">{c.localidad} · {nf(c.cabezas)} cabezas hoy</div>
                  </div>
                </button>
              ))}
            </div>
          </Tarjeta>
          <Tarjeta>
            <Rotulo>¿Cuánto necesitás?</Rotulo>
            <div className="mt-4 grid grid-cols-3 gap-4">
              <label className="text-sm text-suave">{d.cuantos}<input className={entrada} type="text" inputMode="numeric" value={nf(f.cantidad)} onChange={(e) => setF({ ...f, cantidad: Math.min(entero(e.target.value), 5000) })} /></label>
              <label className="text-sm text-suave">{d.porUnidad}<input className={entrada} type="text" inputMode="numeric" value={nf(f.precio)} onChange={(e) => setF({ ...f, precio: entero(e.target.value) })} /></label>
              <label className="text-sm text-suave">Plazo ({d.plazoUnidad})<input className={entrada} type="text" inputMode="numeric" value={f.plazo || ""} onChange={(e) => setF({ ...f, plazo: Math.min(entero(e.target.value), 24) })} /></label>
            </div>
            {d.kit && (
              <label className="vidrio mt-5 flex cursor-pointer items-center gap-4 rounded-2xl p-3">
                <img src={d.kit === "sondas" ? "/img/sonda.jpg" : "/img/caravana.jpg"} alt="" width={900} height={675} className="h-16 w-24 rounded-lg object-cover" />
                <span className="flex-1 text-[15px]"><b className="font-medium">Sumar el kit al crédito</b><br /><span className="text-suave">1 antena y {nf(f.cantidad)} {d.kit} · USD {nf(kitUsd)}</span></span>
                <input type="checkbox" className="size-5 accent-[#4ee3a2]" checked={f.kit} onChange={(e) => setF({ ...f, kit: e.target.checked })} />
              </label>
            )}
          </Tarjeta>
        </div>

        <Tarjeta realce className="flex h-fit flex-col">
          <Rotulo>Tu solicitud</Rotulo>
          <div className="mt-4 text-5xl font-semibold tracking-tighter">{nf(totalKg)}<span className="ml-2 text-2xl text-suave">kg de novillo</span></div>
          <ul className="my-6 space-y-2.5 text-[15px]">
            <li className="flex justify-between"><span className="text-suave">{nf(f.cantidad)} {d.unidad}</span><span>$ {nf(monto)}</span></li>
            {d.kit && <li className="flex justify-between"><span className="text-suave">Kit de equipos</span><span>{conKit ? `USD ${nf(kitUsd)}` : "No"}</span></li>}
            <li className="flex justify-between"><span className="text-suave">Plazo</span><span>{f.plazo} {d.plazoUnidad}</span></li>
            <li className="flex justify-between gap-4"><span className="text-suave">Garantía</span><span className="text-right">{d.garantia}</span></li>
          </ul>
          <Boton type="submit" className="w-full !py-3.5 text-base" disabled={crear.isPending || !campoId || f.cantidad < 1}>{crear.isPending ? "Enviando…" : "Enviar la solicitud"}</Boton>
          <Fallo error={crear.error} />
        </Tarjeta>
      </form>
    </>
  );
}

export function Perfil() {
  const { data: yo } = usePerfil();
  if (!yo) return <Hueco alto="h-96" />;
  const suma = (k: "cabezas" | "vientres" | "hectareas") => nf(yo.campos.reduce((s, c) => s + c[k], 0));
  return (
    <>
      <Tarjeta>
        <div className="flex items-center justify-between gap-8">
          <div>
            <Rotulo>Cuenta de Rumen360 · desde {yo.rumenDesde}</Rotulo>
            <h1 className="mt-2 text-4xl font-semibold tracking-tighter">{yo.nombre}</h1>
            <p className="mt-1 text-suave">{yo.provincia} · CUIT {yo.cuit}</p>
          </div>
          <div className="grid grid-cols-4 gap-10 text-right">
            <Dato rotulo="Campos" valor={yo.campos.length} />
            <Dato rotulo="Cabezas" valor={suma("cabezas")} />
            <Dato rotulo="Vientres" valor={suma("vientres")} />
            <Dato rotulo="Hectáreas" valor={suma("hectareas")} />
          </div>
        </div>
      </Tarjeta>
      <div className="grid grid-cols-2 gap-5">
        {yo.campos.map((c) => (
          <Foto key={c.id} src={c.foto} alto="h-72">
            <div className="text-3xl font-semibold tracking-tight">{c.nombre}</div>
            <p className="text-tinta/80">{c.localidad} · {nf(c.hectareas)} ha · {c.potreros} potreros</p>
            <p className="mt-2 font-mono text-sm uppercase tracking-wide text-verde">{nf(c.cabezas)} cabezas · {nf(c.vientres)} vientres</p>
          </Foto>
        ))}
      </div>
      <div className="pt-2"><Rotulo>Tus conexiones · lo mismo que ven Rumen TAC y el prestamista</Rotulo></div>
      <div className="pt-10"><Conexiones /></div>
    </>
  );
}
