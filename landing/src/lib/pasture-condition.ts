/**
 * Tipos y texto de la condición de pasturas (Pasture Intelligence, fase 1).
 *
 * Los tipos son copia a mano de `apps/api/src/pasture/use-cases/pasture-overview.service.ts`
 * y `domain/condition.ts`. La API dice `number`, pero en este repo un Decimal puede llegar
 * como string (CLAUDE.md §9.4): TODO campo numérico pasa por `toNum` antes de usarse, y un
 * valor que no es número queda en `null` — nunca en 0, que se leería como un dato.
 */

export type ConditionStatus = 'NO_DATA' | 'ASSESSED';
export type ConditionPosition = 'BELOW_RANGE' | 'WITHIN_RANGE' | 'ABOVE_RANGE';
export type ConditionTrend = 'UP' | 'DOWN' | 'STABLE' | 'UNKNOWN';
export type ConfidenceBand = 'LOW' | 'MEDIUM' | 'HIGH';
export type NoDataReason =
  | 'NO_CLEAR_OBSERVATION'
  | 'STALE_OBSERVATION'
  | 'INSUFFICIENT_HISTORY'
  | 'DEGENERATE_BASELINE'
  | 'INVALID_GEOMETRY'
  | 'POLYGON_CHANGED'
  | 'POLYGON_COLLAPSES_WITH_BUFFER';

/** Umbral relajado para poder mostrar la lectura: estimación preliminar, menos precisa. */
export type LimitReason = 'INSUFFICIENT_HISTORY' | 'STALE_OBSERVATION';

export interface PaddockCondition {
  paddockId: number;
  name: string;
  number: number | null;
  hectares: number | null;
  forageType: string | null;
  /** Días con animales adentro desde la rotación. Dato de contexto: no entra en la condición. */
  occupiedSince?: string | null;
  daysOccupied?: number | null;
  status: ConditionStatus;
  reason: NoDataReason | null;
  lastClearOn: string | null;
  latestMean: number | null;
  baseline: { median: number; p10: number; p90: number; samples: number; years: number } | null;
  conditionPct: number | null;
  position: ConditionPosition | null;
  trend: ConditionTrend | null;
  trendDelta: number | null;
  confidence: ConfidenceBand | null;
  limitedBy: LimitReason[];
}

export interface PastureOverview {
  establishmentId: number;
  /** Imágenes NDVI que el mapa pide en paralelo (panel de admin, `ops.mapImagesInFlight`). */
  imagesInFlight?: number;
  asOf: string;
  summary: {
    total: number;
    assessed: number;
    /** Lecturas con umbrales relajados; no entran en `assessed` ni en los rangos. */
    preliminary: number;
    noData: number;
    belowRange: number;
    withinRange: number;
    aboveRange: number;
  };
  paddocks: PaddockCondition[];
  /** Fecha de la imagen clara más reciente entre todos los potreros; `null` si ninguno tiene. */
  lastClearOn: string | null;
}

export interface SeriesPoint {
  observedOn: string;
  mean: number | null;
  p10: number | null;
  p90: number | null;
  clear: boolean;
}

export interface PaddockSeries {
  paddockId: number;
  points: SeriesPoint[];
  condition: PaddockCondition | null;
}

/** Número finito o `null`. `''`, `null`, `undefined`, `NaN`, booleanos y objetos no son números. */
export function toNum(v: unknown): number | null {
  if (v === null || v === undefined || v === '' || typeof v === 'boolean') return null;
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
}

const str = (v: unknown): string | null => (typeof v === 'string' && v ? v : null);
const POSITIONS = ['BELOW_RANGE', 'WITHIN_RANGE', 'ABOVE_RANGE'] as const;
const TRENDS = ['UP', 'DOWN', 'STABLE', 'UNKNOWN'] as const;
const BANDS = ['LOW', 'MEDIUM', 'HIGH'] as const;
const LIMITS = ['INSUFFICIENT_HISTORY', 'STALE_OBSERVATION'] as const;
const oneOf = <T extends string>(list: readonly T[], v: unknown): T | null =>
  typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T) : null;

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw | null => (v && typeof v === 'object' ? (v as Raw) : null);

