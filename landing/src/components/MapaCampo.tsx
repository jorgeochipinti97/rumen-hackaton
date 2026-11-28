"use client";

import { useEffect, useMemo, useRef } from "react";
import Map, { Layer, Source, type MapRef, type MapMouseEvent } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { ANIMALES, BOLSAS, BOLSA_ALERTA, VACA_ALERTA, centro, posicion } from "@/lib/campo";
import { SAN_ALFONSO } from "@/lib/san-alfonso";

export type Seleccion = { tipo: "animal"; id: string } | { tipo: "bolsa"; id: string } | null;

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

type Props = {
  alerta: boolean;
  seleccion: Seleccion;
  onSeleccion: (s: Seleccion) => void;
  /** Tiempo de la simulación en segundos, compartido con los paneles. */
  reloj: () => number;
};

function bounds(): [[number, number], [number, number]] {
  const pts = SAN_ALFONSO.potreros.flatMap((p) => p.geo.coordinates[0] as number[][]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
}

/** Lo que tapan el titular (arriba) y los vidrios o la ficha (abajo). */
function margen(el: HTMLElement, conFicha: boolean) {
  const h = el.clientHeight, w = el.clientWidth;
  const movil = w < 640;
  if (conFicha) return movil ? { top: h * 0.28, bottom: h * 0.5, left: 20, right: 20 } : { top: h * 0.45, bottom: 120, left: 40, right: Math.min(420, w * 0.3) };
  return movil ? { top: h * 0.56, bottom: h * 0.26, left: 8, right: 8 } : { top: h * 0.38, bottom: 70, left: 20, right: 20 };
}

function animalesGeo(t: number, alerta: boolean, elegido: string | null): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: ANIMALES.map((a) => ({
      type: "Feature",
      properties: { id: a.caravana, alerta: alerta && a.caravana === VACA_ALERTA, elegido: a.caravana === elegido, metano: a.metano },
      geometry: { type: "Point", coordinates: posicion(a, t, alerta) },
    })),
  };
}

