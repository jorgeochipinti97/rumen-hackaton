"use client";

import { useMemo, useState } from "react";
import { REGLAS, simular, type Entrada } from "@/lib/credito";

const display = { fontFamily: "var(--font-display)", letterSpacing: "-0.03em" } as const;
const n = (x: number) => Math.round(x).toLocaleString("es-AR");
const millones = (pesos: number) => `$${(pesos / 1e6).toLocaleString("es-AR", { maximumFractionDigits: 1 })} M`;
const pct = (x: number) => `${x > 0 ? "+" : ""}${Math.round(x * 100)} %`;

// El caso de arranque: La Cara Negra (1.340 madres, leído de Rumen el 28/11) con el piso de destete.
const INICIAL: Entrada = { madres: 1340, destete: 78 };

/** Todo en una vista: a la izquierda la plata y las dos perillas, a la derecha el campo año por año. */
export function Simulador() {
  const [e, setE] = useState<Entrada>(INICIAL);
  const s = useMemo(() => simular(e), [e]);
  const tope = Math.max(...s.anios.map((a) => Math.max(a.quedaCon, a.quedaSin)), 1);

  return (
    <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <div className="grid content-start gap-3">
        <div className={`grid gap-3 transition-opacity ${s.accede ? "" : "opacity-50"}`}>
          <Paso rotulo="El banco le presta" valor={millones(s.pesos)} pie="en kilos de novillo, a 5 años" />
          <Paso rotulo="Compra" valor={`${n(s.vacas)} vacas`} pie="preñadas, cada una con su caravana" />
          <Paso rotulo="Paga por mes" valor={millones(s.cuotaPlena * REGLAS.novillo)} pie={`${n(s.cuotaPlena)} kilos de novillo`} />
        </div>
        <div className="grid gap-2 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <Perilla rotulo="Madres hoy" valor={n(e.madres)} min={100} max={3000} paso={10} actual={e.madres} cambiar={(madres) => setE((x) => ({ ...x, madres }))} />
          <Perilla rotulo="Destete" valor={`${e.destete} %`} min={60} max={95} paso={1} actual={e.destete} cambiar={(destete) => setE((x) => ({ ...x, destete }))} />
        </div>
      </div>

      <div className="grid min-h-0 gap-3 lg:grid-rows-[minmax(0,1fr)_auto]">
        <section aria-label="Año por año" className="flex min-h-[20rem] flex-col rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 lg:min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[19px] font-bold leading-tight" style={display}>Lo que le queda cada año</p>
            <p className="flex gap-4 text-[13px] text-[var(--text-2)]">
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[var(--green)]" />Con crédito</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[var(--text-dim)]" />Sin crédito</span>
            </p>
          </div>

          {s.accede ? (
            <ol className="mt-3 grid min-h-0 flex-1 grid-cols-7 gap-1.5 sm:gap-4">
              {s.anios.map((a) => (
                <li key={a.anio} className="flex min-h-0 flex-col items-center gap-1.5">
                  <span className="font-mono text-[12px] font-semibold tabular-nums sm:text-[14px]">{n(a.quedaCon / 1000)}</span>
                  <div className="flex min-h-0 w-full flex-1 items-end justify-center gap-1 sm:gap-1.5">
                    <Barra alto={a.quedaCon / tope} color="var(--green)" />
                    <Barra alto={a.quedaSin / tope} color="var(--text-dim)" />
                  </div>
                  <span className="text-[12px] font-semibold text-[var(--text-2)] sm:text-[14px]">
                    {a.anio === 0 ? "Hoy" : a.anio === REGLAS.anios ? `Año ${a.anio}+` : `Año ${a.anio}`}
                  </span>
                  <span className={`rounded-full px-2 text-[11px] font-semibold ${a.anio >= 1 && a.anio <= 5 ? "bg-[var(--surface-up)] text-[var(--text-3)]" : "text-transparent"}`}>paga</span>
                </li>
              ))}
            </ol>
          ) : (
            <p role="status" className="m-auto max-w-sm text-center text-[17px] font-semibold text-[var(--amber)]">
              Con {e.destete} % de destete no llega al piso del {REGLAS.desteteMinimo} % para acceder al crédito.
            </p>
          )}
          <p className="mt-1 text-[12px] text-[var(--text-3)]">Miles de kilos de novillo por año, después de gastos y de la cuota. Campo propio.</p>
        </section>

        <div className={`grid gap-3 transition-opacity sm:grid-cols-3 ${s.accede ? "" : "opacity-50"}`}>
          <Resultado rotulo="Madres" valor={`${n(e.madres)} → ${n(e.madres + s.vacas)}`} pie={`${n(s.ternerosMas)} terneros más por año`} />
          <Resultado rotulo="Mientras paga" valor={pct(s.mientrasPaga)} pie="le queda por año" />
          <Resultado rotulo="Cuando termina" valor={pct(s.despues)} pie="le queda por año, para siempre" bueno />
        </div>
      </div>
    </div>
  );
}

