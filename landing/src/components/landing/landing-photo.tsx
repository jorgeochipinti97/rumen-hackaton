'use client';

import Image from 'next/image';
import { useState } from 'react';

interface LandingPhotoProps {
  /** Ruta dentro de `public/`. Ver `public/home/README.md`. */
  src: string;
  alt: string;
  className?: string;
  /** Se renderiza si la foto no está o falla al cargar. */
  fallback?: React.ReactNode;
  /** `true` solo para la del hero: precarga y evita el fade tardío. */
  priority?: boolean;
  /** Oscurecido encima, para que el texto de arriba se lea siempre. */
  scrim?: boolean;
  /**
   * `object-position` del recorte. Default `center`.
   *
   * Existe como prop porque el `style` inline de abajo le gana a cualquier
   * clase `object-*` de Tailwind: sin esto, reencuadrar desde el consumidor
   * es imposible.
   */
  objectPosition?: string;
  /**
   * `sizes` de `next/image`. El default sirve a las fotos que ocupan media
   * columna en escritorio; una foto A SANGRE tiene que pasar `100vw`, o el
   * navegador elige un archivo de la mitad del ancho y lo estira.
   */
  sizes?: string;
  /**
   * `object-fit`. `cover` para fotografía —llena el cuadro y recorta—;
   * `contain` para una imagen con forma propia y fondo transparente (un
   * mockup, un logo), donde recortar sería mutilarla.
   */
  objectFit?: 'cover' | 'contain';
  /**
   * Miniatura en línea que se muestra desenfocada mientras baja la foto.
   *
   * Sólo la pasa el hero, y ahí no es un adorno: es la única foto que se ve
   * ANTES de que el visitante scrollee, así que es la única cuya demora se
   * lee como "la página está rota". Las demás entran ya cargadas porque están
   * abajo del pliegue.
   *
   * Se pasa a mano —ver `hero-blur.ts`— porque `next/image` sólo lo genera
   * para imágenes importadas, y acá el `src` es texto a propósito.
   *
   * Va junto con `objectPosition`: el desenfoque usa el MISMO encuadre que la
   * foto, así que la línea del horizonte no se mueve cuando una reemplaza a la
   * otra.
   */
  blurDataURL?: string;
}

/**
 * Foto del landing que puede no existir todavía.
 *
 * El repo no tiene ninguna imagen y las fotos las va a mandar el dueño de a
 * una. Sin esto, referenciar `/home/hero.jpg` antes de que exista deja un ícono
 * de imagen rota en producción — el peor resultado posible en la primera
 * pantalla.
 *
 * Acá el 404 se captura con `onError` y se cae al visual dibujado en CSS, que
 * es exactamente lo que se ve hoy. Consecuencia práctica: las fotos se pueden
 * subir de a una, sin coordinar con un deploy y sin tocar código.
 *
 * El `scrim` no es decoración: sobre una foto sin oscurecer, el texto pasa o no
 * pasa contraste según qué se ve en esa zona de la imagen — y eso cambia con
 * cada foto que suban.
 */
export function LandingPhoto({
  src,
  alt,
  className,
  fallback = null,
  priority = false,
  scrim = true,
  objectPosition = 'center',
  sizes = '(max-width: 768px) 100vw, 50vw',
  objectFit = 'cover',
  blurDataURL,
}: LandingPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) return <>{fallback}</>;

  return (
    <>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        // El contenedor manda: `fill` necesita un padre posicionado y con alto
        // propio, así el hueco existe desde el primer frame y la foto no empuja
        // nada al entrar.
        sizes={sizes}
        className={className}
        // `next/image` lee `objectFit` y `objectPosition` de este mismo style
        // para encuadrar el desenfoque, así que las dos imágenes caen en el
        // mismo lugar sin que haya que repetir los valores.
        style={{ objectFit, objectPosition }}
        {...(blurDataURL ? { placeholder: 'blur' as const, blurDataURL } : {})}
        onError={() => setFailed(true)}
      />
      {scrim && (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, var(--bg) 0%, color-mix(in srgb, var(--bg) 55%, transparent) 45%, transparent 100%)',
          }}
        />
      )}
    </>
  );
}
