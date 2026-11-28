"use client";

import { useMemo, useState } from "react";
import { REGLAS, simular, type Entrada } from "@/lib/credito";

const display = { fontFamily: "var(--font-display)", letterSpacing: "-0.03em" } as const;
const n = (x: number) => Math.round(x).toLocaleString("es-AR");
const millones = (pesos: number) => `$${(pesos / 1e6).toLocaleString("es-AR", { maximumFractionDigits: 1 })} M`;
const pct = (x: number) => `${x > 0 ? "+" : ""}${Math.round(x * 100)} %`;

// El caso de arranque: La Cara Negra (1.340 madres, leído de Rumen el 28/11) con el piso de destete.
const INICIAL: Entrada = { madres: 1340, destete: 78, pesoDestete: 170, costoPorMadre: 80 };

const CAMPOS: { clave: keyof Entrada; rotulo: string; unidad: string; min: number; max: number; paso: number }[] = [
  { clave: "madres", rotulo: "Madres que tiene hoy", unidad: "madres", min: 100, max: 3000, paso: 10 },
  { clave: "destete", rotulo: "Destete", unidad: "%", min: 55, max: 95, paso: 1 },
  { clave: "pesoDestete", rotulo: "Peso del ternero al destete", unidad: "kg", min: 140, max: 220, paso: 5 },
  { clave: "costoPorMadre", rotulo: "Costo por madre y por año", unidad: "kg de novillo", min: 40, max: 140, paso: 5 },
];

