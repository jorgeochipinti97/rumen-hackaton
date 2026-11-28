"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

type Tono = "verde" | "ambar" | "rojo" | "gris";
const suave = "cubic-bezier(0.16, 1, 0.3, 1)";

export function Anillo({ medida = 18, className = "" }: { medida?: number; className?: string }) {
  return <span role="status" aria-label="Cargando" className={`inline-block rounded-full border-2 border-current border-t-transparent ${className}`} style={{ width: medida, height: medida, animation: "giro .7s linear infinite" }} />;
}

export function Puntos() {
  return (
    <span role="status" aria-label="Cargando" className="inline-flex items-center gap-1.5">
      {[0, 1, 2].map((k) => <span key={k} className="size-2 rounded-full bg-verde" style={{ animation: `latido 1.2s ${k * 0.16}s ease-in-out infinite` }} />)}
    </span>
  );
}

export function Barra({ valor }: { valor?: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={valor}>
      {valor === undefined ? <div className="h-full w-2/5 rounded-full bg-verde" style={{ animation: "barrido 1.3s ease-in-out infinite" }} /> : <div className="h-full rounded-full bg-verde" style={{ width: `${valor}%`, transition: `width .6s ${suave}` }} />}
    </div>
  );
}

export const Esqueleto = ({ className = "" }: { className?: string }) => <div className={`esqueleto rounded-xl ${className}`} />;

const VARIANTE = {
  primario: "bg-verde text-[#06201a] shadow-[0_8px_24px_rgba(78,227,162,.28),inset_0_1px_0_rgba(255,255,255,.45)] hover:brightness-110",
  vidrio: "vidrio text-tinta hover:bg-white/15",
  borde: "border border-linea text-tinta hover:bg-white/5",
  fantasma: "text-suave hover:bg-white/8 hover:text-tinta",
  peligro: "border border-rojo/60 text-rojo hover:bg-rojo/10",
};
const TAMANO = { chico: "h-9 px-4 text-sm", medio: "h-11 px-5 text-[15px]", grande: "h-14 px-7 text-base" };

export function Accion({ variante = "primario", tamano = "medio", cargando = false, children, className = "", disabled, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: keyof typeof VARIANTE; tamano?: keyof typeof TAMANO; cargando?: boolean }) {
  return (
    <button {...p} disabled={disabled || cargando} className={`inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-verde/70 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 ${VARIANTE[variante]} ${TAMANO[tamano]} ${className}`}>
      {cargando && <Anillo medida={16} />}
      {children}
    </button>
  );
}

export function Pista({ texto, abajo = false, children }: { texto: ReactNode; abajo?: boolean; children: ReactNode }) {
  return (
    <span className="pista inline-flex">
      {children}
      <span role="tooltip" className={`globo vidrio rounded-xl px-3 py-1.5 text-sm text-tinta ${abajo ? "abajo" : ""}`}>{texto}</span>
    </span>
  );
}

