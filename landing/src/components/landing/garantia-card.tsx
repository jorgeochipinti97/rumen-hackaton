import { cn } from "@/lib/utils";

/**
 * La ficha que desborda la foto del hero, como el pasaporte en rumen360.
 * Acá no es el historial del animal: es lo que el equipo mide hoy y lo que
 * ve quien presta. Datos fijos (el campo vivo está más abajo).
 */
const DATOS = [
  { label: "Temperatura", valor: "38,6 °C" },
  { label: "Pasos / hora", valor: "287" },
  { label: "Metano / día", valor: "322 g" },
];

export function GarantiaCard({ className }: { className?: string }) {
  return (
    <article
      className={cn(
        "w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]",
        "shadow-[0_40px_80px_-24px_rgba(20,40,20,0.45)]",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3 bg-[var(--ink)] px-4 py-3.5 sm:px-5">
        <div>
          <p className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--on-ink-dim)]">Caravana inteligente</p>
          <p className="mt-2 font-mono text-sm font-semibold leading-none text-[var(--on-ink)]">AR 1199</p>
          <p className="mt-1.5 font-mono text-[10px] text-[var(--on-ink-dim)]">Vaca · Hereford · 465 kg</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-[var(--ink-border)] px-2 py-1 font-mono text-[10px] text-[var(--on-ink-green)]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--on-ink-green)]" />
          en vivo
        </span>
      </header>
      <dl className="grid grid-cols-3 divide-x divide-[var(--border)] border-b border-[var(--border)]">
        {DATOS.map((d) => (
          <div key={d.label} className="px-3 py-3 sm:px-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--text-3)]">{d.label}</dt>
            <dd className="mt-1 text-[15px] font-bold tabular-nums text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>
              {d.valor}
            </dd>
          </div>
        ))}
      </dl>
      <div className="px-4 py-3.5 sm:px-5">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--text-3)]">Lo que ve quien presta</p>
        <p className="mt-1.5 text-[13px] leading-snug text-[var(--text-2)]">
          <span className="font-semibold text-[var(--text)]">42 de 42</span> animales vivos y en el campo · lectura firmada hace 12 s
        </p>
      </div>
    </article>
  );
}