/** Normaliza un potrero de la API (o el `condition` de la serie, que no trae nombre). */
export function normalizeCondition(raw: unknown): PaddockCondition {
  const r = obj(raw) ?? {};
  const b = obj(r.baseline);
  const median = b ? toNum(b.median) : null;
  const p10 = b ? toNum(b.p10) : null;
  const p90 = b ? toNum(b.p90) : null;
  const latest = obj(r.latest);
  return {
    paddockId: toNum(r.paddockId) ?? 0,
    name: str(r.name) ?? '',
    number: toNum(r.number),
    hectares: toNum(r.hectares),
    forageType: str(r.forageType),
    status: r.status === 'ASSESSED' ? 'ASSESSED' : 'NO_DATA',
    reason: str(r.reason) as NoDataReason | null,
    lastClearOn: str(r.lastClearOn),
    latestMean: latest ? toNum(latest.mean) : null,
    baseline:
      b && median !== null && p10 !== null && p90 !== null
        ? { median, p10, p90, samples: toNum(b.samples) ?? 0, years: toNum(b.years) ?? 0 }
        : null,
    conditionPct: toNum(r.conditionPct),
    position: oneOf(POSITIONS, r.position),
    trend: oneOf(TRENDS, r.trend),
    trendDelta: toNum(r.trendDelta),
    confidence: oneOf(BANDS, r.confidence),
    limitedBy: (Array.isArray(r.limitedBy) ? r.limitedBy : []).filter((x): x is LimitReason =>
      (LIMITS as readonly unknown[]).includes(x),
    ),
  };
}

export function normalizeOverview(raw: unknown): PastureOverview {
  const r = obj(raw) ?? {};
  const s = obj(r.summary) ?? {};
  const paddocks = (Array.isArray(r.paddocks) ? r.paddocks : []).map(normalizeCondition);
  const dates = paddocks.map((p) => p.lastClearOn).filter((d): d is string => !!d);
  return {
    establishmentId: toNum(r.establishmentId) ?? 0,
    imagesInFlight: toNum(r.imagesInFlight) ?? undefined,
    asOf: str(r.asOf) ?? '',
    summary: {
      total: toNum(s.total) ?? paddocks.length,
      assessed: toNum(s.assessed) ?? 0,
      preliminary: toNum(s.preliminary) ?? 0,
      noData: toNum(s.noData) ?? 0,
      belowRange: toNum(s.belowRange) ?? 0,
      withinRange: toNum(s.withinRange) ?? 0,
      aboveRange: toNum(s.aboveRange) ?? 0,
    },
    paddocks,
    lastClearOn: dates.length ? dates.reduce((a, b) => (a >= b ? a : b)) : null,
  };
}

export function normalizeSeries(raw: unknown): PaddockSeries {
  const r = obj(raw) ?? {};
  const points = (Array.isArray(r.points) ? r.points : []).map((p): SeriesPoint => {
    const o = obj(p) ?? {};
    return {
      observedOn: str(o.observedOn) ?? '',
      mean: toNum(o.mean),
      p10: toNum(o.p10),
      p90: toNum(o.p90),
      clear: o.clear === true,
    };
  });
  return {
    paddockId: toNum(r.paddockId) ?? 0,
    points,
    condition: r.condition ? normalizeCondition(r.condition) : null,
  };
}

// ─── Texto ────────────────────────────────────────────────────────────────────

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** `2026-09-28` → `28 sep`. Sin pasar por `Date`: un `YYYY-MM-DD` se parsea en UTC y corre el día (§9.8). */
export function fechaCorta(iso: string | null): string {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})/.exec(iso) : null;
  if (!m) return '';
  return `${Number(m[3])} ${MESES[Number(m[2]) - 1] ?? ''}`;
}

export type Tono = 'ok' | 'aviso' | 'alerta' | 'neutro';

/** El texto del chip. El color (ver `tonoDe`) es refuerzo: el estado se entiende sin verlo. */
export function etiquetaEstado(p: Pick<PaddockCondition, 'status' | 'position'> & { limitedBy?: LimitReason[] }): string {
  const preliminar = p.status === 'ASSESSED' && (p.limitedBy?.length ?? 0) > 0;
  if (p.status !== 'ASSESSED') return 'Sin datos suficientes';
  if (!p.position) return preliminar ? 'Estimación preliminar' : 'Sin datos suficientes';
  const base =
    p.position === 'BELOW_RANGE'
      ? 'Por debajo de lo normal'
      : p.position === 'ABOVE_RANGE'
        ? 'Por encima de lo normal'
        : 'Dentro de lo normal';
  return preliminar ? `Preliminar: ${base.toLowerCase()}` : base;
}

