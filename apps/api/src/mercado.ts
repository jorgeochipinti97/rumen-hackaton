/** Novillo: $ por kilo vivo, Mercado Agroganadero de Cañuelas, rueda del 27/11/2026. */
export const NOVILLO = 4061;
/** Dólar: $ por USD, Banco Nación venta, 27/11/2026. */
export const DOLAR = 1625;
export const CARAVANA_USD = 64;
export const ANTENA_USD = 318;
export const aKilos = (pesos: number) => Math.round(pesos / NOVILLO);
