'use client';

import { useQuery } from '@tanstack/react-query';

export interface Clima { lluvia: number; nubes: number }

interface Respuesta { current?: { interval?: number; precipitation?: number; cloud_cover?: number } }

export function leerClima(r: unknown): Clima | null {
  const c = (r as Respuesta | null)?.current;
  if (!c || typeof c.precipitation !== 'number' || typeof c.cloud_cover !== 'number') return null;
  const segundos = typeof c.interval === 'number' && c.interval > 0 ? c.interval : 3600;
  return { lluvia: Math.max(0, (c.precipitation * 3600) / segundos), nubes: Math.min(1, Math.max(0, c.cloud_cover / 100)) };
}

export function useClimaDelCampo(centro: { lat: number; lon: number } | null, activo: boolean): Clima | null {
  const lat = centro ? centro.lat.toFixed(1) : null, lon = centro ? centro.lon.toFixed(1) : null;
  const pedido = useQuery({
    queryKey: ['campo-3d', 'clima', lat, lon],
    queryFn: async ({ signal }) => {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=precipitation,cloud_cover`, { signal });
      if (!r.ok) throw new Error(`clima ${r.status}`);
      return leerClima(await r.json());
    },
    enabled: activo && lat !== null,
    staleTime: 10 * 60_000,
    refetchInterval: 15 * 60_000,
    retry: 1,
  });
  return pedido.data ?? null;
}
