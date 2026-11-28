import type { AnimalEscena, DatosCampo } from '@/modulos/campo-3d';
import { ideVisible } from '@/lib/animal-ids';
import type { FichaPotrero } from './campo-escena';
import { marcaDe, modeloDe, pelajeDe, tamanoDe, type AnimalDelCampo } from './clasificar';

export interface PotreroParaEscena {
  id: number;
  name: string;
  color: string | null;
  isActive: boolean;
  geoJson: GeoJSON.Feature | null;
  hectares: number | string | null;
  forageType: string | null;
  animalCount: number;
  animalesAdentro?: number;
  categorias?: { categoria: string | null; cabezas: number }[];
  daysOccupied?: number | null;
}

export function formaDelCampo(perimetro: GeoJSON.Feature | Record<string, unknown> | null | undefined, potreros: PotreroParaEscena[]) {
  const dibujados = potreros.filter((p) => p.isActive && p.geoJson);
  const forma: DatosCampo = {
    perimetro: (perimetro ?? null) as DatosCampo['perimetro'],
    potreros: dibujados.map((p) => ({ id: p.id, nombre: p.name.trim(), color: p.color, geo: p.geoJson! })),
  };
  const fichas = new Map<number, FichaPotrero>(
    dibujados.map((p) => {
      const ha = Number(p.hectares);
      return [
        p.id,
        {
          id: p.id,
          nombre: p.name.trim(),
          hectareas: p.hectares !== null && Number.isFinite(ha) && ha > 0 ? ha : null,
          recurso: p.forageType,
          cabezas: p.animalesAdentro ?? p.animalCount,
          categorias: (p.categorias ?? []).map((c) => ({ nombre: c.categoria ?? 'Sin categoría', cabezas: c.cabezas })),
          dias: p.daysOccupied ?? null,
        },
      ];
    }),
  );
  return { forma, clave: JSON.stringify(forma), fichas };
}

export function rodeoDe<T extends AnimalDelCampo>(animales: T[], hoy: number) {
  const lista = animales.filter((a) => !a.electronicId.startsWith('GEN-'));
  const rodeo: AnimalEscena[] = [];
  for (const a of lista) {
    if (a.currentPaddockId === null) continue;
    const modelo = modeloDe(a.senasaCategory);
    rodeo.push({
      id: a.id, potreroId: a.currentPaddockId, modelo, color: pelajeDe(a.breed), marca: marcaDe(a.breed), madreId: a.motherId ?? null,
      tam: tamanoDe(modelo, a.senasaCategory, a.birthDate, hoy),
      rotulo: a.visualId?.trim() || (ideVisible(a.electronicId) ? `…${ideVisible(a.electronicId)!.slice(-4)}` : ''),
    });
  }
  return { rodeo, lista };
}
