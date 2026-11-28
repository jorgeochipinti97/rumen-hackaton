import { Logo } from "@/components/landing/logo";

/** Barra fija sobre el mapa: logo de Rumen + la submarca y un solo botón. */
export function LandingNav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <nav
        className="mx-auto mt-3 flex h-14 max-w-[1400px] items-center justify-between rounded-2xl px-4 sm:mx-6 sm:px-5 lg:mx-auto lg:w-[calc(100%-5rem)]"
        style={{
          background: "linear-gradient(180deg, rgb(8 17 12 / 0.62), rgb(8 17 12 / 0.5))",
          backdropFilter: "blur(14px) saturate(160%)",
          WebkitBackdropFilter: "blur(14px) saturate(160%)",
          boxShadow: "inset 0 1px 0 0 rgb(255 255 255 / 0.08)",
        }}
      >
        <a href="#" className="flex items-center gap-2.5" aria-label="Rumen TAC">
          <Logo height={22} priority forceDark />
          <span className="rounded-md border border-white/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[var(--on-ink-green)]">TAC</span>
        </a>
        <a
          href="#reservar"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--hero-cta)] px-4 text-sm font-semibold text-[var(--hero-cta-on)] transition hover:brightness-95"
        >
          Reservar
        </a>
      </nav>
    </header>
  );
}
