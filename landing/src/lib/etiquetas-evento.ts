
export const CAUSAS_DE_MUERTE: Record<string, string> = {
  DISEASE: 'Enfermedad',
  ACCIDENT: 'Accidente',
  PREDATOR: 'Depredador',
  INTOXICATION: 'Intoxicación',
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

export function enCastellano(
  valor: string | null | undefined,
  diccionario: Record<string, string>,
): string | null {
  if (!valor) return null;
  return diccionario[valor] ?? valor;
}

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
