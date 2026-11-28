'use client';

import { useState } from 'react';
import { useEvents } from '@/hooks/use-events';
import { ideOSinIde } from '@/lib/animal-ids';
import { eventConfig } from '@/lib/event-config';
import { enCastellano, RESULTADOS_DE_TACTO } from '@/lib/etiquetas-evento';
import { formatFecha } from '@/lib/utils';
import { edadEnTexto, type AnimalDelCampo } from './clasificar';
import { detalleDeEvento } from './evento';

const numero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
const dosDecimales = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const DIA = 864e5;

interface Props {
  animal: AnimalDelCampo;
  potrero: string | null;
  madre: AnimalDelCampo | undefined;
  crias: AnimalDelCampo[];
  /** Ir a otro animal de la familia. */
  alIr: (a: AnimalDelCampo) => void;
  onCerrar: () => void;
  /** ` sale` mientras se va, para la animación de salida. */
  clase: string;
}

/**
 * La ficha de un animal sobre el campo, como en el prototipo: quién es, cuatro
 * números, su familia y la trazabilidad. Todo sale de la actividad del animal
 * (`/analytics/activity`); la ficha completa de la app queda a un toque.
 */
export function FichaAnimal({ animal, potrero, madre, crias, alIr, onCerrar, clase }: Props) {
  const eventos = useEvents({ animalId: animal.id, limit: 200 });
  const [hoy] = useState(() => Date.now());
  const items = eventos.data?.items ?? []; // del más nuevo al más viejo
  const edad = edadEnTexto(animal.birthDate, hoy);

  // Sólo cuentan los pesajes cargados como tales: el peso de la ficha de una vaca suele ser el de su ternero al nacer.
  const pesajes = items.filter((e) => e.type === 'WEIGHING' && Number.isFinite(Number(e.weight)) && Number(e.weight) > 0);
  const ultimoPeso = pesajes[0], primerPeso = pesajes.at(-1);
  const dias = ultimoPeso && primerPeso ? (Date.parse(ultimoPeso.eventDate) - Date.parse(primerPeso.eventDate)) / DIA : 0;
  const ganancia = pesajes.length >= 2 && dias > 0 ? (Number(ultimoPeso.weight) - Number(primerPeso!.weight)) / dias : null;
  const alNacer = /^terner/i.test(animal.senasaCategory ?? '') && animal.currentWeight && Number(animal.currentWeight) < 60 ? Number(animal.currentWeight) : null;
  const ultimo = items[0], tacto = items.find((e) => e.type === 'PALPATION'), partos = items.filter((e) => e.type === 'BIRTH').length;
  const cuarto: [string, string] = tacto
    ? [`Último tacto · ${formatFecha(tacto.eventDate)}`, enCastellano(tacto.palpationResult, RESULTADOS_DE_TACTO) ?? 'Sin resultado']
    : partos
      ? ['Partos registrados', String(partos)]
      : ['Edad', edad ?? 'Sin fecha de nacimiento'];
  const cargando = eventos.isLoading;

  return (
    <div id="ficha" className={`vidrio3d${clase}`} role="dialog" aria-label={`Animal ${animal.visualId || ideOSinIde(animal.electronicId)}`}>
      <header>
        <h2>
          {animal.senasaCategory || 'Animal'} {animal.visualId || 'sin número'}
          <small>{ideOSinIde(animal.electronicId)}</small>
          <small>{[animal.breed, edad, potrero ? `potrero ${potrero}` : null].filter(Boolean).join(' · ')}</small>
        </h2>
        <button type="button" onClick={onCerrar}>Cerrar</button>
      </header>

      <div className="tiles">
        <div className="tile">
          <span>{ultimoPeso ? `Peso · ${formatFecha(ultimoPeso.eventDate)}` : alNacer ? 'Peso al nacer' : 'Peso'}</span>
          <b>{cargando ? '…' : ultimoPeso ? `${numero.format(Number(ultimoPeso.weight))} kg` : alNacer ? `${numero.format(alNacer)} kg` : 'Sin datos'}</b>
        </div>
        <div className="tile">
          <span>Ganancia por día</span>
          <b>{cargando ? '…' : ganancia !== null ? `${dosDecimales.format(ganancia)} kg` : pesajes.length === 1 ? 'Un solo pesaje' : 'Sin datos'}</b>
        </div>
        <div className="tile">
          <span>Último registro</span>
          <b>{cargando ? '…' : ultimo ? formatFecha(ultimo.eventDate) : 'Ninguno'}</b>
          {ultimo ? <span>{eventConfig(ultimo.type).label}</span> : null}
        </div>
        <div className="tile">
          <span>{cuarto[0]}</span>
          <b>{cargando ? '…' : cuarto[1]}</b>
        </div>
      </div>

      {madre || crias.length ? (
        <>
          <h3>Familia</h3>
          <div className="fam">
            {madre ? <button type="button" onClick={() => alIr(madre)}>Madre {madre.visualId || 'sin número'}</button> : null}
            {crias.map((c) => (
              <button key={c.id} type="button" onClick={() => alIr(c)}>Cría {c.visualId || 'sin número'}</button>
            ))}
          </div>
        </>
      ) : null}

      <h3>Trazabilidad{eventos.data ? ` · ${eventos.data.total} registros` : ''}</h3>
      {cargando ? (
        <p className="nota">Cargando el historial…</p>
      ) : eventos.isError ? (
        <p className="nota" role="alert">No se pudo cargar el historial.</p>
      ) : items.length === 0 ? (
        <p className="muted">Este animal no tiene registros cargados.</p>
      ) : (
        <ul className="linea">
          {items.map((e) => {
            const detalle = detalleDeEvento(e);
            return (
              <li key={e.id} data-t={e.type}>
                <time>{formatFecha(e.eventDate)}</time>
                <div>
                  <strong>{eventConfig(e.type).label}</strong>
                  {detalle ? <><br />{detalle}</> : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <a className="ancho enlace" href="#reservar">Quiero esto en mi campo</a>
    </div>
  );
}
