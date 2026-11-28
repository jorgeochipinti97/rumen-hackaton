import { Injectable } from '@nestjs/common';

type Lectura = { device: string; ts: string; verified: boolean; data: { lat: number; lon: number; temp_c: number; motion_mg: number; estado: string } };

/**
 * La garantía, a la vista. La caravana 1 lee el simulador real (firmware firmado);
 * las demás son lecturas de muestra y salen marcadas así.
 */
@Injectable()
export class GarantiaService {
  private url = process.env.CARAVANA_URL ?? 'https://caravana.rodriguezgramajo.com.ar';
  private orden: { accion: string; ts: number } | null = null;

  private async real(): Promise<Lectura | null> {
    try {
      const r = await fetch(`${this.url}/api/latest?n=1&k=caravana`, { signal: AbortSignal.timeout(4000) });
      const [l] = (await r.json()) as Lectura[];
      return l?.verified ? l : null;
    } catch {
      return null;
    }
  }

  async simular(accion: 'fiebre' | 'mover' | 'normal') {
    this.orden = { accion, ts: Date.now() };
    fetch(`${this.url}/cmd`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: accion }), signal: AbortSignal.timeout(4000) }).catch(() => undefined);
    return { accion };
  }

  async ver(cantidad: number) {
    const real = await this.real();
    const base: [number, number] = real ? [real.data.lat, real.data.lon] : [-29.2359, -56.9371];
    let uno: any = real && { ...real.data, ts: real.ts, fuente: 'simulador', firma: true, equipo: real.device };
    // Si el simulador no contesta una orden en 6 s, se muestra una lectura local, marcada como tal.
    const o = this.orden;
    if (o && (!real || new Date(real.ts).getTime() < o.ts) && Date.now() - o.ts > 6000) {
      const f = o.accion === 'fiebre', m = o.accion === 'mover';
      uno = { lat: base[0], lon: base[1], temp_c: f ? 40.6 : 38.5, motion_mg: m ? 560 : 0, estado: f ? 'fiebre' : m ? 'en movimiento' : 'tranquila', ts: new Date().toISOString(), fuente: 'local', firma: false };
    }
    const t = Date.now() / 60000;
    const animales = Array.from({ length: cantidad }, (_, k) => {
      const numero = `AR 032 ${String(410077 + k).padStart(6, '0')}`;
      if (k === 0 && uno) return { numero, ...uno };
      const a = k * 2.399, d = 0.0006 + (k % 4) * 0.00035;
      return { numero, lat: base[0] + Math.sin(a + t / 9) * d, lon: base[1] + Math.cos(a + t / 9) * d * 1.2, temp_c: +(38.4 + ((k * 7) % 5) / 10).toFixed(1), motion_mg: (k * 37) % 90, estado: 'tranquila', ts: new Date().toISOString(), fuente: 'muestra', firma: false };
    });
    const avisos = animales.filter((x) => x.estado === 'fiebre' || x.temp_c >= 39.5).map((x) => ({ numero: x.numero, texto: `Fiebre: ${String(x.temp_c).replace('.', ',')} °C`, ts: x.ts, fuente: x.fuente }));
    return { animales, avisos };
  }
}