export function Simulador() {
  const [e, setE] = useState<Entrada>(INICIAL);
  const s = useMemo(() => simular(e), [e]);
  const tope = Math.max(...s.anios.flatMap((a) => [a.quedaCon, a.quedaSin]), 1);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-10">
      <section aria-label="Datos del campo" className="grid gap-5 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 lg:sticky lg:top-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-3)]">El campo</p>
        {CAMPOS.map((c) => (
          <label key={c.clave} className="grid gap-2">
            <span className="flex items-baseline justify-between gap-3 text-[15px] font-semibold">
              {c.rotulo}
              <span className="font-mono text-[15px] tabular-nums text-[var(--text-4)]">
                {n(e[c.clave])} <span className="text-[12px] font-normal text-[var(--text-3)]">{c.unidad}</span>
              </span>
            </span>
            <input
              type="range"
              min={c.min}
              max={c.max}
              step={c.paso}
              value={e[c.clave]}
              onChange={(ev) => setE((antes) => ({ ...antes, [c.clave]: Number(ev.target.value) }))}
              className="h-11 w-full cursor-pointer accent-[var(--green)]"
            />
          </label>
        ))}
        <button
          type="button"
          onClick={() => setE(INICIAL)}
          className="min-h-11 justify-self-start rounded-[var(--radius-control)] border border-[var(--border)] px-4 text-[14px] font-semibold text-[var(--text-2)] transition hover:border-[var(--text-3)]"
        >
          Volver al ejemplo
        </button>
      </section>

      <div className="grid gap-6">
        {!s.accede && (
          <p role="status" className="rounded-[var(--radius-card)] border border-[var(--amber)] bg-[color-mix(in_srgb,var(--amber)_12%,var(--bg))] p-4 text-[15px] font-semibold">
            Con {e.destete} % de destete no llega al piso del {REGLAS.desteteMinimo} % para acceder al crédito. La cuenta de abajo es lo que pasaría si llegara.
          </p>
        )}

        <section aria-label="Cotización" className={`rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 transition-opacity sm:p-7 ${s.accede ? "" : "opacity-60"}`}>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-3)]">Cotización posible</p>
          <p className="mt-3 text-[2.2rem] font-bold leading-none tabular-nums sm:text-[2.8rem]" style={display}>
            {millones(s.pesos)}
          </p>
          <p className="mt-2 text-[15px] text-[var(--text-2)]">{n(s.kilos)} kilos de novillo, a devolver en cinco años.</p>

          <dl className="mt-5 grid gap-3 border-t border-[var(--border)] pt-5 text-[15px] sm:grid-cols-2">
            <Dato rotulo="Compra" valor={`${n(s.vacas)} vacas preñadas`} pie={millones(s.pesosHacienda)} />
            <Dato rotulo="Equipo de Rumen TAC" valor={`${n(s.vacas)} caravanas y 1 antena`} pie={millones(s.pesosKit)} />
            <Dato rotulo="Cuota, meses 1 a 6" valor={`${n(s.cuotaGracia)} kg por mes`} pie={millones(s.cuotaGracia * REGLAS.novillo)} />
            <Dato rotulo="Cuota, meses 7 a 60" valor={`${n(s.cuotaPlena)} kg por mes`} pie={millones(s.cuotaPlena * REGLAS.novillo)} />
          </dl>

          <div className="mt-5 border-t border-[var(--border)] pt-5">
            <p className="text-[15px] font-semibold">Por qué el banco prestaría eso</p>
            <ol className="mt-3 grid gap-2.5 text-[15px] text-[var(--text-2)]">
              <Paso n="1">
                Financia hacienda hasta el <b>30 % de las madres</b> que el productor ya tiene: {n(s.cabezasFinanciables)} cabezas.
              </Paso>
              <Paso n="2">
                Valúa cada una en <b>450 kilos de novillo</b>, con el novillo a ${n(REGLAS.novillo)} el kilo: {millones(s.montoHacienda)}
                {s.topeado ? ", que es el tope de la línea por empresa." : "."}
              </Paso>
              <Paso n="3">
                Con esa plata, a {millones(REGLAS.vacaPrenada)} la vaca preñada, compra <b>{n(s.vacas)} vacas</b>.
              </Paso>
              <Paso n="4">
                Se suma el equipo para medir la garantía: una caravana por animal comprado y la antena, {millones(s.pesosKit)}.
              </Paso>
              <Paso n="5">
                La cuota queda fija en kilos de novillo: seis meses de gracia y 54 cuotas, en la misma proporción del ejemplo oficial del banco.
              </Paso>
            </ol>
          </div>
        </section>

        <section aria-label="Año por año" className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-3)]">Año por año</p>
            <p className="flex gap-4 text-[13px] text-[var(--text-2)]">
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[var(--green)]" />Con crédito</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[var(--text-dim)]" />Sin crédito</span>
            </p>
          </div>

          <ol className="mt-4 grid gap-4">
            {s.anios.map((a) => (
              <li key={a.anio} className="grid grid-cols-[3.4rem_1fr] items-center gap-3">
                <span className="text-[14px] font-semibold text-[var(--text-2)]">{a.anio === REGLAS.anios ? `Año ${a.anio}+` : `Año ${a.anio}`}</span>
                <div className="grid gap-1.5">
                  <Barra ancho={a.quedaCon / tope} color="var(--green)" madres={a.madresCon} queda={a.quedaCon} fuerte />
                  <Barra ancho={a.quedaSin / tope} color="var(--text-dim)" madres={a.madresSin} queda={a.quedaSin} />
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[13px] text-[var(--text-3)]">Cada barra es lo que le queda en el año, en kilos de novillo, después de costos y de la cuota.</p>
        </section>

        <section aria-label="Resumen" className="grid gap-3 sm:grid-cols-3">
          <Resumen rotulo="Mientras paga" valor={pct(s.mientrasPaga)} pie="le queda por año, años 2 a 5" />
          <Resumen rotulo="Cuando termina" valor={pct(s.despues)} pie={`con ${n(s.vacas)} madres y ${n(s.ternerosMas)} terneros más por año`} bueno />
          <Resumen rotulo="Lo recupera en" valor={s.recupera > 0 ? `${s.recupera.toLocaleString("es-AR", { maximumFractionDigits: 1 })} años` : "No resigna"} pie="después de terminar de pagar" />
        </section>

        <section aria-label="De dónde salen los datos" className="rounded-[var(--radius-card)] border border-[var(--border)] p-5 text-[14px] leading-relaxed text-[var(--text-2)] sm:p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-3)]">De dónde salen los datos</p>
          <ul className="mt-3 grid gap-2">
            <li>
              <b>Reglas del crédito:</b> línea «Créditos en Valor Producto, sector ganadero» del BICE (Banco de Inversión y Comercio Exterior):{" "}
              <Fuente href="https://entrerios.gov.ar/desarrolloemprendedor/public/pdf/ganadero.pdf">folleto oficial con el ejemplo de cuotas</Fuente> y{" "}
              <Fuente href="https://www.lanacion.com.ar/economia/campo/novedoso-prestamo-lanzaron-un-credito-a-devolver-en-kilos-de-carne-nid21072025/">La Nación, 21/07/2025</Fuente>.
            </li>
            <li>
              <b>Novillo a ${n(REGLAS.novillo)} el kilo:</b> Mercado Agroganadero de Cañuelas,{" "}
              <Fuente href="https://ruralnet.com.ar/mercado-ganadero-27-noviembre-2026-precios/">rueda del 27/11/2026</Fuente>.
            </li>
            <li>
              <b>Vaca preñada a {millones(REGLAS.vacaPrenada)}:</b> Remate Especial de Pampa Húmeda,{" "}
              <Fuente href="https://infosudoeste.com.ar/2026/11/27/pampa-humeda-cerro-con-un-especial-el-ano/">25/11/2026</Fuente>.
            </li>
            <li>
              <b>Las {n(INICIAL.madres)} madres del ejemplo:</b> La Cara Negra, cargadas en Rumen360 al 28/11/2026.
            </li>
            <li>
              <b>Caravana a USD {REGLAS.caravanaUsd} y antena a USD {REGLAS.antenaUsd}:</b> precio objetivo de Rumen TAC, con el dólar a ${n(REGLAS.dolar)}.
            </li>
          </ul>
          <p className="mt-4 text-[13px] text-[var(--text-3)]">
            Es un ejemplo, no una oferta de crédito: el banco publica vaquillonas y acá se usan vacas preñadas. Supone una hectárea por madre, cada kilo de ternero a
            1,2 de novillo, precios quietos y ningún año malo.
          </p>
        </section>
      </div>
    </div>
  );
}

function Paso({ n: numero, children }: { n: string; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[1.6rem_1fr] gap-2">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--green-dim)] font-mono text-[12px] font-semibold text-[var(--text-4)]">{numero}</span>
      <span>{children}</span>
    </li>
  );
}

function Fuente({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-[var(--text-4)] underline underline-offset-4">
      {children}
    </a>
  );
}

function Dato({ rotulo, valor, pie }: { rotulo: string; valor: string; pie: string }) {
  return (
    <div>
      <dt className="text-[13px] text-[var(--text-3)]">{rotulo}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums">
        {valor} <span className="font-normal text-[var(--text-3)]">· {pie}</span>
      </dd>
    </div>
  );
}

function Barra({ ancho, color, madres, queda, fuerte = false }: { ancho: number; color: string; madres: number; queda: number; fuerte?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-5 flex-1 overflow-hidden rounded-full bg-[var(--surface-up)]">
        <div
          className="h-full rounded-full transition-[width] duration-300 ease-[var(--ease-rumen)] motion-reduce:transition-none"
          style={{ width: `${Math.max(0, Math.min(1, ancho)) * 100}%`, background: color }}
        />
      </div>
      <span className={`w-[9.5rem] shrink-0 text-right font-mono text-[12px] tabular-nums sm:w-[11.5rem] sm:text-[13px] ${fuerte ? "font-semibold text-[var(--text)]" : "text-[var(--text-3)]"} ${queda < 0 ? "text-[var(--red)]" : ""}`}>
        {n(madres)} madres · {n(queda)} kg
      </span>
    </div>
  );
}

function Resumen({ rotulo, valor, pie, bueno = false }: { rotulo: string; valor: string; pie: string; bueno?: boolean }) {
  return (
    <div className={`rounded-[var(--radius-card)] border p-4 ${bueno ? "border-[var(--green)] bg-[var(--green-dim)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
      <p className="text-[13px] text-[var(--text-3)]">{rotulo}</p>
      <p className="mt-1 text-[1.6rem] font-bold leading-none tabular-nums" style={display}>{valor}</p>
      <p className="mt-1.5 text-[13px] text-[var(--text-2)]">{pie}</p>
    </div>
  );
}
