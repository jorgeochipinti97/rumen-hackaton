"use client";
import type * as GeoJSON from "geojson";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { formaDelCampo, rodeoDe } from "@/campo-3d/armar";
import { ANIMALES, POTREROS } from "@/campo-3d/simulado";
import { SAN_ALFONSO } from "@/lib/san-alfonso";

// El Campo 3D de rumen360, tal cual (apps/web/src/app/dashboard/campo-3d): three.js no se
// puede prerenderizar, así que baja recién en el navegador.
const CampoEscena = dynamic(() => import("@/campo-3d/campo-escena"), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-[#0f1813]" />,
});

const HECTAREAS = Math.round(SAN_ALFONSO.potreros.reduce((s, p) => s + p.ha, 0));

export function CampoVivo({ deck = false }: { deck?: boolean }) {
  const [cliente] = useState(() => new QueryClient());
  const caja = useRef<HTMLElement>(null);
  const [avisoZoom, setAvisoZoom] = useState(false);

  // La rueda baja la página, no hace zoom: si no, el 3D atrapa al que quiere seguir
  // leyendo. Zoom con ctrl/⌘ + rueda o con Acercar/Alejar (como el mapa de rumen360).
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const rueda = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      e.stopPropagation(); // no llega a los controles del 3D; el navegador scrollea igual
      setAvisoZoom(true);
      clearTimeout(t);
      t = setTimeout(() => setAvisoZoom(false), 1400);
    };
    el.addEventListener("wheel", rueda, { capture: true, passive: true });
    return () => {
      el.removeEventListener("wheel", rueda, { capture: true });
      clearTimeout(t);
    };
  }, []);
  const [hoy] = useState(() => Date.now());
  const perimetro = useMemo(
    () => (SAN_ALFONSO.limite ? ({ type: "Feature", properties: {}, geometry: SAN_ALFONSO.limite } as GeoJSON.Feature) : null),
    [],
  );
  const { forma, fichas } = useMemo(() => formaDelCampo(perimetro, POTREROS), [perimetro]);
  const { rodeo, lista } = useMemo(() => rodeoDe(ANIMALES, hoy), [hoy]);

  return (
    // `transform` hace que los `fixed` de la escena queden adentro de esta sección.
    <section ref={caja} id="campo" aria-label="Campo en 3D" className={`relative isolate overflow-hidden bg-[#0f1813] [transform:translateZ(0)] ${deck ? "h-full" : "h-[88svh] min-h-[560px] sm:h-[100svh] sm:min-h-[520px]"}`}>
      <QueryClientProvider client={cliente}>
        <CampoEscena
          datos={forma}
          fichas={fichas}
          rodeo={rodeo}
          animales={lista}
          haciendaCargando={false}
          haciendaFallo={false}
          alReintentar={() => {}}
          campo={{ id: 2, nombre: SAN_ALFONSO.nombre, hectareas: HECTAREAS }}
          campos={[{ id: 2, nombre: SAN_ALFONSO.nombre }]}
          alCambiarCampo={() => {}}
          pasto={null}
        />
      </QueryClientProvider>
      {!deck && <div className="pointer-events-none absolute inset-0 z-[50] flex items-end transition-opacity duration-500 [.campo3d-raiz.con-hoja~&]:invisible [.campo3d-raiz.con-hoja~&]:opacity-0 [.campo3d-raiz.con-vista~&]:invisible [.campo3d-raiz.con-vista~&]:opacity-0 [.campo3d-raiz:not(.sin-mando)~&]:invisible [.campo3d-raiz:not(.sin-mando)~&]:opacity-0">
        <div className="relative mx-auto w-full max-w-[1200px] px-5 pb-[92px] sm:px-6 lg:px-10 lg:pb-[104px]">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/70 max-sm:hidden sm:text-[11px]">Rumen TAC · Trazabilidad apta crédito</p>
          <h1 className="mt-4 text-[32px] font-bold leading-[0.95] text-white sm:text-[64px] lg:text-[92px]" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.05em" }}>
            El crédito para crecer existe.
            <br />
            <span className="text-white/55">Casi nadie lo consigue.</span>
          </h1>
          <p className="mt-4 max-w-md text-[17px] leading-relaxed text-white/85 sm:text-[21px] lg:mt-6">Tu hacienda y tu grano, a la vista de quien presta.</p>
          <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3 lg:mt-8">
            <a
              href="#reservar"
              onClick={() => window.dispatchEvent(new CustomEvent("rumen:interes", { detail: "credito" }))}
              className="inline-flex min-h-[52px] items-center rounded-2xl bg-[#e0a84a] px-6 text-[16px] font-semibold text-[#1c1a12] transition hover:bg-[#eab55c] active:scale-[0.985]"
            >
              Quiero crédito con mi campo
            </a>
            <a href="#credito" className="inline-flex min-h-[52px] max-sm:hidden items-center rounded-2xl border border-white/30 bg-white/10 px-5 text-[16px] font-semibold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-[0.985]">
              Cómo funciona
            </a>
          </div>
        </div>
      </div>}
      {avisoZoom && (
        <p className="pointer-events-none absolute left-1/2 top-1/2 z-[70] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60 px-4 py-2 text-[14px] font-semibold text-white">
          Usá ctrl + rueda (⌘ en Mac) para acercar
        </p>
      )}
    </section>
  );
}