export function Insignia({ tono = "verde", punto = false, children }: { tono?: Tono; punto?: boolean; children: ReactNode }) {
  const c = { verde: "bg-verde/15 text-verde", ambar: "bg-ambar/15 text-ambar", rojo: "bg-rojo/15 text-rojo", gris: "bg-white/8 text-suave" }[tono];
  const p = { verde: "bg-verde", ambar: "bg-ambar", rojo: "bg-rojo", gris: "bg-white/40" }[tono];
  return <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs uppercase tracking-wide ${c}`}>{punto && <span className={`size-1.5 rounded-full ${p}`} />}{children}</span>;
}

export function Segmento<T extends string>({ opciones, valor, onCambio }: { opciones: [T, string][]; valor: T; onCambio: (v: T) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [gota, setGota] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const el = caja.current?.querySelector<HTMLButtonElement>(`[data-v="${valor}"]`);
    if (el) setGota({ left: el.offsetLeft, width: el.offsetWidth });
  }, [valor, opciones.length]);
  return (
    <div ref={caja} role="tablist" className="vidrio relative inline-flex max-w-full overflow-x-auto rounded-full p-1.5">
      <span className="absolute bottom-1.5 top-1.5 rounded-full bg-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_6px_18px_rgba(0,0,0,.3)]" style={{ left: gota.left, width: gota.width, transition: `left .45s ${suave}, width .45s ${suave}` }} />
      {opciones.map(([v, nombre]) => (
        <button key={v} data-v={v} role="tab" aria-selected={v === valor} onClick={() => onCambio(v)} className={`relative z-10 whitespace-nowrap rounded-full px-5 py-2 text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-verde/70 ${v === valor ? "text-tinta" : "text-suave hover:text-tinta"}`}>{nombre}</button>
      ))}
    </div>
  );
}

export function Interruptor({ activo, onCambio, rotulo }: { activo: boolean; onCambio: (v: boolean) => void; rotulo: string }) {
  return (
    <button role="switch" aria-checked={activo} onClick={() => onCambio(!activo)} className="inline-flex items-center gap-3 text-[15px] outline-none">
      <span className={`relative h-7 w-12 rounded-full transition-colors duration-300 ${activo ? "bg-verde" : "bg-white/15"}`}>
        <span className="absolute left-1 top-1 size-5 rounded-full bg-white shadow-md" style={{ transform: `translateX(${activo ? 20 : 0}px)`, transition: `transform .35s ${suave}` }} />
      </span>
      {rotulo}
    </button>
  );
}

export function Campo({ rotulo, ayuda, error, unidad, ...p }: InputHTMLAttributes<HTMLInputElement> & { rotulo: string; ayuda?: string; error?: string; unidad?: string }) {
  return (
    <label className="block">
      <span className="text-sm text-suave">{rotulo}</span>
      <span className={`mt-1.5 flex items-center rounded-2xl border bg-black/25 transition focus-within:border-verde focus-within:shadow-[0_0_0_4px_rgba(78,227,162,.14)] ${error ? "border-rojo/70" : "border-linea"}`}>
        <input {...p} className="h-12 w-full bg-transparent px-4 text-lg outline-none placeholder:text-white/25" />
        {unidad && <span className="pr-4 font-mono text-sm text-suave">{unidad}</span>}
      </span>
      {(error || ayuda) && <span className={`mt-1.5 block text-sm ${error ? "text-rojo" : "text-suave"}`}>{error ?? ayuda}</span>}
    </label>
  );
}

export function Deslizador({ rotulo, valor, min, max, paso = 1, unidad, onCambio }: { rotulo: string; valor: number; min: number; max: number; paso?: number; unidad: string; onCambio: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between"><span className="text-sm text-suave">{rotulo}</span><span className="text-2xl font-semibold tracking-tight">{valor.toLocaleString("es-AR")} <span className="text-sm font-normal text-suave">{unidad}</span></span></span>
      <input type="range" min={min} max={max} step={paso} value={valor} onChange={(e) => onCambio(+e.target.value)} className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#4ee3a2]" style={{ background: `linear-gradient(90deg, #4ee3a2 ${((valor - min) / (max - min)) * 100}%, rgba(255,255,255,.1) 0)` }} />
    </label>
  );
}

export function Vidrio({ children, realce = false, className = "" }: { children: ReactNode; realce?: boolean; className?: string }) {
  return <section className={`vidrio rounded-[28px] p-7 ${realce ? "vidrio-verde" : ""} ${className}`}>{children}</section>;
}

export function Aviso({ tono = "verde", titulo, children, onCerrar }: { tono?: Tono; titulo: string; children?: ReactNode; onCerrar?: () => void }) {
  const color = { verde: "#4ee3a2", ambar: "#f2b84b", rojo: "#ff6b5e", gris: "rgba(255,255,255,.5)" }[tono];
  return (
    <div role="status" className="vidrio entra flex items-center gap-4 rounded-2xl px-5 py-4" style={{ borderColor: `color-mix(in srgb, ${color} 38%, transparent)`, backgroundImage: `linear-gradient(135deg, color-mix(in srgb, ${color} 13%, transparent), rgba(255,255,255,.02) 60%)` }}>
      <span className="relative flex size-2.5 shrink-0">
        <span className="absolute inline-flex size-full animate-ping rounded-full opacity-60" style={{ background: color }} />
        <span className="relative inline-flex size-2.5 rounded-full" style={{ background: color, boxShadow: `0 0 14px ${color}` }} />
      </span>
      <div className="flex-1"><div className="font-medium">{titulo}</div>{children && <div className="mt-0.5 text-sm text-suave">{children}</div>}</div>
      {onCerrar && <button onClick={onCerrar} aria-label="Cerrar" className="flex size-8 items-center justify-center rounded-full text-suave transition hover:bg-white/10 hover:text-tinta">×</button>}
    </div>
  );
}

