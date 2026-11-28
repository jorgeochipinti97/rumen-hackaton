"use client";
import type * as GeoJSON from "geojson";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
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
  const [hoy] = useState(() => Date.now());
  const perimetro = useMemo(
    () => (SAN_ALFONSO.limite ? ({ type: "Feature", properties: {}, geometry: SAN_ALFONSO.limite } as GeoJSON.Feature) : null),
    [],
  );
  const { forma, fichas } = useMemo(() => formaDelCampo(perimetro, POTREROS), [perimetro]);
  const { rodeo, lista } = useMemo(() => rodeoDe(ANIMALES, hoy), [hoy]);

  return (
    // `transform` hace que los `fixed` de la escena queden adentro de esta sección.
    <section id="campo" aria-label="Campo en 3D" className="relative isolate h-[100svh] min-h-[600px] overflow-hidden bg-[#0f1813] [transform:translateZ(0)]">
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
      {/* El 3D se queda con el dedo (mueve la cámara): éste es el camino para seguir bajando. */}
      <a
        href="#equipos"
        className="absolute bottom-[calc(env(safe-area-inset-bottom)+4.25rem)] left-1/2 z-[60] -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--hero-cta)] px-5 py-3 text-[14px] font-semibold text-[var(--hero-cta-on)] shadow-lg transition active:scale-[0.98] max-[720px]:bottom-[calc(env(safe-area-inset-bottom)+15.5rem)]"
      >
        Ver los equipos que miden esto ↓
      </a>
    </section>
  );
}
