export type Destino = { nombre: string; unidad: string; uno: string; plazoUnidad: 'años' | 'meses'; pago: string; kit: 'hacienda' | 'grano' | null; garantia: (n: number) => string };

export const DESTINOS: Record<string, Destino> = {
  vientres: { nombre: 'Comprar vientres', unidad: 'vientres', uno: 'vientre', plazoUnidad: 'años', pago: 'Con los terneros de cada año', kit: 'hacienda', garantia: (n) => (n === 1 ? '1 vientre, con su caravana' : `${n} vientres, cada uno con su caravana`) },
  novillo: { nombre: 'Sumar kilos al novillo', unidad: 'novillos', uno: 'novillo', plazoUnidad: 'meses', pago: 'Al vender el novillo, con más kilos', kit: 'hacienda', garantia: (n) => (n === 1 ? '1 novillo, con su caravana' : `${n} novillos, cada uno con su caravana`) },
  grano: { nombre: 'Guardar el grano', unidad: 'silobolsas', uno: 'silobolsa', plazoUnidad: 'meses', pago: 'Al vender, cuando el precio sirve', kit: 'grano', garantia: (n) => (n === 1 ? '1 silobolsa, con su sonda' : `${n} silobolsas, cada una con su sonda`) },
  sembrar: { nombre: 'Sembrar', unidad: 'hectáreas', uno: 'hectárea', plazoUnidad: 'meses', pago: 'Con la cosecha', kit: null, garantia: (n) => `El cultivo en pie de ${n} hectáreas, seguido por satélite` },
};
