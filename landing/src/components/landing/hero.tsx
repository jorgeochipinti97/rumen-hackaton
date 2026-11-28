import { ArrowRight } from "lucide-react";
import { GarantiaCard } from "@/components/landing/garantia-card";
import { LandingPhoto } from "@/components/landing/landing-photo";
import { Grain } from "@/components/landing/landing-ui";

const PRUEBA = [
  { valor: "4", etiqueta: "productores ya reservaron" },
  { valor: "0", etiqueta: "abono mensual" },
  { valor: "Marzo", etiqueta: "primeras entregas" },
];

/** Misma composición que el hero de rumen360: texto a la izquierda, foto a sangre a la derecha y la ficha desbordando. */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[var(--bg)] pb-24 pt-28 sm:pt-32 lg:min-h-[100svh] lg:pb-0">
      <div className="relative mx-auto flex max-w-[1400px] flex-col px-4 sm:px-6 lg:min-h-[100svh] lg:justify-center lg:px-10 lg:py-32">
        <div className="w-full lg:max-w-[46%]">
          <p className="rise-in font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[var(--text-2)] sm:text-[11px]">
            Trazabilidad apta crédito · Lista de espera
          </p>
          <h1
            className="lift-in mt-5 text-[2.5rem] font-bold leading-[0.98] tracking-tight text-[var(--text)] sm:mt-6 sm:text-6xl lg:text-[clamp(3.5rem,5.2vw,5rem)]"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}
          >
            Tu hacienda vale.
            <br />
            <span className="text-[var(--green)]">Que el banco lo vea.</span>
          </h1>
          <p className="rise-in mt-5 max-w-md text-base leading-relaxed text-[var(--text-2)] sm:mt-6 sm:text-lg" style={{ animationDelay: "160ms" }}>
            Caravanas, sondas de silobolsa y medidores de metano con el software de Rumen incluido. Lo que medís todos los días se convierte en garantía para conseguir crédito.
          </p>
          <div className="rise-in mt-8 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ animationDelay: "240ms" }}>
            <a
              href="#reservar"
              className="group flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[var(--green)] px-7 text-[15px] font-semibold text-white shadow-[0_8px_28px_-8px_rgba(26,154,69,0.55)] transition-all hover:bg-[var(--green-hover)] active:scale-[0.985]"
            >
              Reservar mi kit
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#campo"
              className="flex min-h-[52px] items-center justify-center rounded-xl border border-[var(--border)] px-7 text-[15px] font-medium text-[var(--text-2)] transition-colors hover:border-[var(--text-2)] hover:bg-[var(--surface)]"
            >
              Probar el campo en vivo
            </a>
          </div>
          <p className="rise-in mt-4 text-[13px] text-[var(--text-2)]" style={{ animationDelay: "300ms" }}>
            No pagás nada para reservar. Te escribimos por WhatsApp.
          </p>
          <dl className="rise-in mt-10 flex flex-wrap gap-x-8 gap-y-5 border-t border-[var(--border)] pt-6 sm:mt-12 sm:gap-x-12" style={{ animationDelay: "360ms" }}>
            {PRUEBA.map(({ valor, etiqueta }) => (
              <div key={etiqueta}>
                <dt className="sr-only">{etiqueta}</dt>
                <dd>
                  <span className="block text-2xl font-bold tabular-nums text-[var(--text)] sm:text-3xl" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>
                    {valor}
                  </span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-2)]">{etiqueta}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-[1400px] px-4 sm:px-6 lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:w-[46%] lg:max-w-none lg:px-0">
        <div className="relative mx-auto h-full max-w-[420px] lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--surface-up)] lg:aspect-auto lg:h-full lg:rounded-none">
            <LandingPhoto src="/home/hero.webp" alt="Vaca en el potrero" priority scrim={false} fallback={<div className="absolute inset-0 bg-[var(--surface-up)]" />} />
            <Grain opacity={0.05} />
            <div aria-hidden="true" className="absolute inset-0 hidden lg:block" style={{ backgroundImage: "linear-gradient(to right, var(--bg) 0%, transparent 40%)" }} />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden h-40 lg:block" style={{ backgroundImage: "linear-gradient(to top, var(--bg) 0%, transparent 100%)" }} />
          </div>
          <div
            className="rise-in relative -mt-16 ml-auto w-[86%] max-w-[300px] sm:-mt-20 lg:absolute lg:bottom-[12vh] lg:left-0 lg:m-0 lg:w-[320px] lg:max-w-none lg:-translate-x-8 xl:w-[340px]"
            style={{ animationDelay: "420ms" }}
          >
            <GarantiaCard />
          </div>
        </div>
      </div>
    </section>
  );
}
