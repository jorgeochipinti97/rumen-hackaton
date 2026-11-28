"use client";
import { useEffect, useRef } from "react";
import type { Map as LMap, LayerGroup } from "leaflet";
import type { Animal } from "@/lib/api";

const color = (a: Animal) => (a.estado === "fiebre" || a.temp_c >= 39.5 ? "#ff6b5e" : a.estado === "en movimiento" ? "#f2b84b" : "#4ee3a2");

/** Las caravanas sobre la imagen satelital del campo. */
export default function Mapa({ animales }: { animales: Animal[] }) {
  const caja = useRef<HTMLDivElement>(null);
  const mapa = useRef<LMap | null>(null);
  const capa = useRef<LayerGroup | null>(null);

  useEffect(() => {
    let vivo = true;
    import("leaflet").then((L) => {
      if (!vivo || !caja.current || mapa.current) return;
      mapa.current = L.map(caja.current, { zoomControl: false, attributionControl: true });
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, attribution: "Imágenes © Esri" }).addTo(mapa.current);
      capa.current = L.layerGroup().addTo(mapa.current);
    });
    return () => { vivo = false; mapa.current?.remove(); mapa.current = null; };
  }, []);

  useEffect(() => {
    import("leaflet").then((L) => {
      if (!mapa.current || !capa.current || !animales.length) return;
      capa.current.clearLayers();
      animales.forEach((a) =>
        L.circleMarker([a.lat, a.lon], { radius: a.fuente === "muestra" ? 7 : 10, color: "#07140f", weight: 2, fillColor: color(a), fillOpacity: 1 })
          .bindTooltip(`${a.numero} · ${String(a.temp_c).replace(".", ",")} °C`)
          .addTo(capa.current!),
      );
      if (!mapa.current.getZoom()) mapa.current.fitBounds(L.latLngBounds(animales.map((a) => [a.lat, a.lon] as [number, number])).pad(0.6));
    });
  }, [animales]);

  return <div ref={caja} className="h-[420px] w-full overflow-hidden rounded-xl" />;
}
