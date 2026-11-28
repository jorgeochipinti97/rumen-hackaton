import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { perfil } from '../perfil';

type Lectura = { device: string; ts: string; verified: boolean; data: { lat: number; lon: number; temp_c: number; motion_mg: number; estado: string } };
const ORIGEN = { lat: -29.2359, lon: -56.9371 };

@Injectable()
export class GarantiaService implements OnModuleInit, OnModuleDestroy {
  private url = process.env.CARAVANA_URL ?? 'https://caravana.rodriguezgramajo.com.ar';
  private urlSonda = process.env.SONDA_URL ?? 'https://silobolsa.rodriguezgramajo.com.ar';
  private orden: { accion: string; ts: number } | null = null;

  private reloj?: NodeJS.Timeout;

  onModuleInit() {
    if (process.env.SIMULACION_AUTO === '0') return;
    const proxima = () => {
      this.reloj = setTimeout(() => {
        const azar = Math.random();
        const fiebre = this.orden?.accion === 'fiebre';
        void this.simular(fiebre ? 'normal' : azar < 0.12 ? 'fiebre' : azar < 0.62 ? 'mover' : 'normal');
        proxima();
      }, 20000 + Math.random() * 25000);
    };
    proxima();
  }

  onModuleDestroy() {
    clearTimeout(this.reloj);
  }

  private async lecturas(): Promise<Lectura[]> {
    try {
      const r = await fetch(`${this.url}/api/latest?n=200&k=caravana`, { signal: AbortSignal.timeout(4000) });
      const porEquipo = new Map<string, Lectura>();
      for (const l of (await r.json()) as Lectura[]) if (l.verified && !porEquipo.has(l.device)) porEquipo.set(l.device, l);
      return [...porEquipo.values()].sort((a, b) => a.device.localeCompare(b.device));
    } catch {
      return [];
    }
  }

  private async bolsas() {
    try {
      const r = await fetch(`${this.urlSonda}/api/latest?n=200&k=sonda`, { signal: AbortSignal.timeout(4000) });
      const porEquipo = new Map<string, any>();
      for (const l of (await r.json()) as any[]) if (l.verified && !porEquipo.has(l.device)) porEquipo.set(l.device, l);
      return [...porEquipo.values()].map((l) => ({ equipo: l.device as string, ts: l.ts as string, co2: l.data.co2_pct as number, humedad: l.data.rh_pct as number, temp_c: l.data.temp_c as number, estado: l.data.estado as string }));
    } catch {
      return [];
    }
  }

  async simular(accion: 'fiebre' | 'mover' | 'normal') {
    this.orden = { accion, ts: Date.now() };
    fetch(`${this.url}/cmd`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: accion }), signal: AbortSignal.timeout(4000) }).catch(() => undefined);
    return { accion };
  }

  async ver(campo: { lat: number; lon: number } | null, tipo: 'hacienda' | 'grano' | null, desde: number, cuantos: number) {
    const c = campo ?? ORIGEN;
    const o = this.orden;
    const animales = (tipo === 'hacienda' ? await this.lecturas() : []).map((l, k) => {
      let a = { ...l.data, ts: l.ts, fuente: 'simulador' as 'simulador' | 'local', firma: true };
      if (k === 0 && o && new Date(l.ts).getTime() < o.ts && Date.now() - o.ts > 6000) {
        const f = o.accion === 'fiebre', m = o.accion === 'mover';
        a = { ...a, temp_c: f ? 40.6 : 38.5, motion_mg: m ? 560 : 0, estado: f ? 'fiebre' : m ? 'en movimiento' : 'tranquila', ts: new Date(o.ts + 6000).toISOString(), fuente: 'local', firma: false };
      }
      const rumen = perfil().animales?.[k];
      return { numero: rumen?.numero ?? `AR 032 ${String(410077 + k).padStart(6, '0')}`, rumen: rumen ?? null, equipo: l.device, ...a, lat: c.lat + (l.data.lat - ORIGEN.lat), lon: c.lon + (l.data.lon - ORIGEN.lon) };
    });
    const propios = animales.slice(desde, desde + cuantos);
    const avisos = propios.filter((x) => x.estado === 'fiebre' || x.temp_c >= 39.5).map((x) => ({ numero: x.numero, texto: `Fiebre: ${String(x.temp_c).replace('.', ',')} °C`, ts: x.ts, fuente: x.fuente }));
    const bolsas = (tipo === 'grano' ? (await this.bolsas()).slice(desde, desde + cuantos) : []).map((b, k) => ({ ...b, lote: `Lote ${desde + k + 1}`, lat: c.lat - 0.00013 - k * 0.00007, lon: c.lon - 0.00017 }));
    for (const b of bolsas) if (b.estado !== 'segura') avisos.push({ numero: `Sonda ${b.equipo.slice(-4)}`, texto: `Bolsa ${b.estado}: CO2 ${String(b.co2).replace('.', ',')} %`, ts: b.ts, fuente: 'simulador' });
    return { centro: c, tipo, animales: propios, bolsas, avisos };
  }
}
