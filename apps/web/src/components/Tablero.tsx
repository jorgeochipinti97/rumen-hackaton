"use client";
import type { KeyboardEvent, ReactNode } from "react";
import type { Campo, Pedido } from "@/lib/api";
import { hora, nf } from "@/lib/api";
import { Boton, Pastilla } from "./ui";

export type Tono = "verde" | "ambar" | "rojo" | "gris";
export const ABIERTOS = ["pedido", "cotizado", "enviado", "aprobado"];
export const suma = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0);
export const ultimo = (p: Pedido) => p.eventos.reduce<Pedido["eventos"][number] | null>((a, e) => (!a || e.ts >= a.ts ? e : a), null);
export const recientes = (xs: Pedido[]) => [...xs].sort((a, b) => (ultimo(b)?.ts ?? "").localeCompare(ultimo(a)?.ts ?? ""));
export const fotoDe = (p: Pedido, campos: Campo[] = []) => campos.find((c) => p.campo?.startsWith(c.nombre))?.foto;
export const destinoDe = (p: Pedido) => p.titulo;

export const cuando = (iso: string) => {
  const d = new Date(iso);
  return d.toDateString() === new Date().toDateString() ? hora(iso) : `${d.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" })} ${hora(iso)}`;
};

export const Titular = ({ rotulo, titulo, children }: { rotulo: string; titulo: string; children?: ReactNode }) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div>
      <div className="font-mono text-[13px] uppercase tracking-wider text-verde">{rotulo}</div>
      <h1 className="mt-1 text-4xl font-semibold tracking-tighter">{titulo}</h1>
    </div>
    {children}
  </div>
);

export type Indicador = { rotulo: string; valor: ReactNode; unidad?: string; nota?: ReactNode; tono?: Tono };

export function Indicadores({ principal, resto, foto }: { principal: Indicador; resto: Indicador[]; foto: string }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_2fr]">
      <div className="relative min-h-[200px] overflow-hidden rounded-[26px] border border-verde/40 bg-panel shadow-[0_18px_50px_rgba(2,14,9,.45)]">
        <img src={foto} alt="" width={1200} height={700} className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06140f] via-[#06140f]/70 to-[#06140f]/20" />
        <div className="absolute inset-0 flex flex-col justify-end p-6">
          <div className="font-mono text-xs uppercase tracking-wider text-verde">{principal.rotulo}</div>
          <div className="mt-1 text-4xl md:text-5xl font-semibold tracking-tighter">
            {principal.valor}
            {principal.unidad && <span className="ml-2 text-xl font-medium tracking-tight text-suave">{principal.unidad}</span>}
          </div>
          {principal.nota && <div className="mt-1 tabular-nums text-tinta/80">{principal.nota}</div>}
        </div>
      </div>
      <div className="vidrio grid divide-y divide-white/10 rounded-[26px] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {resto.map((i) => (
          <div key={i.rotulo} className="flex flex-col justify-between gap-6 p-6">
            <div className="font-mono text-xs uppercase tracking-wider text-suave">{i.rotulo}</div>
            <div>
              <div className={`text-4xl font-semibold tracking-tighter ${i.tono === "ambar" ? "text-ambar" : i.tono === "rojo" ? "text-rojo" : ""}`}>
                {i.valor}
                {i.unidad && <span className="ml-1.5 text-base font-medium tracking-normal text-suave">{i.unidad}</span>}
              </div>
              {i.nota && <div className="mt-1 text-sm tabular-nums text-suave">{i.nota}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Seccion({ titulo, cuenta, nota, vacio, children }: { titulo: string; cuenta: number; nota?: string; vacio: string; children?: ReactNode }) {
  return (
    <section>
      <div className="flex items-baseline gap-3 border-b border-linea pb-3">
        <h2 className="text-2xl font-semibold tracking-tight">{titulo}</h2>
        <span className="font-mono text-lg tabular-nums text-verde">{cuenta}</span>
        {nota && <span className="ml-auto text-sm text-suave">{nota}</span>}
      </div>
      <div className="mt-4 space-y-3">
        {cuenta === 0 ? <p className="rounded-2xl border border-dashed border-linea px-5 py-6 text-suave">{vacio}</p> : children}
      </div>
    </section>
  );
}

export function Fila({ p, foto, estado, elegido, onElegir, extra, children }: {
  p: Pedido; foto?: string; estado: [string, Tono]; elegido: boolean; onElegir: () => void; extra?: ReactNode; children?: ReactNode;
}) {
  const c = p.cotizacion, e = ultimo(p);
  const tecla = (ev: KeyboardEvent) => {
    if (ev.target === ev.currentTarget && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); onElegir(); }
  };
  return (
    <article
      role="button" tabIndex={0} aria-pressed={elegido} onClick={onElegir} onKeyDown={tecla}
      className={`grid cursor-pointer grid-cols-[112px_1fr] overflow-hidden rounded-2xl border outline-none transition duration-300 focus-visible:border-verde sm:grid-cols-[148px_1fr] ${
        elegido ? "border-verde bg-verde/[0.07]" : "border-linea bg-white/[0.025] hover:border-white/30 hover:bg-white/[0.04]"
      }`}
    >
      <div className="relative min-h-[150px] bg-panel">
        <img src={foto ?? "/img/ganado.jpg"} alt="" width={600} height={600} className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06140f]/85 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 font-mono text-xs uppercase tracking-wider text-tinta/90">N.º {p.id}</span>
      </div>
      <div className="min-w-0 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-xl font-semibold tracking-tight">{p.productor}</div>
            <div className="truncate text-sm text-suave">{p.campo ?? "Campo sin indicar"} · {destinoDe(p)}</div>
          </div>
          <Pastilla tono={estado[1]}>{estado[0]}</Pastilla>
        </div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <div>
            {c ? (
              <div className="text-2xl font-semibold tabular-nums tracking-tight">{nf(c.total.kg)} <span className="text-base font-medium text-suave">kg de {c.especie ?? "novillo"}</span></div>
            ) : (
              <div className="text-2xl font-semibold tracking-tight text-suave">Sin cotizar</div>
            )}
            <div className="text-sm tabular-nums text-suave">{c ? `$ ${nf(c.total.pesos)}` : `$ ${nf(p.cantidad * p.precio)} en hacienda`}</div>
          </div>
          {extra && <div className="text-right text-sm tabular-nums text-suave">{extra}</div>}
        </div>
        {e && <div className="mt-3 truncate font-mono text-xs text-suave"><span className="text-tinta/85">{cuando(e.ts)}</span> · {e.quien} · {e.texto}</div>}
        {children && <div className="mt-4 border-t border-linea pt-4" onClick={(ev) => ev.stopPropagation()}>{children}</div>}
      </div>
    </article>
  );
}

