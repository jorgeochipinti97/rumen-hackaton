import { Injectable } from '@nestjs/common';

export type Imagen = { ok: boolean; texto: string; fecha?: string; nubes?: number; satelite?: string; miniatura?: string };

@Injectable()
export class SentinelService {
  async ultima(lat: number, lon: number): Promise<Imagen> {
    try {
      const r = await fetch('https://earth-search.aws.element84.com/v1/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collections: ['sentinel-2-l2a'],
          intersects: { type: 'Point', coordinates: [lon, lat] },
          query: { 'eo:cloud_cover': { lt: 20 } },
          sortby: [{ field: 'properties.datetime', direction: 'desc' }],
          limit: 1,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const f = ((await r.json()) as any).features?.[0];
      if (!f) throw new Error('sin imágenes claras');
      const fecha = String(f.properties.datetime).slice(0, 10);
      const nubes = Math.round(f.properties['eo:cloud_cover'] * 10) / 10;
      const [a, m, d] = fecha.split('-');
      return { ok: true, fecha, nubes, satelite: f.properties.platform, miniatura: f.assets?.thumbnail?.href, texto: `Última imagen clara de Sentinel-2: ${d}/${m}/${a}, ${String(nubes).replace('.', ',')} % de nubes` };
    } catch (e) {
      return { ok: false, texto: `No se pudo consultar (${(e as Error).message})` };
    }
  }
}
