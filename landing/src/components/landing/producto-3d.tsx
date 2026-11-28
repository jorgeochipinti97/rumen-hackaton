"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { BotonInteres } from "@/components/landing/boton-interes";
import type { Equipo, Escena } from "@/components/landing/escena-equipo";

export type Especificacion = { funcion: string; pieza: string; detalle: string; beneficio: string };
export type Producto = {
  equipo: Equipo;
  nombre: string;
  interes: string;
  specs: Especificacion[];
  cta: string;
  foto: string;
  para: string;
  titular: string;
  que: string;
  mide: string[];
  lectura: { rotulo: string; base: number; paso: number; decimales: number; unidad: string }[];
};

const EASE = [0.16, 1, 0.3, 1] as const;
const titulo = { fontFamily: "var(--font-display)", letterSpacing: "-0.045em" } as const;
const numero = (n: number, decimales: number) => n.toLocaleString("es-AR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

function Lectura({ lectura }: { lectura: Producto["lectura"] }) {
  const [vuelta, setVuelta] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setVuelta((v) => v + 1), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <dl className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-3)] sm:gap-6 sm:text-[11px]">
      {lectura.map((l, i) => (
        <div key={l.rotulo} className={i > 1 ? "max-sm:hidden" : undefined}>
          <dt className="sr-only">{l.rotulo}</dt>
          <dd className="tabular-nums text-[var(--text)]">
            {numero(l.base + l.paso * ((vuelta * (i + 2)) % 5), l.decimales)}
            <span className="ml-1 text-[var(--text-3)]">{l.unidad}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Producto3D({ producto, indice, invertido }: { producto: Producto; indice: number; invertido: boolean }) {
  const tramo = useRef<HTMLElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const origen = useRef<HTMLSpanElement>(null);
  const linea = useRef<SVGPolylineElement>(null);
  const punto = useRef<SVGGElement>(null);
  const escena = useRef<Escena | null>(null);
  const activa = useRef<string | null>(null);
  const [paso, setPaso] = useState(0);
  const [fallo, setFallo] = useState(false);
  const pasos = producto.specs.length + 2;
  const spec = paso > 0 && paso < pasos - 1 ? producto.specs[paso - 1] : null;

  const { scrollYProgress } = useScroll({ target: tramo, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    escena.current?.avanzar(p);
    setPaso(Math.min(pasos - 1, Math.floor(p * pasos)));
  });

  useEffect(() => {
    activa.current = spec?.funcion ?? null;
  }, [spec]);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    let vivo = true;
    const ancho = window.matchMedia("(min-width: 1024px)");
    const alinear = () => escena.current?.correr(ancho.matches ? (invertido ? -1 : 1) : 0, ancho.matches ? 0 : 0.19);
    import("@/components/landing/escena-equipo")
      .then(({ montar }) => {
        if (!vivo) return;
        escena.current = montar(el, producto.equipo, (medidos) => {
          const p = activa.current ? medidos[activa.current] : null;
          if (!punto.current || !linea.current) return;
          punto.current.style.opacity = p ? "1" : "0";
          linea.current.style.opacity = p ? "1" : "0";
          if (!p || !origen.current) return;
          punto.current.setAttribute("transform", `translate(${p.x} ${p.y})`);
          const marco = el.getBoundingClientRect(), o = origen.current.getBoundingClientRect();
          const x = o.left - marco.left, y = o.top - marco.top, codo = x + (invertido ? -40 : 40);
          linea.current.setAttribute("points", `${x},${y} ${codo},${y} ${p.x},${p.y}`);
        });
        escena.current.avanzar(scrollYProgress.get());
        alinear();
      })
      .catch(() => vivo && setFallo(true));
    ancho.addEventListener("change", alinear);
    return () => {
      vivo = false;
      ancho.removeEventListener("change", alinear);
      escena.current?.desmontar();
      escena.current = null;
    };
  }, [producto, invertido, scrollYProgress]);

  return (
    <article ref={tramo} className="relative" style={{ height: `${pasos * 62}svh` }} aria-label={producto.nombre}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 max-lg:hidden"
          style={{ backgroundImage: `radial-gradient(ellipse 34% 42% at ${invertido ? "27%" : "73%"} 50%, color-mix(in srgb, var(--green) 16%, transparent), transparent 72%)` }}
        />

        <div ref={caja} className="absolute inset-0">
          {fallo && <Image src={producto.foto} alt={producto.nombre} fill sizes="100vw" className="object-contain p-10 lg:p-32" />}
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full">
            <polyline ref={linea} fill="none" stroke="var(--text-3)" strokeWidth="1" className="transition-opacity duration-300 max-lg:hidden" style={{ opacity: 0 }} />
            <g ref={punto} className="transition-opacity duration-300" style={{ opacity: 0 }}>
              <circle r="14" fill="none" stroke="var(--green)" strokeWidth="1" opacity="0.5">
                <animate attributeName="r" values="6;18" dur="1.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.7;0" dur="1.6s" repeatCount="indefinite" />
              </circle>
              <circle r="4" fill="var(--green)" />
            </g>
          </svg>
        </div>

        <header className="absolute inset-x-0 top-[4.5rem] z-10 mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-6 lg:top-24 lg:px-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--text-3)] sm:text-[11px]">
            <span className="text-[var(--green)]">0{indice + 1}</span>
            <span className="mx-2.5 inline-block h-px w-6 bg-[var(--border)] align-middle" />
            {producto.nombre}
          </p>
          <div className="flex items-center gap-3">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--green)] opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
            </span>
            <Lectura lectura={producto.lectura} />
          </div>
        </header>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto flex h-[44%] max-w-[1200px] px-5 pb-6 sm:px-6 lg:inset-y-0 lg:h-auto lg:items-center lg:px-10 lg:pb-0">
          <div className={`relative w-full lg:w-[29rem] ${invertido ? "lg:ml-auto" : ""}`}>
            <span ref={origen} aria-hidden="true" className={`absolute top-[0.45rem] hidden lg:block ${invertido ? "-left-5" : "-right-5"}`} />
              <motion.div
                key={paso === 0 ? "inicio" : spec ? spec.funcion : "cierre"}
                initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {spec ? (
                  <>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--green)]">
                      {String(paso).padStart(2, "0")} / {String(producto.specs.length).padStart(2, "0")} · {spec.funcion}
                    </p>
                    <h3 className="mt-4 text-[2.1rem] font-bold leading-[0.98] text-[var(--text)] sm:text-[3rem] lg:text-[3.8rem]" style={titulo}>
                      {spec.pieza.replace(/-/g, "\u2011")}
                    </h3>
                    <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[var(--text-3)] lg:mt-4 lg:text-[17px]">{spec.detalle}</p>
                    <div className="mt-4 max-w-sm border-l-2 border-[var(--green)] pl-4 lg:mt-6">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--green)]">Qué ganás</p>
                      <p className="mt-1.5 text-[17px] font-semibold leading-snug text-[var(--text)] lg:text-[21px]">{spec.beneficio}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--green)]">{producto.para}</p>
                    <h3 className="mt-4 text-[2.3rem] font-bold leading-[0.95] text-[var(--text)] sm:text-[3.2rem] lg:text-[4.4rem]" style={titulo}>
                      {producto.titular}
                    </h3>
                    {paso === 0 ? (
                      <>
                        <p className="mt-4 max-w-md text-[16px] leading-relaxed text-[var(--text-2)] lg:mt-5 lg:text-[17px]">{producto.que}</p>
                        <p className="mt-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-3)]">
                          <span className="h-6 w-px animate-pulse bg-[var(--green)]" />
                          Seguí bajando: se abre
                        </p>
                      </>
                    ) : (
                      <>
                        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-3)]">
                          {producto.mide.map((m) => (
                            <li key={m} className="flex items-center gap-2">
                              <span className="h-1 w-1 rounded-full bg-[var(--green)]" />
                              {m}
                            </li>
                          ))}
                        </ul>
                        <div className="pointer-events-auto">
                          <BotonInteres interes={producto.interes}>{producto.cta}</BotonInteres>
                        </div>
                      </>
                    )}
                  </>
                )}
              </motion.div>
          </div>
        </div>

      </div>
    </article>
  );
}
