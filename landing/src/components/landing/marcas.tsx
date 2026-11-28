import { cn } from '@/lib/utils';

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
