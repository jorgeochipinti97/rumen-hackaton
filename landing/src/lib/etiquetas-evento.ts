/**
 * Como se leen en castellano los valores que la base guarda en ingles.
 *
 * ─── POR QUE ESTA TODO EN UN SOLO ARCHIVO ──────────────────────────────────
 * Habia TRES listas de causas de muerte —dos en la web y una en el bot— y no
 * coincidian entre si: una decia `BIRTH_COMP`, otra `BIRTH_COMPLICATION`, una
 * tenia `OLD_AGE` y las otras no. Como la causa se guarda en una columna de
 * texto libre y no en un enum, los tres nombres conviven de verdad en la base.
 *
 * Y las pantallas que no tenian NINGUNA lista mostraban el valor crudo. El
 * calendario decia "UNKNOWN" abajo de cada muerte, que no quiere decir nada
 * para quien lo lee: quiere decir "no dijeron de que murio".
 *
 * Una sola lista, que cubre las tres variantes historicas. Agregar una causa
 * nueva se hace en un lugar o no se hace.
 */

export const CAUSAS_DE_MUERTE: Record<string, string> = {
  DISEASE: 'Enfermedad',
  ACCIDENT: 'Accidente',
  PREDATOR: 'Depredador',
  INTOXICATION: 'Intoxicación',
  // Las dos formas del mismo hecho: se escribieron distinto en dos pantallas.
  BIRTH_COMP: 'Parto complicado',
  BIRTH_COMPLICATION: 'Parto complicado',
  OLD_AGE: 'Vejez',
  UNKNOWN: 'Causa desconocida',
  OTHER: 'Otra causa',
};

export const RESULTADOS_DE_TACTO: Record<string, string> = {
  PREGNANT: 'Preñada',
  EMPTY: 'Vacía',
  UNCERTAIN: 'Dudosa',
};

export const SEXO_DE_CRIA: Record<string, string> = {
  M: 'Macho',
  F: 'Hembra',
};

export const TIPOS_DE_PARTO: Record<string, string> = {
  NORMAL: 'Normal',
  ASSISTED: 'Con ayuda',
  TWIN: 'Mellizos',
  TRIPLET: 'Trillizos',
  ABORTION: 'Aborto',
};

/**
 * Traduce, y si no conoce el valor lo devuelve tal cual.
 *
 * Devolver el crudo y no un "—" es deliberado: un valor que no esta en la
 * lista es un dato real que alguien cargo, y esconderlo es peor que mostrarlo
 * feo. Ademas asi se nota que falta agregarlo acá.
 */
export function enCastellano(
  valor: string | null | undefined,
  diccionario: Record<string, string>,
): string | null {
  if (!valor) return null;
  return diccionario[valor] ?? valor;
}

/**
 * Las causas para elegir en un formulario, en orden.
 *
 * `BIRTH_COMPLICATION` queda AFUERA aunque el diccionario la sepa leer: es un
 * alias historico que escribio una sola pantalla, y ofrecerla de nuevo seria
 * seguir generando las dos formas del mismo hecho. Lo ya guardado se lee bien;
 * lo nuevo entra por una sola puerta.
 */
export const CAUSAS_DE_MUERTE_ORDENADAS = [
  'DISEASE',
  'ACCIDENT',
  'BIRTH_COMP',
  'PREDATOR',
  'INTOXICATION',
  'OLD_AGE',
  'UNKNOWN',
  'OTHER',
].map((value) => ({ value, label: CAUSAS_DE_MUERTE[value] }));
