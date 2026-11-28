import { ideVisible } from '@/lib/animal-ids';
import { MODELO, type Marca } from '@/modulos/campo-3d';

/** Lo que el Campo 3D usa de cada animal del listado (`GET /animals`). */
export interface AnimalDelCampo {
  id: number;
  electronicId: string;
  visualId: string | null;
  breed: string | null;
  birthDate: string | null;
  senasaCategory: string | null;
  currentPaddockId: number | null;
  motherId?: number | null;
  /** Decimal: llega como texto. En una vaca suele ser el peso al nacer de su ternero, no el suyo. */
  currentWeight?: number | string | null;
}

/** Qué cuerpo le toca según la categoría cargada. Sin categoría va el de vaquillona, el más neutro. */
export function modeloDe(categoria: string | null): number {
  const c = (categoria ?? '').trim().toLowerCase();
  if (c.startsWith('vaca')) return MODELO.vaca;
  if (c.startsWith('terner')) return MODELO.ternero;
  if (c.startsWith('tor')) return MODELO.toro; // Toro y Torito/MEJ
  if (c.startsWith('novill')) return MODELO.novillito;
  return MODELO.vaquillona;
}

const NEGRO = '#2b2725', COLORADO = '#8a4a22', PARDO = '#7a5a3e';
/** Los cebú y los franceses: gris del Brahman, crema del Nelore y el Charolais, trigo del Limousin. */
const GRIS = '#a9a196', CREMA = '#d6ccb8', TRIGO = '#a3652f';

/** La raza tal como está cargada (texto libre o sigla), lista para comparar. */
const razaLimpia = (raza: string | null) => (raza ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const esColorado = (r: string) => /^a{1,2}c$/.test(r) || /\bcol(orad[oa]|ora|\.)?\b/.test(r);
const esNegro = (r: string) => /^a{1,2}n$/.test(r) || /\bneg(r[oa]|\.)?\b/.test(r);

/**
 * Color del pelaje a partir de la raza tal como está cargada (texto libre o
 * sigla). Lo que no se reconoce va en un pardo neutro: no se inventa una raza.
 */
export function pelajeDe(raza: string | null): string {
  const r = razaLimpia(raza);
  if (!r) return PARDO;
  // El color nombrado manda sobre la raza: un «Brangus colorado» es colorado.
  if (esColorado(r)) return COLORADO;
  if (esNegro(r) || r.includes('brangus') || r.includes('angus')) return NEGRO; // Angus sin color anotado: el más común
  if (r.includes('hereford') || r.includes('braford') || r.includes('limangus')) return COLORADO;
  if (r.includes('holando') || r.includes('holstein')) return NEGRO; // overo negro; el colorado ya salió arriba
  if (r.includes('brahman')) return GRIS;
  if (r.includes('nelore') || r.includes('charolais')) return CREMA;
  if (r.includes('limousin')) return TRIGO;
  return PARDO;
}

/**
 * Lo que la raza le pone a la vista además del color: [cara blanca, panza y medias
 * blancas, overo, giba, cuernos], de 0 a 1. Sin raza reconocida no se marca nada.
 * Cuernos sólo donde la raza los lleva: Angus, Hereford y sus cruzas se crían mochos.
 */
export function marcaDe(raza: string | null): Marca {
  const r = razaLimpia(raza);
  const hereford = r.includes('hereford') || r.includes('braford');
  const careta = hereford || r.includes('careta');
  const overo = r.includes('holando') || r.includes('holstein') || r.includes('overo');
  // La giba: entera en el cebú puro, a medias en sus cruzas (3/8 de sangre cebú).
  const giba = r.includes('brahman') || r.includes('nelore') ? 1 : r.includes('braford') || r.includes('brangus') ? 0.6 : 0;
  const cuernos = r.includes('brahman') || r.includes('nelore') || r.includes('crioll');
  return [careta ? 1 : 0, hereford ? 1 : 0, overo ? 1 : 0, giba, cuernos ? 1 : 0];
}

const MS_POR_MES = 2.63e9;

/** Meses de vida; `null` sin fecha o con una fecha imposible. */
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

/** Tamaño contra el cuerpo de su categoría: un ternero crece con los meses; un torito no es un toro. */
export function tamanoDe(modelo: number, categoria: string | null, nacimiento: string | null, hoy: number): number {
  if (modelo === MODELO.ternero) return Math.min(1.3, Math.max(0.78, 0.78 + 0.075 * (mesesDe(nacimiento, hoy) ?? 3)));
  if (modelo === MODELO.toro && /torito/i.test(categoria ?? '')) return 0.88;
  return 1;
}

/**
 * Buscar por caravana electrónica o número visual. Gana la coincidencia exacta,
 * después el final de la caravana (lo que se lee en la oreja) y el principio
 * del número; al final, lo que lo contenga.
 */
export function buscarAnimales<T extends Pick<AnimalDelCampo, 'electronicId' | 'visualId'>>(lista: T[], texto: string, tope = 8): T[] {
  const q = texto.replace(/\s+/g, '').toLowerCase();
  if (q.length < 2) return [];
  const hallados: [number, T][] = [];
  for (const a of lista) {
    // Un animal sin IDE lleva un identificador interno (`AUTO-…`): no es una caravana y no se busca por él.
    const car = (ideVisible(a.electronicId) ?? '').toLowerCase(), vis = (a.visualId ?? '').toLowerCase();
    const orden = vis === q || car === q ? 0 : car && car.endsWith(q) ? 1 : vis.startsWith(q) ? 2 : car && car.includes(q) ? 3 : vis.includes(q) ? 4 : -1;
    if (orden >= 0) hallados.push([orden, a]);
  }
  return hallados.sort((a, b) => a[0] - b[0]).slice(0, tope).map((h) => h[1]);
}
