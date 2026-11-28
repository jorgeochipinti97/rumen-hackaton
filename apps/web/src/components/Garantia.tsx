"use client";
import dynamic from "next/dynamic";
import { hora, useAccion, useGarantia } from "@/lib/api";
import { Boton, Pastilla, Rotulo, Tarjeta } from "./ui";

const Mapa = dynamic(() => import("./Mapa"), { ssr: false });
const FUENTE = { simulador: ["En vivo", "verde"], local: ["Local", "ambar"], muestra: ["Muestra", "gris"] } as const;

/** La garantía en vivo: cada animal con su caravana, y los avisos. */
export function Garantia({ cantidad, conControles = false }: { cantidad: number; conControles?: boolean }) {
  const { data } = useGarantia(cantidad, true);
  const simular = useAccion<string>(() => "/garantia/simular", (accion) => ({ accion }));
  const animales = data?.animales ?? [];
  const avisos = data?.avisos ?? [];

  return (
    <div className="grid grid-cols-[1.25fr_1fr] gap-5">
      <Tarjeta>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Rotulo>La garantía, a la vista · {animales.length} caravanas</Rotulo>
          {conControles && (
            <div className="flex gap-2 whitespace-nowrap text-sm">
              <Boton tono="borde" onClick={() => simular.mutate("mover")}>Mover la vaca</Boton>
              <Boton tono="rojo" onClick={() => simular.mutate("fiebre")}>Subir temperatura</Boton>
              <Boton tono="borde" onClick={() => simular.mutate("normal")}>Normalizar</Boton>
            </div>
          )}
        </div>
        <Mapa animales={animales} />
        <p className="mt-3 text-sm text-suave">La caravana «en vivo» lee el firmware simulado, con cada lectura firmada. Las de muestra completan el rodeo de la demo.</p>
      </Tarjeta>

      <div className="space-y-5">
        <Tarjeta realce={avisos.length > 0} className={avisos.length ? "!border-rojo/60 !bg-rojo/[0.08]" : ""}>
          <Rotulo>Avisos</Rotulo>
          {avisos.length === 0 ? (
            <p className="mt-2 text-suave">Sin avisos. Toda la hacienda está bien.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {avisos.map((a) => (
                <li key={a.numero} className="flex items-center justify-between gap-3">
                  <span className="text-lg font-semibold text-rojo">{a.texto}</span>
                  <span className="font-mono text-sm text-suave">{a.numero} · {hora(a.ts)}</span>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        <Tarjeta className="!p-0">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="text-left font-mono text-xs uppercase tracking-wider text-suave">
                <th className="px-5 py-3 font-normal">Número oficial</th>
                <th className="py-3 font-normal">Temp.</th>
                <th className="py-3 font-normal">Estado</th>
                <th className="py-3 pr-5 text-right font-normal">Lectura</th>
              </tr>
            </thead>
            <tbody>
              {animales.map((a) => (
                <tr key={a.numero} className="border-t border-linea">
                  <td className="px-5 py-2 font-mono">{a.numero}</td>
                  <td className={a.temp_c >= 39.5 ? "font-semibold text-rojo" : ""}>{String(a.temp_c).replace(".", ",")} °C</td>
                  <td className="capitalize">{a.estado}</td>
                  <td className="pr-5 text-right"><Pastilla tono={FUENTE[a.fuente][1]}>{FUENTE[a.fuente][0]}</Pastilla></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Tarjeta>
      </div>
    </div>
  );
}
