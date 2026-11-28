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
        sizes="(max-width: 768px) 100vw, 50vw"
        className={className}
        style={{ objectFit: 'cover', objectPosition: 'center' }}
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
