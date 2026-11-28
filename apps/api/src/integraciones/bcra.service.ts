import { Injectable } from '@nestjs/common';

export type Deudas = { ok: boolean; denominacion: string | null; texto: string; periodo?: string; entidades?: number; peorSituacion?: number };

/** Central de deudores del Banco Central: consulta pública por CUIT. */
@Injectable()
export class BcraService {
  async deudas(cuit: string): Promise<Deudas> {
    try {
      const r = await fetch(`https://api.bcra.gob.ar/centraldedeudores/v1.0/Deudas/${cuit}`, { signal: AbortSignal.timeout(12000) });
      if (r.status === 404) return { ok: true, denominacion: null, texto: 'Sin deudas en el sistema financiero' };
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const { results } = (await r.json()) as any;
      const ultimo = results.periodos?.[0];
      const entidades: any[] = ultimo?.entidades ?? [];
      const peor = entidades.reduce((m, e) => Math.max(m, e.situacion), 0);
      return {
        ok: peor <= 1,
        denominacion: results.denominacion ?? null,
        periodo: ultimo?.periodo,
        entidades: entidades.length,
        peorSituacion: peor,
        texto: entidades.length ? `${entidades.length} entidades, peor situación ${peor}${peor <= 1 ? ' (al día)' : ''}` : 'Sin deudas en el sistema financiero',
      };
    } catch (e) {
      return { ok: false, denominacion: null, texto: `No se pudo consultar (${(e as Error).message})` };
    }
  }
}
