import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createPublicKey, verify } from 'node:crypto';
import { DESTINOS } from '../destinos';
import { perfil } from '../perfil';
import { PrismaService } from '../prisma.service';

type Lectura = { device: string; ts: string; verified: boolean; frame?: string; data: { lat: number; lon: number; temp_c: number; motion_mg: number; estado: string } };
const ORIGEN = { lat: -29.2359, lon: -56.9371 };

@Injectable()
export class GarantiaService implements OnModuleInit, OnModuleDestroy {
  private url = process.env.CARAVANA_URL ?? 'https://caravana.rodriguezgramajo.com.ar';
  private urlSonda = process.env.SONDA_URL ?? 'https://silobolsa.rodriguezgramajo.com.ar';
  private orden: { accion: string; ts: number } | null = null;
  private claves = new Map<string, string>();
  private vistos = new Set<string>();

  constructor(private db: PrismaService) {}

  private async anotar(tipo: 'caravana' | 'sonda', url: string, equipos: string[]) {
    const nuevos = equipos.filter((e) => !this.vistos.has(e));
    if (!nuevos.length && equipos.every((e) => this.claves.has(e))) return;
    try {
      const r = await fetch(`${url}/api/devices`, { signal: AbortSignal.timeout(4000) });
      if (r.ok) for (const d of (await r.json()) as { id: string; pubkey: string }[]) if (/^[0-9a-f]{128}$/i.test(d.pubkey ?? '')) this.claves.set(d.id, d.pubkey.toLowerCase());
    } catch {}
    for (const id of equipos) {
      const clave = this.claves.get(id) ?? null;
      const e = await this.db.equipo.upsert({ where: { id }, create: { id, tipo, clave }, update: {} });
      if (clave && !e.clave) await this.db.equipo.update({ where: { id }, data: { clave } });
      if (e.clave) this.claves.set(id, e.clave);
      this.vistos.add(id);
    }
  }

