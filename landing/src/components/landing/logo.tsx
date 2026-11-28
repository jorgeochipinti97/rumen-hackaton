'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

/** Proporción real del archivo (720×221), para reservar el hueco exacto. */
const RATIO = 720 / 221;

interface LogoProps {
  /** Alto en px. El ancho sale de la proporción. */
  height?: number;
  className?: string;
  priority?: boolean;
  /**
   * Fuerza la variante clara del isologo, la que se ve sobre fondo oscuro.
   *
   * Hace falta donde el fondo es oscuro SIEMPRE, independientemente del tema
   * — el pie de la home vive sobre la banda `--ink`. Sin esto, en modo claro
   * se elegiría el logo negro y quedaría casi invisible sobre el ink.
   */
  forceDark?: boolean;
}

/**
 * Isologo de Rumen360, con variante por tema.
 *
 * Se resuelve con CSS (`dark:hidden` / `hidden dark:block`) y no leyendo el
 * tema en JS: `useTheme` devuelve `undefined` en el primer render del cliente,
 * así que el logo aparecería con el color equivocado y saltaría al correcto.
 * Con dos imágenes y una clase, el navegador pinta la correcta de una.
 *
 * La versión oscura se GENERA a partir del original transparente, recoloreando
 * el negro a crema y dejando el verde del "360". El archivo oscuro que vino de
 * diseño tenía el damero de transparencia pegado en los píxeles —era una
 * captura de un PNG transparente, no el PNG— y sobre fondo oscuro habría
 * mostrado un rectángulo gris.
 *
 * Si la imagen no carga, cae al wordmark de texto. No es paranoia: la primera
 * vez que esto se deployó, `output: standalone` no copiaba `public/` y el logo
 * dio 404 en producción con el build en verde. La marca en el navbar es lo
 * último que puede quedar como ícono roto.
 */
export function Logo({
  height = 28,
  className,
  priority = false,
  forceDark = false,
}: LogoProps) {
  const width = Math.round(height * RATIO);
  const common = 'h-auto w-auto object-contain';
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={cn(
          'font-bold tracking-tight',
          // El respaldo también tiene que respetar el fondo oscuro: si no, en
          // modo claro el pie mostraría texto casi negro sobre el ink.
          forceDark ? 'text-[var(--on-ink)]' : 'text-[var(--text)]',
          className,
        )}
        style={{ fontSize: height * 0.8, fontFamily: 'var(--font-display)', letterSpacing: '-0.03em' }}
      >
        Rumen<span className={forceDark ? 'text-[var(--on-ink-green)]' : 'text-[var(--green)]'}>360</span>
      </span>
    );
  }

  return (
    <span
      className={cn('inline-block', className)}
      // Alto fijo desde el primer frame: el logo vive en un navbar fijo y sin
      // esto la barra cambia de alto cuando carga la imagen.
      style={{ height, width }}
    >
      {/* Con `forceDark` se omite la variante clara: no se oculta con CSS, no
          se renderiza. Un `<img>` en `display:none` igual se descarga, y sobre
          el pie oscuro esa imagen no se va a ver nunca. */}
      {!forceDark && (
        <Image
          src="/brand/logo.png"
          alt="Rumen360"
          width={width}
          height={height}
          priority={priority}
          onError={() => setFailed(true)}
          className={cn(common, 'dark:hidden')}
        />
      )}
      <Image
        src="/brand/logo-dark.png"
        alt={forceDark ? 'Rumen360' : ''}
        aria-hidden={forceDark ? undefined : 'true'}
        width={width}
        height={height}
        priority={priority}
        onError={() => setFailed(true)}
        className={cn(common, forceDark ? 'block' : 'hidden dark:block')}
      />
    </span>
  );
}
