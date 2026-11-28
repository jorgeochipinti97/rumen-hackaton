import { cn } from '@/lib/utils';

/**
 * ══ LAS DOS MARCAS, JUSTO DEBAJO DEL HERO ═════════════════════════════════
 * Vivían al pie de `control`, antes del precio. Subieron acá el 24/09: quién
 * está detrás del producto se lee en la primera bajada, no después de todo el
 * recorrido.
 *
 * ── ES LA HOJA QUE MONTA SOBRE EL HERO ───────────────────────────────────
 * El margen negativo y la esquina redondeada que tenía `pasaporte` pasaron a
 * esta banda, porque ahora es ella la que viene inmediatamente después del
 * hero. `pasaporte` sigue debajo, pegado, sobre el mismo `--bg`; la regla de
 * abajo es lo único que los separa.
 *
 * ── POR QUÉ SON MÁSCARAS Y NO IMÁGENES ───────────────────────────────────
 * Los dos archivos son blancos con alfa, y se pintan con `mask-image` sobre un
 * fondo de color. O sea que el COLOR sale del CSS, no del PNG.
 *
 * Los originales venían como marcas blancas sobre fondo sólido —Dublin sobre
 * verde #023320, La Cara Negra sobre negro—. Puestos tal cual, cada uno traía
 * su propio rectángulo de color y en tema claro serían dos parches oscuros
 * sobre el crema. Y la alternativa clásica —un archivo por tema— son cuatro
 * archivos que hay que acordarse de regenerar juntos.
 *
 * Con máscara es un archivo por marca y siguen al tema solas.
 *
 * ── SIN TEXTO, POR DECISIÓN ──────────────────────────────────────────────
 * Van los escudos y nada más. La relación entre las marcas no se declara:
 * decir en público que alguien es cliente es una afirmación sobre un tercero
 * y necesita su acuerdo, no el nuestro. El `aria-label` dice el nombre y para
 * ahí.
 *
 * Las alturas son distintas a propósito (36 y 44): Dublin es un escudo de una
 * letra y La Cara Negra mete un logotipo de tres renglones en su alto. Igualar
 * la caja dejaría el texto de una ilegible al lado de una D enorme. Lo que se
 * empareja es el PESO óptico, no el número.
 */
const MARCAS = [
  { nombre: 'Dublin', archivo: '/marcas/dublin.png', alto: 'h-9', ancho: 'w-[1.9rem]' },
  { nombre: 'La Cara Negra', archivo: '/marcas/la-cara-negra.png', alto: 'h-11', ancho: 'w-[5.61rem]' },
];

export function Marcas() {
  return (
    <section
      aria-label="Powered by"
      className="relative isolate z-10 -mt-6 rounded-t-[1.5rem] bg-[var(--bg)] sm:-mt-8 sm:rounded-t-[2rem] lg:-mt-10 lg:rounded-t-[2.5rem]"
    >
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="border-b border-[var(--border)] pb-8 pt-10 lg:pb-10 lg:pt-12">
          {/* El rótulo NO usa `SectionLabel` aunque comparta la tipografía. Ese
              componente es el que encabeza las secciones —"EL PRODUCTO", "EL
              PRECIO"— y trae número y regla; puesto acá, este rótulo se leería
              como el arranque de una sección.

              Comparte la familia (mono, versalitas, `tracking` .22em) porque es
              el sistema de rótulos de la página, pero baja a `font-normal` y se
              queda sin número. El color sigue en `--text-2` y no en `--text-3`:
              a 10px, `--text-3` da 4,15:1 sobre el crema y no llega al 4,5. */}
          <p className="text-center font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--text-2)]">
            Powered by
          </p>
          <div className="mt-5 flex items-center justify-center gap-10 lg:gap-14">
            {MARCAS.map((m) => (
              <span
                key={m.nombre}
                role="img"
                aria-label={m.nombre}
                className={cn('block bg-[var(--text-3)] opacity-80', m.alto, m.ancho)}
                style={{
                  WebkitMaskImage: `url(${m.archivo})`,
                  maskImage: `url(${m.archivo})`,
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
