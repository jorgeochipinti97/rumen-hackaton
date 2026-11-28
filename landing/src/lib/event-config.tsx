import {
  Scale, Syringe, Eye, ArrowRight, Baby, Activity,
  MinusCircle, PlusCircle, Upload, Heart, Skull, CloudRain, ClipboardCheck,
} from 'lucide-react';

/**
 * Mapa único de tipo de evento → cómo se muestra.
 *
 * Vivía dentro de `app/dashboard/events/page.tsx`. Se sube acá porque el
 * calendario necesita exactamente los mismos colores y etiquetas: si un pesaje
 * es celeste en Eventos y verde en Calendario, el productor deja de confiar en
 * el color como señal. Dos copias del mismo mapa divergen — ya pasó en
 * `components/dashboard/recent-activity-list.tsx`, que mantiene su propia
 * versión con otra forma (label + dotColor, sin iconos) y que no se toca acá
 * para no mezclar un refactor de la Actividad reciente con esta feature.
 *
 * `icon` es un elemento YA renderizado a `h-4 w-4` (no un componente) porque es
 * como lo consumían los tres call sites de la página de Eventos; cambiarlo a
 * componente obligaría a editarlos sin ganar nada hoy.
 */
export interface EventTypeConfig {
  icon: React.ReactNode;
  /** Clase Tailwind del color de texto/icono. */
  color: string;
  label: string;
  /**
   * Plural. Se enumera en vez de agregarle una "s" al `label`: en castellano
   * las palabras terminadas en consonante piden `-es` ("Paricion" →
   * "Pariciones"), así que la regla mecánica escribiría "Paricions".
   */
  plural: string;
  /** Clase Tailwind del fondo de la pastilla. */
  bgColor: string;
  /**
   * Color CSS crudo (no clase) para el punto del calendario. Hace falta aparte
   * porque el punto se pinta con `style={{ background }}` — Tailwind no puede
   * generar una clase a partir de un valor que sale de un `Record` en runtime.
   */
  dot: string;
}

export const EVENT_CONFIG: Record<string, EventTypeConfig> = {
  WEIGHING:       { icon: <Scale       className="h-4 w-4" />, color: 'text-[#60a5fa]',        label: 'Pesaje',      plural: 'Pesajes',     bgColor: 'bg-[#60a5fa]/10',      dot: '#60a5fa'          },
  WEANING_WEIGHT: { icon: <Scale       className="h-4 w-4" />, color: 'text-[var(--emerald)]', label: 'Destete',     plural: 'Destetes',    bgColor: 'bg-[var(--green-dim)]', dot: 'var(--emerald)'   },
  BIRTH:          { icon: <Baby        className="h-4 w-4" />, color: 'text-[var(--green)]',   label: 'Parición',    plural: 'Pariciones',   bgColor: 'bg-[var(--green-dim)]', dot: 'var(--green)'     },
  HEALTH:         { icon: <Syringe     className="h-4 w-4" />, color: 'text-[#a78bfa]',        label: 'Sanidad',     plural: 'Tratamientos',    bgColor: 'bg-[#a78bfa]/10',      dot: '#a78bfa'          },
  PALPATION:      { icon: <Eye         className="h-4 w-4" />, color: 'text-[var(--amber)]',   label: 'Tacto',       plural: 'Tactos',      bgColor: 'bg-[var(--amber)]/10', dot: 'var(--amber)'     },
  MOUTHING:       { icon: <Activity    className="h-4 w-4" />, color: 'text-[var(--red)]',     label: 'Boqueo',      plural: 'Boqueos',     bgColor: 'bg-red-400/10',        dot: 'var(--red)'       },
  MOVEMENT:       { icon: <ArrowRight  className="h-4 w-4" />, color: 'text-[var(--text-3)]',  label: 'Movimiento',  plural: 'Movimientos', bgColor: 'bg-[var(--border)]',   dot: 'var(--text-3)'    },
  SALE:           { icon: <MinusCircle className="h-4 w-4" />, color: 'text-[var(--amber)]',   label: 'Venta',       plural: 'Ventas',      bgColor: 'bg-[var(--amber)]/10', dot: 'var(--amber)'     },
  PURCHASE:       { icon: <PlusCircle  className="h-4 w-4" />, color: 'text-[var(--green)]',   label: 'Compra',      plural: 'Compras',     bgColor: 'bg-[var(--green-dim)]', dot: 'var(--green)'     },
  PRE_SERVICE:    { icon: <ClipboardCheck className="h-4 w-4" />, color: 'text-[var(--emerald)]', label: 'Pre servicio', plural: 'Pre servicios', bgColor: 'bg-[var(--green-dim)]', dot: 'var(--emerald)' },
  SERVICE:        { icon: <Heart       className="h-4 w-4" />, color: 'text-[var(--green)]',   label: 'Servicio',    plural: 'Servicios',   bgColor: 'bg-[var(--green-dim)]', dot: 'var(--green)'     },
  DEATH:          { icon: <Skull       className="h-4 w-4" />, color: 'text-[var(--red)]',     label: 'Muerte',      plural: 'Muertes',     bgColor: 'bg-red-400/10',        dot: 'var(--red)'       },
  RAIN:           { icon: <CloudRain   className="h-4 w-4" />, color: 'text-[#60a5fa]',        label: 'Lluvia',      plural: 'Lluvias',     bgColor: 'bg-[#60a5fa]/10',      dot: '#60a5fa'          },
};

/** Un tipo que no está en el mapa se muestra igual, en gris, en vez de desaparecer. */
export const DEFAULT_CONFIG: EventTypeConfig = {
  icon: <Upload className="h-4 w-4" />,
  color: 'text-[var(--text-3)]',
  label: 'Evento',      plural: 'Eventos',
  bgColor: 'bg-[var(--border)]',
  dot: 'var(--text-3)',
};

export function eventConfig(type: string): EventTypeConfig {
  return EVENT_CONFIG[type] ?? DEFAULT_CONFIG;
}

export const EVENT_TYPES = Object.entries(EVENT_CONFIG).map(([value, cfg]) => ({
  value,
  label: cfg.label,
  icon: cfg.icon,
  color: cfg.color,
  bgColor: cfg.bgColor,
}));
