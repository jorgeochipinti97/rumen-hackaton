import { enCastellano, RESULTADOS_DE_TACTO, SEXO_DE_CRIA } from '@/lib/etiquetas-evento';
import type { ActivityItem } from '@/types/api.types';

const numero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
const kilos = (v: unknown) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? null : `${numero.format(Number(v))} kg`);

export function detalleDeEvento(e: ActivityItem): string {
  const partes: (string | null | undefined)[] = [];
  if (e.type === 'MOVEMENT') partes.push(e.paddockName ? `${e.paddockFrom ? `de ${e.paddockFrom} ` : ''}a ${e.paddockName}` : null);
  else if (e.type === 'BIRTH') {
    const peso = kilos(e.birthWeight);
    partes.push(enCastellano(e.calfSex, SEXO_DE_CRIA), peso ? `${peso} al nacer` : null, e.fatherName ? `padre ${e.fatherName}` : null);
  } else if (e.type === 'SERVICE') partes.push(e.bullName ? `toro ${e.bullName}` : null);
  else if (e.type === 'PRE_SERVICE') partes.push(e.preService?.bodyCondition ? `condición corporal ${e.preService.bodyCondition}` : null);
  else partes.push(kilos(e.weight), e.productName, enCastellano(e.palpationResult, RESULTADOS_DE_TACTO));
  if (e.notes) partes.push(e.notes);
  return partes.filter(Boolean).join(' · ');
}
