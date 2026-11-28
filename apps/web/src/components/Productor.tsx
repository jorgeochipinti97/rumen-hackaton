"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import type { Campo, Pedido } from "@/lib/api";
import { esp, hora, nf, useAccion, useGarantia, usePedidos, usePerfil, useReglas } from "@/lib/api";
import { Garantia, Vivo3D } from "./Garantia";
import { Conexiones } from "./Sistema";
import { Sellos, Verificaciones } from "./Verificaciones";
import { Desplegable, Segmento } from "./ds";
import { ESTADO } from "@/lib/estados";
import { Linea } from "./Linea";
import { Boton, Dato, Fallo, Rotulo, Tarjeta } from "./ui";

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
  const { data: reglas } = useReglas();
  const [ver, setVer] = useState<number | null | undefined>(undefined);
  const [tipo, setTipo] = useState("todos");
  const [estado, setEstado] = useState("todos");
  const [campo, setCampo] = useState("");
  const [orden, setOrden] = useState("vence");
  const [texto, setTexto] = useState("");
  if (isLoading || !yo) return <><Hueco alto="h-[340px]" /><Hueco alto="h-40" /></>;

  const activos = (pedidos ?? []).filter((p) => p.paso === "activo");
  const todos = pedidos ?? [];
  const regla = (p: Pedido) => reglas?.destinos[p.destino];
  const esGrano = (p: Pedido) => regla(p)?.categoria === "grano";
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
      <div className="flex flex-wrap items-end justify-between gap-3">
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
          <div className="vidrio grid divide-white/10 rounded-[26px] max-md:divide-y md:grid-cols-3 md:divide-x">
            <div className="p-6"><Dato rotulo="Préstamos vigentes" valor={activos.length} nota={`en ${new Set(activos.map((p) => p.campo)).size} campos`} /></div>
            <div className="p-6"><Dato rotulo="Te prestaron" valor={`$ ${nf(activos.reduce((s, p) => s + p.cotizacion!.total.pesos, 0))}`} nota="hacienda en kilos de novillo · grano en kilos de soja" /></div>
            <div className="p-6"><Dato rotulo="Falta devolver" valor={`$ ${nf(activos.reduce((s, p) => s + p.oferta!.totalKg * p.cotizacion!.novillo, 0))}`} nota={`a precio de hoy · próximos pagos: $ ${nf(activos.reduce((s, p) => s + p.oferta!.cuotaKg * p.cotizacion!.novillo, 0))}`} /></div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Segmento opciones={[["todos", "Todos"], ["tramite", "Solicitados"], ["vigente", "Vigentes"], ["terminado", "Terminados"]]} valor={estado} onCambio={setEstado} />
            <Segmento opciones={[["todos", "Todo destino"], ["hacienda", "Hacienda"], ["grano", "Grano"]]} valor={tipo} onCambio={setTipo} />
            <Desplegable rotulo="Campo" className="w-[230px] max-md:flex-1" valor={campo} onCambio={setCampo} opciones={[["", "Todos los campos"], ...campos.map((x) => [x, x] as [string, string])]} />
            <Desplegable rotulo="Orden" className="w-[190px] max-md:flex-1" valor={orden} onCambio={setOrden} opciones={[["vence", "Vence primero"], ["monto", "Mayor monto"], ["nuevo", "Más reciente"]]} />
            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar" aria-label="Buscar" className={`${filtro} w-[170px] placeholder:text-suave`} />
            <span className="ml-auto whitespace-nowrap font-mono text-xs uppercase tracking-wider text-suave">{visibles.length} de {todos.length}</span>
          </div>

          <div className="vidrio overflow-hidden rounded-[26px]">
            <div className="grid items-center gap-x-6 border-b border-white/10 px-5 py-3 font-mono max-md:hidden text-[11px] uppercase tracking-wider text-suave" style={{ gridTemplateColumns: COLUMNAS }}>
              <span /><span>Préstamo</span><span>Monto</span><span>Devuelto</span><span>Próximo pago</span><span>Vence</span><span>Garantía</span><span />
            </div>
            <div className="divide-y divide-white/10">
              {visibles.length === 0 && <div className="px-5 py-8 text-center text-suave">Ningún préstamo coincide con esos filtros.</div>}
              {visibles.map((p) => {
                const c = p.cotizacion, o = p.oferta, dado = otorgado(p) && !!c && !!o;
                const kg = c ? c.total.kg : Math.round((p.cantidad * p.precio) / (regla(p)?.precio || 1));
                const de = c ? esp(c) : regla(p)?.especie ?? "novillo";
                return (
                  <div key={p.id}>
                    <div className="fila-m grid items-center gap-x-6 px-5 py-4" style={{ gridTemplateColumns: COLUMNAS }}>
                      <img src={campoDe(p, yo.campos)?.foto} alt="" width={112} height={112} className="size-14 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <div className="truncate text-lg font-semibold tracking-tight">{p.titulo}</div>
                        <div className="flex items-center gap-2 truncate text-sm text-suave"><span className={`size-1.5 shrink-0 rounded-full ${COLOR[ESTADO[p.paso][1]]}`} /><span className={otorgado(p) ? "" : "font-medium text-tinta"}>{ESTADO[p.paso][0]}</span> · N.° {p.id} · {p.campo}</div>
                      </div>
                      <div data-r="Monto">
                        <div className="whitespace-nowrap text-lg font-semibold tabular-nums">{nf(kg)} kg <span className="text-sm font-normal text-suave">de {de}</span></div>
                        <div className="text-sm tabular-nums text-suave">$ {nf(c ? c.total.pesos : p.cantidad * p.precio)}</div>
                      </div>
                      {dado ? (
                        <div data-r="Devuelto">
                          <div className="whitespace-nowrap text-lg font-semibold tabular-nums">{nf(o.cuotaKg * pagadas(p))} <span className="text-sm font-normal text-suave">de {nf(o.cuotaKg * o.cuotas)} kg</span></div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-verde" style={{ width: `${(pagadas(p) / o.cuotas) * 100}%` }} /></div>
                          <div className="mt-1 text-sm text-suave">{pagadas(p)} de {o.cuotas} {o.cuotas > 1 ? "cuotas" : "pago"}</div>
                        </div>
                      ) : (
                        <div data-r="Devuelto"><div className="text-lg font-semibold text-suave">—</div><div className="text-sm text-suave">Todavía no otorgado</div></div>
                      )}
                      <div data-r="Próximo pago">
                        <div className="text-lg font-semibold tabular-nums">{o && !fin(p) ? `${nf(o.cuotaKg)} kg` : "—"}</div>
                        <div className="whitespace-nowrap text-sm text-suave">{fin(p) ? "Nada pendiente" : dado ? vence(p, 1) : o ? "según la oferta" : "falta la oferta"}</div>
                      </div>
                      <div data-r="Vence">
                        <div className={`whitespace-nowrap text-lg font-semibold ${dado ? "capitalize" : ""}`}>{dado ? vence(p, o.cuotas).replace(" de ", " ").replace(/^(\p{L}{3})\p{L}*/u, "$1") : `${o?.plazo ?? p.plazo} ${p.plazoUnidad}`}</div>
                        <div className="whitespace-nowrap text-sm text-suave">{fin(p) && o?.pagado ? `Pagado el ${new Date(o.pagado).toLocaleDateString("es-AR")}` : dado ? `${o.plazoTexto} · ${o.tasa} %` : o ? `oferta al ${o.tasa} %` : "plazo pedido"}</div>
                      </div>
                      <div className="min-w-0" data-r="Garantía">
                        <div className="text-lg font-semibold">{nf(p.cantidad)} {p.unidad}</div>
                        <div className="truncate text-sm text-suave">{fin(p) ? "Garantía liberada" : p.paso === "activo" ? <Reportando id={p.id} /> : "a comprometer"}</div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 justify-self-end">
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
                            {p.paso === "aprobado" && o && <p className="mb-3 text-lg">Te ofrecen pagar <b className="font-semibold">{nf(o.cuotaKg)} kg de {de}</b> {o.cuotas > 1 ? "por año" : "al final"}, a {o.plazoTexto}, al {o.tasa} % anual.</p>}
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

export function Creditos(props: { base?: string; volverA?: string }) {
  return <Suspense fallback={null}><CreditosDe {...props} /></Suspense>;
}

function CreditosDe({ base = "/productor", volverA = "Préstamos" }: { base?: string; volverA?: string }) {
  const enUrl = Number(useSearchParams().get("id")) || null;
  const { data: yo } = usePerfil();
  const { data: pedidos, isLoading } = usePedidos();
  const [manual, setElegido] = useState<number | null>(null);
  const elegido = manual ?? enUrl;
  const activos = (pedidos ?? []).filter((p) => p.paso === "activo");
  const terminado = (pedidos ?? []).find((x) => fin(x) && x.id === elegido);
  if (isLoading) return <><Hueco alto="h-32" /><Hueco alto="h-[560px]" /></>;
  if (!activos.length && !terminado)
    return (
      <Foto src="/img/ganado.jpg" alto="h-80">
        <h1 className="text-4xl font-semibold tracking-tighter">No tenés créditos vigentes.</h1>
        <p className="mt-2 text-suave">Cuando te aprueben uno, acá vas a ver tu hacienda y tus silobolsas en vivo.</p>
        <Link href="/productor/solicitar" className="mt-5 w-fit rounded-full bg-verde px-6 py-3 font-medium text-[#06201a]">Solicitar crédito</Link>
      </Foto>
    );
  const p = terminado ?? activos.find((x) => x.id === elegido) ?? activos[0];
  const o = p.oferta!, c = p.cotizacion!;
  const selector = !terminado && activos.length > 1 && (
    <Desplegable oscuro rotulo="Elegir préstamo" className="w-[min(340px,62vw)]" valor={String(p.id)} onCambio={(v) => setElegido(Number(v))} opciones={activos.map((x) => [String(x.id), `N.° ${x.id} · ${x.titulo}`, fin(x) ? "terminado" : undefined] as [string, string, string?])} />
  );
  const volver = <Link href={base} aria-label={`Volver a ${volverA.toLowerCase()}`} className="flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-[#0c241a]/85 px-4 text-[15px] font-medium backdrop-blur-xl transition hover:bg-[#0c241a]">← <span className="max-md:hidden">{volverA}</span></Link>;
  const cuerpo = (
    <>
      <Tarjeta realce>
        <div className="apila grid items-end gap-8" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <div>
            <Rotulo>Te prestaron</Rotulo>
            <div className="mt-2 text-4xl md:text-6xl font-semibold tracking-tighter tabular-nums">{nf(c.total.kg)} kg <span className="text-3xl font-medium text-suave">de {esp(c)}</span></div>
            <div className="mt-2 text-xl text-suave"><b className="font-semibold text-tinta">$ {nf(c.total.pesos)}</b> · a $ {nf(c.novillo)} el kilo de {esp(c)} · dólar $ {nf(c.dolar)}</div>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-5">
            <Dato rotulo="Tasa" valor={`${o.tasa} % anual`} nota={`en kilos de ${esp(c)}`} />
            <Dato rotulo="Plazo" valor={o.plazoTexto} nota={`${fin(p) ? "terminó" : "termina"} en ${vence(p, o.cuotas)}`} />
            <Dato rotulo={o.cuotas > 1 ? `Cuota · ${o.cuotas} en total` : "Pago único"} valor={`${nf(o.cuotaKg)} kg`} nota={`$ ${nf(o.cuotaKg * c.novillo)} a precio de hoy`} />
            <Dato rotulo="Devolvés en total" valor={`${nf(o.totalKg)} kg`} nota={`${nf(o.totalKg - c.total.kg)} kg de interés`} />
          </div>
        </div>
        <div className="mt-6 grid md:grid-cols-3 gap-6 border-t border-white/10 pt-5 text-[15px]">
          <div><div className="font-mono text-[11px] uppercase tracking-wider text-suave">Para {p.titulo.toLowerCase()}</div><div className="mt-1 font-medium tabular-nums">{nf(c.hacienda.kg)} kg · $ {nf(c.hacienda.pesos)}</div></div>
          <div><div className="font-mono text-[11px] uppercase tracking-wider text-suave">Kit de equipos</div><div className="mt-1 font-medium tabular-nums">{c.kit.usd ? `${nf(c.kit.kg)} kg · USD ${nf(c.kit.usd)} · $ ${nf(c.kit.pesos)}` : "No incluido"}</div></div>
          <div><div className="font-mono text-[11px] uppercase tracking-wider text-suave">Garantía</div><div className="mt-1 font-medium tabular-nums">{c.garantia.que} · {nf(c.garantia.kg)} kg · cubre el {nf(c.garantia.cobertura)} %</div></div>
        </div>
      </Tarjeta>

      {!fin(p) && <Garantia soloDatos pedidoId={p.id} comprometidos={p.cantidad} unidad={p.unidad} campo={p.campo} />}

      <Tarjeta>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <Rotulo>Plan de pagos · en kilos de {esp(c)}</Rotulo>
            <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">Devolviste {nf(o.cuotaKg * pagadas(p))} de {nf(o.cuotaKg * o.cuotas)} kg</div>
          </div>
          <div className="text-right text-suave">{fin(p) ? "Terminó en" : "Termina en"} <b className="font-medium text-tinta">{vence(p, o.cuotas)}</b> · {o.plazoTexto} al {o.tasa} % anual</div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-verde" style={{ width: `${(pagadas(p) / o.cuotas) * 100}%` }} /></div>
        <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
          {Array.from({ length: o.cuotas }, (_, k) => (
            <div key={k} className="apila2 grid items-center gap-x-6 gap-y-1 py-3" style={{ gridTemplateColumns: "140px 1fr 1fr auto" }}>
              <span className="font-mono text-xs uppercase tracking-wider text-suave">{o.cuotas > 1 ? `Cuota ${k + 1} de ${o.cuotas}` : "Pago único"}</span>
              <span className="text-[15px] font-medium">{vence(p, k + 1)}</span>
              <span className="text-[15px] font-medium tabular-nums">{nf(o.cuotaKg)} kg <span className="font-normal text-suave">· $ {nf(o.cuotaKg * c.novillo)} a precio de hoy</span></span>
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

  if (fin(p))
    return (
      <>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Rotulo>Crédito terminado · {p.campo}</Rotulo>
            <h1 className="mt-1 text-3xl font-semibold tracking-tighter md:text-4xl">{p.titulo}</h1>
            <p className="mt-1 text-suave md:text-lg">Préstamo N.° {p.id} · otorgado el {desde(p).toLocaleDateString("es-AR")}{o.pagado ? ` · pagado el ${new Date(o.pagado).toLocaleDateString("es-AR")}` : ""}</p>
          </div>
          <div className="flex items-center gap-2">{volver}{selector}</div>
        </div>
        {cuerpo}
      </>
    );

  return (
    <Flotante>
      <div className="fixed inset-0 z-10 bg-fondo">
        <Vivo3D key={p.id} pedidoId={p.id} />
        <div className="absolute left-3 top-[84px] flex items-center gap-2 max-md:top-[108px] md:left-6">{volver}{selector}</div>
        <PanelVivo key={`p${p.id}`} p={p} ajeno={base !== "/productor"} />
      </div>
    </Flotante>
  );
}

function Flotante({ children }: { children: React.ReactNode }) {
  const [listo, setListo] = useState(false);
  useEffect(() => setListo(true), []);
  return listo ? createPortal(children, document.body) : null;
}

const Ficha2 = ({ r, v, n, rojo = false }: { r: string; v: React.ReactNode; n?: React.ReactNode; rojo?: boolean }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-3.5">
    <div className="font-mono text-[10px] uppercase tracking-wider text-white/60">{r}</div>
    <div className={`mt-0.5 text-xl font-semibold tabular-nums ${rojo ? "text-rojo" : ""}`}>{v}</div>
    {n && <div className="text-xs text-white/60">{n}</div>}
  </div>
);

function PanelVivo({ p, ajeno = false }: { p: Pedido; ajeno?: boolean }) {
  const { data } = useGarantia(p.id);
  const [vista, setVista] = useState("garantia");
  const [alto, setAlto] = useState(false);
  const o = p.oferta!, c = p.cotizacion!;
  const [sel, setSel] = useState(0);
  const animales = data?.animales ?? [], bolsas = data?.bolsas ?? [], avisos = data?.avisos ?? [];
  const a = animales[Math.min(sel, animales.length - 1)], b = animales.length ? undefined : bolsas[Math.min(sel, bolsas.length - 1)];
  const cosas: [string, string, string?][] = animales.length
    ? animales.map((x, k) => [String(k), x.numero, x.temp_c >= 39.5 ? "fiebre" : x.estado])
    : bolsas.map((x, k) => [String(k), x.lote, x.senal ? x.estado : "sin señal"]);
  const elegir = (v: string) => { setSel(Number(v)); dispatchEvent(new CustomEvent("tac-seguir", { detail: Number(v) })); };
  const coma = (n: number | null | undefined) => (n == null ? "—" : String(n).replace(".", ","));
  const sub = "mb-2 mt-5 font-mono text-[11px] uppercase tracking-wider text-verde";
  const fechaCorta = (f: string) => new Date(f).toLocaleDateString("es-AR", { timeZone: "UTC" });
  const pesajes = (a?.rumen?.eventos ?? []).filter((e) => e.tipo === "Pesaje" && e.detalle).map((e) => ({ fecha: e.fecha, kg: parseFloat(e.detalle.replace(",", ".")) })).filter((x) => x.kg > 0).sort((x, y) => x.fecha.localeCompare(y.fecha));
  const dias = pesajes.length > 1 ? Math.round((+new Date(pesajes[pesajes.length - 1].fecha) - +new Date(pesajes[0].fecha)) / 864e5) : 0;
  const peso = pesajes.length ? { primero: pesajes[0], ultimo: pesajes[pesajes.length - 1], cuantos: pesajes.length, dias, porDia: dias > 0 ? Math.round(((pesajes[pesajes.length - 1].kg - pesajes[0].kg) / dias) * 100) / 100 : null } : null;
  const ultimo = a?.rumen?.eventos.length ? [...a.rumen.eventos].sort((x, y) => y.fecha.localeCompare(x.fecha))[0] : null;
  return (
    <aside className={`vidrio-campo angosto absolute flex flex-col overflow-hidden rounded-[28px] transition-[height] duration-300 max-md:inset-x-2 max-md:bottom-2 md:bottom-6 md:right-6 md:top-[84px] md:w-[430px] ${alto ? "max-md:h-[76dvh]" : "max-md:h-[42dvh]"}`}>
      <button onClick={() => setAlto(!alto)} aria-label={alto ? "Achicar el panel" : "Agrandar el panel"} className="flex w-full justify-center pb-1 pt-2.5 md:hidden"><span className="h-1.5 w-12 rounded-full bg-white/45" /></button>
      <div className="px-5 pt-2 md:pt-5">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-verde"><span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-verde opacity-70" /><span className="relative inline-flex size-2 rounded-full bg-verde" /></span>En vivo · {p.campo}</div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{p.titulo}</h1>
        <p className="text-sm text-white/65">Préstamo N.° {p.id} · otorgado el {desde(p).toLocaleDateString("es-AR")}</p>
      </div>
      <div className="px-4 pt-3"><Segmento opciones={[["garantia", "Garantía"], ["credito", "Crédito"], ["pagos", "Pagos"], ["verificado", "Verificado"]]} valor={vista} onCambio={setVista} /></div>
      <div className="sin-barra flex-1 overflow-y-auto px-5 pb-5 pt-4">
        {vista === "garantia" && (
          <>
            {cosas.length > 0 && (
              <div className="mb-4">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-white/60"><span>{animales.length ? "Animal en seguimiento" : "Silobolsa en seguimiento"}</span><span>{Math.min(sel, cosas.length - 1) + 1} de {cosas.length}</span></div>
                <Desplegable rotulo="Elegir qué seguir" valor={String(Math.min(sel, cosas.length - 1))} onCambio={elegir} opciones={cosas} />
              </div>
            )}
            {avisos.length > 0 && <div className="mb-3 rounded-2xl border border-rojo/50 bg-rojo/15 p-3.5"><div className="text-lg font-semibold leading-tight text-rojo">{avisos[0].texto}</div><div className="font-mono text-xs text-white/65">{avisos[0].numero} · {hora(avisos[0].ts)}</div></div>}
            {a && (
              <>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/60">Número oficial del animal</div>
                <div className="text-2xl font-semibold tracking-tight tabular-nums">{a.numero}</div>
                {a.rumen && <div className="text-sm text-white/65">{[a.rumen.categoria, a.rumen.raza, a.rumen.potrero && `potrero ${a.rumen.potrero}`].filter(Boolean).join(" · ")}</div>}
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {peso && <Ficha2 r={`Peso · ${fechaCorta(peso.ultimo.fecha)}`} v={`${coma(peso.ultimo.kg)} kg`} n={`${peso.cuantos} pesajes en Rumen360`} />}
                  {peso?.porDia != null && <Ficha2 r="Ganancia por día" v={`${coma(peso.porDia)} kg`} n={`+${coma(peso.ultimo.kg - peso.primero.kg)} kg en ${peso.dias} días`} />}
                  {a.rumen?.nacimiento && <Ficha2 r="Edad" v={`${Math.floor((Date.now() - +new Date(a.rumen.nacimiento)) / 2.63e9)} meses`} n={`nació el ${fechaCorta(a.rumen.nacimiento)}`} />}
                  {ultimo && <Ficha2 r="Último registro" v={fechaCorta(ultimo.fecha)} n={ultimo.tipo} />}
                  <Ficha2 r="Temperatura" v={`${coma(a.temp_c)} °C`} rojo={a.temp_c >= 39.5} />
                  <Ficha2 r="Estado" v={<span className="capitalize">{a.estado}</span>} />
                  <Ficha2 r="Última lectura" v={hora(a.ts)} n={`caravana ${a.equipo.slice(-4)}`} />
                  <Ficha2 r="Firma" v={a.verificada === "plataforma" ? "Verificada" : a.firma ? "Válida" : "Local"} n={a.verificada === "plataforma" ? "por Rumen TAC, con la clave del equipo" : a.firma ? "según el servidor de equipos" : "lectura sin firmar"} />
                </div>
                {a.rumen && a.rumen.eventos.length > 0 && (
                  <>
                    <div className={sub}>Trazabilidad en Rumen360 · {a.rumen.eventos.length} registros</div>
                    <ol>
                      {[...a.rumen.eventos].reverse().map((e, k) => (
                        <li key={k} className="flex gap-3 border-l border-white/20 pb-3 pl-4 last:pb-0">
                          <span className="-ml-[21px] mt-1.5 size-2.5 shrink-0 rounded-full bg-verde" />
                          <div className="flex flex-1 items-baseline justify-between gap-3">
                            <span className="text-[15px] font-medium">{e.tipo}{e.detalle ? <span className="font-normal text-white/65"> · {e.detalle}</span> : null}</span>
                            <span className="font-mono text-xs text-white/60">{new Date(e.fecha).toLocaleDateString("es-AR", { timeZone: "UTC" })}</span>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </>
            )}
            {!a && b && (
              <>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/60">Silobolsa en garantía</div>
                <div className="text-2xl font-semibold tracking-tight">{b.lote}</div>
                <div className="text-sm text-white/65">{!b.senal ? "Sonda sin señal" : b.equipo === "sin-enlace" ? "Lectura local · simulador sin enlace" : `Sonda ${b.equipo.slice(-4)} · ${b.verificada === "plataforma" ? "firma verificada por Rumen TAC" : b.verificada === "servidor" ? "firma válida según el servidor de equipos" : "firma inválida"}`}</div>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <Ficha2 r="CO2" v={b.senal ? `${coma(b.co2)} %` : "—"} />
                  <Ficha2 r="Estado" v={<span className="capitalize">{b.senal ? b.estado : "Sin señal"}</span>} rojo={b.senal && b.estado === "insegura"} />
                  <Ficha2 r="Humedad" v={b.senal ? `${coma(b.humedad)} %` : "—"} />
                  <Ficha2 r="Última lectura" v={b.senal ? hora(b.ts) : "—"} />
                </div>
                <div className={sub}>Ubicación</div>
                <div className="text-[15px]">{p.campo}</div>
                <div className="font-mono text-xs text-white/60">{b.lat.toFixed(5)}, {b.lon.toFixed(5)}</div>
              </>
            )}
            {!a && !b && <div className="text-white/70">Esperando la primera lectura del equipo…</div>}
            {avisos.length === 0 && (a || b) && <div className="mt-4 flex items-center gap-2 text-sm text-white/70"><span className="size-1.5 rounded-full bg-verde" />Sin avisos: la garantía está en su lugar.</div>}
          </>
        )}
        {vista === "credito" && (
          <>
            <div className="font-mono text-[10px] uppercase tracking-wider text-white/60">{ajeno ? `Prestado a ${p.productor}` : "Te prestaron"}</div>
            <div className="text-4xl font-semibold tracking-tighter tabular-nums">{nf(c.total.kg)} kg <span className="text-lg font-medium text-white/65">de {esp(c)}</span></div>
            <div className="mt-1 text-[15px] text-white/70"><b className="font-semibold text-tinta">$ {nf(c.total.pesos)}</b> · a $ {nf(c.novillo)} el kilo</div>
            <div className="text-xs text-white/60">{c.mercado ?? "Novillo en Cañuelas"}</div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <Ficha2 r="Tasa" v={`${o.tasa} % anual`} n={`en kilos de ${esp(c)}`} />
              <Ficha2 r="Plazo" v={o.plazoTexto} n={`termina en ${vence(p, o.cuotas)}`} />
              <Ficha2 r={o.cuotas > 1 ? `Cuota · ${o.cuotas} en total` : "Pago único"} v={`${nf(o.cuotaKg)} kg`} n={`$ ${nf(o.cuotaKg * c.novillo)} hoy`} />
              <Ficha2 r={ajeno ? "Devuelve en total" : "Devolvés en total"} v={`${nf(o.totalKg)} kg`} n={`${nf(o.totalKg - c.total.kg)} kg de interés`} />
            </div>
            <div className={sub}>En qué se usa</div>
            <ul className="space-y-1.5 text-[15px]">
              <li className="flex justify-between gap-4"><span className="text-white/70">{p.titulo}</span><span className="whitespace-nowrap font-medium tabular-nums">{nf(c.hacienda.kg)} kg · $ {nf(c.hacienda.pesos)}</span></li>
              <li className="flex justify-between gap-4"><span className="text-white/70">Kit de equipos</span><span className="whitespace-nowrap font-medium tabular-nums">{c.kit.usd ? `${nf(c.kit.kg)} kg · USD ${nf(c.kit.usd)}` : "No incluido"}</span></li>
              <li className="flex justify-between gap-4"><span className="text-white/70">Garantía</span><span className="text-right font-medium">{c.garantia.que}</span></li>
            </ul>
          </>
        )}
        {vista === "pagos" && (
          <>
            <div className="font-mono text-[10px] uppercase tracking-wider text-white/60">{ajeno ? "Devuelto" : "Devolviste"}</div>
            <div className="text-4xl font-semibold tracking-tighter tabular-nums">{nf(o.cuotaKg * pagadas(p))} <span className="text-lg font-medium text-white/65">de {nf(o.totalKg)} kg</span></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-verde" style={{ width: `${(pagadas(p) / o.cuotas) * 100}%` }} /></div>
            <div className="mt-2 text-sm text-white/70">{pagadas(p)} de {o.cuotas} {o.cuotas > 1 ? "cuotas" : "pago"} · termina en {vence(p, o.cuotas)}</div>
            <div className={sub}>Plan de pagos · en kilos de {esp(c)}</div>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {Array.from({ length: o.cuotas }, (_, k) => (
                <li key={k} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <div className="text-[15px] font-medium capitalize">{vence(p, k + 1)}</div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-white/60">{o.cuotas > 1 ? `Cuota ${k + 1} de ${o.cuotas}` : "Pago único"}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[15px] font-semibold tabular-nums">{nf(o.cuotaKg)} kg</div>
                    <div className={`font-mono text-[10px] uppercase tracking-wider ${k < pagadas(p) ? "text-verde" : k === pagadas(p) ? "text-ambar" : "text-white/60"}`}>{k < pagadas(p) ? "Pagada" : k === pagadas(p) ? "Próxima" : "Pendiente"}</div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        {vista === "verificado" && (
          <>
            <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-white/60">Consultado el {new Date(c.fecha).toLocaleDateString("es-AR")}</div>
            <Sellos c={c} />
          </>
        )}
      </div>
    </aside>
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
  const { data: reglas } = useReglas();
  const [f, setF] = useState({ campoId: 0, cantidad: 10, precio: 2500000, plazo: 5, kit: true });
  const crear = useAccion<typeof f & { destino: string }>(() => "/pedidos", (v) => v);
  if (!yo) return <Hueco alto="h-[520px]" />;
  const d = DESTINOS.find((x) => x.id === id);

  if (!d)
    return (
      <>
        <h1 className="text-4xl font-semibold tracking-tighter">¿Para qué necesitás el crédito?</h1>
        <div className="grid md:grid-cols-2 gap-5">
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
  const kitUsd = d.kit && reglas ? reglas.equipos.antena + (d.kit === "sondas" ? reglas.equipos.sonda : reglas.equipos.caravana) * f.cantidad : 0;
  const conKit = !!d.kit && f.kit;
  const regla = reglas?.destinos[d.id];
  const porKilo = regla?.precio || 1;
  const totalKg = Math.round(monto / porKilo) + (conKit ? Math.round((kitUsd * (reglas?.dolar ?? 0)) / porKilo) : 0);

  return (
    <>
      <div className="flex items-end justify-between">
        <h1 className="text-4xl font-semibold tracking-tighter">{d.nombre}</h1>
        <Boton tono="borde" onClick={() => setId(null)}>Cambiar el destino</Boton>
      </div>
      <form noValidate className="grid md:grid-cols-[1.5fr_1fr] gap-5" onSubmit={(e) => { e.preventDefault(); crear.mutate({ ...f, campoId, destino: d.id, kit: conKit }, { onSuccess: () => router.push("/productor") }); }}>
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
            <div className="mt-4 grid md:grid-cols-3 gap-4">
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
          <div className="mt-4 text-4xl md:text-5xl font-semibold tracking-tighter">{nf(totalKg)}<span className="ml-2 text-2xl text-suave">kg de {regla?.especie ?? "novillo"}</span></div>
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
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <div>
            <Rotulo>Cuenta de Rumen360 · desde {yo.rumenDesde}</Rotulo>
            <h1 className="mt-2 text-4xl font-semibold tracking-tighter">{yo.nombre}</h1>
            <p className="mt-1 text-suave">{yo.provincia} · CUIT {yo.cuit}</p>
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-10 md:text-right">
            <Dato rotulo="Campos" valor={yo.campos.length} />
            <Dato rotulo="Cabezas" valor={suma("cabezas")} />
            <Dato rotulo="Vientres" valor={suma("vientres")} />
            <Dato rotulo="Hectáreas" valor={suma("hectareas")} />
          </div>
        </div>
      </Tarjeta>
      <div className="grid md:grid-cols-2 gap-5">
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
