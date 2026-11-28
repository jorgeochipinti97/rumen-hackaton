"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { IsoRumen } from "@/components/asesor/iso-rumen";

// La isla de vidrio del home de rumen360 (components/landing/nav.tsx): misma
// entrada (la cápsula se abre desde el centro y cada pieza hace foco), mismo
// vidrio (`.cristal` en globals.css). Como allá, aparece recién al bajar: arriba
// manda la barra del Campo 3D, y dos barras apiladas no.
const EASE = [0.16, 1, 0.3, 1] as const;
const LINKS = [
  { href: "#campo", label: "El campo" },
  { href: "#credito", label: "Crédito" },
  { href: "#equipos", label: "Equipos" },
  { href: "#reservar", label: "Información" },
];

function foco(orden: number) {
  return {
    initial: { opacity: 0, filter: "blur(8px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    transition: { duration: 0.5, ease: EASE, delay: 0.35 + orden * 0.06 },
  };
}

export function LandingNav() {
  const [abierto, setAbierto] = useState(false);
  const [encima, setEncima] = useState<string | null>(null);
  const { scrollY } = useScroll();
  const [bajo, setBajo] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const tope = window.innerHeight * 0.75;
    setBajo((antes) => (antes ? y > tope - 80 : y > tope));
  });

  useEffect(() => {
    if (!abierto) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [abierto]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
      {bajo && (
      <motion.header key="isla" className="pointer-events-none fixed inset-x-0 top-2 z-[80] px-2 sm:px-4">
        <motion.div
          initial={{ clipPath: "inset(0% 44% 0% 44% round 999px)", opacity: 0, filter: "blur(12px)", scale: 0.96 }}
          animate={{ clipPath: "inset(0% 0% 0% 0% round 999px)", opacity: 1, filter: "blur(0px)", scale: 1 }}
          exit={{ clipPath: "inset(0% 44% 0% 44% round 999px)", opacity: 0, scale: 0.96, transition: { duration: 0.5, ease: [0.65, 0, 0.35, 1], delay: 0.1 } }}
          transition={{ duration: 0.75, ease: EASE }}
          className="cristal cristal-verde pointer-events-auto relative isolate mx-auto grid h-14 max-w-[1180px] grid-cols-[1fr_auto_1fr] items-center overflow-hidden rounded-full px-2"
        >
          <span aria-hidden="true" className="cristal-canto pointer-events-none absolute inset-0 rounded-full" />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-px w-1/3"
            style={{ background: "linear-gradient(to right, transparent, var(--green), transparent)" }}
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: "300%", opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.6, ease: EASE, delay: 0.45 }}
          />

          <nav className="hidden items-center justify-self-start lg:flex" onMouseLeave={() => setEncima(null)}>
            {LINKS.map(({ href, label }, i) => (
              <motion.div key={href} {...foco(i + 1)} className="relative">
                {encima === href && (
                  <motion.span layoutId="nav-encima" className="absolute inset-0 -z-10 rounded-full bg-[var(--surface-up)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <a
                  href={href}
                  onMouseEnter={() => setEncima(href)}
                  onFocus={() => setEncima(href)}
                  className="block rounded-full px-3.5 py-2 text-sm text-[var(--text-2)] transition-colors hover:text-[var(--text)]"
                >
                  {label}
                </a>
              </motion.div>
            ))}
          </nav>

          <a href="#campo" aria-label="Rumen360 — inicio" className="col-start-2 flex items-center gap-2.5 justify-self-center rounded-full px-2 py-1 transition-opacity hover:opacity-80">
            <motion.span
              className="block"
              initial={{ rotate: -90, scale: 0.5, opacity: 0, filter: "blur(6px)" }}
              animate={{ rotate: 0, scale: 1, opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            >
              <IsoRumen tamano={34} quieto />
            </motion.span>
            <motion.span
              className="text-[1.3rem] font-extrabold leading-none text-[var(--text)]"
              style={{ fontFamily: "var(--font-display)" }}
              initial={{ letterSpacing: "0.5em", opacity: 0, filter: "blur(8px)" }}
              animate={{ letterSpacing: "0.06em", opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 1, ease: EASE, delay: 0.3 }}
            >
              RUMEN
            </motion.span>
          </a>

          <div className="col-start-3 flex items-center gap-1 justify-self-end">
            <motion.div {...foco(4)} className="hidden lg:block">
              <a
                href="https://rumen360.com/login"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 rounded-full px-3.5 py-2 text-sm text-[var(--text-2)] transition-colors hover:bg-[var(--surface-up)] hover:text-[var(--text)]"
              >
                Ingresar <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </motion.div>
            <motion.div {...foco(5)} className="hidden sm:block">
              <a href="#reservar" className="relative inline-flex min-h-[44px] items-center overflow-hidden rounded-full bg-[var(--cta-bg)] px-5 text-sm font-semibold text-[var(--cta-texto)] transition-colors hover:bg-[var(--cta-hover)]">
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12"
                  style={{ background: "linear-gradient(to right, transparent, rgb(255 255 255 / 0.45), transparent)" }}
                  initial={{ x: "0%" }}
                  animate={{ x: "400%" }}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.85 }}
                />
                <span className="relative">Quiero info</span>
              </a>
            </motion.div>
            <motion.div {...foco(6)} className="lg:hidden">
              <button type="button" onClick={() => setAbierto(true)} aria-expanded={abierto} aria-label="Abrir menú" className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-2)] hover:bg-[var(--surface-up)]">
                <Menu className="h-5 w-5" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      </motion.header>
      )}
      </AnimatePresence>

      <AnimatePresence>
        {abierto && (
          <motion.div
            className="cristal fixed inset-2 z-[90] flex flex-col rounded-[28px] p-4"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar menú" className="ml-auto flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-2)]">
              <X className="h-5 w-5" />
            </button>
            <nav className="mt-6 grid gap-1">
              {[...LINKS, { href: "https://rumen360.com/login", label: "Ingresar a Rumen" }].map(({ href, label }, i) => (
                <motion.a
                  key={href}
                  href={href}
                  onClick={() => setAbierto(false)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.4, ease: EASE }}
                  className="rounded-2xl px-4 py-4 text-[1.6rem] font-semibold text-[var(--text)]"
                  style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
                >
                  {label}
                </motion.a>
              ))}
            </nav>
            <a href="#reservar" onClick={() => setAbierto(false)} className="mt-auto flex min-h-[56px] items-center justify-center rounded-2xl bg-[var(--hero-cta)] text-[17px] font-semibold text-[var(--hero-cta-on)]">
              Quiero info
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
