'use client';

import { useState } from 'react';
import type { FichaPotrero, PastoDelPotrero } from './campo-escena';

const numero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
const dosDecimales = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Orden = 'cabezas' | 'carga' | 'nombre';
const ORDENES: [Orden, string][] = [['cabezas', 'Más cabezas'], ['carga', 'Más carga'], ['nombre', 'Por nombre']];
const carga = (p: FichaPotrero) => (p.hectareas && p.cabezas ? p.cabezas / p.hectareas : 0);

interface Props {
  nombre: string;
  hectareas: number | null;
  /** `null` mientras no se sabe (el listado de animales está llegando o falló). */
  cabezas: number | null;
  /** Animales activos que no están en ningún potrero dibujado. */
  sinPotrero: number | null;
  potreros: FichaPotrero[];
  /** El estado del pasto por potrero. `null` si la cuenta no tiene el análisis de pasturas. */
  pasto: Map<number, PastoDelPotrero> | null;
  alElegir: (id: number) => void;
  onCerrar: () => void;
  clase: string;
}

/**
 * El tablero de potreros del prototipo: los números del campo arriba y, abajo,
 * cada potrero con sus cabezas, su carga y hace cuánto está ocupado. Tocar uno
 * lleva a ese potrero en el mapa. Sale de lo mismo que ya cargó la pantalla.
 */
export function TableroPotreros({ nombre, hectareas, cabezas, sinPotrero, potreros, pasto, alElegir, onCerrar, clase }: Props) {
  const [orden, setOrden] = useState<Orden>('cabezas');
  const superficie = hectareas ?? potreros.reduce((s, p) => s + (p.hectareas ?? 0), 0);
  const ocupados = potreros.filter((p) => p.cabezas > 0).length;
  const porNombre = (a: FichaPotrero, b: FichaPotrero) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true });
  const lista = [...potreros].sort((a, b) =>
    (orden === 'cabezas' ? b.cabezas - a.cabezas : orden === 'carga' ? carga(b) - carga(a) : 0) || porNombre(a, b));

  return (
    <div id="tablero" className={`vidrio3d${clase}`} role="dialog" aria-label={`Potreros de ${nombre}`}>
      <header>
        <div><p className="sobre">Potreros</p><h2>{nombre}</h2></div>
        <button type="button" onClick={onCerrar}>Cerrar</button>
      </header>
      <div className="tiles">
        <div className="tile"><span>Superficie</span><b>{superficie ? `${numero.format(superficie)} ha` : 'Sin datos'}</b><span>{potreros.length} potreros dibujados</span></div>
        <div className="tile"><span>Cabezas activas</span><b>{cabezas === null ? '…' : numero.format(cabezas)}</b>{sinPotrero === null ? null : <span>{numero.format(sinPotrero)} sin potrero en el mapa</span>}</div>
        <div className="tile"><span>Carga del campo</span><b>{cabezas === null ? '…' : superficie ? `${dosDecimales.format(cabezas / superficie)} cab/ha` : 'Sin datos'}</b></div>
        <div className="tile"><span>Potreros ocupados</span><b>{ocupados} de {potreros.length}</b></div>
      </div>

      <h3>Potreros</h3>
      <div className="orden">
        Ordenar:
        {ORDENES.map(([k, rotulo]) => (
          <button key={k} type="button" aria-pressed={orden === k} onClick={() => setOrden(k)}>{rotulo}</button>
        ))}
      </div>
      <div className="pots">
        {lista.map((p) => (
          <button key={p.id} type="button" className="pot" onClick={() => alElegir(p.id)}>
            <span>
              <strong>{p.nombre}</strong>
              <small>{p.recurso || 'Recurso sin cargar'}{p.hectareas !== null ? ` · ${numero.format(p.hectareas)} ha` : ''}</small>
              {pasto?.get(p.id) ? <small className="pastoFila"><em style={{ background: pasto.get(p.id)!.color }} />Pasto: {pasto.get(p.id)!.estado.toLowerCase()}</small> : null}
            </span>
            <span><small>Cabezas</small><b>{numero.format(p.cabezas)}</b></span>
            <span><small>Carga</small>{carga(p) ? <><b>{dosDecimales.format(carga(p))}</b> <i>cab/ha</i></> : <b>—</b>}</span>
            <span><small>Ocupado hace</small>{p.dias !== null && p.cabezas ? <><b>{p.dias}</b> <i>{p.dias === 1 ? 'día' : 'días'}</i></> : <b>—</b>}</span>
            <span>
              <small>Hacienda</small>
              {p.categorias.length ? p.categorias.slice(0, 3).map((c, i) => <small key={`${c.nombre}-${i}`}>{numero.format(c.cabezas)} {c.nombre}</small>) : <b>—</b>}
            </span>
          </button>
        ))}
      </div>
      <p className="nota">Las cabezas son los animales que hoy están en cada potrero. La carga es cabezas por hectárea.{pasto ? ' El pasto es la lectura satelital comparada con lo normal de ese potrero en esta época.' : ''}</p>
    </div>
  );
}
