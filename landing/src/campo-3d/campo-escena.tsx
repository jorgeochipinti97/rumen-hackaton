'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ToqueReact, type ReactNode } from 'react';
import { anillosDe, crearCampo, proyeccionPara, solEn, TOPE_CUERPOS, type AnimalEscena, type CampoVivo, type DatosCampo, type Mando } from '@/modulos/campo-3d';
import { useClimaDelCampo } from './clima';
import { ideOSinIde } from '@/lib/animal-ids';
import { contarMapa } from '@/lib/contar-mapa';
import { COLOR_POSICION } from '@/lib/pasture-map-colors';
import { buscarAnimales, pelajeDe, type AnimalDelCampo } from './clasificar';
import { AnalisisCampo } from './analisis-campo';
import { FichaAnimal } from './ficha-animal';
import { TableroPotreros } from './tablero-potreros';
import estilos from './campo-3d.module.css';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';
const numero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
const dosDecimales = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Los mismos colores y palabras que el mapa de Potreros. Una lectura preliminar va en el mismo color, más apagado. */
const LEYENDA_PASTO: [string, string][] = [
  [COLOR_POSICION.WITHIN_RANGE, 'Pasto normal'], [COLOR_POSICION.ABOVE_RANGE, 'Por encima'],
  [COLOR_POSICION.BELOW_RANGE, 'Por debajo'], [COLOR_POSICION.SIN_DATOS, 'Sin datos suficientes'],
];

/** Lo que muestra la tarjeta de un potrero al elegirlo. */
export interface FichaPotrero {
  id: number;
  nombre: string;
  hectareas: number | null;
  recurso: string | null;
  cabezas: number;
  categorias: { nombre: string; cabezas: number }[];
  /** Días que lleva ocupado, si se sabe. */
  dias: number | null;
}

interface Props {
  /** La forma del campo. Tiene que ser estable: cada vez que cambia se rehace la escena entera. */
  datos: DatosCampo;
  fichas: Map<number, FichaPotrero>;
  /** La hacienda para dibujar y sus datos para la ficha y el buscador. */
  rodeo: AnimalEscena[];
  animales: AnimalDelCampo[];
  /** `true` mientras llega el listado de animales: las cabezas todavía no se saben. */
  haciendaCargando: boolean;
  haciendaFallo: boolean;
  alReintentar: () => void;
  /** El campo que se ve y los que la cuenta puede elegir. */
  campo: { id: number; nombre: string; hectareas: number | null };
  campos: { id: number; nombre: string }[];
  alCambiarCampo: (id: number, nombre: string) => void;
  /** El estado del pasto de cada potrero. `null` si la cuenta no tiene el análisis de pasturas: no se muestra nada. */
  pasto: Map<number, PastoDelPotrero> | null;
}

export interface PastoDelPotrero {
  color: string;
  /** «Dentro de lo normal», «Sin datos suficientes»… */
  estado: string;
  /** «aprox. 84 % de lo normal · Bajando», si hay lectura. */
  detalle: string | null;
  /** Qué le falta o por qué la lectura es preliminar. */
  nota: string | null;
}

/** Las teclas que manejan la vista: flechas para moverse, + y − para el zoom. */
const TECLAS: Record<string, Partial<Mando>> = {
  ArrowUp: { y: -1 }, ArrowDown: { y: 1 }, ArrowLeft: { x: -1 }, ArrowRight: { x: 1 }, '+': { zoom: -1 }, '-': { zoom: 1 },
};
const SIN_MANDO = 'campo3d.sinMando';

/** Mantiene montado lo que se cierra hasta que termina su animación de salida. */
function usePresencia(abierto: boolean, ms = 250) {
  const [montado, setMontado] = useState(abierto);
  if (abierto && !montado) setMontado(true);
  useEffect(() => {
    if (abierto) return;
    const t = setTimeout(() => setMontado(false), ms);
    return () => clearTimeout(t);
  }, [abierto, ms]);
  return { montado, clase: montado && !abierto ? ' sale' : '' };
}
/** El último valor que no fue vacío: lo que se sigue mostrando mientras la tarjeta se va. */
function useUltimo<T>(valor: T | undefined): T | undefined {
  const [ultimo, setUltimo] = useState(valor);
  if (valor !== undefined && valor !== ultimo) setUltimo(valor);
  return valor ?? ultimo;
}

