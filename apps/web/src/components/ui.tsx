import type { ButtonHTMLAttributes, ReactNode } from "react";

export const Tarjeta = ({ children, realce = false, className = "" }: { children: ReactNode; realce?: boolean; className?: string }) => (
  <section className={`vidrio rounded-[26px] p-6 ${realce ? "vidrio-verde" : ""} ${className}`}>{children}</section>
);

export const Rotulo = ({ children }: { children: ReactNode }) => <div className="font-mono text-[13px] uppercase tracking-wider text-verde">{children}</div>;

export const Dato = ({ rotulo, valor, nota }: { rotulo: string; valor: ReactNode; nota?: ReactNode }) => (
  <div>
    <div className="font-mono text-xs uppercase tracking-wider text-suave">{rotulo}</div>
    <div className="mt-1 text-3xl font-semibold tracking-tight">{valor}</div>
    {nota && <div className="mt-1 text-sm text-suave">{nota}</div>}
  </div>
);

const TONO = {
  verde: "bg-verde text-[#06201a] shadow-[0_8px_24px_rgba(78,227,162,.28),inset_0_1px_0_rgba(255,255,255,.45)] hover:brightness-110",
  borde: "vidrio text-tinta hover:bg-white/15",
  rojo: "border border-rojo/60 text-rojo hover:bg-rojo/10",
};

export const Boton = ({ tono = "verde", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { tono?: keyof typeof TONO }) => (
  <button {...p} className={`inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] font-medium outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-verde/70 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 ${TONO[tono]} ${className}`} />
);

export const Pastilla = ({ children, tono = "verde" }: { children: ReactNode; tono?: "verde" | "ambar" | "rojo" | "gris" }) => {
  const c = { verde: "bg-verde/15 text-verde", ambar: "bg-ambar/15 text-ambar", rojo: "bg-rojo/15 text-rojo", gris: "bg-white/8 text-suave" }[tono];
  const p = { verde: "bg-verde", ambar: "bg-ambar", rojo: "bg-rojo", gris: "bg-white/40" }[tono];
  return <span className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 font-mono text-xs uppercase tracking-wide ${c}`}><span className={`size-1.5 rounded-full ${p}`} />{children}</span>;
};

export const Fallo = ({ error }: { error: Error | null }) =>
  error ? (
    <p role="alert" className="vidrio entra mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-rojo" style={{ borderColor: "rgba(255,107,94,.4)" }}>
      <span className="size-2 shrink-0 rounded-full bg-rojo shadow-[0_0_12px_#ff6b5e]" />
      {error.message}
    </p>
  ) : null;
