"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Campo, Pedido } from "@/lib/api";
import { nf, useAccion, useGarantia, usePedido, usePedidos, usePerfil } from "@/lib/api";
import { Garantia } from "./Garantia";
import { Linea } from "./Linea";
import { Boton, Dato, Fallo, Rotulo, Tarjeta } from "./ui";

const NOVILLO = 4061, DOLAR = 1625;
const entrada = "mt-1 w-full rounded-lg border border-linea bg-black/20 px-3 py-2.5 text-lg outline-none focus:border-verde";
const hoy = new Date();
const enAnios = (n: number) => new Date(hoy.getFullYear() + n, hoy.getMonth(), hoy.getDate()).toLocaleDateString("es-AR", { month: "long", year: "numeric" });
const Hueco = ({ alto }: { alto: string }) => <div className={`animate-pulse rounded-2xl bg-white/[0.04] ${alto}`} />;
const campoDe = (p: Pedido | undefined, campos: Campo[] = []) => campos.find((c) => p?.campo?.startsWith(c.nombre));

/** Una foto con el texto encima: el campo o el destino, siempre a la vista. */
function Foto({ src, alto, children, className = "" }: { src?: string; alto: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-linea bg-panel ${alto} ${className}`}>
      {src && <img src={src} alt="" width={1200} height={700} className="absolute inset-0 size-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-[#06140f] via-[#06140f]/45 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-7">{children}</div>
    </div>
  );
}

/** Inicio: lo que el productor tiene que saber hoy. */
export function Inicio() {
  const { data: yo } = usePerfil();
  const { data: pedidos, isLoading } = usePedidos();
  const { data: enCurso = null } = usePedido();
  const { data: garantia } = useGarantia();
  const aceptar = useAccion<number>((id) => `/pedidos/${id}/aceptar`);
  if (isLoading || !yo) return <><Hueco alto="h-[340px]" /><Hueco alto="h-40" /></>;

  const activos = (pedidos ?? []).filter((p) => p.paso === "activo");
  const abierta = enCurso && ["pedido", "cotizado", "enviado", "aprobado"].includes(enCurso.paso) ? enCurso : null;
  const avisos = garantia?.avisos ?? [];

  return (
    <>
      <div className="flex items-end justify-between">
        <div>
          <Rotulo>{yo.nombre} · {yo.provincia}</Rotulo>
          <h1 className="mt-1 text-4xl font-semibold tracking-tighter">Tus préstamos</h1>
        </div>
        <Link href="/productor/solicitar" className="rounded-full border border-linea px-5 py-2.5 font-medium transition hover:bg-white/5 active:scale-[0.98]">Solicitar otro crédito</Link>
      </div>

      {activos.length === 0 && (
        <Foto src={yo.campos[0]?.foto} alto="h-72">
          <h2 className="text-4xl font-semibold tracking-tighter">Todavía no tenés un préstamo.</h2>
          <Link href="/productor/solicitar" className="mt-4 w-fit rounded-full bg-verde px-6 py-3 font-medium text-[#06201a]">Solicitar crédito</Link>
        </Foto>
      )}

      {activos.map((p) => {
        const c = p.cotizacion!, o = p.oferta!, dado = p.eventos.find((e) => e.paso === "activo");
        return (
          <article key={p.id} className="grid grid-cols-[420px_1fr] overflow-hidden rounded-2xl border border-verde/45 bg-verde/[0.06]">
            <div className="relative min-h-[300px]">
              <img src={campoDe(p, yo.campos)?.foto} alt="" width={1200} height={700} className="absolute inset-0 size-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06140f]/90 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="font-mono text-xs uppercase tracking-wider text-verde">Garantía en este campo</div>
                <div className="text-xl font-semibold tracking-tight">{p.campo}</div>
              </div>
            </div>
            <div className="flex flex-col p-7">
              <div className="flex items-center justify-between">
                <Rotulo>Préstamo {p.id} · {c.destino}</Rotulo>
                <span className="rounded-full bg-verde/15 px-3 py-1 font-mono text-xs uppercase tracking-wide text-verde">Vigente</span>
              </div>
              <div className="mt-3 text-5xl font-semibold tracking-tighter">$ {nf(c.total.pesos)}</div>
              <p className="mt-1 text-lg text-suave">{nf(c.total.kg)} kg de novillo · te lo dieron el {dado ? new Date(dado.ts).toLocaleDateString("es-AR") : "—"}</p>
              <div className="mt-6 grid grid-cols-3 gap-6 border-t border-linea pt-5">
                <Dato rotulo="Próxima cuota" valor={`${nf(o.cuotaKg)} kg`} nota={enAnios(1)} />
                <Dato rotulo="Plazo y tasa" valor={`${o.plazo} años`} nota={`${o.tasa} % anual, en kilos de novillo`} />
                <Dato rotulo="Garantía" valor={`${p.cantidad} vientres`} nota={`${garantia?.animales.length ?? 0} caravanas reportando${avisos.length ? " · hay avisos" : ""}`} />
              </div>
              <Link href={`/productor/creditos?id=${p.id}`} className="mt-6 w-fit rounded-full bg-verde px-6 py-3 font-medium text-[#06201a] transition hover:brightness-110 active:scale-[0.98]">Ver la garantía en vivo</Link>
            </div>
          </article>
        );
      })}

      {abierta && (
        <Tarjeta realce={abierta.paso === "aprobado"}>
          <div className="mb-4 flex items-center justify-between">
            <Rotulo>Solicitud en curso · comprar {abierta.cantidad} vientres en {abierta.campo}</Rotulo>
            {abierta.paso === "aprobado" && abierta.oferta && (
              <div className="flex items-center gap-4">
                <span className="text-lg">Te ofrecen {nf(abierta.oferta.cuotaKg)} kg de novillo por año, {abierta.oferta.plazo} años ({abierta.oferta.tasa} %).</span>
                <Boton onClick={() => aceptar.mutate(abierta.id)} disabled={aceptar.isPending}>Aceptar la oferta</Boton>
              </div>
            )}
          </div>
          <Linea pedido={abierta} />
          <Fallo error={aceptar.error} />
        </Tarjeta>
      )}
    </>
  );
}

/** Créditos vigentes: cada crédito con su garantía, en vivo y en 3D. */
export function Creditos() {
  const { data: yo } = usePerfil();
  const { data: pedidos, isLoading } = usePedidos();
  const activos = (pedidos ?? []).filter((p) => p.paso === "activo");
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
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.min(activos.length, 3)}, minmax(0, 1fr))` }}>
        {activos.map((x) => (
          <button key={x.id} onClick={() => setElegido(x.id)} className={`flex overflow-hidden rounded-2xl border text-left transition active:scale-[0.99] ${x.id === p.id ? "border-verde bg-verde/[0.07]" : "border-linea hover:border-white/30"}`}>
            <img src={campoDe(x, yo?.campos)?.foto ?? "/img/ganado.jpg"} alt="" width={1200} height={700} className="h-32 w-44 shrink-0 object-cover" />
            <div className="p-5">
              <Rotulo>Crédito {x.id} · {x.cotizacion!.destino}</Rotulo>
              <div className="mt-1 text-2xl font-semibold tracking-tight">{nf(x.cotizacion!.total.kg)} kg de novillo</div>
              <p className="text-sm text-suave">{x.campo} · {x.oferta!.plazo} años al {x.oferta!.tasa} %</p>
            </div>
          </button>
        ))}
      </div>

      <Garantia comprometidos={p.cantidad} campo={p.campo} conControles />

      <div className="grid grid-cols-[1fr_1.6fr] gap-5">
        <Tarjeta>
          <Rotulo>El crédito</Rotulo>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            <li className="flex justify-between"><span className="text-suave">Recibiste</span><span>$ {nf(c.total.pesos)}</span></li>
            <li className="flex justify-between"><span className="text-suave">Hacienda</span><span>{nf(c.hacienda.kg)} kg de novillo</span></li>
            <li className="flex justify-between"><span className="text-suave">Kit hacienda</span><span>{c.kit.usd ? `${nf(c.kit.kg)} kg · USD ${nf(c.kit.usd)}` : "No incluido"}</span></li>
            <li className="flex justify-between"><span className="text-suave">Tasa</span><span>{o.tasa} % anual, en kilos de novillo</span></li>
            <li className="flex justify-between"><span className="text-suave">Devolvés en total</span><span>{nf(o.totalKg)} kg</span></li>
            <li className="flex justify-between"><span className="text-suave">Cotización</span><span>{c.sello.ok ? "Sellada en Blockchain Federal" : "Sin sello"}</span></li>
          </ul>
        </Tarjeta>
        <Tarjeta>
          <Rotulo>Plan de pagos · con los terneros de cada año</Rotulo>
          <div className="mt-4 grid gap-3" style={{ gridTemplateColumns: `repeat(${o.plazo}, minmax(0, 1fr))` }}>
            {Array.from({ length: o.plazo }, (_, k) => (
              <div key={k} className={`rounded-xl border p-4 ${k === 0 ? "border-verde/50 bg-verde/[0.06]" : "border-linea"}`}>
                <div className="font-mono text-xs uppercase tracking-wider text-suave">Cuota {k + 1}</div>
                <div className="mt-1 text-2xl font-semibold tracking-tight">{nf(o.cuotaKg)} kg</div>
                <div className="text-sm text-suave">{enAnios(k + 1)}</div>
              </div>
            ))}
          </div>
        </Tarjeta>
      </div>
    </>
  );
}

