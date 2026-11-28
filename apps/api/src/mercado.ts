export const ESPECIES = {
  novillo: { nombre: 'novillo', precio: 4061, mercado: 'Novillo en Cañuelas · Mercado Agroganadero', fecha: '27/11/2026' },
  soja: { nombre: 'soja', precio: 570, mercado: 'Soja en Rosario · Cámara Arbitral de Cereales', fecha: '26/11/2026' },
} as const;
export type Especie = keyof typeof ESPECIES;
export const NOVILLO = ESPECIES.novillo.precio;
export const DOLAR = 1625;
export const CARAVANA_USD = 64;
export const ANTENA_USD = 318;
export const SONDA_USD = 127;
