import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { perfil } from '../perfil';

type Lectura = { device: string; ts: string; verified: boolean; data: { lat: number; lon: number; temp_c: number; motion_mg: number; estado: string } };
const ORIGEN = { lat: -29.2359, lon: -56.9371 };

@Injectable()
export class GarantiaService implements OnModuleInit, OnModuleDestroy {
  private url = process.env.CARAVANA_URL ?? 'https://caravana.rodriguezgramajo.com.ar';
  private urlSonda = process.env.SONDA_URL ?? 'https://silobolsa.rodriguezgramajo.com.ar';
  private orden: { accion: string; ts: number } | null = null;
  private inicio = new Date().toISOString();

  private reloj?: NodeJS.Timeout;
  private memoria = new Map<string, { hasta: number; dato: Promise<any[]> }>();

  private recordar<T>(clave: string, traer: () => Promise<T[]>): Promise<T[]> {
    const m = this.memoria.get(clave);
    if (m && m.hasta > Date.now()) return m.dato as Promise<T[]>;
    const dato = traer();
    this.memoria.set(clave, { hasta: Date.now() + 2500, dato });
    return dato;
  }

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
      const vivas = [...porEquipo.values()].sort((a, b) => a.device.localeCompare(b.device));
      return vivas.length ? vivas : this.local();
    } catch {
      return this.local();
    }
  }

  private local(): Lectura[] {
    return [{ device: 'sin-enlace-0101', ts: this.inicio, verified: false, data: { lat: ORIGEN.lat + 0.0006, lon: ORIGEN.lon + 0.0008, temp_c: 38.5, motion_mg: 0, estado: 'tranquila' } }];
  }

  private sondaLocal() {
    return [{ equipo: 'sin-enlace', ts: new Date().toISOString(), co2: 1.5, humedad: 65, temp_c: 21, estado: 'segura' }];
  }

  private async bolsas() {
    try {
      const r = await fetch(`${this.urlSonda}/api/latest?n=200&k=sonda`, { signal: AbortSignal.timeout(4000) });
      const porEquipo = new Map<string, any>();
      for (const l of (await r.json()) as any[]) if (l.verified && !porEquipo.has(l.device)) porEquipo.set(l.device, l);
      const vivas = [...porEquipo.values()].map((l) => ({ equipo: l.device as string, ts: l.ts as string, co2: l.data.co2_pct as number, humedad: l.data.rh_pct as number, temp_c: l.data.temp_c as number, estado: l.data.estado as string }));
      return vivas.length ? vivas : this.sondaLocal();
    } catch {
      return this.sondaLocal();
    }
  }

  async simular(accion: 'fiebre' | 'mover' | 'normal') {
    this.orden = { accion, ts: Date.now() };
    this.memoria.delete('caravanas');
    fetch(`${this.url}/cmd`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: accion }), signal: AbortSignal.timeout(4000) }).catch(() => undefined);
    return { accion };
  }

  async ver(campo: { lat: number; lon: number } | null, tipo: 'hacienda' | 'grano' | null, desde: number, cuantos: number) {
    const c = campo ?? ORIGEN;
    const o = this.orden;
    const animales = (tipo === 'hacienda' ? await this.recordar('caravanas', () => this.lecturas()) : []).map((l, k) => {
      let a = { ...l.data, ts: l.ts, fuente: (l.verified ? 'simulador' : 'local') as 'simulador' | 'local', firma: l.verified };
      if (k === 0 && o && new Date(l.ts).getTime() < o.ts && Date.now() - o.ts > 6000) {
        const f = o.accion === 'fiebre', m = o.accion === 'mover';
        a = { ...a, temp_c: f ? 40.6 : 38.5, motion_mg: m ? 560 : 0, estado: f ? 'fiebre' : m ? 'en movimiento' : 'tranquila', ts: new Date(o.ts + 6000).toISOString(), fuente: 'local', firma: false };
      }
      const rumen = perfil().animales?.[k];
      return { numero: rumen?.numero ?? `AR 032 ${String(410077 + k).padStart(6, '0')}`, rumen: rumen ?? null, equipo: l.device, ...a, lat: c.lat + (l.data.lat - ORIGEN.lat), lon: c.lon + (l.data.lon - ORIGEN.lon) };
    });
    const propios = animales.slice(desde, desde + cuantos);
    const avisos = propios.filter((x) => x.estado === 'fiebre' || x.temp_c >= 39.5).map((x) => ({ numero: x.numero, texto: `Fiebre: ${String(x.temp_c).replace('.', ',')} °C`, ts: x.ts, fuente: x.fuente }));
    const lecturasSonda = tipo === 'grano' ? (await this.recordar('sondas', () => this.bolsas())).slice(desde, desde + cuantos) : [];
    const bolsas = Array.from({ length: tipo === 'grano' ? cuantos : 0 }, (_, k) => {
      const l = lecturasSonda[k];
      const lugar = { lote: `Lote ${desde + k + 1}`, lat: c.lat - 0.00013 - k * 0.00007, lon: c.lon - 0.00017 };
      return l ? { ...l, ...lugar, senal: true } : { equipo: '', ts: new Date().toISOString(), co2: null, humedad: null, temp_c: null, estado: 'sin señal', ...lugar, senal: false };
    });
    for (const b of bolsas) {
      if (!b.senal) avisos.push({ numero: b.lote, texto: 'Sonda sin señal', ts: b.ts, fuente: 'simulador' });
      else if (b.estado !== 'segura') avisos.push({ numero: `${b.lote} · sonda ${b.equipo.slice(-4)}`, texto: `Bolsa ${b.estado}: CO2 ${String(b.co2).replace('.', ',')} %`, ts: b.ts, fuente: 'simulador' });
    }
    return { centro: c, tipo, animales: propios, bolsas, avisos };
  }
}