export default function MapaCampo({ alerta, seleccion, onSeleccion, reloj }: Props) {
  const ref = useRef<MapRef>(null);
  const tocado = useRef(false);
  const elegido = seleccion?.tipo === "animal" ? seleccion.id : null;
  const bolsaElegida = seleccion?.tipo === "bolsa" ? seleccion.id : null;

  // Los potreros se dibujan EXACTAMENTE como en el mapa de rumen360
  // (EstablishmentMap): relleno 0.3, línea del color del potrero, nombre en
  // blanco con halo negro, límite del campo punteado en blanco.
  const potreros = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: SAN_ALFONSO.potreros.map((p) => ({ type: "Feature", properties: { nombre: p.nombre, color: p.color }, geometry: p.geo as GeoJSON.Polygon })),
    }),
    [],
  );
  const etiquetas = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: SAN_ALFONSO.potreros.map((p) => ({ type: "Feature", properties: { nombre: p.nombre }, geometry: { type: "Point", coordinates: centro(p) } })),
    }),
    [],
  );
  const bolsas = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: BOLSAS.map((b) => ({
        type: "Feature",
        properties: { id: b.id, alerta: alerta && b.id === BOLSA_ALERTA, elegida: b.id === bolsaElegida },
        geometry: { type: "LineString", coordinates: [b.desde, b.hasta] },
      })),
    }),
    [alerta, bolsaElegida],
  );

  // Animales: se mueven solos. Se actualiza la fuente 8 veces por segundo,
  // sin re-renderizar React.
  useEffect(() => {
    let id = 0;
    let ultimo = 0;
    const paso = (ms: number) => {
      id = requestAnimationFrame(paso);
      if (ms - ultimo < 120) return;
      ultimo = ms;
      const src = ref.current?.getMap().getSource("animales") as { setData?: (d: GeoJSON.FeatureCollection) => void } | undefined;
      src?.setData?.(animalesGeo(reloj(), alerta, elegido));
      // Mientras nadie toque el mapa, la cámara gira despacio alrededor del campo.
      const map = ref.current?.getMap();
      if (map && !tocado.current && !map.isMoving()) map.setBearing(map.getBearing() + 0.04);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [alerta, elegido, reloj]);

  // Al elegir algo, la cámara va hasta ahí.
  useEffect(() => {
    const map = ref.current?.getMap();
    if (!map || !seleccion) return;
    const destino =
      seleccion.tipo === "animal"
        ? posicion(ANIMALES.find((a) => a.caravana === seleccion.id)!, reloj(), alerta)
        : BOLSAS.find((b) => b.id === seleccion.id)!.sonda;
    map.easeTo({ center: destino, zoom: 16.2, pitch: 58, duration: 1400, padding: margen(map.getContainer(), true) });
  }, [seleccion, alerta, reloj]);

  function alCargar() {
    // Entrada: de arriba y lejos, a una vista inclinada del campo entero,
    // corrida hacia abajo para que no quede detrás del titular.
    const map = ref.current?.getMap();
    map?.fitBounds(bounds(), { padding: margen(map.getContainer(), false), pitch: 52, bearing: -28, duration: 4200, essential: true });
  }

  function alTocar(e: MapMouseEvent) {
    const f = e.features?.[0];
    if (!f) return onSeleccion(null);
    if (f.layer?.id === "animales-punto") onSeleccion({ tipo: "animal", id: String(f.properties?.id) });
    else if (f.layer?.id === "bolsas-linea") onSeleccion({ tipo: "bolsa", id: String(f.properties?.id) });
  }

  return (
    <Map
      ref={ref}
      mapboxAccessToken={TOKEN}
      initialViewState={{ longitude: SAN_ALFONSO.lon, latitude: SAN_ALFONSO.lat, zoom: 11, pitch: 0, bearing: 0 }}
      style={{ width: "100%", height: "100%" }}
      mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
      onLoad={alCargar}
      onClick={alTocar}
      onDragStart={() => (tocado.current = true)}
      onRotateStart={() => (tocado.current = true)}
      interactiveLayerIds={["animales-punto", "bolsas-linea"]}
      attributionControl={false}
      scrollZoom={false}
      cooperativeGestures={false}
      dragRotate
      touchPitch={false}
    >
      {SAN_ALFONSO.limite && (
        <Source id="limite" type="geojson" data={{ type: "Feature", properties: {}, geometry: SAN_ALFONSO.limite as GeoJSON.Polygon }}>
          <Layer id="limite-relleno" type="fill" paint={{ "fill-color": "#ffffff", "fill-opacity": 0.05 }} />
          <Layer id="limite-linea" type="line" paint={{ "line-color": "#ffffff", "line-width": 2, "line-dasharray": [4, 2] }} />
        </Source>
      )}
      <Source id="potreros" type="geojson" data={potreros}>
        <Layer id="potreros-relleno" type="fill" paint={{ "fill-color": ["get", "color"], "fill-opacity": 0.3 }} />
        <Layer id="potreros-linea" type="line" paint={{ "line-color": ["get", "color"], "line-width": 2 }} />
      </Source>
      <Source id="etiquetas" type="geojson" data={etiquetas}>
        <Layer
          id="potreros-nombre"
          type="symbol"
          layout={{
            "text-field": ["get", "nombre"],
            "text-size": ["interpolate", ["linear"], ["zoom"], 11, 11, 15, 18],
            "text-font": ["DIN Pro Bold", "Arial Unicode MS Bold"],
            "text-rotation-alignment": "viewport",
          }}
          paint={{ "text-color": "#ffffff", "text-halo-color": "rgba(0,0,0,0.8)", "text-halo-width": 2 }}
        />
      </Source>
      <Source id="bolsas" type="geojson" data={bolsas}>
        <Layer
          id="bolsas-linea"
          type="line"
          layout={{ "line-cap": "round" }}
          paint={{
            "line-color": ["case", ["get", "alerta"], "#fca5a5", "#f5f2eb"],
            "line-width": ["interpolate", ["exponential", 2], ["zoom"], 13, 2, 16, 12, 18, 40],
          }}
        />
      </Source>
      <Source id="animales" type="geojson" data={animalesGeo(0, alerta, elegido)}>
        <Layer
          id="animales-halo"
          type="circle"
          filter={["any", ["get", "elegido"], ["get", "alerta"]]}
          paint={{
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 12, 6, 17, 18],
            "circle-color": ["case", ["get", "alerta"], "#ef4444", "#22c55e"],
            "circle-opacity": 0.35,
          }}
        />
        <Layer
          id="animales-punto"
          type="circle"
          paint={{
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 12, 2.2, 15, 4, 17, 8],
            "circle-color": ["case", ["get", "alerta"], "#ef4444", ["get", "metano"], "#facc15", "#22c55e"],
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 12, 0.6, 17, 2],
          }}
        />
      </Source>
    </Map>
  );
}
