import { Logo } from "@/components/landing/logo";

/** Barra fija: el logo de Rumen + la submarca, y un solo botón. */
export function LandingNav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--border)]/60 bg-[var(--bg)]/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <a href="#" className="flex items-center gap-2.5" aria-label="Rumen TAC">
          <Logo height={24} priority />
          <span className="rounded-md border border-[var(--border)] px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[var(--green)]">
            TAC
          </span>
        </a>
        <a
          href="#reservar"
          className="inline-flex min-h-[44px] items-center rounded-lg bg-[var(--green)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--green-hover)]"
        >
          Reservar
        </a>
      </nav>
    </header>
  );
}
