import { cn } from '@/lib/utils';

/**
 * Rótulo de sección: `01 —— TRAZABILIDAD`.
 *
 * Es la pieza que hace que la página se lea como un instrumento y no como un
 * folleto. Tres decisiones detrás:
 *
 * - **Monoespaciada.** Es la tipografía de los datos. Puesta en dosis chicas
 *   —rótulos, IDs, fechas— le da al sitio el aire técnico que el producto
 *   tiene y la página no mostraba. Se usa la pila del sistema, no una fuente
 *   nueva: cero requests extra.
 * - **Numerada… ya no.** El índice existía para decirle al lector dónde está
 *   parado en una página larga, y era buena idea mientras la secuencia estuvo
 *   completa. El 19/08 se sacó el `02` de `pasaporte` y quedaron un `03` y un
 *   `04` sueltos: una numeración incompleta no ordena, deja al lector buscando
 *   los que faltan. Se sacaron los tres. El prop sigue existiendo por si algún
 *   día vuelve la serie entera —o ninguno, o todos, pero no la mitad—.
 * - **Sin ícono.** Un ícono al lado de cada título de sección es exactamente
 *   la sopa que hace que todo se parezca a todo.
 */
export function SectionLabel({
  index,
  children,
  onInk = false,
  className,
}: {
  /** "01", "02"… Se escribe a mano para que el orden sea una decisión visible.
   *  Opcional: sin número no se dibuja tampoco la regla, porque una raya
   *  suelta antes del texto se lee como viñeta y no como numeración. */
  index?: string;
  children: React.ReactNode;
  /** `true` cuando va sobre la banda oscura. */
  onInk?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 font-mono text-[10px] font-medium uppercase tracking-[0.22em] sm:text-[11px]',
        onInk ? 'text-[var(--on-ink-dim)]' : 'text-[var(--text-2)]',
        className,
      )}
    >
      {index && (
        <>
          <span className={onInk ? 'text-[var(--on-ink-green)]' : 'text-[var(--green)]'}>
            {index}
          </span>
          <span
            aria-hidden="true"
            className={cn('h-px w-6', onInk ? 'bg-[var(--ink-border)]' : 'bg-[var(--border)]')}
          />
        </>
      )}
      {children}
    </p>
  );
}

/**
 * Textura de grano.
 *
 * Sobre las bandas oscuras y las fotos, un plano de color liso se ve digital y
 * plano. El grano al 3% no se percibe como textura: se percibe como que la
 * superficie tiene materia. Es la diferencia entre un fondo y una impresión.
 */
export function Grain({ opacity = 0.035 }: { opacity?: number | string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        opacity,
      }}
    />
  );
}
