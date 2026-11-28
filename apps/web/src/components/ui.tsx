import type { ButtonHTMLAttributes, ReactNode } from "react";

export const Tarjeta = ({ children, realce = false, className = "" }: { children: ReactNode; realce?: boolean; className?: string }) => (
  <section className={`rounded-2xl border p-6 ${realce ? "border-verde/55 bg-verde/[0.07]" : "border-linea bg-white/[0.025]"} ${className}`}>{children}</section>
);

export const Rotulo = ({ children }: { children: ReactNode }) => <div className="font-mono text-[13px] uppercase tracking-wider text-verde">{children}</div>;

export const Dato = ({ rotulo, valor, nota }: { rotulo: string; valor: ReactNode; nota?: ReactNode }) => (
  <div>
    <div className="font-mono text-xs uppercase tracking-wider text-suave">{rotulo}</div>
    <div className="mt-1 text-3xl font-semibold tracking-tight">{valor}</div>
    {nota && <div className="mt-1 text-sm text-suave">{nota}</div>}
  </div>
);

export const Boton = ({ tono = "verde", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { tono?: "verde" | "borde" | "rojo" }) => (
  <button
    {...p}
    className={`whitespace-nowrap rounded-full px-5 py-2.5 text-[15px] font-medium transition active:scale-[0.98] disabled:opacity-40 ${
      tono === "verde" ? "bg-verde text-[#06201a] hover:brightness-110" : tono === "rojo" ? "border border-rojo/60 text-rojo hover:bg-rojo/10" : "border border-linea text-tinta hover:bg-white/5"
    } ${className}`}
  />
);

export const Pastilla = ({ children, tono = "verde" }: { children: ReactNode; tono?: "verde" | "ambar" | "rojo" | "gris" }) => {
  const c = { verde: "bg-verde/15 text-verde", ambar: "bg-ambar/15 text-ambar", rojo: "bg-rojo/15 text-rojo", gris: "bg-white/8 text-suave" }[tono];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs uppercase tracking-wide ${c}`}>{children}</span>;
};

export const Fallo = ({ error }: { error: Error | null }) => (error ? <p className="mt-3 text-sm text-rojo">{error.message}</p> : null);
