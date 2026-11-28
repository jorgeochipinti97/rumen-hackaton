import { cn } from '@/lib/utils';

export function SectionLabel({
  index,
  children,
  onInk = false,
  className,
}: {
  index?: string;
  children: React.ReactNode;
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
