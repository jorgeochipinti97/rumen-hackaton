import { cn } from '@/lib/utils';
import { ISO_RUMEN } from './iso-rumen-trazos';

/**
 * El isotipo de Rumen vivo, para RUMEN IA: la vaca flota, el halo respira,
 * los circuitos laten y dos órbitas giran. `pensando` acelera todo mientras
 * contesta. El aro y los circuitos van en el verde de la marca; la vaca, en el
 * color del texto (oscura en claro, crema en oscuro).
 */
export function IsoRumen({
  tamano = 140,
  pensando = false,
  quieto = false,
  className,
}: {
  tamano?: number;
  pensando?: boolean;
  /** Sin halo ni órbitas: el avatar chico de cada respuesta. */
  quieto?: boolean;
  className?: string;
}) {
  const { size, ring, cow, acc } = ISO_RUMEN;
  return (
    <div
      aria-hidden="true"
      className={cn('relative shrink-0', pensando && 'ria-pensando', className)}
      style={{ width: tamano, height: tamano }}
    >
      {!quieto && (
        <>
          <div
            className="ria-halo absolute -inset-[35%] rounded-full"
            style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--green) 38%, transparent) 0%, transparent 65%)' }}
          />
          <svg viewBox="0 0 100 100" className="ria-orbita absolute -inset-[14%] h-[128%] w-[128%]">
            <circle cx="50" cy="50" r="48" fill="none" stroke="var(--green)" strokeOpacity="0.45" strokeWidth="0.6" strokeDasharray="2 6" />
            <circle cx="50" cy="2" r="1.6" fill="var(--green)" />
          </svg>
          <svg viewBox="0 0 100 100" className="ria-orbita-lenta absolute -inset-[26%] h-[152%] w-[152%]">
            <circle cx="50" cy="50" r="49" fill="none" stroke="var(--text)" strokeOpacity="0.12" strokeWidth="0.4" strokeDasharray="1 3" />
            <circle cx="98" cy="50" r="1.1" fill="var(--text)" fillOpacity="0.5" />
          </svg>
        </>
      )}
      <div className={cn('relative h-full w-full', !quieto && 'ria-flota')}>
        <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full">
          <circle cx={size / 2} cy={size / 2} r={size * 0.47} fill="var(--surface)" />
          {ring.map((p, i) => (
            <path key={`r${i}`} transform={`translate(${p.tx} ${p.ty})`} d={p.d} fill="var(--green)" />
          ))}
          {cow.map((p, i) => (
            <path key={`c${i}`} transform={`translate(${p.tx} ${p.ty})`} d={p.d} fill="var(--text)" />
          ))}
          <g className={quieto ? undefined : 'ria-circuitos'}>
            {acc.map((p, i) => (
              <path key={`a${i}`} transform={`translate(${p.tx} ${p.ty})`} d={p.d} fill="var(--green)" />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
