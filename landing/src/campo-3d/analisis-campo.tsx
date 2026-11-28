'use client';

import { useId, useMemo, useState, type PointerEvent as ToqueReact } from 'react';
import { formatFecha } from '@/lib/utils';
import { resumirAnalisis, useEventosDelCampo } from './analisis';

const numero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
const dosDecimales = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const mesCorto = (ym: string) => `${MES3[Number(ym.slice(5, 7)) - 1]} ${ym.slice(2, 4)}`;
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const COLORES = ['--c1', '--c2', '--c3', '--c4', '--c5', '--c6'];

interface Props {
  nombre: string;
  /** Cabezas por categoría, de la que más hay a la que menos. `null` mientras no se sabe. */
  composicion: [string, number][] | null;
  /** Potreros por estado del pasto: [estado, cantidad, color]. `null` si la cuenta no tiene el análisis de pasturas. */
  pasto: [string, number, string][] | null;
  onCerrar: () => void;
  clase: string;
}

/**
 * El análisis del campo del prototipo, dentro del 3D: cómo está compuesto el
 * rodeo, cómo vino la parición, los toros, la sanidad, la lluvia y los pesos.
 * Sale de los eventos del campo de los últimos dos años (`/analytics/activity`).
 */
export function AnalisisCampo({ nombre, composicion, pasto, onCerrar, clase }: Props) {
  const { eventos, cargando, fallo, recortado, desde } = useEventosDelCampo(true);
  const a = useMemo(() => resumirAnalisis(eventos), [eventos]);
  const total = composicion?.reduce((s, c) => s + c[1], 0) ?? 0;
  const p = a.paricion;
  const tono = (i: number) => (i * 7 < 30 ? 'var(--accent)' : i * 7 < 60 ? 'color-mix(in oklab, var(--accent) 55%, var(--solido))' : 'var(--paja)');
  const dato = (v: string) => (cargando ? '…' : v);

  return (
    <div id="analisis" className={clase.trim() || undefined} role="dialog" aria-label={`Análisis de ${nombre}`}>
      <header>
        <div><p className="sobre">Análisis del campo</p><h2>{nombre}</h2></div>
        <button type="button" onClick={onCerrar}>Cerrar</button>
      </header>
      <div className="kpis">
        <div className="tile"><span>Cabezas activas</span><b>{composicion ? numero.format(total) : '…'}</b></div>
        <div className="tile"><span>Partos registrados</span><b>{dato(numero.format(a.partos))}</b></div>
        <div className="tile"><span>Tactos registrados</span><b>{dato(numero.format(a.tactos))}</b></div>
        <div className="tile"><span>Lluvia registrada</span><b>{dato(a.lluvia.length ? `${numero.format(a.lluviaTotal)} mm` : 'Sin datos')}</b></div>
      </div>
      {fallo ? <p className="nota" role="alert">No se pudieron cargar todos los registros del campo: puede faltar algún gráfico.</p> : null}

      <section>
        <h3>Cómo está compuesto el rodeo</h3>
        <p>Cabezas activas por categoría.</p>
        {composicion?.length ? (
          <div className="torta">
            <div className="dona">
              <Torta partes={composicion.map(([nombreCat, v], i) => ({ nombre: nombreCat, valor: v, color: `var(${COLORES[Math.min(i, 5)]})` }))} />
              <p><b>{numero.format(total)}</b><span>cabezas</span></p>
            </div>
            <div className="leyenda">
              {composicion.map(([nombreCat, v], i) => (
                <span key={`${nombreCat}-${i}`}>
                  <i style={{ background: `var(${COLORES[Math.min(i, 5)]})` }} />{nombreCat}<b>{numero.format(v)}</b><em>{pct(v, total) === 0 ? '<1' : pct(v, total)}%</em>
                </span>
              ))}
            </div>
          </div>
        ) : <p>{composicion ? 'No hay animales activos cargados.' : 'Cargando los animales…'}</p>}
      </section>

      {pasto ? (
        <section>
          <h3>Estado del pasto</h3>
          <p>Potreros según la lectura satelital, comparada con lo normal de cada uno en esta época.</p>
          {pasto.length ? (
            <div className="torta">
              <div className="dona">
                <Torta partes={pasto.map(([estado, v, color]) => ({ nombre: estado, valor: v, color }))} />
                <p><b>{numero.format(pasto.reduce((s, x) => s + x[1], 0))}</b><span>potreros</span></p>
              </div>
              <div className="leyenda">
                {pasto.map(([estado, v, color]) => (
                  <span key={estado}><i style={{ background: color }} />{estado}<b>{numero.format(v)}</b></span>
                ))}
              </div>
            </div>
          ) : <p>Todavía no hay lecturas de pasto para este campo.</p>}
        </section>
      ) : null}

      <section>
        <h3>Cómo vino la parición</h3>
        {p ? (
          <>
            <div className="tercios">
              <div className="tile"><span><i style={{ background: 'var(--accent)' }} />Cabeza · primeros 30 días</span><b>{pct(p.cabeza, p.total)}%</b><span>{p.cabeza} partos</span></div>
              <div className="tile"><span><i style={{ background: tono(5) }} />Cuerpo · días 31 a 60</span><b>{pct(p.cuerpo, p.total)}%</b><span>{p.cuerpo} partos</span></div>
              <div className="tile"><span><i style={{ background: 'var(--paja)' }} />Cola · día 61 en adelante</span><b>{pct(p.cola, p.total)}%</b><span>{p.cola} partos</span></div>
            </div>
            <Columnas items={p.semanas.map((v, i) => ({ k: `S${i + 1}`, v, color: tono(i), titulo: `Semana ${i + 1}: ${v} partos` }))} />
            <p className="nota">
              Partos por semana. Temporada contada desde el {formatFecha(p.inicio)}; último parto cargado el {formatFecha(p.ultimo)}. {p.total} partos.
            </p>
          </>
        ) : <p>{cargando ? 'Cargando…' : 'No hay partos cargados en este campo en los últimos dos años.'}</p>}
      </section>

      <section>
        <h3>Crías por toro padre</h3>
        {a.padres.length ? <><p>Según el padre anotado en cada parto, tal como fue cargado.</p><Rank items={a.padres} /></> : <p>{cargando ? 'Cargando…' : 'No hay partos con padre anotado.'}</p>}
      </section>
      <section>
        <h3>Inseminaciones por toro</h3>
        {a.toros.length ? <><p>Servicios cargados, por toro.</p><Rank items={a.toros} /></> : <p>{cargando ? 'Cargando…' : 'No hay servicios cargados en este campo.'}</p>}
      </section>
      <section>
        <h3>Sanidad aplicada</h3>
        {a.sanidad.length ? <><p>Cantidad de aplicaciones por producto.</p><Rank items={a.sanidad} /></> : <p>{cargando ? 'Cargando…' : 'No hay sanidad cargada en este campo.'}</p>}
      </section>
      <section>
        <h3>Lluvia por mes</h3>
        {a.lluvia.length ? (
          <><p>Milímetros cargados a mano, sumados por mes.</p><Columnas items={a.lluvia.map(([ym, v]) => ({ k: mesCorto(ym), v, titulo: `${mesCorto(ym)}: ${numero.format(v)} mm` }))} /></>
        ) : <p>{cargando ? 'Cargando…' : 'No hay lluvias cargadas en este campo.'}</p>}
      </section>
      <section>
        <h3>Peso promedio en cada pesada</h3>
        {a.pesadas.length >= 2 ? (
          <>
            <p>Promedio de los animales pesados cada día (pesadas de 10 animales o más). Cada pesada puede ser de un lote distinto: tocá un punto para ver cuántos animales fueron.</p>
            <Linea puntos={a.pesadas.map(([f, kg, n]) => ({ etiqueta: formatFecha(f).slice(0, 5), valor: kg, detalle: `${n} animales pesados` }))} unidad="kg" color="var(--paja)" />
          </>
        ) : <p>{cargando ? 'Cargando…' : 'Hacen falta al menos dos pesadas de 10 animales o más para ver la evolución.'}</p>}
      </section>
      <section>
        <h3>Preñez</h3>
        <p>
          {cargando ? 'Cargando…' : !a.tactos ? 'No hay tactos cargados en este campo.'
            : a.prenez && a.prenez.vacias > 0
              ? `De ${numero.format(a.tactos)} tactos, ${numero.format(a.prenez.prenadas)} preñadas y ${numero.format(a.prenez.vacias)} vacías: ${pct(a.prenez.prenadas, a.prenez.prenadas + a.prenez.vacias)}% de preñez sobre las tactadas.`
              : `Hay ${numero.format(a.tactos)} tactos cargados y ninguno figura como vacía, así que el porcentaje de preñez no se puede calcular todavía.`}
        </p>
      </section>
      <p className="nota">
        Con los registros del campo desde el {formatFecha(desde)}.{recortado ? ' Hay más de 10.000 de algún tipo: se toman los más nuevos.' : ''}
      </p>
    </div>
  );
}

