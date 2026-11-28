"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import type { Seleccion } from "@/components/MapaCampo";
import { ANIMALES, BOLSAS, BOLSA_ALERTA, HECTAREAS, VACA_ALERTA, lecturaAnimal, lecturaBolsa } from "@/lib/campo";
import { SAN_ALFONSO } from "@/lib/san-alfonso";

// Mapbox toca `window` al importarse: sin ssr:false rompe el prerender (igual que en rumen360).
const MapaCampo = dynamic(() => import("@/components/MapaCampo"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[var(--ink)]" />,
});

const n = (v: number, d = 1) => v.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });

// Vidrio oscuro: el fondo es satélite, siempre oscuro y movido.
const vidrio: React.CSSProperties = {
  background: "linear-gradient(180deg, rgb(8 17 12 / 0.72), rgb(8 17 12 / 0.6))",
  backdropFilter: "blur(14px) saturate(160%)",
  WebkitBackdropFilter: "blur(14px) saturate(160%)",
  boxShadow: "inset 0 1px 0 0 rgb(255 255 255 / 0.08), 0 12px 30px -18px rgb(0 0 0 / 0.6)",
};

function Dato({ label, valor, alerta }: { label: string; valor: string; alerta?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/10 py-1.5 last:border-0">
      <dt className="text-[13px] text-white/60">{label}</dt>
      <dd className={`font-mono text-[13px] font-semibold tabular-nums ${alerta ? "text-red-300" : "text-white"}`}>{valor}</dd>
    </div>
  );
}

/** Las lecturas que van entrando, como la actividad en vivo del home de rumen360. */
function feed(t: number, alerta: boolean) {
  const tick = Math.floor(t / 2.5);
  const filas: { texto: string; alerta?: boolean }[] = [];
  if (alerta) {
    filas.push({ texto: `${BOLSA_ALERTA} · CO2 ${n(lecturaBolsa(BOLSAS[2], t, true).co2)} % · revisala hoy`, alerta: true });
    filas.push({ texto: `${VACA_ALERTA} · quieta hace 4 h · 40,6 °C`, alerta: true });
  }
  for (let i = 0; filas.length < 3; i++) {
    const k = tick - i;
    if (k % 4 === 3) {
      const b = BOLSAS[((k % BOLSAS.length) + BOLSAS.length) % BOLSAS.length];
      const l = lecturaBolsa(b, t, alerta);
      filas.push({ texto: `${b.id} · CO2 ${n(l.co2)} % · humedad ${n(l.humedad, 0)} %` });
    } else {
      const a = ANIMALES[(((k * 7) % ANIMALES.length) + ANIMALES.length) % ANIMALES.length];
      const l = lecturaAnimal(a, t, alerta);
      filas.push({ texto: a.metano ? `${a.caravana} · metano ${l.metanoG} g/día` : `${a.caravana} · ${n(l.temperatura)} °C · ${l.pasosHora} pasos/h` });
    }
  }
  return { tick, filas };
}

