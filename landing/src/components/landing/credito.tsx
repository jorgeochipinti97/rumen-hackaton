"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { SectionLabel } from "@/components/landing/landing-ui";
import { Reveal } from "@/components/landing/reveal";

const EASE = [0.16, 1, 0.3, 1] as const;
const titulo = { fontFamily: "var(--font-display)", letterSpacing: "-0.05em" } as const;

const HACEMOS = [
  { que: "Te calificamos", detalle: "Quién sos, qué debés y qué tenés declarado.", con: ["ARCA", "Banco Central", "SENASA"] },
  { que: "Medimos tu garantía", detalle: "Tu hacienda y tu grano, medidos todos los días.", con: ["Caravana", "Sonda", "Copernicus", "NASA"] },
  { que: "Te llevamos a quien presta", detalle: "Con la cotización sellada y el seguimiento por WhatsApp.", con: ["Blockchain Federal", "WhatsApp"] },
];

const CASOS = [
  { rubro: "Ganadería", nombre: "Comprar vientres", foto: "/casos/vientres.jpg", entra: "Al comprar las vacas.", garantia: "Cada vaca, con su caravana.", paga: "Con los terneros de cada año.", plazo: "Cinco años o más." },
  { rubro: "Ganadería", nombre: "Sumar kilos al novillo", foto: "/casos/novillo.jpg", entra: "Para el corral y la alimentación.", garantia: "Cada animal, con su caravana.", paga: "Al vender el novillo, con más kilos.", plazo: "Unos 200 días, de 360 a 500 kilos." },
  { rubro: "Agricultura", nombre: "Guardar el grano", foto: "/casos/grano.jpg", entra: "Con el grano ya embolsado.", garantia: "La bolsa, vigilada por sonda y satélite.", paga: "Al vender, cuando el precio sirve.", plazo: "De seis meses a un año." },
  { rubro: "Agricultura", nombre: "Sembrar", foto: "/casos/siembra.jpg", entra: "Antes de la siembra.", garantia: "El cultivo en pie, seguido por satélite.", paga: "Con la cosecha.", plazo: "De 180 a 270 días, hasta la cosecha." },
];

const PANTALLAS = [
  { foto: "/pantallas/inicio.jpg", que: "Lo pedís y seguís el trámite", detalle: "Cada paso de tu solicitud, a la vista." },
  { foto: "/pantallas/presta.jpg", que: "Quien presta ve tu legajo", detalle: "La cotización verificada y sellada." },
  { foto: "/pantallas/vivo.jpg", que: "Tu garantía, en vivo", detalle: "Cada animal y cada bolsa, todos los días." },
];

const CAMINO = ["Pedís el crédito desde la app", "Verificamos, cotizamos y negociamos el plazo", "Un banco o un privado pone la plata", "Recibís la plata"];

