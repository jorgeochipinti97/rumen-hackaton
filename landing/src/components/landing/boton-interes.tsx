"use client";

import { ArrowRight } from "lucide-react";

/** CTA de cada producto: baja al formulario con ese interés ya marcado. */
export function BotonInteres({ interes, children }: { interes: string; children: React.ReactNode }) {
  return (
    <a
      href="#reservar"
      onClick={() => window.dispatchEvent(new CustomEvent("rumen:interes", { detail: interes }))}
      className="group mt-8 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--hero-cta)] px-6 text-[16px] font-semibold text-[var(--hero-cta-on)] shadow-[0_12px_30px_-14px_rgb(22_163_74_/_0.7)] transition hover:brightness-95 active:scale-[0.985] sm:w-auto"
    >
      {children}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </a>
  );
}
