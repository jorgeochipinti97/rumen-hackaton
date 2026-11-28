import { ESPECIES, type Especie } from './mercado';

export type Destino = { nombre: string; categoria: 'hacienda' | 'grano'; especie: Especie; unidad: string; uno: string; plazoUnidad: 'años' | 'meses'; pago: string; kit: 'hacienda' | 'grano' | null; garantia: (n: number) => string };

export const DESTINOS: Record<string, Destino> = {
  vientres: { categoria: 'hacienda', especie: 'novillo', nombre: 'Comprar vientres', unidad: 'vientres', uno: 'vientre', plazoUnidad: 'años', pago: 'Con los terneros de cada año', kit: 'hacienda', garantia: (n) => (n === 1 ? '1 vientre, con su caravana' : `${n} vientres, cada uno con su caravana`) },
  novillo: { categoria: 'hacienda', especie: 'novillo', nombre: 'Sumar kilos al novillo', unidad: 'novillos', uno: 'novillo', plazoUnidad: 'meses', pago: 'Al vender el novillo, con más kilos', kit: 'hacienda', garantia: (n) => (n === 1 ? '1 novillo, con su caravana' : `${n} novillos, cada uno con su caravana`) },
  grano: { categoria: 'grano', especie: 'soja', nombre: 'Guardar el grano', unidad: 'silobolsas', uno: 'silobolsa', plazoUnidad: 'meses', pago: 'Al vender, cuando el precio sirve', kit: 'grano', garantia: (n) => (n === 1 ? '1 silobolsa, con su sonda' : `${n} silobolsas, cada una con su sonda`) },
  sembrar: { categoria: 'grano', especie: 'soja', nombre: 'Sembrar', unidad: 'hectáreas', uno: 'hectárea', plazoUnidad: 'meses', pago: 'Con la cosecha', kit: null, garantia: (n) => `El cultivo en pie de ${n} hectáreas, seguido por satélite` },
};

export const reglaDe = (destino: string) => {
  const d = DESTINOS[destino] ?? DESTINOS.vientres;
  const e = ESPECIES[d.especie];
  return { categoria: d.categoria, especie: e.nombre, precio: e.precio, mercado: `${e.mercado}, ${e.fecha}` };
};