export function Credito() {
  const [elegido, setElegido] = useState(0);
  const caso = CASOS[elegido];
  const datos = [
    { rotulo: "Entra la plata", valor: caso.entra },
    { rotulo: "Tu garantía", valor: caso.garantia },
    { rotulo: "Se paga", valor: caso.paga },
    { rotulo: "Plazo", valor: caso.plazo },
  ];

  return (
    <section id="credito" className="relative scroll-mt-4 bg-[var(--bg)] text-[var(--text)]">
      <div className="mx-auto max-w-[1200px] px-4 pb-10 pt-16 sm:px-6 sm:pt-28 lg:px-10 lg:pt-36">
        <a href="#credito" aria-hidden="true" tabIndex={-1} className="mx-auto -mt-12 mb-8 flex h-6 w-10 items-center justify-center text-[var(--text-3)] sm:hidden">
          <svg viewBox="0 0 24 24" className="h-5 w-5 animate-bounce" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </a>

        <div className="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-20">
          <Reveal>
            <SectionLabel>El problema</SectionLabel>
            <p className="mt-6 text-[170px] font-bold leading-[0.74] text-[var(--green)] sm:text-[250px] lg:text-[340px]" style={{ ...titulo, letterSpacing: "-0.07em" }}>
              16
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:pb-4">
            <h2 className="text-[34px] font-bold leading-[0.98] sm:text-[52px] lg:text-[68px]" style={titulo}>
              de cada 100 productores
              <span className="text-[var(--text-3)]"> tienen crédito en un banco.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-[var(--text-2)] sm:text-[21px]">
              Quien presta <strong className="font-semibold text-[var(--text)]">no puede ver</strong> tu grano ni tus animales. Para cubrirse pide avales, antigüedad y bienes fijos. La mayoría de los productores{" "}
              <strong className="font-semibold text-[var(--text)]">no los tiene</strong>.
            </p>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-3)] sm:text-[11px]">39.000 de 250.000 explotaciones · Bichos de Campo, 14/08/2026</p>
          </Reveal>
        </div>

        <div className="mt-24 sm:mt-36 lg:mt-48">
          <Reveal>
            <SectionLabel>Qué hacemos</SectionLabel>
            <h2 className="mt-6 max-w-[18ch] text-[40px] font-bold leading-[0.95] sm:text-[64px] lg:text-[92px]" style={titulo}>
              Hacemos que te vean.
              <span className="text-[var(--text-3)]"> Todos los días.</span>
            </h2>
          </Reveal>
          <ol className="mt-12 grid gap-12 sm:mt-16 lg:grid-cols-3 lg:gap-10">
            {HACEMOS.map((h, i) => (
              <li key={h.que}>
                <Reveal delay={0.07 * i}>
                  <p className="font-mono text-[12px] text-[var(--green)]">0{i + 1}</p>
                  <p className="mt-3 text-[28px] font-bold leading-[1.02] sm:text-[34px]" style={titulo}>
                    {h.que}
                  </p>
                  <p className="mt-3 max-w-xs text-[16px] leading-relaxed text-[var(--text-2)] sm:text-[17px]">{h.detalle}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {h.con.map((c) => (
                      <li key={c} className="rounded-full border border-[var(--border)] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-2)] sm:text-[11px]">
                        {c}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-24 sm:mt-36 lg:mt-48">
          <Reveal>
            <SectionLabel>Cómo se paga</SectionLabel>
            <h2 className="mt-6 max-w-[16ch] text-[40px] font-bold leading-[0.95] sm:text-[64px] lg:text-[92px]" style={titulo}>
              Con lo que tu campo
              <span className="text-[var(--green)]"> produce.</span>
            </h2>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="-mx-5 mt-10 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:mt-14 sm:px-0 [&::-webkit-scrollbar]:hidden">
              <div
                role="tablist"
                aria-label="Para qué es el crédito"
                className="relative inline-flex snap-x gap-1 rounded-full border border-[color-mix(in_srgb,var(--text)_14%,transparent)] bg-[color-mix(in_srgb,var(--text)_6%,transparent)] p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.22),0_22px_50px_-26px_rgb(8_17_12_/_0.7)] backdrop-blur-2xl backdrop-saturate-150"
              >
                {CASOS.map((c, i) => (
                  <button
                    key={c.nombre}
                    type="button"
                    role="tab"
                    aria-selected={i === elegido}
                    onClick={(e) => { setElegido(i); e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); }}
                    className={`relative min-h-[50px] snap-center whitespace-nowrap rounded-full px-5 text-[15px] font-semibold transition-colors duration-300 active:scale-[0.97] sm:px-6 sm:text-[16px] ${i === elegido ? "text-white" : "text-[var(--text-2)] hover:text-[var(--text)]"}`}
                  >
                    {i === elegido && (
                      <motion.span
                        layoutId="caso-gota"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[linear-gradient(180deg,color-mix(in_srgb,var(--green)_86%,white),var(--green))] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.45),0_10px_26px_-10px_color-mix(in_srgb,var(--green)_80%,transparent)]"
                      />
                    )}
                    <span className="relative">{c.nombre}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16">
              <motion.figure
                key={caso.foto}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-[var(--surface-up)]"
              >
                <Image src={caso.foto} alt={caso.nombre} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
                <figcaption className="absolute bottom-4 left-4 rounded-full bg-black/55 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white backdrop-blur-md sm:text-[11px]">
                  {caso.rubro} · {caso.nombre}
                </figcaption>
              </motion.figure>

              <div>
                <motion.dl
                  key={caso.nombre}
                  role="tabpanel"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="grid gap-x-8 gap-y-7 sm:grid-cols-2"
                >
                  {datos.map((d) => (
                    <div key={d.rotulo}>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--green)] sm:text-[11px]">{d.rotulo}</dt>
                      <dd className="mt-2.5 text-[22px] font-bold leading-[1.1] sm:text-[25px]" style={{ ...titulo, letterSpacing: "-0.035em" }}>
                        {d.valor}
                      </dd>
                    </div>
                  ))}
                </motion.dl>
                <p className="mt-8 text-[14px] text-[var(--text-3)]">El plazo se acuerda con quien presta, según el ciclo de cada producción.</p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-24 sm:mt-36 lg:mt-48">
          <Reveal>
            <SectionLabel>Cómo funciona</SectionLabel>
          </Reveal>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {CAMINO.map((c, i) => (
              <li key={c}>
                <Reveal delay={0.06 * i}>
                  <p className="text-[64px] font-bold leading-[0.8] text-[var(--border)] sm:text-[84px]" style={{ ...titulo, letterSpacing: "-0.06em" }}>
                    {i + 1}
                  </p>
                  <p className="mt-4 max-w-[16ch] text-[20px] font-bold leading-[1.1] sm:text-[23px]" style={{ ...titulo, letterSpacing: "-0.03em" }}>
                    {c}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>

          <ul className="mt-14 grid gap-10 sm:mt-20 lg:grid-cols-3 lg:gap-6">
            {PANTALLAS.map((p, i) => (
              <li key={p.foto}>
                <Reveal delay={0.07 * i}>
                  <div className="overflow-hidden rounded-[20px] border border-[var(--border)] shadow-[0_30px_60px_-34px_rgb(8_17_12_/_0.55)]">
                    <Image src={p.foto} alt={p.que} width={1600} height={900} sizes="(min-width: 1024px) 380px, 100vw" className="aspect-[16/10] w-full object-cover object-left-top" />
                  </div>
                  <p className="mt-5 text-[20px] font-bold leading-tight sm:text-[22px]" style={{ ...titulo, letterSpacing: "-0.03em" }}>
                    {p.que}
                  </p>
                  <p className="mt-1.5 text-[15px] text-[var(--text-2)]">{p.detalle}</p>
                </Reveal>
              </li>
            ))}
          </ul>

          <Reveal className="mt-20 sm:mt-28">
            <p className="max-w-[14ch] text-[44px] font-bold leading-[0.92] sm:text-[72px] lg:text-[108px]" style={{ ...titulo, letterSpacing: "-0.055em" }}>
              El campo crece
              <span className="text-[var(--green)]"> sin vender lo propio.</span>
            </p>
            <a
              href="#reservar"
              onClick={() => window.dispatchEvent(new CustomEvent("rumen:interes", { detail: "credito" }))}
              className="mt-9 inline-flex min-h-[56px] items-center rounded-2xl bg-[var(--hero-cta)] px-7 text-[17px] font-semibold text-[var(--hero-cta-on)] shadow-[0_12px_30px_-14px_rgb(22_163_74_/_0.7)] transition hover:brightness-95 active:scale-[0.985]"
            >
              Quiero crédito con mi campo
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