export function HeroCampo() {
  const [alerta, setAlerta] = useState(false);
  const [seleccion, setSeleccion] = useState<Seleccion>(null);
  const [t, setT] = useState(0);
  const inicio = useRef(0);

  useEffect(() => {
    inicio.current = performance.now();
    const id = setInterval(() => setT((performance.now() - inicio.current) / 1000), 1000);
    return () => clearInterval(id);
  }, []);
  const reloj = useCallback(() => (performance.now() - inicio.current) / 1000, []);

  const animal = seleccion?.tipo === "animal" ? ANIMALES.find((a) => a.caravana === seleccion.id) : undefined;
  const bolsa = seleccion?.tipo === "bolsa" ? BOLSAS.find((b) => b.id === seleccion.id) : undefined;
  const vivos = ANIMALES.length - (alerta ? 1 : 0);
  const bolsasOk = BOLSAS.length - (alerta ? 1 : 0);
  const { tick, filas } = feed(t, alerta);

  function simularAlerta() {
    const nueva = !alerta;
    setAlerta(nueva);
    setSeleccion(nueva ? { tipo: "bolsa", id: BOLSA_ALERTA } : null);
  }

  return (
    <section className="relative isolate h-[calc(100svh_+_1.5rem)] min-h-[640px] overflow-hidden bg-[var(--ink)] sm:h-[calc(100svh_+_2rem)] lg:h-[calc(100svh_+_2.5rem)]">
      <div className="absolute inset-0">
        <MapaCampo alerta={alerta} seleccion={seleccion} onSeleccion={setSeleccion} reloj={reloj} />
      </div>
      {/* Velo arriba para que el titular se lea sobre el satélite; abajo, para los vidrios. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[55%]" style={{ backgroundImage: "linear-gradient(to bottom, rgb(8 17 12 / 0.88) 0%, rgb(8 17 12 / 0.55) 45%, transparent 100%)" }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%]" style={{ backgroundImage: "linear-gradient(to top, rgb(8 17 12 / 0.75) 0%, transparent 100%)" }} />

      <div className="pointer-events-none relative mx-auto flex h-full max-w-[1400px] flex-col items-center px-4 pb-14 pt-[13svh] text-center sm:px-6 sm:pb-16 lg:px-10 lg:pt-[12vh]">
        <p className="rise-in font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-white/70 sm:text-[11px]">
          Rumen TAC · trazabilidad apta crédito
        </p>
        <h1
          className="lift-in mt-4 text-[clamp(1.6rem,9vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.028em] text-white sm:leading-[0.96] sm:tracking-[-0.036em] lg:font-semibold lg:text-[max(3rem,min(5.4vw,9vh,5rem))] lg:leading-[0.92] lg:tracking-[-0.045em]"
          style={{ fontFamily: "var(--font-display)", textShadow: "0 2px 24px rgb(0 0 0 / 0.35)" }}
        >
          Tu hacienda vale.
          <br />
          Que el banco lo vea.
        </h1>
        <p
          className={`rise-in mt-5 max-w-[22rem] text-balance text-[15px] font-medium leading-snug text-white/80 sm:max-w-[34rem] sm:text-[17px] ${seleccion ? "max-sm:hidden" : ""}`}
          style={{ animationDelay: "90ms" }}
        >
          Esto es un campo real con los equipos puestos. Cada punto es un animal con caravana: tocalo y mirá lo que ve quien presta.
        </p>
        <div className={`rise-in pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3 ${seleccion ? "max-sm:hidden" : ""}`} style={{ animationDelay: "180ms" }}>
          <a
            href="#reservar"
            className="group flex min-h-[52px] items-center gap-2 rounded-xl bg-[var(--hero-cta)] px-7 text-[15px] font-semibold text-[var(--hero-cta-on)] transition-colors hover:brightness-95 active:scale-[0.985]"
          >
            Reservar mi kit
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <button
            type="button"
            onClick={simularAlerta}
            className="flex min-h-[52px] items-center rounded-xl px-5 text-[15px] font-semibold text-white transition active:scale-[0.985]"
            style={vidrio}
          >
            {alerta ? "Volver a la normalidad" : "Simular una alerta"}
          </button>
        </div>

        {/* Abajo: el campo en números y lo último que entró. */}
        <div className="mt-auto flex w-full flex-col items-center gap-2.5 lg:flex-row lg:items-end lg:justify-between">
          <dl className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full px-4 py-2 text-white sm:gap-x-5 sm:px-5 sm:py-2.5" style={vidrio}>
            {[
              [SAN_ALFONSO.nombre, "La Cara Negra"],
              [String(SAN_ALFONSO.potreros.length), "potreros"],
              [String(HECTAREAS), "ha"],
              [`${vivos}/${ANIMALES.length}`, "vivos y en el campo"],
              [`${bolsasOk}/${BOLSAS.length}`, "bolsas sin riesgo"],
            ].map(([v, e], i) => (
              // En el teléfono quedan sólo el campo y los dos estados: el resto tapaba el mapa.
              <div key={e} className={`flex items-baseline gap-1.5 ${i === 1 || i === 2 ? "max-sm:hidden" : ""}`}>
                <dd className="text-[15px] font-bold tabular-nums" style={{ fontFamily: "var(--font-display)" }}>
                  {v}
                </dd>
                <dt className={`font-mono text-[9px] uppercase tracking-[0.14em] text-white/60 ${i === 0 ? "max-sm:hidden" : ""}`}>{i === 3 ? <><span className="sm:hidden">vivos</span><span className="max-sm:hidden">{e}</span></> : i === 4 ? <><span className="sm:hidden">bolsas ok</span><span className="max-sm:hidden">{e}</span></> : e}</dt>
              </div>
            ))}
          </dl>
          <ul aria-live="off" className="pointer-events-auto flex h-[4.6rem] max-sm:h-[3.4rem] max-sm:[&>li:nth-child(3)]:hidden w-full max-w-[22rem] flex-col justify-center gap-1 rounded-[1rem] px-4 text-left text-[12px] text-white/75" style={vidrio}>
            {filas.map((f, i) => (
              <li key={`${tick}-${i}-${f.texto}`} className="flex h-5 items-center gap-2 overflow-hidden whitespace-nowrap" style={{ animation: "fade-in .4s ease-out both" }}>
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${f.alerta ? "bg-red-400" : "bg-[var(--green)]"} ${i === 0 ? "animate-pulse" : "opacity-50"}`} />
                <span className={`min-w-0 truncate font-mono ${f.alerta ? "text-red-300" : ""}`}>{f.texto}</span>
                <span className="ml-auto shrink-0 text-white/45">{i === 0 ? "recién" : `hace ${i * 3} s`}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Ficha de lo que se tocó. Escritorio: a la derecha. Teléfono: hoja abajo. */}
      {(animal || bolsa) && (
        <aside className="absolute inset-x-3 bottom-14 z-10 rounded-2xl p-4 text-white sm:inset-x-auto sm:right-6 sm:top-[22vh] sm:bottom-auto sm:w-[19rem] lg:right-10" style={vidrio}>
          <button type="button" aria-label="Cerrar" onClick={() => setSeleccion(null)} className="absolute right-2 top-2 grid h-11 w-11 place-items-center text-white/60 hover:text-white">
            <X className="h-4 w-4" />
          </button>
          {animal &&
            (() => {
              const l = lecturaAnimal(animal, t, alerta);
              return (
                <>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">{animal.metano ? "Caravana + medidor de metano" : "Caravana inteligente"}</p>
                  <h3 className="mt-1 text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                    {animal.caravana}
                  </h3>
                  <p className="text-[13px] text-white/60">
                    {animal.categoria} · {animal.raza} · {animal.kg} kg · potrero {animal.potrero}
                  </p>
                  <dl className="mt-2">
                    <Dato label="Estado" valor={l.estado === "ok" ? "Viva y en el campo" : "Quieta hace 4 h"} alerta={l.estado !== "ok"} />
                    <Dato label="Temperatura" valor={`${n(l.temperatura)} °C`} alerta={l.temperatura > 40} />
                    <Dato label="Pasos por hora" valor={String(l.pasosHora)} alerta={l.pasosHora === 0} />
                    <Dato label="Posición" valor={`${n(l.lat, 4)}, ${n(l.lon, 4)}`} />
                    {l.metanoG !== null && <Dato label="Metano por día" valor={`${l.metanoG} g`} />}
                    {l.eructosHora !== null && <Dato label="Eructos por hora" valor={String(l.eructosHora)} />}
                  </dl>
                </>
              );
            })()}
          {bolsa &&
            (() => {
              const l = lecturaBolsa(bolsa, t, alerta);
              return (
                <>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">Sonda de silobolsa</p>
                  <h3 className="mt-1 text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                    {bolsa.id}
                  </h3>
                  <p className="text-[13px] text-white/60">
                    {bolsa.grano} · {bolsa.toneladas} t · potrero 14
                  </p>
                  <dl className="mt-2">
                    <Dato label="Estado" valor={l.estado === "ok" ? "Sin riesgo" : "Revisar hoy"} alerta={l.estado !== "ok"} />
                    <Dato label="CO2" valor={`${n(l.co2)} %`} alerta={l.estado !== "ok"} />
                    <Dato label="Humedad" valor={`${n(l.humedad, 0)} %`} />
                    <Dato label="Temperatura" valor={`${n(l.temperatura)} °C`} />
                  </dl>
                </>
              );
            })()}
          <p className="mt-3 border-t border-white/10 pt-3 text-[12px] leading-snug text-white/65">
            <span className="font-semibold text-white">Lo que ve quien presta:</span> lectura firmada por el equipo, hace {Math.max(1, Math.round(t % 9))} s.
          </p>
        </aside>
      )}
    </section>
  );
}
