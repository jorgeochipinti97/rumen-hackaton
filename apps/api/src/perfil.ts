import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Campo = { id: number; nombre: string; localidad: string; lat: number; lon: number; renspa?: string | null; hectareas: number; cabezas: number; vientres: number; potreros: number };
export type Evento = { tipo: string; fecha: string; detalle: string };
export type AnimalRumen = { numero: string; visual: string | null; raza: string; categoria: string; nacimiento: string | null; peso: number | null; potrero: string | null; eventos: Evento[] };
export type Perfil = { nombre: string; cuit: string; provincia: string; rumenDesde: string; campos: Campo[]; animales?: AnimalRumen[] };

const EJEMPLO: Perfil = {
  nombre: 'Productor de ejemplo', cuit: '', provincia: 'Corrientes', rumenDesde: '09/2026',
  campos: [{ id: 1, nombre: 'Campo de ejemplo', localidad: 'Mercedes', lat: -29.2359, lon: -56.9371, hectareas: 500, cabezas: 320, vientres: 180, potreros: 8 }],
};

export function perfil(): Perfil {
  const ruta = join(process.cwd(), 'perfil.local.json');
  return existsSync(ruta) ? (JSON.parse(readFileSync(ruta, 'utf8')) as Perfil) : EJEMPLO;
}

export function fotoSatelital(c: { lat: number; lon: number; hectareas: number }, ancho = 1200, alto = 700) {
  const medio = Math.max(600, Math.min(3500, Math.sqrt((c.hectareas || 300) * 10000) * 0.55));
  const dLat = medio / 110540, dLon = (medio * (ancho / alto)) / (111320 * Math.cos((c.lat * Math.PI) / 180));
  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${c.lon - dLon},${c.lat - dLat},${c.lon + dLon},${c.lat + dLat}&bboxSR=4326&imageSR=3857&size=${ancho},${alto}&format=jpg&f=image`;
}
