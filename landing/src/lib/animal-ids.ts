/**
 * La caravana electrónica (IDE) es EXACTAMENTE 15 dígitos o no hay. Un número
 * más corto en la columna IDE es el número VISUAL. Espejo de
 * `apps/api/src/_shared/services/animal-ids.ts`: el servidor es quien decide;
 * esto sirve para la vista previa de las planillas y para mostrar.
 *
 * Un animal sin IDE vive en la base como `AUTO-{campo}-{visual}` (la columna
 * no puede quedar vacía). Ese código es interno: en pantalla es «Sin IDE».
 */

const QUINCE_DIGITOS = /^\d{15}$/;

export const SIN_IDE = 'Sin IDE';

/** Saca espacios, puntos y guiones. */
export function limpiarIde(raw: string | null | undefined): string {
  return (raw ?? '').replace(/[\s.\-]+/g, '');
}

export function esIdeValida(raw: string | null | undefined): boolean {
  return QUINCE_DIGITOS.test(limpiarIde(raw));
}

/** ¿Más de 15 números? No es IDE ni visual: un error de tipeo. Espejo del server. */
export function esIdeLarga(raw: string | null | undefined): boolean {
  const ide = limpiarIde(raw);
  return /^\d+$/.test(ide) && ide.length > 15;
}

/** ¿Es el identificador interno de un animal sin IDE? */
export function esPlaceholderEid(eid: string | null | undefined): boolean {
  return !!eid && eid.startsWith('AUTO-');
}

function limpiarVisual(raw: string | null | undefined): string | undefined {
  const v = (raw ?? '').trim().replace(/\s+/g, '');
  return v || undefined;
}

/**
 * Columna IDE + columna visual de una planilla → qué es cada cosa. Un número
 * que no tiene 15 dígitos en la columna IDE es la visual (si la fila no trae
 * otra), nunca una IDE.
 */
export function normalizarIds(
  rawIde: string | null | undefined,
  rawVid: string | null | undefined,
): { electronicId?: string; visualId?: string } {
  const vid = limpiarVisual(rawVid);
  const ide = limpiarIde(rawIde);
  if (QUINCE_DIGITOS.test(ide)) return { electronicId: ide, visualId: vid };
  if (!ide || esPlaceholderEid(ide)) return { visualId: vid };
  return { visualId: vid ?? limpiarVisual(rawIde) };
}

/**
 * La IDE para mostrar: la caravana real, o `null` si el animal no tiene
 * (identificador interno `AUTO-…`, o vacío).
 */
export function ideVisible(eid: string | null | undefined): string | null {
  if (!eid || esPlaceholderEid(eid)) return null;
  return eid;
}

/** La IDE o «Sin IDE», para celdas y exportaciones. */
export function ideOSinIde(eid: string | null | undefined): string {
  return ideVisible(eid) ?? SIN_IDE;
}

/** Un animal elegido, en una línea: IDE (o «Sin IDE») y VID. */
export function etiquetaDeAnimal(a: { electronicId: string; visualId: string | null }): string {
  return `${ideOSinIde(a.electronicId)}${a.visualId ? ` (VID ${a.visualId})` : ''}`;
}
