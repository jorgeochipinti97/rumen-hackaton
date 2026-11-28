import { Injectable } from '@nestjs/common';

export type Sello = { ok: boolean; recibo: string | null; texto: string };

/** Sello de tiempo de Blockchain Federal Argentina sobre la huella SHA-256 de la cotización. */
@Injectable()
export class BfaService {
  async sellar(huella: string): Promise<Sello> {
    try {
      const r = await fetch('https://tsaapi.bfa.ar/api/tsa/stamp/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_hash: huella }),
        signal: AbortSignal.timeout(20000),
      });
      const j = (await r.json()) as any;
      if (!r.ok || j.status !== 'success') throw new Error(j.status ?? `HTTP ${r.status}`);
      return { ok: true, recibo: j.temporary_rd, texto: 'Sellada en Blockchain Federal Argentina' };
    } catch (e) {
      return { ok: false, recibo: null, texto: `No se pudo sellar (${(e as Error).message})` };
    }
  }
}