  private firmada(l: { device: string; verified: boolean; frame?: string }): 'plataforma' | 'servidor' | 'no' {
    const clave = this.claves.get(l.device);
    if (!clave || !l.frame) return l.verified ? 'servidor' : 'no';
    try {
      const b = Buffer.from(l.frame, 'hex'), k = Buffer.from(clave, 'hex');
      if (b.length <= 64) return 'no';
      const llave = createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: k.subarray(0, 32).toString('base64url'), y: k.subarray(32).toString('base64url') } });
      return verify('sha256', b.subarray(0, b.length - 64), { key: llave, dsaEncoding: 'ieee-p1363' }, b.subarray(b.length - 64)) ? 'plataforma' : 'no';
    } catch {
      return 'no';
    }
  }

  private async asignar() {
    const activos = await this.db.pedido.findMany({ where: { paso: 'activo' }, orderBy: { id: 'asc' } });
    await this.db.equipo.updateMany({ where: { pedidoId: { not: null, notIn: activos.map((p) => p.id) } }, data: { pedidoId: null, numero: null } });
    for (const p of activos) {
      const kit = DESTINOS[p.destino]?.kit;
      if (!kit) continue;
      const tipo = kit === 'hacienda' ? 'caravana' : 'sonda';
      const faltan = p.cantidad - (await this.db.equipo.count({ where: { pedidoId: p.id } }));
      if (faltan <= 0) continue;
      const libres = await this.db.equipo.findMany({ where: { tipo, pedidoId: null }, orderBy: { id: 'asc' }, take: faltan });
      for (const e of libres) {
        const usados = new Set((await this.db.equipo.findMany({ where: { numero: { not: null } } })).map((x) => x.numero));
        const lotes = await this.db.equipo.count({ where: { pedidoId: p.id } });
        const numero = tipo === 'caravana' ? (perfil().animales ?? []).find((a) => !usados.has(a.numero))?.numero ?? null : `Lote ${lotes + 1}`;
        await this.db.equipo.update({ where: { id: e.id }, data: { pedidoId: p.id, numero } });
      }
    }
    return [];
  }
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
      if (vivas.length) await this.anotar('caravana', this.url, vivas.map((l) => l.device));
      return vivas.length ? vivas : this.local();
    } catch {
      return this.local();
    }
  }

  private local(): Lectura[] {
    return [{ device: 'sin-enlace-0101', ts: this.inicio, verified: false, data: { lat: ORIGEN.lat + 0.0006, lon: ORIGEN.lon + 0.0008, temp_c: 38.5, motion_mg: 0, estado: 'tranquila' } }];
  }

  private sondaLocal() {
    return [{ equipo: 'sin-enlace', verificada: 'no' as 'plataforma' | 'servidor' | 'no', ts: new Date().toISOString(), co2: 1.5, humedad: 65, temp_c: 21, estado: 'segura' }];
  }

  private async bolsas() {
    try {
      const r = await fetch(`${this.urlSonda}/api/latest?n=200&k=sonda`, { signal: AbortSignal.timeout(4000) });
      const porEquipo = new Map<string, any>();
      for (const l of (await r.json()) as any[]) if (l.verified && !porEquipo.has(l.device)) porEquipo.set(l.device, l);
      if (porEquipo.size) await this.anotar('sonda', this.urlSonda, [...porEquipo.keys()]);
      const vivas = [...porEquipo.values()].map((l) => ({ equipo: l.device as string, verificada: this.firmada(l), ts: l.ts as string, co2: l.data.co2_pct as number, humedad: l.data.rh_pct as number, temp_c: l.data.temp_c as number, estado: l.data.estado as string }));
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

  async ver(campo: { lat: number; lon: number } | null, tipo: 'hacienda' | 'grano' | null, desde: number, cuantos: number, pedidoId?: number) {
    const c = campo ?? ORIGEN;
    const o = this.orden;
    const animales = (tipo === 'hacienda' ? await this.recordar('caravanas', () => this.lecturas()) : []).map((l, k) => {
      const verificada = this.firmada(l);
      let a = { ...l.data, ts: l.ts, fuente: (l.verified ? 'simulador' : 'local') as 'simulador' | 'local', firma: verificada !== 'no', verificada };
      if (k === 0 && o && new Date(l.ts).getTime() < o.ts && Date.now() - o.ts > 6000) {
        const f = o.accion === 'fiebre', m = o.accion === 'mover';
        a = { ...a, verificada: 'no' as const, temp_c: f ? 40.6 : 38.5, motion_mg: m ? 560 : 0, estado: f ? 'fiebre' : m ? 'en movimiento' : 'tranquila', ts: new Date(o.ts + 6000).toISOString(), fuente: 'local', firma: false };
      }
      const rumen = perfil().animales?.[k];
      return { numero: rumen?.numero ?? `AR 032 ${String(410077 + k).padStart(6, '0')}`, rumen: rumen ?? null, equipo: l.device, ...a, lat: c.lat + (l.data.lat - ORIGEN.lat), lon: c.lon + (l.data.lon - ORIGEN.lon) };
    });
    const mios = pedidoId ? (await this.recordar('alta', () => this.asignar()), await this.db.equipo.findMany({ where: { pedidoId } })) : [];
    const atados = animales.filter((x) => mios.some((e) => e.id === x.equipo)).map((x) => {
      const numero = mios.find((e) => e.id === x.equipo)?.numero;
      const rumen = (perfil().animales ?? []).find((r) => r.numero === numero);
      return numero ? { ...x, numero, rumen: rumen ?? null } : x;
    });
    const propios = atados.length ? atados : animales.slice(desde, desde + cuantos);
    const avisos = propios.filter((x) => x.estado === 'fiebre' || x.temp_c >= 39.5).map((x) => ({ numero: x.numero, texto: `Fiebre: ${String(x.temp_c).replace('.', ',')} °C`, ts: x.ts, fuente: x.fuente }));
    const todasSonda = tipo === 'grano' ? await this.recordar('sondas', () => this.bolsas()) : [];
    const sondasMias = todasSonda.filter((x) => mios.some((e) => e.id === x.equipo));
    const lecturasSonda = sondasMias.length ? sondasMias : todasSonda.slice(desde, desde + cuantos);
    const bolsas = Array.from({ length: tipo === 'grano' ? cuantos : 0 }, (_, k) => {
      const l = lecturasSonda[k];
      const lugar = { lote: `Lote ${desde + k + 1}`, lat: c.lat - 0.00013 - k * 0.00007, lon: c.lon - 0.00017 };
      return l ? { ...l, ...lugar, senal: true } : { equipo: '', ts: new Date().toISOString(), co2: null, humedad: null, temp_c: null, estado: 'sin señal', ...lugar, senal: false };
    });
    for (const x of propios) if (x.verificada === 'no' && x.fuente === 'simulador') avisos.push({ numero: x.numero, texto: 'Lectura rechazada: la firma no coincide con la clave del equipo', ts: x.ts, fuente: x.fuente });
    for (const b of bolsas) {
      if (b.senal && b.equipo !== 'sin-enlace' && (b as { verificada?: string }).verificada === 'no') avisos.push({ numero: b.lote, texto: 'Lectura rechazada: la firma no coincide con la clave de la sonda', ts: b.ts, fuente: 'simulador' });
      if (!b.senal) avisos.push({ numero: b.lote, texto: 'Sonda sin señal', ts: b.ts, fuente: 'simulador' });
      else if (b.estado !== 'segura') avisos.push({ numero: `${b.lote} · sonda ${b.equipo.slice(-4)}`, texto: `Bolsa ${b.estado}: CO2 ${String(b.co2).replace('.', ',')} %`, ts: b.ts, fuente: 'simulador' });
    }
    return { centro: c, tipo, animales: propios, bolsas, avisos };
  }
}