/** Una línea al pie con las fuentes, para que entre en la misma vista. */
export function FuentesSimulador() {
  return (
    <p className="text-[12px] leading-snug text-[var(--text-3)]">
      Ejemplo, no una oferta de crédito. Reglas del crédito: línea en kilos de novillo del BICE (
      <Fuente href="https://entrerios.gov.ar/desarrolloemprendedor/public/pdf/ganadero.pdf">folleto oficial</Fuente>): hasta el 30 % de las madres a 450 kilos cada
      una, 5 años con 6 meses de gracia; acá con vacas preñadas en vez de vaquillonas. Novillo ${n(REGLAS.novillo)} el kilo (
      <Fuente href="https://ruralnet.com.ar/mercado-ganadero-27-noviembre-2026-precios/">Cañuelas, 27/11</Fuente>). Vaca preñada {millones(REGLAS.vacaPrenada)} (
      <Fuente href="https://infosudoeste.com.ar/2026/11/27/pampa-humeda-cerro-con-un-especial-el-ano/">Pampa Húmeda, 25/11</Fuente>). Cada madre deja 122 kilos por
      año con 78 % de destete (
      <Fuente href="https://bichosdecampo.com/cambio-de-tendencia-un-informe-oficial-advierte-sobre-la-caida-de-la-rentabilidad-en-los-diferentes-eslabones-ganaderos-con-cierto-alivio-para-los-frigorificos/">
        modelo oficial de cría
      </Fuente>
      ). Madres del ejemplo: La Cara Negra, en Rumen360 al 28/11. Caravana USD {REGLAS.caravanaUsd}.
    </p>
  );
}

function Paso({ rotulo, valor, pie }: { rotulo: string; valor: string; pie: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
      <p className="text-[13px] font-semibold text-[var(--text-3)]">{rotulo}</p>
      <p className="mt-1 text-[32px] font-bold leading-none tabular-nums" style={display}>{valor}</p>
      <p className="mt-1 text-[12px] text-[var(--text-2)]">{pie}</p>
    </div>
  );
}

function Barra({ alto, color }: { alto: number; color: string }) {
  return (
    <div
      className="w-4 rounded-t-md transition-[height] duration-300 ease-[var(--ease-rumen)] motion-reduce:transition-none sm:w-9"
      style={{ height: `${Math.max(0.01, Math.min(1, alto)) * 100}%`, background: color }}
    />
  );
}

function Resultado({ rotulo, valor, pie, bueno = false }: { rotulo: string; valor: string; pie: string; bueno?: boolean }) {
  return (
    <div className={`rounded-[var(--radius-card)] border px-4 py-3 ${bueno ? "border-[var(--green)] bg-[var(--green-dim)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
      <p className="text-[13px] font-semibold text-[var(--text-3)]">{rotulo}</p>
      <p className="mt-1 text-[28px] font-bold leading-none tabular-nums" style={display}>{valor}</p>
      <p className="mt-1 text-[12px] text-[var(--text-2)]">{pie}</p>
    </div>
  );
}

function Perilla({ rotulo, valor, min, max, paso, actual, cambiar }: { rotulo: string; valor: string; min: number; max: number; paso: number; actual: number; cambiar: (v: number) => void }) {
  return (
    <label className="grid">
      <span className="flex items-baseline justify-between gap-3 text-[14px] font-semibold">
        {rotulo}
        <span className="font-mono tabular-nums text-[var(--text-4)]">{valor}</span>
      </span>
      <input type="range" min={min} max={max} step={paso} value={actual} onChange={(ev) => cambiar(Number(ev.target.value))} className="h-11 w-full cursor-pointer accent-[var(--green)]" />
    </label>
  );
}

function Fuente({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-[var(--text-2)] underline underline-offset-2">
      {children}
    </a>
  );
}
