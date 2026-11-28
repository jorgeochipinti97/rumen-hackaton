import type { PaddockCondition } from '@/lib/pasture-condition';

/**
 * Colores del mapa de condición de pasturas.
 *
 * Mapbox GL pinta en WebGL y NO puede leer `var(--token)`: necesita hex. Estos valores
 * ESPEJAN los tokens de `app/globals.css` (bloque `.dark`, el más claro/saturado):
 *   verde   -> --green  (#22c55e)
 *   ámbar   -> --amber  (#f0b429)
 *   rojo    -> --red    (#f87171)
 *   neutro  -> --text-3 (#a8a296)
 * Se usan los del tema oscuro en los dos temas porque el fondo del mapa es imagen satelital
 * (oscura) y no cambia con el tema de la app. Si se retocan los tokens, retocar acá.
 *
 * El color nunca va solo: lista, leyenda y hoja repiten el estado con texto.
 */
export const COLOR_POSICION = {
  WITHIN_RANGE: '#22c55e',
  ABOVE_RANGE: '#f0b429',
  BELOW_RANGE: '#f87171',
  SIN_DATOS: '#a8a296',
} as const;

/** Preliminar: 50 % del color de la categoría + 50 % del neutro (--text-3). Se lee la categoría, pero apagada. */
export const COLOR_PRELIMINAR = {
  WITHIN_RANGE: '#65b47a',
  ABOVE_RANGE: '#ccab60',
  BELOW_RANGE: '#d08a84',
} as const;

/** Expresión `fill-color` data-driven sobre la propiedad `position` de cada feature. */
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

/** Valor de la propiedad `position` de una feature: la categoría, con prefijo si la lectura es preliminar. */
export function posicionDeFeature(c: Pick<PaddockCondition, 'position' | 'limitedBy'>): string {
  if (!c.position) return 'NONE';
  return c.limitedBy.length > 0 ? `PRELIM_${c.position}` : c.position;
}

/** Opacidad del relleno dibujado en el mapa; la leyenda usa la MISMA para que los colores coincidan. */
export const OPACIDAD_RELLENO = 0.5;

/** `dash`: BELOW_RANGE lleva el contorno punteado, así no depende sólo del color. */
export const LEYENDA_MAPA: Array<{ color: string; texto: string; dash?: boolean }> = [
  { color: COLOR_POSICION.WITHIN_RANGE, texto: 'Normal' },
  { color: COLOR_POSICION.ABOVE_RANGE, texto: 'Por encima' },
  { color: COLOR_POSICION.BELOW_RANGE, texto: 'Por debajo', dash: true },
  { color: COLOR_POSICION.SIN_DATOS, texto: 'Sin datos suficientes' },
  { color: COLOR_PRELIMINAR.WITHIN_RANGE, texto: 'Normal, preliminar' },
  { color: COLOR_PRELIMINAR.ABOVE_RANGE, texto: 'Por encima, preliminar' },
  { color: COLOR_PRELIMINAR.BELOW_RANGE, texto: 'Por debajo, preliminar', dash: true },
];

/** `line-dasharray` data-driven: punteado sólo para BELOW_RANGE. */
export const LINE_DASH_EXPRESSION = [
  'match',
  ['get', 'position'],
  ['BELOW_RANGE', 'PRELIM_BELOW_RANGE'],
  ['literal', [2, 1.5]],
  ['literal', [1, 0]],
];

/** Contorno de los potreros sobre la imagen satelital (blanco: contraste con cualquier relleno). */
export const COLOR_CONTORNO = '#ffffff';

/** Color hex de un potrero según su condición. Preliminar (`limitedBy`): la categoría mezclada con gris. Sin lectura: neutro. */
export function colorDeCondicion(c: Pick<PaddockCondition, 'position' | 'limitedBy'> | undefined): string {
  if (!c || !c.position) return COLOR_POSICION.SIN_DATOS;
  return (c.limitedBy.length > 0 ? COLOR_PRELIMINAR : COLOR_POSICION)[c.position];
}
