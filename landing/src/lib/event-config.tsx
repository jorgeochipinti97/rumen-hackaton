import {
  Scale, Syringe, Eye, ArrowRight, Baby, Activity,
  MinusCircle, PlusCircle, Upload, Heart, Skull, CloudRain, ClipboardCheck,
} from 'lucide-react';

export interface EventTypeConfig {
  icon: React.ReactNode;
  color: string;
  label: string;
  plural: string;
  bgColor: string;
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
