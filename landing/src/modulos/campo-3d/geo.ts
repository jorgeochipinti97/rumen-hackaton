/**
 * Cuentas geográficas del Campo 3D: pasar los polígonos de un campo (lon/lat) a
 * metros alrededor de su centro, medirlos, y saber qué teselas de imagen
 * satelital lo cubren. Sin three.js: se prueba solo.
 */

export type Punto = [number, number];
export interface Limites { w: number; s: number; e: number; n: number }

/** Metros por grado de latitud; la longitud se achica con el coseno de la latitud. */
const M_POR_GRADO_LAT = 110_540;
const M_POR_GRADO_LON = 111_320;

/** Los polígonos de una geometría, cada uno como sus anillos (el primero es el borde). */
export function anillosDe(geo: GeoJSON.Feature | GeoJSON.Geometry | null | undefined): GeoJSON.Position[][][] {
  const g = geo && geo.type === 'Feature' ? geo.geometry : geo;
  const poligonos = !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
  // Un polígono sin borde (o con menos de tres puntos) no se puede dibujar ni medir.
  return poligonos.filter((p) => (p[0]?.length ?? 0) >= 3);
}

export interface Proyeccion {
  /** Metros hacia el este desde el centro. */
  x: (lon: number) => number;
  /** Metros hacia el norte desde el centro. */
  y: (lat: number) => number;
  lon: (x: number) => number;
  lat: (y: number) => number;
  limites: Limites;
  /** Media extensión mayor del campo, en metros: la escala de la escena. */
  radio: number;
}

/** Proyección plana centrada en lo que hay que dibujar; `null` si no hay ninguna posición. */
export function proyeccionPara(posiciones: GeoJSON.Position[]): Proyeccion | null {
  if (!posiciones.length) return null;
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const [lon, lat] of posiciones) {
    if (lon < w) w = lon;
    if (lon > e) e = lon;
    if (lat < s) s = lat;
    if (lat > n) n = lat;
  }
  const lon0 = (w + e) / 2, lat0 = (s + n) / 2;
  const kx = M_POR_GRADO_LON * Math.cos((lat0 * Math.PI) / 180), ky = M_POR_GRADO_LAT;
  return {
    x: (lon) => (lon - lon0) * kx,
    y: (lat) => (lat - lat0) * ky,
    lon: (x) => lon0 + x / kx,
    lat: (y) => lat0 + y / ky,
    limites: { w, s, e, n },
    radio: Math.max((e - w) * kx, (n - s) * ky, 1) / 2,
  };
}

/** Superficie (m²) y centro de un anillo ya proyectado a metros. */
export function areaYCentro(anillo: Punto[]): { area: number; cx: number; cy: number } {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const f = anillo[j][0] * anillo[i][1] - anillo[i][0] * anillo[j][1];
    a += f;
    cx += (anillo[j][0] + anillo[i][0]) * f;
    cy += (anillo[j][1] + anillo[i][1]) * f;
  }
  a /= 2;
  if (!a) return { area: 0, cx: anillo[0]?.[0] ?? 0, cy: anillo[0]?.[1] ?? 0 };
  return { area: Math.abs(a), cx: cx / (6 * a), cy: cy / (6 * a) };
}

/** ¿El punto cae dentro del polígono? Los anillos interiores cuentan como huecos. */
export function estaAdentro(x: number, y: number, anillos: Punto[][]): boolean {
  let adentro = false;
  for (const r of anillos) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) adentro = !adentro;
    }
  }
  return adentro;
}

// ── Teselas de imagen (esquema XYZ de los mapas web) ──────────────────────────
const lonAX = (lon: number, z: number) => ((lon + 180) / 360) * 2 ** z;
const latAY = (lat: number, z: number) =>
  ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * 2 ** z;

export function limitesDeTesela(z: number, x: number, y: number): Limites {
  const lon = (v: number) => (v / 2 ** z) * 360 - 180;
  const lat = (v: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * v) / 2 ** z))) * 180) / Math.PI;
  return { w: lon(x), e: lon(x + 1), n: lat(y), s: lat(y + 1) };
}

export interface Tesela { z: number; x: number; y: number }

/**
 * Las teselas que cubren `limites` al mayor zoom que no pase de `tope`. Cada
 * tesela pedida se paga, así que el tope es lo que acota el costo de abrir la pantalla.
 */
export function teselasQueCubren(limites: Limites, zMax: number, zMin: number, tope: number): Tesela[] {
  for (let z = zMax; z >= zMin; z--) {
    const x0 = Math.floor(lonAX(limites.w, z)), x1 = Math.floor(lonAX(limites.e, z));
    const y0 = Math.floor(latAY(limites.n, z)), y1 = Math.floor(latAY(limites.s, z));
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > tope && z > zMin) continue;
    const teselas: Tesela[] = [];
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) teselas.push({ z, x, y });
    if (teselas.length <= tope) return teselas;
    // Ni al zoom mínimo alcanza: se queda con las del centro, no con una franja.
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return teselas.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)).slice(0, tope);
  }
  return [];
}

const RAD = Math.PI / 180;

/**
 * Dónde está el sol en un lugar y un momento: `altura` sobre el horizonte (negativa de
 * noche) y `azimut` (0 al norte, 90 al este), en grados. Aproximación de almanaque: le
 * erra por menos de un grado, que para iluminar una escena sobra.
 */
export function solEn(fecha: Date, lat: number, lon: number): { altura: number; azimut: number } {
  const d = fecha.getTime() / 864e5 - 10957.5; // días desde el mediodía del 1/1/2000 (UTC)
  const g = (357.528 + 0.9856003 * d) * RAD;
  const lambda = (280.46 + 0.9856474 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const eps = (23.439 - 0.0000004 * d) * RAD;
  const ascension = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda));
  const declinacion = Math.asin(Math.sin(eps) * Math.sin(lambda));
  const horario = ((18.697374558 + 24.06570982441908 * d) * 15 + lon) * RAD - ascension;
  const f = lat * RAD;
  const altura = Math.asin(Math.sin(f) * Math.sin(declinacion) + Math.cos(f) * Math.cos(declinacion) * Math.cos(horario));
  const azimut = Math.atan2(-Math.sin(horario), Math.tan(declinacion) * Math.cos(f) - Math.sin(f) * Math.cos(horario));
  return { altura: altura / RAD, azimut: ((azimut / RAD) % 360 + 360) % 360 };
}
