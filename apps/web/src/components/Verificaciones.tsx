import type { Cotizacion } from "@/lib/api";
import { Pastilla, Rotulo } from "./ui";

export const LOGO: Record<string, string> = {
  ARCA: "/logos/arca.png",
  "Banco Central": "/logos/bcra.svg",
  SENASA: "/logos/senasa.jpg",
  Copernicus: "/logos/copernicus.png",
  "NASA POWER": "/logos/nasa.svg",
  "Blockchain Federal Argentina": "/logos/bfa.svg",
  Rumen360: "/logos/rumen360.png",
};

export function Logo({ fuente, medida = "size-12" }: { fuente: string; medida?: string }) {
  const src = LOGO[fuente];
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl p-1.5 shadow-[0_6px_18px_rgba(0,0,0,.35)] ${fuente === "Rumen360" ? "bg-[#0f2a1d]" : "bg-white"} ${medida}`}>
      {src ? <img src={src} alt={fuente} width={96} height={96} className="max-h-full max-w-full object-contain" /> : <span className="font-mono text-xs text-[#06201a]">{fuente.slice(0, 3)}</span>}
    </span>
  );
}

export function Sellos({ c }: { c: Cotizacion }) {
  const fuentes = [...c.verificacion.map((v) => v.fuente), ...(c.sello.ok ? ["Blockchain Federal Argentina"] : [])];
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-xs uppercase tracking-wider text-suave">Verificado con</span>
      <div className="flex gap-1.5">
        {fuentes.map((f) => (
          <span key={f} className="pista inline-flex">
            <Logo fuente={f} medida="size-9" />
            <span role="tooltip" className="globo vidrio rounded-xl px-3 py-1.5 text-sm">{f}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Verificaciones({ c }: { c: Cotizacion }) {
  return (
    <div>
      <Rotulo>Verificaciones · consultadas el {new Date(c.fecha).toLocaleDateString("es-AR")}</Rotulo>
      <div className="mt-4 grid grid-cols-3 gap-4">
        {c.verificacion.map((v) => (
          <article key={v.fuente} className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            {v.imagen && <img src={v.imagen} alt="" width={343} height={343} className="absolute right-4 top-4 size-14 rounded-xl border border-white/20 object-cover" />}
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Logo fuente={v.fuente} />
                  <div>
                    <div className="text-lg font-semibold leading-tight tracking-tight">{v.fuente}</div>
                    <div className="text-sm text-suave">{v.que ?? ""}</div>
                  </div>
                </div>
                {!v.imagen && <Pastilla tono={v.estado === "ok" ? "verde" : "ambar"}>{v.estado === "ok" ? "Verificado" : "Revisar"}</Pastilla>}
              </div>
              <dl className="mt-4 space-y-2 border-t border-white/10 pt-4">
                {(v.datos ?? [{ rotulo: "Resultado", valor: v.texto }]).map((d) => (
                  <div key={d.rotulo} className="flex items-baseline justify-between gap-4">
                    <dt className="text-sm text-suave">{d.rotulo}</dt>
                    <dd className="text-right text-[15px] font-medium">{d.valor}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
        <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Logo fuente="Blockchain Federal Argentina" />
              <div>
                <div className="text-lg font-semibold leading-tight tracking-tight">Blockchain Federal</div>
                <div className="text-sm text-suave">Sello de tiempo</div>
              </div>
            </div>
            <Pastilla tono={c.sello.ok ? "verde" : "ambar"}>{c.sello.ok ? "Sellada" : "Sin sello"}</Pastilla>
          </div>
          <dl className="mt-4 space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-baseline justify-between gap-4"><dt className="text-sm text-suave">Huella SHA-256</dt><dd className="font-mono text-sm">{c.huella.slice(0, 10)}…{c.huella.slice(-8)}</dd></div>
            <div className="flex items-baseline justify-between gap-4"><dt className="text-sm text-suave">Fecha</dt><dd className="text-[15px] font-medium">{new Date(c.fecha).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })}</dd></div>
          </dl>
        </article>
      </div>
    </div>
  );
}
