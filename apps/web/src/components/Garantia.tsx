"use client";
import dynamic from "next/dynamic";
import { hora, useAccion, useGarantia } from "@/lib/api";
import { Boton, Pastilla, Rotulo, Tarjeta } from "./ui";

const Mapa = dynamic(() => import("./Mapa"), { ssr: false });

/** La garantía en vivo: solo los animales que tienen una caravana reportando. */
export function Garantia({ comprometidos, campo, conControles = false }: { comprometidos: number; campo: string | null; conControles?: boolean }) {
  const { data } = useGarantia();
  const simular = useAccion<string>(() => "/garantia/simular", (accion) => ({ accion }));
  const animales = data?.animales ?? [];
  const avisos = data?.avisos ?? [];

  return (
    <div className="grid grid-cols-[1.35fr_1fr] gap-5">
      <Tarjeta>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Rotulo>La garantía, a la vista</Rotulo>
            <p className="mt-1 text-suave">{campo ?? "Campo del productor"}</p>
          </div>
          {conControles && (
            <div className="flex gap-2">
              <Boton tono="borde" onClick={() => simular.mutate("mover")}>Mover la vaca</Boton>
              <Boton tono="rojo" onClick={() => simular.mutate("fiebre")}>Subir temperatura</Boton>
              <Boton tono="borde" onClick={() => simular.mutate("normal")}>Normalizar</Boton>
            </div>
          )}
        </div>
        <Mapa animales={animales} />
      </Tarjeta>

      <div className="space-y-5">
        <Tarjeta className={avisos.length ? "!border-rojo/60 !bg-rojo/[0.08]" : ""}>
          <Rotulo>Avisos</Rotulo>
          {avisos.length === 0 ? (
            <p className="mt-2 text-suave">Sin avisos.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {avisos.map((a) => (
                <li key={a.numero} className="flex items-center justify-between gap-3">
                  <span className="text-2xl font-semibold tracking-tight text-rojo">{a.texto}</span>
                  <span className="font-mono text-sm text-suave">{a.numero} · {hora(a.ts)}</span>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        <Tarjeta>
          <div className="flex items-baseline justify-between">
            <Rotulo>Caravanas reportando</Rotulo>
            <span className="text-3xl font-semibold tracking-tight">{animales.length}<span className="text-lg text-suave"> de {comprometidos}</span></span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-verde" style={{ width: `${Math.min(100, (animales.length / comprometidos) * 100)}%` }} />
          </div>
          <ul className="mt-5 space-y-3">
            {animales.map((a) => (
              <li key={a.equipo} className="rounded-xl border border-linea p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[15px]">{a.numero}</span>
                  <Pastilla tono={a.fuente === "simulador" ? "verde" : "ambar"}>{a.fuente === "simulador" ? "Firma válida" : "Lectura local"}</Pastilla>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                  <div><div className="text-suave">Temperatura</div><div className={`text-xl font-semibold ${a.temp_c >= 39.5 ? "text-rojo" : ""}`}>{String(a.temp_c).replace(".", ",")} °C</div></div>
                  <div><div className="text-suave">Estado</div><div className="text-xl font-semibold capitalize">{a.estado}</div></div>
                  <div><div className="text-suave">Última lectura</div><div className="text-xl font-semibold">{hora(a.ts)}</div></div>
                </div>
                <div className="mt-2 font-mono text-xs text-suave">Caravana {a.equipo.slice(-4)}</div>
              </li>
            ))}
            {animales.length === 0 && <li className="text-suave">Todavía no reporta ninguna caravana.</li>}
          </ul>
        </Tarjeta>
      </div>
    </div>
  );
}
