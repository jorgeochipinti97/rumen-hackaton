
const QUINCE_DIGITOS = /^\d{15}$/;

export const SIN_IDE = 'Sin IDE';

export function limpiarIde(raw: string | null | undefined): string {
  return (raw ?? '').replace(/[\s.\-]+/g, '');
}

export function esIdeValida(raw: string | null | undefined): boolean {
  return QUINCE_DIGITOS.test(limpiarIde(raw));
}

export function esIdeLarga(raw: string | null | undefined): boolean {
  const ide = limpiarIde(raw);
  return /^\d+$/.test(ide) && ide.length > 15;
}

export function esPlaceholderEid(eid: string | null | undefined): boolean {
  return !!eid && eid.startsWith('AUTO-');
}

function limpiarVisual(raw: string | null | undefined): string | undefined {
  const v = (raw ?? '').trim().replace(/\s+/g, '');
  return v || undefined;
}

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

export function ideVisible(eid: string | null | undefined): string | null {
  if (!eid || esPlaceholderEid(eid)) return null;
  return eid;
}

export function ideOSinIde(eid: string | null | undefined): string {
  return ideVisible(eid) ?? SIN_IDE;
}

export function etiquetaDeAnimal(a: { electronicId: string; visualId: string | null }): string {
  return `${ideOSinIde(a.electronicId)}${a.visualId ? ` (VID ${a.visualId})` : ''}`;
}
