import type { Cotizacion } from "@/lib/api";
import { Rotulo } from "./ui";

export const LOGO: Record<string, string> = {
  ARCA: "/logos/arca.png",
  "Banco Central": "/logos/bcra.svg",
  SENASA: "/logos/senasa.jpg",
  Copernicus: "/logos/copernicus.png",
  "NASA POWER": "/logos/nasa.svg",
  "Blockchain Federal Argentina": "/logos/bfa.svg",
  Rumen360: "/logos/rumen360.png",
};

export function Logo({ fuente, medida = "size-8" }: { fuente: string; medida?: string }) {
  const src = LOGO[fuente];
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-md p-1 ${fuente === "Rumen360" ? "bg-[#0f2a1d]" : "bg-white"} ${medida}`}>
      {src ? <img src={src} alt="" width={64} height={64} className="max-h-full max-w-full object-contain" /> : null}
    </span>
  );
}

type Fila = { fuente: string; que: string; ok: boolean; estado: string; imagen?: string; datos: { rotulo: string; valor: string }[] };

function filas(c: Cotizacion): Fila[] {
  return [
    ...c.verificacion.map((v) => ({ fuente: v.fuente, que: v.que ?? "", ok: v.estado === "ok", estado: v.estado === "ok" ? "Verificado" : "Revisar", imagen: v.imagen, datos: v.datos ?? [{ rotulo: "Resultado", valor: v.texto }] })),
    {
      fuente: "Blockchain Federal Argentina", que: "Sello de tiempo de la cotización", ok: c.sello.ok, estado: c.sello.ok ? "Sellada" : "Sin sello",
      datos: [{ rotulo: "Huella SHA-256", valor: `${c.huella.slice(0, 12)}…${c.huella.slice(-8)}` }, { rotulo: "Fecha del sello", valor: new Date(c.fecha).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" }) }],
    },
  ];
}

export function Sellos({ c }: { c: Cotizacion }) {
  return (
    <div className="divide-y divide-white/10 border-y border-white/10">
      {filas(c).map((f) => (
        <div key={f.fuente} className="apila grid items-center gap-x-6 gap-y-3 py-3.5" style={{ gridTemplateColumns: "230px minmax(0, 1fr) 150px" }}>
          <div className="flex items-center gap-3">
            <Logo fuente={f.fuente} />
            <div className="min-w-0">
              <div className="truncate text-[15px] font-semibold leading-tight">{f.fuente === "Blockchain Federal Argentina" ? "Blockchain Federal" : f.fuente}</div>
              <div className="truncate text-xs text-suave">{f.que}</div>
            </div>
          </div>
          <dl className="apila2 grid gap-x-6 gap-y-2" style={{ gridTemplateColumns: "1.7fr 1fr 1fr" }}>
            {f.datos.map((d) => (
              <div key={d.rotulo} className="min-w-0">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-suave">{d.rotulo}</dt>
                <dd className="truncate text-[15px] font-medium tabular-nums" title={d.valor}>{d.valor}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-center justify-end gap-3 max-md:justify-start">
            {f.imagen && <img src={f.imagen} alt="" width={64} height={64} className="size-9 rounded-md object-cover" />}
            <span className={`flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider ${f.ok ? "text-verde" : "text-ambar"}`}>
              <span className={`size-1.5 rounded-full ${f.ok ? "bg-verde" : "bg-ambar"}`} />
              {f.estado}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Verificaciones({ c }: { c: Cotizacion }) {
  return (
    <div>
      <Rotulo>Verificaciones · consultadas el {new Date(c.fecha).toLocaleDateString("es-AR")}</Rotulo>
      <div className="mt-4"><Sellos c={c} /></div>
    </div>
  );
}
