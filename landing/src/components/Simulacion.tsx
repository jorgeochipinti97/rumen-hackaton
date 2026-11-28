"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ANIMALES, BOLSAS, BOLSA_ALERTA, VACA_ALERTA, lecturaAnimal, lecturaBolsa } from "@/lib/campo";
import type { Seleccion } from "./Campo3D";

// three.js pesa: baja recién cuando el productor entra al campo.
const Campo3D = dynamic(() => import("./Campo3D"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center font-mono text-sm text-[var(--text-2)]">Cargando el campo…</div>,
});

const n = (v: number, d = 1) => v.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });

function Dato({ label, valor, alerta }: { label: string; valor: string; alerta?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] py-2 last:border-0">
      <dt className="text-sm text-[var(--text-2)]">{label}</dt>
      <dd className={`font-mono text-sm font-semibold tabular-nums ${alerta ? "text-[var(--red)]" : ""}`}>{valor}</dd>
    </div>
  );
}

export function Simulacion() {
  const [adentro, setAdentro] = useState(false);
  const [alerta, setAlerta] = useState(false);
  const [seleccion, setSeleccion] = useState<Seleccion>({ tipo: "animal", id: ANIMALES[1].caravana });
  const [t, setT] = useState(0);
  const inicio = useRef(0);

  useEffect(() => {
    if (!adentro) return;
    inicio.current = performance.now();
    const id = setInterval(() => setT((performance.now() - inicio.current) / 1000), 1000);
    return () => clearInterval(id);
  }, [adentro]);

  const animal = seleccion?.tipo === "animal" ? ANIMALES.find((a) => a.caravana === seleccion.id) : undefined;
  const bolsa = seleccion?.tipo === "bolsa" ? BOLSAS.find((b) => b.id === seleccion.id) : undefined;
  const bolsasOk = BOLSAS.filter((b) => lecturaBolsa(b, t, alerta).estado === "ok").length;
  const vivos = ANIMALES.filter((a) => lecturaAnimal(a, t, alerta).estado === "ok").length;

  function simularAlerta() {
    const nueva = !alerta;
    setAlerta(nueva);
    setSeleccion(nueva ? { tipo: "bolsa", id: BOLSA_ALERTA } : { tipo: "animal", id: ANIMALES[1].caravana });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[var(--border)] bg-[linear-gradient(180deg,#cfe0ea_0%,#e8efe4_60%)] sm:aspect-[16/10] dark:bg-[linear-gradient(180deg,#14303f_0%,#0f2419_70%)]">
        {adentro ? (
          <Campo3D alerta={alerta} seleccion={seleccion} onSeleccion={setSeleccion} />
        ) : (
          <button
            type="button"
            onClick={() => setAdentro(true)}
            className="group absolute inset-0 grid place-items-center p-6 text-center"
          >
            <span className="grid gap-3">
              <span className="font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">Un campo de verdad, con datos en vivo</span>
              <span className="mx-auto max-w-sm text-[var(--text-2)]">4 potreros, 42 animales con caravana, 5 medidores de metano y 4 silobolsas con sonda.</span>
              <span className="mx-auto mt-2 inline-flex min-h-11 items-center rounded-full bg-[var(--green)] px-6 font-semibold text-white transition group-active:scale-[0.98]">
                Entrar al campo
              </span>
            </span>
          </button>
        )}
        {adentro && (
          <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#0a1a12]/70 px-3 py-1 font-mono text-[11px] text-[#eef3ec]">
            Tocá una vaca o una silobolsa · arrastrá para girar
          </p>
        )}
      </div>

      <aside className="grid content-start gap-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          {animal && (() => {
            const l = lecturaAnimal(animal, t, alerta);
            return (
              <>
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-2)]">Caravana inteligente</p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold">{animal.caravana}</h3>
                <p className="text-sm text-[var(--text-2)]">
                  {animal.categoria} · {animal.raza} · {animal.kg} kg
                </p>
                <dl className="mt-3">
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
          {bolsa && (() => {
            const l = lecturaBolsa(bolsa, t, alerta);
            return (
              <>
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-2)]">Sonda de silobolsa</p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold">{bolsa.id}</h3>
                <p className="text-sm text-[var(--text-2)]">
                  {bolsa.grano} · {bolsa.toneladas} t
                </p>
                <dl className="mt-3">
                  <Dato label="Estado" valor={l.estado === "ok" ? "Sin riesgo" : "Revisar hoy"} alerta={l.estado !== "ok"} />
                  <Dato label="CO2" valor={`${n(l.co2)} %`} alerta={l.estado !== "ok"} />
                  <Dato label="Humedad" valor={`${n(l.humedad, 0)} %`} />
                  <Dato label="Temperatura" valor={`${n(l.temperatura)} °C`} />
                </dl>
              </>
            );
          })()}
          {!animal && !bolsa && <p className="text-[var(--text-2)]">Tocá una vaca o una silobolsa para ver lo que mide.</p>}
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-up)] p-5">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-2)]">Lo que ve quien presta</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold leading-snug">
            {vivos} de {ANIMALES.length} animales vivos y en el campo · {bolsasOk} de {BOLSAS.length} bolsas sin riesgo
          </p>
          <p className="mt-1 text-sm text-[var(--text-2)]">Cada lectura va firmada por el equipo. Se actualiza solo, todos los días.</p>
          {alerta && (
            <p className="mt-3 rounded-xl bg-[var(--red)]/10 p-3 text-sm text-[var(--red)]">
              Aviso por WhatsApp: «{BOLSA_ALERTA}: el CO2 subió a más de 6 %. Revisala hoy.» · «{VACA_ALERTA} está quieta hace 4 horas.»
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={simularAlerta}
          disabled={!adentro}
          className="min-h-11 rounded-full border border-[var(--border)] px-5 font-semibold transition hover:border-[var(--green)] active:scale-[0.98] disabled:opacity-50"
        >
          {alerta ? "Volver a la normalidad" : "Simular una alerta"}
        </button>
      </aside>
    </div>
  );
}
