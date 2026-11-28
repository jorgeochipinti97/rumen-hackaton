"use client";

import Image from "next/image";
import { useState } from "react";
import { RotateCcw } from "lucide-react";

export type Especificacion = { funcion: string; pieza: string; detalle: string };

/**
 * La foto del producto se da vuelta y atrás está la ficha técnica (piezas de
 * hardware/README.md). Se da vuelta con el botón o tocando la foto.
 */
export function FotoFlip({ foto, nombre, specs, className = "" }: { foto: string; nombre: string; specs: Especificacion[]; className?: string }) {
  const [vuelta, setVuelta] = useState(false);

  return (
    <div className={`relative [perspective:1600px] ${className}`}>
      <div
        className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] motion-reduce:transition-none"
        style={{ transform: vuelta ? "rotateY(180deg)" : "none", transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)" }}
      >
        {/* Frente: la foto */}
        <button
          type="button"
          onClick={() => setVuelta(true)}
          aria-label={`Ver especificaciones de ${nombre}`}
          className="absolute inset-0 overflow-hidden bg-[var(--surface-up)] [backface-visibility:hidden]"
          tabIndex={vuelta ? -1 : 0}
        >
          <Image src={foto} alt={nombre} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          <span className="cristal absolute bottom-4 left-4 inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[14px] font-semibold text-[var(--text)]">
            <RotateCcw className="h-4 w-4" />
            Ver especificaciones
          </span>
        </button>

        {/* Dorso: la ficha técnica */}
        <div
          className="absolute inset-0 flex flex-col overflow-hidden bg-[var(--ink)] p-5 text-[var(--on-ink)] [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-8"
          aria-hidden={!vuelta}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--on-ink-dim)]">Especificaciones</p>
              <p className="mt-1 text-[1.25rem] font-semibold leading-tight sm:text-[1.5rem]" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>
                {nombre}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setVuelta(false)}
              tabIndex={vuelta ? 0 : -1}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[var(--ink-border)] px-4 text-[13px] font-semibold text-[var(--on-ink-2)] hover:text-[var(--on-ink)]"
            >
              <RotateCcw className="h-4 w-4" />
              Ver foto
            </button>
          </div>
          <dl className="mt-4 grid flex-1 content-start overflow-y-auto overscroll-contain sm:mt-6">
            {specs.map((s) => (
              <div key={s.funcion} className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-t border-[var(--ink-border)] py-2.5 sm:grid-cols-[8rem_1fr] sm:py-3">
                <dt className="font-mono text-[10px] uppercase leading-5 tracking-[0.14em] text-[var(--on-ink-dim)] sm:text-[11px]">{s.funcion}</dt>
                <dd>
                  <span className="block text-[14px] font-semibold leading-5 sm:text-[15px]">{s.pieza}</span>
                  <span className="block text-[12px] leading-snug text-[var(--on-ink-2)] sm:text-[13px]">{s.detalle}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
