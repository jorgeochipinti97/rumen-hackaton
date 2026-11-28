'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

/** Desaceleración larga. Es la misma de toda la home, para que el movimiento
 *  se lea como un sistema y no como cinco animaciones distintas. */
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Segundos de retraso. Para escalonar hermanos, no para frenar la página. */
  delay?: number;
  /** Cuánto sube al entrar, en px. */
  y?: number;
}

/**
 * Entrada al aparecer en pantalla.
 *
 * Es un componente cliente MÍNIMO a propósito: recibe `children` ya
 * renderizados por el servidor. Toda la home es RSC menos tres islas
 * (esto, el navbar y el toggle de precios), así que el HTML llega pintado y
 * el JS que baja es el de la animación, no el de la página entera.
 *
 * ─── prefers-reduced-motion ───────────────────────────────────────────────
 * Con movimiento reducido NO se apaga el efecto: se cambia por un fundido sin
 * desplazamiento. Lo que marea es el movimiento, no la opacidad, y dejar todo
 * quieto de golpe hace que la página parezca otra. Apagar el `y` alcanza.
 *
 * Se mantiene el mismo árbol de DOM en los dos casos (mismo `motion.div`,
 * distintas variantes) para que activar el sistema no remonte medio home.
 */
export function Reveal({ children, className, delay = 0, y = 20 }: RevealProps) {
  const reduce = useReducedMotion();

  const variants = reduce
    ? {
        hidden: { opacity: 0 },
        show:   { opacity: 1, transition: { duration: 0.4, delay } },
      }
    : {
        hidden: { opacity: 0, y },
        show:   { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT, delay } },
      };

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      // `once` para que no se re-anime al hacer scroll para arriba: repetir la
      // entrada convierte el scroll en un parpadeo.
      // El margen negativo la dispara un toque antes de entrar del todo, así
      // el elemento nunca se ve terminando de aparecer.
      viewport={{ once: true, margin: '-80px' }}
      variants={variants}
    >
      {children}
    </motion.div>
  );
}

/**
 * Elemento que se mueve más lento que el scroll.
 *
 * El paralaje se aplica sobre el ESTADO INICIAL del elemento, no sobre su
 * posición final: así el layout no depende del scroll y nada salta cuando la
 * animación arranca.
 *
 * `useReducedMotion` lo anula por completo — acá sí, sin reemplazo. El
 * paralaje es de los efectos que más marean a quien es sensible al
 * movimiento, y no hay versión "suave" de un paralaje.
 */
export function Parallax({ children, className, distance = 48 }: {
  children: React.ReactNode;
  className?: string;
  /** Cuánto se desplaza a lo largo de todo el recorrido, en px. */
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);

  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { y }}>
      {children}
    </motion.div>
  );
}
