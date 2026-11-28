import { Injectable } from '@nestjs/common';

export type Clima = { ok: boolean; texto: string; lluviaMm?: number; tempMedia?: number; dias?: number };
const dia = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');

/** NASA POWER: lluvia y temperatura de los últimos 30 días en el punto del campo. Sin credenciales. */
@Injectable()
export class NasaService {
  async clima(lat: number, lon: number): Promise<Clima> {
    try {
      const hasta = new Date(), desde = new Date(Date.now() - 33 * 864e5);
      const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=PRECTOTCORR,T2M&community=AG&latitude=${lat}&longitude=${lon}&start=${dia(desde)}&end=${dia(hasta)}&format=JSON`;
      const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const p = ((await r.json()) as any).properties.parameter;
      // -999 es «sin dato»: los últimos días todavía no están procesados.
      const lluvias = (Object.values(p.PRECTOTCORR) as number[]).filter((v) => v >= 0);
      const temps = (Object.values(p.T2M) as number[]).filter((v) => v > -100);
      if (!lluvias.length) throw new Error('sin datos');
      const lluviaMm = Math.round(lluvias.reduce((s, v) => s + v, 0));
      const tempMedia = Math.round((temps.reduce((s, v) => s + v, 0) / temps.length) * 10) / 10;
      return { ok: true, lluviaMm, tempMedia, dias: lluvias.length, texto: `${lluviaMm} mm de lluvia en ${lluvias.length} días · ${String(tempMedia).replace('.', ',')} °C de media en el campo` };
    } catch (e) {
      return { ok: false, texto: `No se pudo consultar (${(e as Error).message})` };
    }
  }
}
