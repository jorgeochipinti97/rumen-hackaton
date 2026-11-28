'use client';

import { eventosDelCampo } from './simulado';
import type { ActivityItem } from '@/types/api.types';

const TIPOS = ['BIRTH', 'SERVICE', 'HEALTH', 'WEIGHING', 'PALPATION', 'RAIN'] as const;
type Tipo = (typeof TIPOS)[number];
const TOPE = 10_000;
const DIA = 864e5;

export type EventosDelCampo = Record<Tipo, ActivityItem[]>;

export function useEventosDelCampo(activo: boolean) {
  const desde = new Date(new Date().setFullYear(new Date().getFullYear() - 2)).toISOString().slice(0, 10);
  const eventos = (activo ? eventosDelCampo() : Object.fromEntries(TIPOS.map((t) => [t, []]))) as EventosDelCampo;
  return { eventos, cargando: false, fallo: false, recortado: false, desde };
}

export interface Paricion {
  total: number;
  inicio: string;
  ultimo: string;
  cabeza: number;
  cuerpo: number;
  cola: number;
  semanas: number[];
}

export interface Analisis {
  partos: number;
  paricion: Paricion | null;
  padres: [string, number][];
  toros: [string, number][];
  sanidad: [string, number][];
  lluvia: [string, number][];
  lluviaTotal: number;
  pesadas: [string, number, number][];
  tactos: number;
  prenez: { prenadas: number; vacias: number } | null;
}

const contar = (items: ActivityItem[], clave: (e: ActivityItem) => string): [string, number][] => {
  const m = new Map<string, number>();
  for (const e of items) m.set(clave(e), (m.get(clave(e)) ?? 0) + 1);
  return Array.from(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'));
};
const dia = (e: ActivityItem) => e.eventDate.slice(0, 10);

export function resumirAnalisis(ev: EventosDelCampo): Analisis {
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