const DESTINOS = [
  { id: "vientres", nombre: "Comprar vientres", que: "Se paga con los terneros de cada año.", plazo: "Cinco años o más", foto: "/img/ganado.jpg", listo: true },
  { id: "novillo", nombre: "Sumar kilos al novillo", que: "Se paga al vender el novillo, con más kilos.", plazo: "Unos 200 días", foto: "/img/ternero.jpg", listo: false },
  { id: "grano", nombre: "Guardar el grano", que: "Se paga al vender, cuando el precio sirve.", plazo: "De seis meses a un año", foto: "/img/silobolsa.jpg", listo: false },
  { id: "sembrar", nombre: "Sembrar", que: "Se paga con la cosecha.", plazo: "De 180 a 270 días", foto: "/img/soja.jpg", listo: false },
];
const PASOS = ["Para qué", "Dónde y cuánto", "Revisar y enviar"];

/** Solicitar un crédito, en tres pasos. */
export function Solicitar() {
  const router = useRouter();
  const { data: yo } = usePerfil();
  const [paso, setPaso] = useState(0);
  const [f, setF] = useState({ campoId: 0, cantidad: 10, precio: 2500000, plazo: 5, kit: true });
  const crear = useAccion<typeof f>(() => "/pedidos", (v) => v);
  if (!yo) return <Hueco alto="h-[520px]" />;
  const campoId = f.campoId || yo.campos[0]?.id || 0;
  const elegido = yo.campos.find((c) => c.id === campoId);
  const hacienda = f.cantidad * f.precio, kitUsd = 318 + 64 * f.cantidad;
  const totalKg = Math.round(hacienda / NOVILLO) + (f.kit ? Math.round((kitUsd * DOLAR) / NOVILLO) : 0);

  return (
    <>
      <div className="flex items-end justify-between">
        <h1 className="text-4xl font-semibold tracking-tighter">Solicitar un crédito</h1>
        <ol className="flex gap-2">
          {PASOS.map((n, i) => (
            <li key={n} className={`rounded-full px-4 py-1.5 text-sm font-medium ${i === paso ? "bg-verde text-[#06201a]" : i < paso ? "bg-verde/15 text-verde" : "border border-linea text-suave"}`}>{i + 1}. {n}</li>
          ))}
        </ol>
      </div>

      {paso === 0 && (
        <div className="grid grid-cols-2 gap-5">
          {DESTINOS.map((d) => (
            <button key={d.id} disabled={!d.listo} onClick={() => setPaso(1)} className="group text-left disabled:cursor-not-allowed">
              <Foto src={d.foto} alto="h-60" className={d.listo ? "transition group-hover:border-verde/70" : "opacity-55"}>
                <Rotulo>{d.listo ? d.plazo : "Pronto"}</Rotulo>
                <div className="mt-1 text-3xl font-semibold tracking-tight">{d.nombre}</div>
                <p className="text-suave">{d.que}</p>
              </Foto>
            </button>
          ))}
        </div>
      )}

      {paso === 1 && (
        <div className="grid grid-cols-[1.5fr_1fr] gap-5">
          <div className="space-y-5">
            <Tarjeta>
              <Rotulo>¿En qué campo van los vientres?</Rotulo>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {yo.campos.map((c) => (
                  <button key={c.id} onClick={() => setF({ ...f, campoId: c.id })} className={`relative h-36 overflow-hidden rounded-xl border text-left transition active:scale-[0.99] ${campoId === c.id ? "border-verde ring-2 ring-verde/40" : "border-linea hover:border-white/40"}`}>
                    <img src={c.foto} alt="" width={1200} height={700} className="absolute inset-0 size-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06140f] via-[#06140f]/40 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <div className="text-lg font-semibold tracking-tight">{c.nombre}</div>
                      <div className="text-sm text-tinta/75">{c.localidad} · {nf(c.vientres)} vientres hoy</div>
                    </div>
                  </button>
                ))}
              </div>
            </Tarjeta>
            <Tarjeta>
              <Rotulo>¿Cuánto necesitás?</Rotulo>
              <div className="mt-4 grid grid-cols-3 gap-4">
                <label className="text-sm text-suave">Vientres a comprar<input className={entrada} type="number" min={1} max={50} value={f.cantidad} onChange={(e) => setF({ ...f, cantidad: +e.target.value })} /></label>
                <label className="text-sm text-suave">Precio por vientre ($)<input className={entrada} type="number" min={1} step={50000} value={f.precio} onChange={(e) => setF({ ...f, precio: +e.target.value })} /></label>
                <label className="text-sm text-suave">Plazo (años)<input className={entrada} type="number" min={1} max={10} value={f.plazo} onChange={(e) => setF({ ...f, plazo: +e.target.value })} /></label>
              </div>
              <label className="mt-5 flex cursor-pointer items-center gap-4 rounded-xl border border-linea p-3">
                <img src="/img/caravana.jpg" alt="" width={900} height={675} className="h-16 w-24 rounded-lg object-cover" />
                <span className="flex-1 text-[15px]"><b className="font-medium">Sumar el kit hacienda al crédito</b><br /><span className="text-suave">1 antena y {f.cantidad} caravanas, una por vientre · USD {nf(kitUsd)}</span></span>
                <input type="checkbox" className="size-5 accent-[#4ee3a2]" checked={f.kit} onChange={(e) => setF({ ...f, kit: e.target.checked })} />
              </label>
            </Tarjeta>
          </div>
          <Resumen totalKg={totalKg} hacienda={hacienda} kit={f.kit ? kitUsd : 0} cantidad={f.cantidad} plazo={f.plazo}>
            <div className="flex gap-3">
              <Boton tono="borde" onClick={() => setPaso(0)}>Volver</Boton>
              <Boton className="flex-1" onClick={() => setPaso(2)} disabled={!campoId || f.cantidad < 1}>Revisar</Boton>
            </div>
          </Resumen>
        </div>
      )}

      {paso === 2 && (
        <div className="grid grid-cols-[1.5fr_1fr] gap-5">
          <Foto src={elegido?.foto} alto="h-[440px]">
            <Rotulo>Comprar {f.cantidad} vientres</Rotulo>
            <div className="mt-1 text-4xl font-semibold tracking-tighter">{elegido?.nombre}, {elegido?.localidad}</div>
            <p className="mt-2 max-w-xl text-tinta/80">Rumen TAC verifica tus datos en el Banco Central, arma la cotización con la hacienda como garantía y se la lleva a quien presta. Te avisamos cuando haya una oferta.</p>
          </Foto>
          <Resumen totalKg={totalKg} hacienda={hacienda} kit={f.kit ? kitUsd : 0} cantidad={f.cantidad} plazo={f.plazo}>
            <div className="flex gap-3">
              <Boton tono="borde" onClick={() => setPaso(1)}>Volver</Boton>
              <Boton className="flex-1" disabled={crear.isPending} onClick={() => crear.mutate({ ...f, campoId }, { onSuccess: () => router.push("/productor") })}>{crear.isPending ? "Enviando…" : "Enviar la solicitud"}</Boton>
            </div>
            <Fallo error={crear.error} />
          </Resumen>
        </div>
      )}
    </>
  );
}

