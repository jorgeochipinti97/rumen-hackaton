"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Garantia as Datos } from "@/lib/api";
import { API_URL, hora, useAccion, useCampo3d, useGarantia } from "@/lib/api";
import { Boton, Pastilla, Rotulo, Tarjeta } from "./ui";

const Escena3D = dynamic(() => import("./Escena3D"), { ssr: false });
const coma = (n: number) => String(n).replace(".", ",");

function Campo3D({ datos, lleno = false }: { datos: Datos | undefined; lleno?: boolean }) {
  const marco = useRef<HTMLIFrameElement>(null);
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const oir = (e: MessageEvent) => e.data?.campo3d === "listo" && setListo(true);
    addEventListener("message", oir);
    return () => removeEventListener("message", oir);
  }, []);
  useEffect(() => {
    const seguir = (e: Event) => marco.current?.contentWindow?.postMessage({ seguir: (e as CustomEvent<number>).detail }, "*");
    addEventListener("tac-seguir", seguir);
    return () => removeEventListener("tac-seguir", seguir);
  }, []);
  useEffect(() => {
    if (listo && datos) marco.current?.contentWindow?.postMessage({ campoId: datos.campoId, animales: datos.animales, bolsas: datos.bolsas }, "*");
  }, [listo, datos]);
  const caja = useRef<HTMLDivElement>(null);
  const [completa, setCompleta] = useState(false);
  useEffect(() => {
    const cambio = () => setCompleta(document.fullscreenElement === caja.current);
    document.addEventListener("fullscreenchange", cambio);
    return () => document.removeEventListener("fullscreenchange", cambio);
  }, []);
  return (
    <div ref={caja} className={lleno ? "absolute inset-0 bg-[#cfdde2]" : "relative h-[78dvh] min-h-[520px] w-full overflow-hidden rounded-[20px] bg-[#cfdde2] max-md:h-[72dvh] max-md:min-h-[440px]"}>
      {!lleno && <button onClick={() => (completa ? document.exitFullscreen() : caja.current?.requestFullscreen())} className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/25 bg-[#0c241a]/80 px-4 py-2 text-sm font-medium text-tinta backdrop-blur transition hover:bg-[#0c241a] max-md:hidden">{completa ? "Salir de pantalla completa" : "Pantalla completa"}</button>}
      <iframe ref={marco} allow="fullscreen" src={`${API_URL}/campo3d/index.html`} title="Campo 3D" className="absolute inset-0 size-full border-0" />
      {!listo && <div className="absolute inset-0 flex items-center justify-center bg-panel text-suave">Cargando el campo…</div>}
    </div>
  );
}

export function Vivo3D({ pedidoId }: { pedidoId: number }) {
  const { data } = useGarantia(pedidoId);
  const { data: campo3d } = useCampo3d();
  if (data?.tipo === null) return <div className="absolute inset-0 flex items-center justify-center bg-panel px-10 text-center text-suave">Esta garantía se sigue por satélite, no con equipos en el campo.</div>;
  return campo3d?.disponible ? <Campo3D datos={data} lleno /> : <div className="absolute inset-0"><Escena3D datos={data} /></div>;
}

export function Garantia({ pedidoId, comprometidos, unidad, campo, conControles = false, soloDatos = false }: { pedidoId: number; comprometidos: number; unidad: string; campo: string | null; conControles?: boolean; soloDatos?: boolean }) {
  const { data } = useGarantia(pedidoId);
  const grano = data?.tipo === "grano";
  const { data: campo3d } = useCampo3d();
  const simular = useAccion<string>(() => "/garantia/simular", (accion) => ({ accion }));
  const animales = data?.animales ?? [], bolsas = data?.bolsas ?? [], avisos = data?.avisos ?? [];

  return (
    <div className="space-y-5">
      {!soloDatos && <Tarjeta className="!p-3">
        <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-3 pt-2">
          <div className="flex items-center gap-3">
            <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-verde opacity-70" /><span className="relative inline-flex size-2.5 rounded-full bg-verde" /></span>
            <Rotulo>En vivo · {campo ?? "Campo del productor"}</Rotulo>
          </div>
          {conControles && (
            <div className="flex gap-2">
              <Boton tono="borde" className="!py-1.5 !text-sm" onClick={() => simular.mutate("mover")}>Mover la vaca</Boton>
              <Boton tono="rojo" className="!py-1.5 !text-sm" onClick={() => simular.mutate("fiebre")}>Subir temperatura</Boton>
              <Boton tono="borde" className="!py-1.5 !text-sm" onClick={() => simular.mutate("normal")}>Normalizar</Boton>
            </div>
          )}
        </div>
        {data?.tipo === null ? <div className="flex h-[560px] items-center justify-center rounded-xl bg-panel px-10 text-center text-suave">Esta garantía se sigue por satélite, no con equipos en el campo.</div> : campo3d?.disponible ? <Campo3D datos={data} /> : <Escena3D datos={data} />}
      </Tarjeta>}

      <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Tarjeta className={avisos.length ? "!border-rojo/60 !bg-rojo/[0.08]" : ""}>
          <Rotulo>Avisos</Rotulo>
          {avisos.length === 0 ? (
            <p className="mt-2 text-suave">Sin avisos.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {avisos.map((a) => (
                <li key={a.numero + a.texto}>
                  <div className="text-2xl font-semibold tracking-tight text-rojo">{a.texto}</div>
                  <div className="font-mono text-sm text-suave">{a.numero} · {hora(a.ts)}</div>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        {!grano && data?.tipo !== null && (
        <Tarjeta>
          <div className="flex items-baseline justify-between">
            <Rotulo>Caravanas reportando</Rotulo>
            <span className="text-3xl font-semibold tracking-tight">{animales.length}<span className="text-lg text-suave"> de {comprometidos}</span></span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-verde" style={{ width: `${Math.min(100, (animales.length / comprometidos) * 100)}%` }} />
          </div>
          <ul className="mt-4 space-y-3">
            {animales.map((a) => (
              <li key={a.equipo} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[15px]">{a.numero}</span>
                  <Pastilla tono={a.fuente === "simulador" ? "verde" : "ambar"}>{a.fuente === "simulador" ? "Firma válida" : "Lectura local"}</Pastilla>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                  <div><div className="text-suave">Temperatura</div><div className={`text-xl font-semibold ${a.temp_c >= 39.5 ? "text-rojo" : ""}`}>{coma(a.temp_c)} °C</div></div>
                  <div><div className="text-suave">Estado</div><div className="text-xl font-semibold capitalize">{a.estado}</div></div>
                  <div><div className="text-suave">Lectura</div><div className="text-xl font-semibold">{hora(a.ts)}</div></div>
                </div>
              </li>
            ))}
            {animales.length === 0 && <li className="text-suave">Todavía no reporta ninguna caravana.</li>}
          </ul>
        </Tarjeta>
        )}

        {animales.filter((a) => a.rumen).map((a) => (
          <Tarjeta key={`t${a.equipo}`}>
            <Rotulo>Trazabilidad en Rumen360</Rotulo>
            <div className="mt-2 text-xl font-semibold tracking-tight">{a.rumen!.categoria} {a.rumen!.raza}{a.rumen!.visual ? ` · n.º ${a.rumen!.visual}` : ""}</div>
            <p className="text-sm text-suave">
              {[a.rumen!.nacimiento && `Nació el ${new Date(a.rumen!.nacimiento).toLocaleDateString("es-AR", { timeZone: "UTC" })}`, a.rumen!.peso && `${coma(a.rumen!.peso)} kg`, a.rumen!.potrero && `Potrero ${a.rumen!.potrero}`].filter(Boolean).join(" · ")}
            </p>
            <ol className="mt-4 max-h-72 space-y-0 overflow-y-auto pr-2">
              {[...a.rumen!.eventos].reverse().map((e, k) => (
                <li key={k} className="flex gap-3 border-l border-linea pb-3 pl-4 last:pb-0">
                  <span className="-ml-[21px] mt-1.5 size-2.5 shrink-0 rounded-full bg-verde" />
                  <div className="flex flex-1 items-baseline justify-between gap-3">
                    <span className="text-[15px]">{e.tipo}{e.detalle ? <span className="text-suave"> · {e.detalle}</span> : null}</span>
                    <span className="font-mono text-xs text-suave">{new Date(e.fecha).toLocaleDateString("es-AR", { timeZone: "UTC" })}</span>
                  </div>
                </li>
              ))}
            </ol>
          </Tarjeta>
        ))}

        {grano && (
          <Tarjeta>
            <div className="flex items-baseline justify-between"><Rotulo>Sondas reportando</Rotulo><span className="text-3xl font-semibold tracking-tight">{bolsas.filter((b) => b.senal).length}<span className="text-lg text-suave"> de {comprometidos}</span></span></div>
            <ul className="mt-4 space-y-3">
              {bolsas.map((b) => (
                <li key={b.lote} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[15px]"><b className="font-medium">{b.lote}</b> <span className="font-mono text-suave">{b.senal ? `· sonda ${b.equipo.slice(-4)}` : ""}</span></span>
                    <Pastilla tono={!b.senal ? "gris" : b.estado === "segura" ? "verde" : b.estado === "riesgosa" ? "ambar" : "rojo"}>{b.estado}</Pastilla>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                    <div><div className="text-suave">CO2</div><div className="text-xl font-semibold">{b.co2 == null ? "—" : `${coma(b.co2)} %`}</div></div>
                    <div><div className="text-suave">Humedad</div><div className="text-xl font-semibold">{b.humedad == null ? "—" : `${coma(b.humedad)} %`}</div></div>
                    <div><div className="text-suave">Lectura</div><div className="text-xl font-semibold">{b.senal ? hora(b.ts) : "—"}</div></div>
                  </div>
                  <div className="mt-3 border-t border-linea pt-3 text-sm text-suave">Ubicación: {campo} · <span className="font-mono">{b.lat.toFixed(5)}, {b.lon.toFixed(5)}</span></div>
                </li>
              ))}
            </ul>
          </Tarjeta>
        )}
      </div>
    </div>
  );
}