/** Dona: cada porción con separación y un mínimo visible. */
function Torta({ partes }: { partes: { nombre: string; valor: number; color: string }[] }) {
  const R = 44, C = 2 * Math.PI * R, vivas = partes.filter((x) => x.valor > 0), total = vivas.reduce((s, x) => s + x.valor, 0) || 1;
  const largos = vivas.map((x) => Math.max(3, (x.valor / total) * C)), k = C / largos.reduce((s, v) => s + v, 0);
  const inicios = largos.map((_, i) => largos.slice(0, i).reduce((s, v) => s + v * k, 0));
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={vivas.map((x) => `${x.nombre}: ${x.valor}`).join(', ')}>
      {vivas.map((x, i) => {
        const tramo = Math.max(0.8, largos[i] * k - 1.6);
        return (
          <circle key={`${x.nombre}-${i}`} cx="60" cy="60" r={R} fill="none" stroke={x.color} strokeWidth="17" strokeDasharray={`${tramo.toFixed(2)} ${(C - tramo).toFixed(2)}`} strokeDashoffset={(-inicios[i]).toFixed(2)}>
            <title>{x.nombre}: {x.valor}</title>
          </circle>
        );
      })}
    </svg>
  );
}

/** Lista con barra de proporción: nombre, cantidad y parte del total. */
function Rank({ items, max = 8 }: { items: [string, number][]; max?: number }) {
  const total = items.reduce((s, x) => s + x[1], 0) || 1, resto = items.slice(max).reduce((s, x) => s + x[1], 0);
  const filas = resto ? [...items.slice(0, max), [`Otros (${items.length - max})`, resto] as [string, number]] : items.slice(0, max);
  const mayor = Math.max(...filas.map((x) => x[1]), 1);
  return (
    <div className="rank">
      {filas.map(([k, v], i) => (
        <div key={`${k}-${i}`}>
          <span>{k}</span><b>{numero.format(v)}</b><em>{pct(v, total)}% del total</em>
          <i><u style={{ width: `${Math.max(2, (v / mayor) * 100)}%`, animationDelay: `${i * 50}ms` }} /></i>
        </div>
      ))}
    </div>
  );
}

