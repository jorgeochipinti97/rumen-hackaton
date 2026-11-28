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

export function CampoVivo() {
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
    <section ref={caja} id="campo" aria-label="Campo en 3D" className="relative isolate h-[88svh] min-h-[560px] sm:h-[100svh] sm:min-h-[520px] overflow-hidden bg-[#0f1813] [transform:translateZ(0)]">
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
      {avisoZoom && (
        <p className="pointer-events-none absolute left-1/2 top-1/2 z-[70] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60 px-4 py-2 text-[14px] font-semibold text-white">
          Usá ctrl + rueda (⌘ en Mac) para acercar
        </p>
      )}
    </section>
  );
}
