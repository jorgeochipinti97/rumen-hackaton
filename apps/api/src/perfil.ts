import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Campo = { id: number; nombre: string; localidad: string; lat: number; lon: number; hectareas: number; cabezas: number; vientres: number; potreros: number };
export type Perfil = { nombre: string; cuit: string; provincia: string; rumenDesde: string; campos: Campo[] };

/** Si no hay perfil local, la demo usa este productor de ejemplo. */
const EJEMPLO: Perfil = {
  nombre: 'Productor de ejemplo', cuit: '', provincia: 'Corrientes', rumenDesde: '09/2026',
  campos: [{ id: 1, nombre: 'Campo de ejemplo', localidad: 'Mercedes', lat: -29.2359, lon: -56.9371, hectareas: 500, cabezas: 320, vientres: 180, potreros: 8 }],
};

/**
 * El productor que usa la demo. Sus datos salen de Rumen360 y viven en
 * `perfil.local.json`, que no se sube al repo.
 */
export function perfil(): Perfil {
  const ruta = join(process.cwd(), 'perfil.local.json');
  return existsSync(ruta) ? (JSON.parse(readFileSync(ruta, 'utf8')) as Perfil) : EJEMPLO;
}

/** La imagen satelital de un campo, encuadrada según su superficie. */
export function fotoSatelital(c: { lat: number; lon: number; hectareas: number }, ancho = 1200, alto = 700) {
  const medio = Math.max(600, Math.min(3500, Math.sqrt((c.hectareas || 300) * 10000) * 0.55));
  const dLat = medio / 110540, dLon = (medio * (ancho / alto)) / (111320 * Math.cos((c.lat * Math.PI) / 180));
  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${c.lon - dLon},${c.lat - dLat},${c.lon + dLon},${c.lat + dLat}&bboxSR=4326&imageSR=3857&size=${ancho},${alto}&format=jpg&f=image`;
}