function Columnas({ items }: { items: { k: string; v: number; color?: string; titulo: string }[] }) {
  const mayor = Math.max(...items.map((x) => x.v), 1), conNumero = items.length <= 16;
  return (
    <>
      <div className="columnas">
        {items.map((x, i) => (
          <div key={`${x.k}-${i}`} title={x.titulo}>
            {conNumero && x.v ? <b>{numero.format(x.v)}</b> : null}
            <i style={{ height: `${(x.v / mayor) * 82}%`, background: x.color, animationDelay: `${i * 25}ms` }} />
          </div>
        ))}
      </div>
      <div className="ejex">{items.map((x, i) => <span key={`${x.k}-${i}`}>{items.length > 14 && i % 2 ? '' : x.k}</span>)}</div>
    </>
  );
}

/** Línea con eje, grilla, área y lectura al pasar el dedo o el mouse. */
function Linea({ puntos, unidad, color }: { puntos: { etiqueta: string; valor: number; detalle?: string }[]; unidad: string; color: string }) {
  const id = useId(), [leyendo, setLeyendo] = useState<number | null>(null);
  const valores = puntos.map((x) => x.valor), min = Math.min(...valores), max = Math.max(...valores), aire = (max - min || Math.abs(max) || 1) * 0.12;
  const lo = min - aire, hi = max + aire, n = puntos.length;
  const X = (i: number) => (i / (n - 1)) * 300, Y = (v: number) => 120 - ((v - lo) / (hi - lo)) * 120;
  const P = puntos.map((x, i) => [X(i), Y(x.valor)]);
  let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`; // curva suave que no se pasa de los puntos
  for (let i = 0; i < n - 1; i++) {
    const medio = ((P[i][0] + P[i + 1][0]) / 2).toFixed(1);
    d += ` C${medio},${P[i][1].toFixed(1)} ${medio},${P[i + 1][1].toFixed(1)} ${P[i + 1][0].toFixed(1)},${P[i + 1][1].toFixed(1)}`;
  }
  const marcas = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * (k + 0.5)) / 4);
  const ejeX = Array.from(new Set([0, 1, 2, 3, 4].map((k) => Math.round((k / 4) * (n - 1)))));
  const ultimo = puntos[n - 1], cambio = puntos[0].valor ? (ultimo.valor - puntos[0].valor) / Math.abs(puntos[0].valor) : null;
  const ver = (e: ToqueReact<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setLeyendo(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (n - 1)));
  };
  const xl = leyendo === null ? 0 : (leyendo / (n - 1)) * 100, yl = leyendo === null ? 0 : (Y(puntos[leyendo].valor) / 120) * 100;

  return (
    <div className={`graf${leyendo === null ? '' : ' leyendo'}`} style={{ ['--col' as string]: color }}>
      <div className="fichas">
        <div><span>Último · {ultimo.etiqueta}</span><b>{numero.format(ultimo.valor)} <i>{unidad}</i></b></div>
        {cambio === null ? null : (
          <div><span>Desde {puntos[0].etiqueta}</span><b className={cambio >= 0 ? 'sube' : 'baja'}>{cambio >= 0 ? '▲' : '▼'} {Math.abs(Math.round(cambio * 100))}%</b></div>
        )}
        <div><span>Mínimo</span><b>{numero.format(min)}</b></div>
        <div><span>Máximo</span><b>{numero.format(max)}</b></div>
      </div>
      <div className="lienzo">
        <div className="ejey">{marcas.map((v) => <span key={v} style={{ top: `${(Y(v) / 120) * 100}%` }}>{numero.format(v)}</span>)}</div>
        <div className="trazo" onPointerMove={ver} onPointerDown={ver} onPointerLeave={() => setLeyendo(null)}>
          <svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".42" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient>
            </defs>
            {marcas.map((v) => <line key={v} x1="0" x2="300" y1={Y(v).toFixed(1)} y2={Y(v).toFixed(1)} stroke="var(--hair)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />)}
            <path d={`${d} L300,120 L0,120 Z`} fill={`url(#${id})`} />
            <path className="curva" d={d} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <i className="final" style={{ left: '100%', top: `${(P[n - 1][1] / 120) * 100}%` }} />
          <i className="cruz" style={{ left: `${xl}%` }} />
          <i className="punto" style={{ left: `${xl}%`, top: `${yl}%` }} />
          <div className="globo" style={{ left: `${Math.min(82, Math.max(18, xl))}%`, top: `${Math.max(0, yl)}%` }}>
            {leyendo === null ? null : (
              <><b>{dosDecimales.format(puntos[leyendo].valor).replace(/,00$/, '')} {unidad}</b><span>{puntos[leyendo].etiqueta}{puntos[leyendo].detalle ? ` · ${puntos[leyendo].detalle}` : ''}</span></>
            )}
          </div>
        </div>
      </div>
      <div className="ejex2">{ejeX.map((i) => <span key={i} style={{ left: `${(i / (n - 1)) * 100}%` }}>{puntos[i].etiqueta}</span>)}</div>
    </div>
  );
}
