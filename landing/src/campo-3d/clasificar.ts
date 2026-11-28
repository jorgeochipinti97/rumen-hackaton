import { ideVisible } from '@/lib/animal-ids';
import { MODELO, type Marca } from '@/modulos/campo-3d';

export interface AnimalDelCampo {
  id: number;
  electronicId: string;
  visualId: string | null;
  breed: string | null;
  birthDate: string | null;
  senasaCategory: string | null;
  currentPaddockId: number | null;
  motherId?: number | null;
  currentWeight?: number | string | null;
}

export function modeloDe(categoria: string | null): number {
  const c = (categoria ?? '').trim().toLowerCase();
  if (c.startsWith('vaca')) return MODELO.vaca;
  if (c.startsWith('terner')) return MODELO.ternero;
  if (c.startsWith('tor')) return MODELO.toro;
  if (c.startsWith('novill')) return MODELO.novillito;
  return MODELO.vaquillona;
}

const NEGRO = '#2b2725', COLORADO = '#8a4a22', PARDO = '#7a5a3e';
const GRIS = '#a9a196', CREMA = '#d6ccb8', TRIGO = '#a3652f';

const razaLimpia = (raza: string | null) => (raza ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const esColorado = (r: string) => /^a{1,2}c$/.test(r) || /\bcol(orad[oa]|ora|\.)?\b/.test(r);
const esNegro = (r: string) => /^a{1,2}n$/.test(r) || /\bneg(r[oa]|\.)?\b/.test(r);

export function pelajeDe(raza: string | null): string {
  const r = razaLimpia(raza);
  if (!r) return PARDO;
  if (esColorado(r)) return COLORADO;
  if (esNegro(r) || r.includes('brangus') || r.includes('angus')) return NEGRO;
  if (r.includes('hereford') || r.includes('braford') || r.includes('limangus')) return COLORADO;
  if (r.includes('holando') || r.includes('holstein')) return NEGRO;
  if (r.includes('brahman')) return GRIS;
  if (r.includes('nelore') || r.includes('charolais')) return CREMA;
  if (r.includes('limousin')) return TRIGO;
  return PARDO;
}

export function marcaDe(raza: string | null): Marca {
  const r = razaLimpia(raza);
  const hereford = r.includes('hereford') || r.includes('braford');
  const careta = hereford || r.includes('careta');
  const overo = r.includes('holando') || r.includes('holstein') || r.includes('overo');
  const giba = r.includes('brahman') || r.includes('nelore') ? 1 : r.includes('braford') || r.includes('brangus') ? 0.6 : 0;
  const cuernos = r.includes('brahman') || r.includes('nelore') || r.includes('crioll');
  return [careta ? 1 : 0, hereford ? 1 : 0, overo ? 1 : 0, giba, cuernos ? 1 : 0];
}

const MS_POR_MES = 2.63e9;

export function mesesDe(nacimiento: string | null, hoy: number): number | null {
  if (!nacimiento) return null;
  const t = Date.parse(nacimiento);
  if (!Number.isFinite(t) || t > hoy) return null;
  const meses = (hoy - t) / MS_POR_MES;
  return meses > 12 * 30 ? null : meses;
}

export function edadEnTexto(nacimiento: string | null, hoy: number): string | null {
  const m = mesesDe(nacimiento, hoy);
  if (m === null) return null;
  if (m < 1) return 'menos de un mes';
  if (m < 24) return `${Math.round(m)} ${Math.round(m) === 1 ? 'mes' : 'meses'}`;
  return `${Math.floor(m / 12)} años`;
}

export function tamanoDe(modelo: number, categoria: string | null, nacimiento: string | null, hoy: number): number {
  if (modelo === MODELO.ternero) return Math.min(1.3, Math.max(0.78, 0.78 + 0.075 * (mesesDe(nacimiento, hoy) ?? 3)));
  if (modelo === MODELO.toro && /torito/i.test(categoria ?? '')) return 0.88;
  return 1;
}

export function buscarAnimales<T extends Pick<AnimalDelCampo, 'electronicId' | 'visualId'>>(lista: T[], texto: string, tope = 8): T[] {
  const q = texto.replace(/\s+/g, '').toLowerCase();
  if (q.length < 2) return [];
  const hallados: [number, T][] = [];
  for (const a of lista) {
    const car = (ideVisible(a.electronicId) ?? '').toLowerCase(), vis = (a.visualId ?? '').toLowerCase();
    const orden = vis === q || car === q ? 0 : car && car.endsWith(q) ? 1 : vis.startsWith(q) ? 2 : car && car.includes(q) ? 3 : vis.includes(q) ? 4 : -1;
    if (orden >= 0) hallados.push([orden, a]);
  }
  return hallados.sort((a, b) => a[0] - b[0]).slice(0, tope).map((h) => h[1]);
}
