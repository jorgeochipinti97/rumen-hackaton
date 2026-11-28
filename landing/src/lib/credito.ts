// Cuenta del simulador de crédito (/simulador). Todo en kilos de novillo, que es
// como se fija la cuota. Es un ejemplo con las reglas publicadas de la línea
// «Valor Producto» del BICE; no es una oferta de crédito.

export const REGLAS = {
  /** Novillo en Cañuelas, promedio del 27/11/2026, $ por kilo vivo. */
  novillo: 4061,
  /** Dólar Banco Nación venta, 27/11/2026. */
  dolar: 1625,
  /** Vientre adulto preñado, Remate Especial de Pampa Húmeda del 25/11/2026. */
  vacaPrenada: 2_037_500,
  /** El banco financia hasta el 30 % de las madres, a 450 kilos cada una. */
  topeMadres: 0.3,
  kilosPorCabeza: 450,
  topePesos: 800_000_000,
  /** Piso de destete para acceder. */
  desteteMinimo: 78,
  /** Cuota mensual sobre la deuda, del ejemplo oficial: 6 meses de gracia y 54 de pago. */
  cuotaGracia: 148 / 19_800,
  cuotaPlena: 447 / 19_800,
  /** Un kilo de ternero vale 1,2 de novillo (relación histórica). */
  terneroNovillo: 1.2,
  caravanaUsd: 78,
  antenaUsd: 318,
  anios: 6,
} as const;

export type Entrada = { madres: number; destete: number; pesoDestete: number; costoPorMadre: number };

export type Anio = { anio: number; madresCon: number; madresSin: number; quedaCon: number; quedaSin: number; cuota: number };

export function simular({ madres, destete, pesoDestete, costoPorMadre }: Entrada) {
  const r = REGLAS;
  const montoHacienda = Math.min(r.topeMadres * madres * r.kilosPorCabeza * r.novillo, r.topePesos);
  const vacas = Math.floor(montoHacienda / r.vacaPrenada);
  const pesosHacienda = vacas * r.vacaPrenada;
  const pesosKit = vacas > 0 ? (vacas * r.caravanaUsd + r.antenaUsd) * r.dolar : 0;
  const pesos = pesosHacienda + pesosKit;
  const kilos = pesos / r.novillo;
  const cuotaGracia = kilos * r.cuotaGracia;
  const cuotaPlena = kilos * r.cuotaPlena;

  // Lo que deja cada madre por año: terneros destetados por su peso, menos el costo.
  const dejaPorMadre = (destete / 100) * pesoDestete * r.terneroNovillo - costoPorMadre;
  const quedaSin = madres * dejaPorMadre;
  const bruto = (madres + vacas) * dejaPorMadre;

  const anios: Anio[] = [{ anio: 0, madresCon: madres, madresSin: madres, quedaCon: quedaSin, quedaSin, cuota: 0 }];
  for (let a = 1; a <= r.anios; a++) {
    const cuota = a === 1 ? 6 * cuotaGracia + 6 * cuotaPlena : a <= 5 ? 12 * cuotaPlena : 0;
    anios.push({ anio: a, madresCon: madres + vacas, madresSin: madres, quedaCon: bruto - cuota, quedaSin, cuota });
  }

  const resignado = anios.slice(1, 6).reduce((s, x) => s + (x.quedaSin - x.quedaCon), 0);
  const ganaPorAnio = bruto - quedaSin;
  return {
    accede: destete >= r.desteteMinimo,
    /** Los pasos de la cuenta del banco, para mostrarlos. */
    cabezasFinanciables: Math.round(r.topeMadres * madres),
    montoHacienda,
    topeado: montoHacienda >= r.topePesos,
    vacas,
    pesos,
    pesosHacienda,
    pesosKit,
    kilos,
    cuotaGracia,
    cuotaPlena,
    ternerosMas: Math.round(vacas * (destete / 100)),
    anios,
    /** Variación de lo que le queda mientras paga (años 2 a 5) y después, contra no tomar el crédito. */
    mientrasPaga: quedaSin > 0 ? (anios[2].quedaCon - quedaSin) / quedaSin : 0,
    despues: quedaSin > 0 ? ganaPorAnio / quedaSin : 0,
    /** Años que tarda en recuperar lo resignado, una vez que terminó de pagar. */
    recupera: resignado > 0 && ganaPorAnio > 0 ? resignado / ganaPorAnio : 0,
  };
}
