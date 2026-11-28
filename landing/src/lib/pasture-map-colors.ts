import type { PaddockCondition } from '@/lib/pasture-condition';

export const COLOR_POSICION = {
  WITHIN_RANGE: '#22c55e',
  ABOVE_RANGE: '#f0b429',
  BELOW_RANGE: '#f87171',
  SIN_DATOS: '#a8a296',
} as const;

export const COLOR_PRELIMINAR = {
  WITHIN_RANGE: '#65b47a',
  ABOVE_RANGE: '#ccab60',
  BELOW_RANGE: '#d08a84',
} as const;

export const FILL_COLOR_EXPRESSION = [
  'match',
  ['get', 'position'],
  'WITHIN_RANGE',
  COLOR_POSICION.WITHIN_RANGE,
  'ABOVE_RANGE',
  COLOR_POSICION.ABOVE_RANGE,
  'BELOW_RANGE',
  COLOR_POSICION.BELOW_RANGE,
  'PRELIM_WITHIN_RANGE',
  COLOR_PRELIMINAR.WITHIN_RANGE,
  'PRELIM_ABOVE_RANGE',
  COLOR_PRELIMINAR.ABOVE_RANGE,
  'PRELIM_BELOW_RANGE',
  COLOR_PRELIMINAR.BELOW_RANGE,
  COLOR_POSICION.SIN_DATOS,
];

export function posicionDeFeature(c: Pick<PaddockCondition, 'position' | 'limitedBy'>): string {
  if (!c.position) return 'NONE';
  return c.limitedBy.length > 0 ? `PRELIM_${c.position}` : c.position;
}

export const OPACIDAD_RELLENO = 0.5;

export const LEYENDA_MAPA: Array<{ color: string; texto: string; dash?: boolean }> = [
  { color: COLOR_POSICION.WITHIN_RANGE, texto: 'Normal' },
  { color: COLOR_POSICION.ABOVE_RANGE, texto: 'Por encima' },
  { color: COLOR_POSICION.BELOW_RANGE, texto: 'Por debajo', dash: true },
  { color: COLOR_POSICION.SIN_DATOS, texto: 'Sin datos suficientes' },
  { color: COLOR_PRELIMINAR.WITHIN_RANGE, texto: 'Normal, preliminar' },
  { color: COLOR_PRELIMINAR.ABOVE_RANGE, texto: 'Por encima, preliminar' },
  { color: COLOR_PRELIMINAR.BELOW_RANGE, texto: 'Por debajo, preliminar', dash: true },
];

export const LINE_DASH_EXPRESSION = [
  'match',
  ['get', 'position'],
  ['BELOW_RANGE', 'PRELIM_BELOW_RANGE'],
  ['literal', [2, 1.5]],
  ['literal', [1, 0]],
];

export const COLOR_CONTORNO = '#ffffff';

export function colorDeCondicion(c: Pick<PaddockCondition, 'position' | 'limitedBy'> | undefined): string {
  if (!c || !c.position) return COLOR_POSICION.SIN_DATOS;
  return (c.limitedBy.length > 0 ? COLOR_PRELIMINAR : COLOR_POSICION)[c.position];
}