export function Hoja({ abierta, titulo, onCerrar, children }: { abierta: boolean; titulo: string; onCerrar: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!abierta) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, [abierta, onCerrar]);
  if (!abierta) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6" role="dialog" aria-modal="true" aria-label={titulo}>
      <button aria-label="Cerrar" onClick={onCerrar} className="absolute inset-0 bg-[#020a07]/60 backdrop-blur-sm" />
      <div className="vidrio entra relative w-full max-w-lg rounded-[28px] p-5 md:p-8">
        <h3 className="text-2xl font-semibold tracking-tight">{titulo}</h3>
        <div className="mt-3 text-suave">{children}</div>
      </div>
    </div>
  );
}

export function Pasos({ pasos, actual }: { pasos: string[]; actual: number }) {
  return (
    <ol className="flex items-center gap-3">
      {pasos.map((p, k) => (
        <li key={p} className="flex items-center gap-3">
          <span className={`flex size-9 items-center justify-center rounded-full font-mono text-sm transition-colors duration-300 ${k < actual ? "bg-verde text-[#06201a]" : k === actual ? "vidrio vidrio-verde text-verde" : "border border-linea text-suave"}`}>{k < actual ? "✓" : k + 1}</span>
          <span className={k === actual ? "font-medium" : "text-suave"}>{p}</span>
          {k < pasos.length - 1 && <span className={`h-px w-10 ${k < actual ? "bg-verde" : "bg-white/15"}`} />}
        </li>
      ))}
    </ol>
  );
}

export function Desplegable<T extends string>({ opciones, valor, onCambio, rotulo, oscuro = false, className = "" }: { opciones: [T, string, string?][]; valor: T; onCambio: (v: T) => void; rotulo: string; oscuro?: boolean; className?: string }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("mousedown", fuera); document.removeEventListener("keydown", tecla); };
  }, [abierto]);
  const actual = opciones.find((o) => o[0] === valor) ?? opciones[0];
  return (
    <div ref={caja} className={`relative ${className}`}>
      <button type="button" aria-haspopup="listbox" aria-expanded={abierto} aria-label={rotulo} onClick={() => setAbierto(!abierto)} className={`flex h-11 w-full items-center justify-between gap-3 rounded-full pl-4 pr-3.5 text-[15px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-verde/70 ${oscuro ? "border border-white/20 bg-[#0c241a]/85 backdrop-blur-xl hover:bg-[#0c241a]" : "vidrio hover:bg-white/15"}`}>
        <span className="truncate">{actual?.[1]}</span>
        <svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-suave transition duration-300 ${abierto ? "rotate-180" : ""}`} aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
      </button>
      {abierto && (
        <ul role="listbox" aria-label={rotulo} className="vidrio-campo entra sin-barra absolute left-0 top-[52px] z-40 max-h-[60dvh] min-w-full overflow-y-auto rounded-3xl p-1.5">
          {opciones.map(([v, texto, nota]) => (
            <li key={v} role="option" aria-selected={v === valor}>
              <button type="button" onClick={() => { onCambio(v); setAbierto(false); }} className={`flex w-full items-center justify-between gap-6 whitespace-nowrap rounded-2xl px-3.5 py-2.5 text-left text-[15px] transition ${v === valor ? "bg-white/15 font-medium text-tinta" : "text-white/80 hover:bg-white/10 hover:text-tinta"}`}>
                <span>{texto}{nota && <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-white/55">{nota}</span>}</span>
                {v === valor && <span className="size-2 shrink-0 rounded-full bg-verde" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