function Resumen({ totalKg, hacienda, kit, cantidad, plazo, children }: { totalKg: number; hacienda: number; kit: number; cantidad: number; plazo: number; children: React.ReactNode }) {
  return (
    <Tarjeta realce className="flex h-fit flex-col">
      <Rotulo>Tu solicitud</Rotulo>
      <div className="mt-4 text-5xl font-semibold tracking-tighter">{nf(totalKg)}<span className="ml-2 text-2xl text-suave">kg de novillo</span></div>
      <ul className="my-6 space-y-2.5 text-[15px]">
        <li className="flex justify-between"><span className="text-suave">{cantidad} vientres</span><span>$ {nf(hacienda)}</span></li>
        <li className="flex justify-between"><span className="text-suave">Kit hacienda</span><span>{kit ? `USD ${nf(kit)}` : "No"}</span></li>
        <li className="flex justify-between"><span className="text-suave">Plazo</span><span>{plazo} años</span></li>
        <li className="flex justify-between"><span className="text-suave">Se paga</span><span>Con los terneros de cada año</span></li>
        <li className="flex justify-between"><span className="text-suave">Garantía</span><span>Los vientres que comprás</span></li>
      </ul>
      {children}
    </Tarjeta>
  );
}

/** Perfil: la cuenta del productor y sus campos, con los números de Rumen360. */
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
    </>
  );
}