const Hueco = ({ className }: { className: string }) => <div className={`animate-pulse rounded-2xl bg-white/[0.045] ${className}`} />;

export const Esqueleto = () => (
  <div className="space-y-7" aria-busy="true" aria-label="Cargando">
    <Hueco className="h-[68px] w-72" />
    <div className="grid gap-5 lg:grid-cols-[1.15fr_2fr]"><Hueco className="h-[200px]" /><Hueco className="h-[200px]" /></div>
    <div className="grid gap-8 lg:grid-cols-2">
      {[0, 1].map((i) => <div key={i} className="space-y-3"><Hueco className="h-9 w-48" /><Hueco className="h-[168px]" /><Hueco className="h-[168px]" /></div>)}
    </div>
  </div>
);

export const SinConexion = ({ onReintentar }: { onReintentar: () => void }) => (
  <div className="rounded-2xl border border-rojo/50 bg-rojo/[0.07] p-5 md:p-8">
    <h2 className="text-2xl font-semibold tracking-tight">No pudimos traer los créditos.</h2>
    <p className="mt-1 text-suave">El servidor de Rumen TAC no respondió. Fijate que esté corriendo y volvé a probar.</p>
    <Boton tono="borde" className="mt-5" onClick={onReintentar}>Volver a probar</Boton>
  </div>
);

export const Portada = ({ foto, titulo, texto }: { foto: string; titulo: string; texto: string }) => (
  <div className="relative h-80 overflow-hidden rounded-2xl border border-linea bg-panel">
    <img src={foto} alt="" width={1200} height={700} className="absolute inset-0 size-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-t from-[#06140f] via-[#06140f]/50 to-transparent" />
    <div className="absolute inset-0 flex flex-col justify-end p-5 md:p-8">
      <h2 className="text-4xl font-semibold tracking-tighter">{titulo}</h2>
      <p className="mt-2 max-w-[60ch] text-lg text-suave">{texto}</p>
    </div>
  </div>
);