/** Una lectura preliminar no lleva color de estado: el color diría más de lo que el dato sabe. */
export function tonoDe(position: ConditionPosition | null, limitedBy: LimitReason[] = []): Tono {
  if (limitedBy.length > 0) return 'neutro';
  if (position === 'WITHIN_RANGE') return 'ok';
  if (position === 'BELOW_RANGE') return 'alerta';
  if (position === 'ABOVE_RANGE') return 'aviso';
  return 'neutro';
}

export const ETIQUETA_CONFIANZA: Record<ConfidenceBand, string> = {
  LOW: 'Confianza baja',
  MEDIUM: 'Confianza media',
  HIGH: 'Confianza alta',
};

export const ETIQUETA_TENDENCIA: Record<ConditionTrend, string> = {
  UP: 'Subiendo',
  DOWN: 'Bajando',
  STABLE: 'Estable',
  UNKNOWN: 'Sin tendencia',
};

/** "aprox. 84 % de lo normal" — redondeado: es una estimación, no una medición. */
export function textoCondicion(pct: number | null): string | null {
  if (pct === null) return null;
  return `aprox. ${Math.round(pct)} % de lo normal`;
}

/** Avisos de una lectura preliminar: qué umbral se relajó y por qué puede no ser tan precisa. */
export function avisosLimite(
  p: Pick<PaddockCondition, 'limitedBy' | 'baseline' | 'position' | 'lastClearOn'>,
): string[] {
  const avisos: string[] = [];
  if (p.limitedBy.includes('STALE_OBSERVATION')) {
    avisos.push(`La última imagen clara es del ${fechaCorta(p.lastClearOn)}: el potrero pudo haber cambiado desde entonces.`);
  }
  if (p.limitedBy.includes('INSUFFICIENT_HISTORY')) {
    const b = p.baseline;
    const comparado = b
      ? `Se comparó con poco historial propio (${b.years} ${b.years === 1 ? 'año' : 'años'}, ${b.samples} ${b.samples === 1 ? 'imagen' : 'imágenes'} de esta época), así que puede no ser tan precisa.`
      : 'Se comparó con poco historial propio, así que puede no ser tan precisa.';
    avisos.push(p.position === null ? `${comparado} Con tan pocas imágenes no se puede decir si está dentro de lo normal.` : comparado);
  }
  return avisos;
}

/** Qué le falta a un potrero sin datos. Nunca un número inventado. */
export function motivoSinDatos(reason: NoDataReason | null, lastClearOn: string | null): string {
  switch (reason) {
    case 'NO_CLEAR_OBSERVATION':
      return 'Todavía no hay ninguna imagen clara de este potrero (nubes, sombra o poco terreno visible).';
    case 'STALE_OBSERVATION':
      return `La última imagen clara es del ${fechaCorta(lastClearOn)} y ya es muy vieja para opinar sobre cómo está hoy.`;
    case 'INSUFFICIENT_HISTORY':
      return 'Falta historial: todavía no hay suficientes años con imágenes claras de esta misma época para comparar.';
    case 'DEGENERATE_BASELINE':
      return 'El historial de este potrero tiene muy poca vegetación en esta época, y comparar contra eso no dice nada.';
    case 'INVALID_GEOMETRY':
      return 'El dibujo del potrero no es válido. Corregilo en Potreros.';
    case 'POLYGON_CHANGED':
      return 'Cambiaste el dibujo del potrero: hay que volver a procesar las imágenes con el contorno nuevo.';
    case 'POLYGON_COLLAPSES_WITH_BUFFER':
      return 'El potrero es demasiado angosto para medirlo con imágenes de 10 m: al descartar el borde no queda terreno para analizar.';
    default:
      return 'No hay datos suficientes para este potrero.';
  }
}

/**
 * Extremos (x1, x2) de la banda "normal" sobre el eje de fechas. El backend calcula esa banda
 * con ±15 días alrededor de la fecha de la ÚLTIMA imagen, así que sólo se dibuja sobre los
 * últimos 30 días de la serie: estirarla a todo el año diría algo que el dato no dice.
 * Devuelve valores que existen en la serie (el eje es de categorías) o `null` si no hay puntos.
 */
export function ventanaNormal(fechas: string[], dias = 30): { x1: string; x2: string } | null {
  const ok = fechas.filter((f) => /^\d{4}-\d{2}-\d{2}/.test(f)).sort();
  if (!ok.length) return null;
  const x2 = ok[ok.length - 1];
  const [y, m, d] = x2.slice(0, 10).split('-').map(Number);
  const corte = new Date(Date.UTC(y, m - 1, d - dias)).toISOString().slice(0, 10);
  const x1 = ok.find((f) => f.slice(0, 10) >= corte) ?? x2;
  return { x1, x2 };
}