/**
 * El campo en 3D a pantalla completa, con la interfaz del prototipo aprobado:
 * barra con el campo y las vistas, buscador, capas, tarjetas y los controles con
 * palancas. Los estilos salen tal cual de ese prototipo (`campo-3d.module.css`).
 *
 * En el teléfono tapa todo; en la compu ocupa lo que ocupa el contenido (todo
 * menos el menú lateral). Lo que cambia seguido —cabezas, animales— no rehace
 * la escena: sólo repinta las etiquetas o vuelve a poner la hacienda.
 */
export default function CampoEscena({ datos, fichas, rodeo, animales, haciendaCargando, haciendaFallo, alReintentar, campo: elCampo, campos, alCambiarCampo, pasto }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const barra = useRef<HTMLDivElement>(null);
  const campo = useRef<CampoVivo | null>(null);
  const [potreroId, setPotreroId] = useState<number | null>(null);
  const [animalId, setAnimalId] = useState<number | null>(null);
  const [vista, setVista] = useState<'mapa' | 'potreros' | 'analisis'>('mapa');
  const [menu, setMenu] = useState<'campo' | 'buscar' | 'capas' | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [movimiento, setMovimiento] = useState(true);
  const [verPotreros, setVerPotreros] = useState(true);
  const [numeros, setNumeros] = useState(true);
  const [verPasto, setVerPasto] = useState(true);
  // La hora y el clima reales del campo: el sol según dónde está el campo, no el teléfono.
  const [real, setReal] = useState(true);
  const centro = useMemo(() => {
    const p = proyeccionPara([...anillosDe(datos.perimetro), ...datos.potreros.flatMap((x) => anillosDe(x.geo))].flatMap((a) => a[0]));
    return p ? { lat: p.lat(0), lon: p.lon(0) } : null;
  }, [datos]);
  const clima = useClimaDelCampo(centro, real);
  const [cielo, setCielo] = useState('');
  const [sinMando, setSinMando] = useState(true);
  const [pista, setPista] = useState(true);
  const [sinGraficos, setSinGraficos] = useState(false);

  // La escena ocupa lo que ocupa el contenido: empieza donde termina el menú lateral (que se
  // pliega), llega hasta el panel de Rumen IA si está abierto, y deja a la vista el aviso de
  // modo soporte si lo hay. Se mide antes de pintar, sin estado: si no, un cuadro tapa el menú.
  useLayoutEffect(() => {
    const el = caja.current, main = el?.closest('main');
    if (!el) return;
    // Landing: la escena es la primera pantalla, no la pantalla de la app. Ocupa
    // la sección que la contiene (que la recorta) y no mide el menú lateral.
    const medir = () => {
      Object.assign(el.style, { position: 'absolute', top: '0px', left: '0px', right: '0px', bottom: '0px' });
      if (barra.current) el.style.setProperty('--barra', `${Math.round(barra.current.getBoundingClientRect().bottom - el.getBoundingClientRect().top)}px`);
    };
    medir();
    const observador = new ResizeObserver(medir);
    if (main) observador.observe(main);
    if (barra.current) observador.observe(barra.current);
    window.addEventListener('resize', medir);
    return () => {
      observador.disconnect();
      window.removeEventListener('resize', medir);
    };
  }, []);

  useEffect(() => {
    if (!marco.current) return;
    // Un lienzo nuevo por escena: al cerrar una escena se suelta su contexto WebGL, y un
    // lienzo con el contexto perdido no sirve para armar otra.
    const lienzo = document.createElement('canvas');
    marco.current.append(lienzo);
    let vivo: CampoVivo | null = null;
    try {
      vivo = crearCampo(lienzo, datos, {
        token: MAPBOX_TOKEN,
        tipografia: getComputedStyle(document.body).fontFamily,
        alElegir: (id) => {
          setAnimalId(null);
          setPotreroId(id);
        },
        alElegirAnimal: (id) => {
          setPotreroId(null);
          setAnimalId(id);
          campo.current?.irAAnimal(id); // lo trae al centro de lo que queda a la vista
        },
      });
    } catch (e) {
      console.error('Campo 3D: no se pudo armar la escena', e);
      queueMicrotask(() => setSinGraficos(true));
    }
    campo.current = vivo;
    if (vivo && MAPBOX_TOKEN) contarMapa('campo-3d');
    return () => {
      vivo?.destruir();
      campo.current = null;
      lienzo.remove();
    };
  }, [datos]);

  // Van después del efecto que crea la escena y también dependen de `datos`:
  // una escena recién hecha arranca vacía y sin nada elegido.
  useEffect(() => {
    campo.current?.etiquetar(new Map(Array.from(fichas, ([id, f]) => [id, f.cabezas ? String(f.cabezas) : ''])));
  }, [fichas, datos]);
  useEffect(() => {
    campo.current?.poblar(rodeo);
  }, [rodeo, datos]);
  useEffect(() => {
    campo.current?.elegir(potreroId);
  }, [potreroId, datos]);
  useEffect(() => {
    campo.current?.marcarAnimal(animalId);
  }, [animalId, rodeo, datos]);
  useEffect(() => {
    campo.current?.animar(movimiento);
  }, [movimiento, datos]);
  useEffect(() => {
    campo.current?.verPotreros(verPotreros);
  }, [verPotreros, datos]);
  useEffect(() => {
    campo.current?.numerar(numeros);
  }, [numeros, datos]);
  useEffect(() => {
    if (!real || !centro) {
      campo.current?.ambientar(null);
      return;
    }
    const poner = () => {
      const sol = solEn(new Date(), centro.lat, centro.lon);
      campo.current?.ambientar({ ...sol, nubes: clima?.nubes ?? 0, lluvia: clima?.lluvia ?? 0 });
      const luz = sol.altura < -6 ? 'de noche' : sol.altura < 6 ? 'con el sol en el horizonte' : 'de día';
      const tiempo = !clima ? null : clima.lluvia > 0.05 ? 'llueve' : clima.nubes > 0.7 ? 'nublado' : clima.nubes > 0.3 ? 'algo nublado' : 'despejado';
      setCielo([luz, tiempo].filter(Boolean).join(', '));
    };
    poner();
    const cada = setInterval(poner, 5 * 60_000); // el sol se mueve
    return () => clearInterval(cada);
  }, [real, centro, clima, datos]);
  useEffect(() => {
    campo.current?.tenir(pasto && verPasto ? new Map(Array.from(pasto, ([id, p]) => [id, p.color])) : null);
  }, [pasto, verPasto, datos]);
  // En el teléfono las tarjetas son hojas que suben desde abajo: la vista se corre para que
  // lo elegido quede en la parte libre y no debajo de la hoja.
  useEffect(() => {
    const angosto = window.matchMedia('(max-width: 720px)');
    // El centro de la vista va al medio de lo que queda libre: entre la barra de arriba y la hoja.
    const aplicar = () => {
      const el = caja.current, hoja = el?.querySelector<HTMLElement>('#ficha, #potrero');
      if (!el || !hoja || !angosto.matches || (potreroId === null && animalId === null)) return campo.current?.desviar(0);
      const alto = el.clientHeight || 1, arriba = barra.current ? barra.current.getBoundingClientRect().bottom - el.getBoundingClientRect().top : 0;
      const libre = (arriba + (alto - hoja.offsetHeight)) / 2; // la hoja se apoya abajo: su borde de arriba no depende de la animación
      campo.current?.desviar(Math.max(0, Math.min(0.4, (alto / 2 - libre) / alto)));
    };
    aplicar();
    const t = setTimeout(aplicar, 350); // la barra se achica al abrirse la hoja: se mide de nuevo cuando terminó
    angosto.addEventListener('change', aplicar);
    return () => {
      clearTimeout(t);
      angosto.removeEventListener('change', aplicar);
    };
  }, [potreroId, animalId, datos]);

  // Los controles guardados se recuerdan; la ayuda se va sola.
  useEffect(() => {
    try {
      if (localStorage.getItem(SIN_MANDO) === '') queueMicrotask(() => setSinMando(false));
    } catch {}
    const t = setTimeout(() => setPista(false), 6500);
    return () => clearTimeout(t);
  }, []);
  const guardarMando = (oculto: boolean) => {
    setSinMando(oculto);
    try {
      localStorage.setItem(SIN_MANDO, oculto ? '1' : '');
    } catch {}
  };
  // Tocar afuera o Escape cierra el menú abierto.
  useEffect(() => {
    if (!menu) return;
    const afuera = (e: PointerEvent) => {
      if (!(e.target as Element).closest('[data-menu]')) setMenu(null);
    };
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(null);
    };
    window.addEventListener('pointerdown', afuera);
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('pointerdown', afuera);
      window.removeEventListener('keydown', tecla);
    };
  }, [menu]);

  const porId = useMemo(() => new Map(animales.map((a) => [a.id, a])), [animales]);
  const hallados = useMemo(() => buscarAnimales(animales, busqueda), [animales, busqueda]);
  const enElMapa = useMemo(() => rodeo.reduce((n, a) => n + (fichas.has(a.potreroId) ? 1 : 0), 0), [rodeo, fichas]);
  const potrero = useUltimo(potreroId !== null ? fichas.get(potreroId) : undefined);
  const animal = useUltimo(animalId !== null ? porId.get(animalId) : undefined);
  const pastoDelPotrero = potrero ? pasto?.get(potrero.id) : undefined;
  // Para el análisis: cuántos potreros dibujados hay en cada estado, del más común al menos.
  const pastoPorEstado = useMemo(() => {
    if (!pasto) return null;
    const cuenta = new Map<string, [string, number, string]>();
    fichas.forEach((_, id) => {
      const p = pasto.get(id);
      if (!p) return;
      const fila = cuenta.get(p.estado) ?? [p.estado, 0, p.color];
      fila[1]++;
      cuenta.set(p.estado, fila);
    });
    return Array.from(cuenta.values()).sort((a, b) => b[1] - a[1]);
  }, [pasto, fichas]);
  const hojaPotrero = usePresencia(potreroId !== null && fichas.has(potreroId));
  const hojaAnimal = usePresencia(animalId !== null && porId.has(animalId));
  const tablero = usePresencia(vista === 'potreros'), analisis = usePresencia(vista === 'analisis');
  const composicion = useMemo(() => {
    const cuenta = new Map<string, number>();
    for (const a of animales) cuenta.set(a.senasaCategory?.trim() || 'Sin categoría', (cuenta.get(a.senasaCategory?.trim() || 'Sin categoría') ?? 0) + 1);
    return Array.from(cuenta).sort((a, b) => b[1] - a[1]);
  }, [animales]);
  const abrirVista = (v: 'potreros' | 'analisis') => {
    setMenu(null);
    setAnimalId(null);
    setPotreroId(null);
    setVista(v);
  };
  const menuCampo = usePresencia(menu === 'campo'), menuBuscar = usePresencia(menu === 'buscar'), menuCapas = usePresencia(menu === 'capas');

  const mandar = (cambio: Partial<Mando>) => {
    setPista(false);
    if (campo.current) Object.assign(campo.current.mando, cambio);
  };
  const conTecla = (e: KeyboardEvent<HTMLDivElement>, apretada: boolean) => {
    const cambio = TECLAS[e.key];
    if (!cambio) return;
    e.preventDefault();
    mandar(apretada ? cambio : Object.fromEntries(Object.keys(cambio).map((k) => [k, 0])));
  };
  const abrirPotrero = (id: number, volar: boolean) => {
    setVista('mapa');
    setAnimalId(null);
    setPotreroId(id);
    if (volar) campo.current?.irAPotrero(id);
  };
  const abrirAnimal = (a: AnimalDelCampo) => {
    setMenu(null);
    setBusqueda('');
    setVista('mapa');
    setPotreroId(null);
    setAnimalId(a.id);
    campo.current?.irAAnimal(a.id);
  };
  // Landing: atajo directo a cada tropa, sin abrir antes la ficha del potrero.
  const verTropa = (id: number) => {
    setVista('mapa');
    setAnimalId(null);
    setPotreroId(id);
    campo.current?.irATropa(id);
  };
  const tropas = useMemo(
    () => Array.from(fichas.values()).filter((f) => f.cabezas > 0).sort((a, b) => b.cabezas - a.cabezas),
    [fichas],
  );
  const alternar = (m: NonNullable<typeof menu>) => setMenu((abierto) => (abierto === m ? null : m));
  // Sin el listado de animales no hay total: no se muestra un 0 que no es cierto.
  const cabezas = haciendaCargando || haciendaFallo ? null : animales.length, texto = busqueda.replace(/\s+/g, '');
  const pelajes = useMemo(() => {
    const cuenta = new Map<string, number>();
    for (const a of animales) cuenta.set(a.breed?.trim() || 'Sin raza cargada', (cuenta.get(a.breed?.trim() || 'Sin raza cargada') ?? 0) + 1);
    return Array.from(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [animales]);

  return (
    <div ref={caja} style={{ opacity: 1 }} className={`${estilos.raiz} campo3d-raiz${sinMando ? ' sin-mando' : ''}${vista !== 'mapa' ? ' con-vista' : ''}${potreroId !== null || animalId !== null ? ' con-hoja' : ''}`}>
      <div
        ref={marco}
        className="lienzo3d"
        tabIndex={0}
        role="application"
        aria-label="Vista del campo en tres dimensiones. Con las flechas se mueve y con más y menos se acerca o se aleja."
        onKeyDown={(e) => conTecla(e, true)}
        onKeyUp={(e) => conTecla(e, false)}
        onBlur={() => campo.current && Object.assign(campo.current.mando, { x: 0, y: 0, zoom: 0 })}
      />

      <div id="panel" ref={barra} className="vidrio3d">
        <a id="salir" href="#reservar">
          <span>Quiero info</span>
        </a>
        <div className="campoSel" data-menu>
          <span className="sobre">Campo</span>
          <button id="campoBtn" type="button" aria-haspopup="listbox" aria-expanded={menu === 'campo'} onClick={() => alternar('campo')}>
            <span id="campoNombre">{elCampo.nombre}</span>
            <Flecha />
          </button>
        </div>
        <p id="resumen">
          {elCampo.hectareas ? `${numero.format(elCampo.hectareas)} ha · ` : ''}{cabezas === null ? '…' : numero.format(cabezas)} cabezas · {fichas.size} potreros
        </p>
        <nav id="vistas" aria-label="Qué ver">
          <button type="button" aria-pressed={vista === 'mapa'} onClick={() => setVista('mapa')}>Mapa</button>
          <button type="button" aria-pressed={vista === 'potreros'} onClick={() => abrirVista('potreros')}>Potreros</button>
          <button type="button" aria-pressed={vista === 'analisis'} onClick={() => abrirVista('analisis')}>Análisis</button>
        </nav>
        <button id="buscarBtn" type="button" data-menu aria-expanded={menu === 'buscar'} onClick={() => alternar('buscar')}>Buscar</button>
        <button id="toggle" type="button" data-menu aria-expanded={menu === 'capas'} onClick={() => alternar('capas')}>Capas</button>
      </div>

      {menuCampo.montado ? (
        <div id="campoMenu" role="listbox" aria-label="Elegir campo" data-menu className={`vidrio3d${menuCampo.clase}`}>
          {campos.map((c) => (
            <button
              key={c.id}
              type="button"
              role="option"
              aria-selected={c.id === elCampo.id}
              onClick={() => {
                setMenu(null);
                if (c.id !== elCampo.id) alCambiarCampo(c.id, c.nombre);
              }}
            >
              <strong>{c.nombre}</strong>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10.5l4 4 8-9" /></svg>
            </button>
          ))}
        </div>
      ) : null}

      {menuBuscar.montado ? (
        <div id="buscador" data-menu className={`vidrio3d${menuBuscar.clase}`}>
          <input
            id="q"
            type="search"
            autoFocus
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            onKeyDown={(e) => {
              const primero = hallados.find((a) => a.currentPaddockId !== null && fichas.has(a.currentPaddockId));
              if (e.key === 'Enter' && primero) abrirAnimal(primero);
            }}
            placeholder="Caravana o número del animal"
            aria-label="Buscar un animal por caravana o número"
            autoComplete="off"
            enterKeyHint="search"
          />
          <span aria-live="polite" className="sr">{texto.length >= 2 ? `${hallados.length} animales encontrados` : ''}</span>
          <div id="resultados" role="listbox" aria-label="Animales encontrados">
            {texto.length < 2 ? null : hallados.length === 0 ? (
              <p>No hay ningún animal activo con esa caravana o número.</p>
            ) : (
              hallados.map((a) => {
                const lugar = a.currentPaddockId !== null ? fichas.get(a.currentPaddockId) : undefined;
                return (
                  <button key={a.id} type="button" role="option" aria-selected={false} disabled={!lugar} onClick={() => abrirAnimal(a)}>
                    <strong>{a.senasaCategory || 'Animal'} {a.visualId || 'sin número'}</strong>
                    <small>{ideOSinIde(a.electronicId)}</small>
                    <small>{lugar ? `potrero ${lugar.nombre}` : 'sin potrero dibujado: no está en el mapa'}</small>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}

      {menuCapas.montado ? (
        <div id="capas" data-menu className={`vidrio3d${menuCapas.clase}`}>
          <label className="fila">Animales en movimiento <input type="checkbox" checked={movimiento} onChange={(e) => setMovimiento(e.target.checked)} /></label>
          <label className="fila">Potreros y nombres <input type="checkbox" checked={verPotreros} onChange={(e) => setVerPotreros(e.target.checked)} /></label>
          <label className="fila">Números de los animales <input type="checkbox" checked={numeros} onChange={(e) => setNumeros(e.target.checked)} /></label>
          <label className="fila">Hora y clima del campo <input type="checkbox" checked={real} onChange={(e) => setReal(e.target.checked)} /></label>
          {real && cielo ? <p className="nota">Ahora en el campo: {cielo}.</p> : null}
          {pasto ? (
            <>
              <label className="fila">Estado del pasto <input type="checkbox" checked={verPasto} onChange={(e) => setVerPasto(e.target.checked)} /></label>
              {verPasto ? (
                <div className="ley">
                  {LEYENDA_PASTO.map(([color, texto]) => <span key={texto}><i style={{ background: color }} />{texto}</span>)}
                </div>
              ) : null}
            </>
          ) : null}
          {pelajes.length ? (
            <div className="ley">
              {pelajes.map(([raza, n]) => (
                <span key={raza}><i style={{ background: pelajeDe(raza === 'Sin raza cargada' ? null : raza) }} />{raza} · {numero.format(n)}</span>
              ))}
            </div>
          ) : null}
          <p id="tam">
            {enElMapa > TOPE_CUERPOS ? 'Es un campo grande: cada punto es un animal.' : 'Todo está a tamaño real. De lejos, cada punto es un animal.'}
          </p>
          <p id="aviso">La posición dentro del potrero es ilustrativa: no hay GPS por animal.</p>
        </div>
      ) : null}

      {vista === 'mapa' && tropas.length ? (
        <nav id="atajos" aria-label="Ver la tropa de cerca">
          <span>Ver la tropa</span>
          {tropas.map((t) => (
            <button key={t.id} type="button" className={`vidrio3d${potreroId === t.id ? ' activo' : ''}`} onClick={() => verTropa(t.id)}>
              {t.categorias[0]?.nombre ?? 'Hacienda'} <small>· potrero {t.nombre} · {numero.format(t.cabezas)}</small>
            </button>
          ))}
        </nav>
      ) : null}

      {/* El 3D se queda con el dedo (mueve la cámara): éste es el camino para seguir bajando. */}
      <a id="bajar" className="vidrio3d" href="#credito">Cómo funciona <span aria-hidden="true">↓</span></a>

      {sinGraficos ? (
        <p role="alert" className="vidrio3d aviso3d">No se pudo mostrar el campo en 3D en este navegador. Probá con otro navegador o desde otro equipo.</p>
      ) : haciendaFallo ? (
        <p role="alert" className="vidrio3d aviso3d">
          No se pudieron cargar los animales.
          <button type="button" onClick={alReintentar}>Reintentar</button>
        </p>
      ) : null}

      {hojaPotrero.montado && potrero ? (
        <div id="potrero" className={`vidrio3d${hojaPotrero.clase}`}>
          <div id="sel">
            <header>
              <h2>Potrero {potrero.nombre}<small>{potrero.recurso || 'Recurso sin cargar'}</small></h2>
              <button type="button" onClick={() => setPotreroId(null)}>Cerrar</button>
            </header>
            {/* Las acciones van arriba: abajo de los datos quedaban fuera de la vista, sin aviso de que había que bajar. */}
            {potrero.cabezas ? (
              <button type="button" className="ancho primario" onClick={() => campo.current?.irATropa(potrero.id)}>Ver la tropa de cerca</button>
            ) : null}
            <button type="button" className="ancho" onClick={() => campo.current?.irAPotrero(potrero.id)}>Ir a este potrero</button>
            {pastoDelPotrero ? (
              <div className="pasto3d">
                <h3>Análisis del pasto</h3>
                <p className="estado"><i style={{ background: pastoDelPotrero.color }} />{pastoDelPotrero.estado}</p>
                {pastoDelPotrero.detalle ? <p className="lectura">{pastoDelPotrero.detalle}</p> : null}
                {pastoDelPotrero.nota ? <p className="nota">{pastoDelPotrero.nota}</p> : null}
              </div>
            ) : null}
            <dl>
              {potrero.hectareas !== null ? <Dato nombre="Superficie" valor={`${numero.format(potrero.hectareas)} ha`} /> : null}
              <Dato nombre="Recurso" valor={potrero.recurso || 'Sin cargar'} />
              <Dato nombre="Cabezas" valor={numero.format(potrero.cabezas)} />
              {potrero.categorias.map((c, i) => <Dato key={`${c.nombre}-${i}`} nombre={`· ${c.nombre}`} valor={numero.format(c.cabezas)} />)}
              {potrero.hectareas && potrero.cabezas ? <Dato nombre="Carga" valor={`${dosDecimales.format(potrero.cabezas / potrero.hectareas)} cab/ha`} /> : null}
              {potrero.dias !== null && potrero.cabezas ? <Dato nombre="Ocupado hace" valor={`${potrero.dias} ${potrero.dias === 1 ? 'día' : 'días'}`} /> : null}
            </dl>
          </div>
        </div>
      ) : null}

      {hojaAnimal.montado && animal ? (
        <FichaAnimal
          key={animal.id}
          clase={hojaAnimal.clase}
          animal={animal}
          potrero={animal.currentPaddockId !== null ? fichas.get(animal.currentPaddockId)?.nombre ?? null : null}
          madre={animal.motherId ? porId.get(animal.motherId) : undefined}
          crias={animales.filter((a) => a.motherId === animal.id)}
          alIr={abrirAnimal}
          onCerrar={() => setAnimalId(null)}
        />
      ) : null}

      {tablero.montado ? (
        <TableroPotreros
          clase={tablero.clase}
          nombre={elCampo.nombre}
          hectareas={elCampo.hectareas}
          cabezas={cabezas}
          sinPotrero={cabezas === null ? null : cabezas - enElMapa}
          potreros={Array.from(fichas.values())}
          pasto={pasto}
          alElegir={(id) => abrirPotrero(id, true)}
          onCerrar={() => setVista('mapa')}
        />
      ) : null}

      {analisis.montado ? (
        <AnalisisCampo clase={analisis.clase} nombre={elCampo.nombre} composicion={cabezas === null ? null : composicion} pasto={pastoPorEstado} onCerrar={() => setVista('mapa')} />
      ) : null}

      <p id="pista" className={pista ? undefined : 'fuera'}><span className="vidrio3d">Arrastrá la palanca para recorrer el campo</span></p>
      <div id="botones" className="vidrio3d">
        <BotonSostenido alCambiar={(on) => mandar({ zoom: on ? -1 : 0 })}><b>+</b>Acercar</BotonSostenido>
        <BotonSostenido alCambiar={(on) => mandar({ zoom: on ? 1 : 0 })}><b>−</b>Alejar</BotonSostenido>
        <button type="button" onClick={() => campo.current?.verTodo()}>Ver todo</button>
      </div>
      <button id="verMando" type="button" className="vidrio3d" aria-pressed={sinMando} onClick={() => guardarMando(!sinMando)}>
        {sinMando ? 'Mostrar controles' : 'Ocultar'}
      </button>
      <div id="mando"><Palanca rotulo="Mover" alMover={(x, y) => mandar({ x, y })} /></div>
      <div id="mira"><Palanca rotulo="Girar la vista" alMover={(x, y) => mandar({ giro: x, angulo: y })} /></div>
      <div id="credito">
        {MAPBOX_TOKEN ? <a href="https://www.mapbox.com/about/maps/" target="_blank" rel="noreferrer">Imagen satelital: © Mapbox © Maxar</a> : null}
      </div>
    </div>
  );
}

const Flecha = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8l5 5 5-5" /></svg>
);

function Dato({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <>
      <dt>{nombre}</dt>
      <dd>{valor}</dd>
    </>
  );
}

/**
 * Una palanca: se arrastra la perilla y avisa hacia dónde, de −1 a 1 en cada eje.
 * Es sólo para el dedo o el mouse; con teclado se usan las flechas sobre el mapa.
 */
function Palanca({ rotulo, alMover }: { rotulo: string; alMover: (x: number, y: number) => void }) {
  const perilla = useRef<HTMLDivElement>(null);
  const dedo = useRef<number | null>(null);

  const mover = (e: ToqueReact<HTMLDivElement>) => {
    const borde = e.currentTarget.getBoundingClientRect(), tope = borde.width / 2 - 22;
    let dx = e.clientX - (borde.left + borde.width / 2), dy = e.clientY - (borde.top + borde.height / 2);
    const largo = Math.hypot(dx, dy);
    if (largo > tope) {
      dx *= tope / largo;
      dy *= tope / largo;
    }
    if (perilla.current) perilla.current.style.transform = `translate(${dx}px, ${dy}px)`;
    alMover(dx / tope, dy / tope);
  };
  const soltar = (e: ToqueReact<HTMLDivElement>) => {
    if (e.pointerId !== dedo.current) return;
    dedo.current = null;
    e.currentTarget.classList.remove('activo');
    if (perilla.current) perilla.current.style.transform = '';
    alMover(0, 0);
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="joy vidrio3d"
        onPointerDown={(e) => {
          e.preventDefault();
          dedo.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.classList.add('activo');
          navigator.vibrate?.(8);
          mover(e);
        }}
        onPointerMove={(e) => {
          if (e.pointerId === dedo.current) mover(e);
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onLostPointerCapture={soltar}
      >
        <div ref={perilla} className="perilla" />
        <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M55 17l5-5 5 5M55 103l5 5 5-5M17 55l-5 5 5 5M103 55l5 5-5 5" /></svg>
      </div>
      <div aria-hidden="true" className="rot vidrio3d">{rotulo}</div>
    </>
  );
}

/** Un botón que actúa mientras se lo mantiene apretado, con el dedo o con Enter / Espacio. */
function BotonSostenido({ children, alCambiar }: { children: ReactNode; alCambiar: (apretado: boolean) => void }) {
  const esTecla = (e: KeyboardEvent<HTMLButtonElement>) => e.key === 'Enter' || e.key === ' ';
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        navigator.vibrate?.(8);
        alCambiar(true);
      }}
      onPointerUp={() => alCambiar(false)}
      onPointerCancel={() => alCambiar(false)}
      onLostPointerCapture={() => alCambiar(false)}
      onKeyDown={(e) => {
        if (esTecla(e)) alCambiar(true);
      }}
      onKeyUp={(e) => {
        if (esTecla(e)) alCambiar(false);
      }}
      onBlur={() => alCambiar(false)}
    >
      {children}
    </button>
  );
}
