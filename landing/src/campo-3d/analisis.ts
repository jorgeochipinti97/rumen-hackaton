'use client';

import { eventosDelCampo } from './simulado';
import type { ActivityItem } from '@/types/api.types';

/** Lo que entra en el análisis: los eventos del campo de los últimos dos años, por tipo. */
const TIPOS = ['BIRTH', 'SERVICE', 'HEALTH', 'WEIGHING', 'PALPATION', 'RAIN'] as const;
type Tipo = (typeof TIPOS)[number];
/** El tope que admite la API por pedido. */
const TOPE = 10_000;
const DIA = 864e5;

export type EventosDelCampo = Record<Tipo, ActivityItem[]>;

/**
 * Los eventos del campo para el análisis, un pedido por tipo a `/analytics/activity`
 * (lo mismo que usa Actividad). Sólo se piden cuando se abre el análisis.
 */
export function useEventosDelCampo(activo: boolean) {
  // Landing: los eventos salen de la hacienda simulada (en rumen360 van a la API).
  const desde = new Date(new Date().setFullYear(new Date().getFullYear() - 2)).toISOString().slice(0, 10);
  const eventos = (activo ? eventosDelCampo() : Object.fromEntries(TIPOS.map((t) => [t, []]))) as EventosDelCampo;
  return { eventos, cargando: false, fallo: false, recortado: false, desde };
}

export interface Paricion {
  /** Partos de la temporada y cuándo arranca (primer parto). */
  total: number;
  inicio: string;
  ultimo: string;
  /** Cabeza: primeros 30 días. Cuerpo: del 31 al 60. Cola: del 61 en adelante. */
  cabeza: number;
  cuerpo: number;
  cola: number;
  /** Partos por semana desde el inicio (la última junta todo lo que sigue). */
  semanas: number[];
}

export interface Analisis {
  partos: number;
  paricion: Paricion | null;
  /** [nombre, cantidad], de mayor a menor. */
  padres: [string, number][];
  toros: [string, number][];
  sanidad: [string, number][];
  /** [mes `YYYY-MM`, milímetros]. */
  lluvia: [string, number][];
  lluviaTotal: number;
  /** [día `YYYY-MM-DD`, kilos promedio, animales pesados]. Sólo pesadas de 10 animales o más. */
  pesadas: [string, number, number][];
  tactos: number;
  /** Preñadas y vacías, sólo si todos los tactos tienen un resultado conocido. */
  prenez: { prenadas: number; vacias: number } | null;
}

const contar = (items: ActivityItem[], clave: (e: ActivityItem) => string): [string, number][] => {
  const m = new Map<string, number>();
  for (const e of items) m.set(clave(e), (m.get(clave(e)) ?? 0) + 1);
  return Array.from(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'));
};
const dia = (e: ActivityItem) => e.eventDate.slice(0, 10);

/** Los números del análisis a partir de los eventos. Sin React: se prueba solo. */
export function resumirAnalisis(ev: EventosDelCampo): Analisis {
  // Parición: la última temporada (los partos de los 200 días anteriores al último), contada
  // desde su primer parto. Se saltea el 2 % más temprano: un parto suelto no marca el arranque.
  let paricion: Paricion | null = null;
  const fechas = ev.BIRTH.map(dia).sort();
  if (fechas.length) {
    const fin = Date.parse(fechas[fechas.length - 1]);
    const temporada = fechas.filter((f) => fin - Date.parse(f) < 200 * DIA);
    const inicio = temporada[Math.floor(temporada.length * 0.02)];
    const dias = temporada.map((f) => Math.max(0, Math.round((Date.parse(f) - Date.parse(inicio)) / DIA)));
    const semanas = Array.from({ length: Math.min(20, Math.floor(Math.max(...dias) / 7) + 1) }, () => 0);
    for (const d of dias) semanas[Math.min(semanas.length - 1, Math.floor(d / 7))]++;
    const cabeza = dias.filter((d) => d < 30).length, cuerpo = dias.filter((d) => d >= 30 && d < 60).length;
    paricion = { total: dias.length, inicio, ultimo: fechas[fechas.length - 1], cabeza, cuerpo, cola: dias.length - cabeza - cuerpo, semanas };
  }

  const lluviaMes = new Map<string, number>();
  for (const e of ev.RAIN) {
    const mm = Number(e.millimeters);
    if (Number.isFinite(mm)) lluviaMes.set(e.eventDate.slice(0, 7), (lluviaMes.get(e.eventDate.slice(0, 7)) ?? 0) + mm);
  }
  const lluvia = Array.from(lluviaMes).sort((a, b) => a[0].localeCompare(b[0]));

  const porDia = new Map<string, { s: number; n: number }>();
  for (const e of ev.WEIGHING) {
    const kg = Number(e.weight);
    if (!Number.isFinite(kg) || kg <= 0) continue;
    const d = porDia.get(dia(e)) ?? { s: 0, n: 0 };
    d.s += kg;
    d.n++;
    porDia.set(dia(e), d);
  }
  const pesadas = Array.from(porDia).filter(([, d]) => d.n >= 10).sort((a, b) => a[0].localeCompare(b[0]))
    .map(([f, d]) => [f, d.s / d.n, d.n] as [string, number, number]);

  // El resultado del tacto es texto libre en muchas cargas: el porcentaje sólo se saca si todos son de los conocidos.
  const resultados = ev.PALPATION.map((e) => e.palpationResult);
  const conocidos = resultados.every((r) => r === 'PREGNANT' || r === 'EMPTY' || r === 'UNCERTAIN');
  const prenez = resultados.length && conocidos
    ? { prenadas: resultados.filter((r) => r === 'PREGNANT').length, vacias: resultados.filter((r) => r === 'EMPTY').length }
    : null;

  return {
    partos: ev.BIRTH.length,
    paricion,
    padres: contar(ev.BIRTH, (e) => e.fatherName?.trim().toUpperCase() || 'SIN PADRE ANOTADO'),
    toros: contar(ev.SERVICE, (e) => e.bullName?.trim() || 'Sin toro anotado'),
    sanidad: contar(ev.HEALTH, (e) => e.productName?.trim() || 'Sin nombre'),
    lluvia,
    lluviaTotal: lluvia.reduce((s, l) => s + l[1], 0),
    pesadas,
    tactos: ev.PALPATION.length,
    prenez,
  };
}
