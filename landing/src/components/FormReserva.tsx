"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";

const PROVINCIAS = [
  "Buenos Aires", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa",
  "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe",
  "Santiago del Estero", "Tierra del Fuego", "Tucumán", "Otro país",
];

const INTERESES = [
  { id: "caravanas", nombre: "Caravanas", sub: "Hacienda" },
  { id: "sondas", nombre: "Sondas de silobolsa", sub: "Grano" },
  { id: "credito", nombre: "Crédito con mi campo", sub: "Garantía" },
];

const display = { fontFamily: "var(--font-display)", letterSpacing: "-0.02em" } as const;
const campo =
  "min-h-[54px] w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 text-[17px] text-[var(--text)] outline-none transition placeholder:text-[var(--text-3)] focus:border-[var(--green)] focus:ring-4 focus:ring-[var(--green)]/15";

function Etiqueta({ children, opcional }: { children: React.ReactNode; opcional?: boolean }) {
  return (
    <span className="flex items-baseline justify-between text-[14px] font-semibold text-[var(--text)]">
      {children}
      {opcional && <span className="text-[12px] font-normal text-[var(--text-3)]">opcional</span>}
    </span>
  );
}

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`flex min-h-[54px] items-center gap-3 rounded-2xl border px-4 text-left transition active:scale-[0.985] ${activo ? "border-[var(--green)] bg-[color-mix(in_srgb,var(--green)_9%,var(--bg))]" : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--text-3)]"}`}
    >
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${activo ? "border-[var(--green)] bg-[var(--green)] text-white" : "border-[var(--text-3)]"}`}>
        {activo && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      {children}
    </button>
  );
}

export function FormReserva() {
  const [estado, setEstado] = useState<"listo" | "enviando" | "ok" | "error">("listo");
  const [error, setError] = useState("");
  const [intereses, setIntereses] = useState<string[]>([]);
  const [usuario, setUsuario] = useState<"si" | "no">("no");

  // El botón de cada producto marca su interés antes de bajar al formulario.
  useEffect(() => {
    const marcar = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setIntereses((l) => (l.includes(id) ? l : [...l, id]));
    };
    window.addEventListener("rumen:interes", marcar);
    return () => window.removeEventListener("rumen:interes", marcar);
  }, []);

  const alternar = (id: string) => setIntereses((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado("enviando");
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/reservas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...datos, intereses, usuarioRumen: usuario === "si", origen: window.location.search.slice(0, 200) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "No se pudo enviar. Probá de nuevo.");
      setEstado("ok");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar. Probá de nuevo.");
      setEstado("error");
    }
  }

  if (estado === "ok") {
    return (
      <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-8 text-center sm:p-12">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--green)] text-white">
          <Check className="h-7 w-7" strokeWidth={3} />
        </span>
        <p className="mt-6 text-[1.7rem] font-semibold leading-tight" style={display}>
          Recibimos tus datos.
        </p>
        <p className="mx-auto mt-3 max-w-sm text-[17px] leading-relaxed text-[var(--text-2)]">
          Te escribimos por WhatsApp con toda la información de los equipos y cómo se arma el kit para tu campo.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="grid gap-5 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_30px_70px_-34px_rgb(8_17_12_/_0.6)] sm:gap-6 sm:p-8">
      <input type="text" name="web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div>
        <p className="text-[1.45rem] font-semibold leading-tight text-[var(--text)] sm:text-[1.7rem]" style={display}>
          Recibí la información
        </p>
        <p className="mt-1.5 text-[15px] text-[var(--text-2)]">Te la mandamos por WhatsApp. Sin compromiso.</p>
      </div>

      <label className="grid gap-2">
        <Etiqueta>Nombre</Etiqueta>
        <input name="nombre" required autoComplete="name" className={campo} placeholder="Cómo te llamás" />
      </label>
      <label className="grid gap-2">
        <Etiqueta>WhatsApp</Etiqueta>
        <input name="whatsapp" required type="tel" inputMode="tel" autoComplete="tel" className={campo} placeholder="11 2345 6789" />
      </label>

      <label className="grid gap-2">
        <Etiqueta>Email</Etiqueta>
        <input name="email" required type="email" inputMode="email" autoComplete="email" className={campo} placeholder={usuario === "si" ? "El mismo de tu cuenta de Rumen" : "tu@mail.com"} />
      </label>

      <fieldset className="grid gap-2">
        <legend className="mb-2">
          <Etiqueta>¿Qué te interesa?</Etiqueta>
        </legend>
        <div className="grid gap-2">
          {INTERESES.map((i) => (
            <Chip key={i.id} activo={intereses.includes(i.id)} onClick={() => alternar(i.id)}>
              <span className="text-[16px] font-semibold text-[var(--text)]">{i.nombre}</span>
              <span className="ml-auto font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-3)]">{i.sub}</span>
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-2">
          <Etiqueta>¿Ya usás Rumen?</Etiqueta>
        </legend>
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--bg)] p-1 ring-1 ring-[var(--border)]">
          {(
            [
              ["si", "Sí, tengo cuenta"],
              ["no", "Todavía no"],
            ] as const
          ).map(([v, t]) => (
            <button
              key={v}
              type="button"
              onClick={() => setUsuario(v)}
              aria-pressed={usuario === v}
              className={`min-h-[48px] rounded-xl text-[15px] font-semibold transition ${usuario === v ? "bg-[var(--surface)] text-[var(--text)] shadow-[0_1px_3px_rgb(0_0_0_/_0.12)]" : "text-[var(--text-3)]"}`}
            >
              {t}
            </button>
          ))}
        </div>
        {usuario === "si" && <p className="text-[13px] text-[var(--text-3)]">Con tu email lo sumamos a tu campo en Rumen.</p>}
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-2">
          <Etiqueta opcional>Cabezas</Etiqueta>
          <input name="cantidad" inputMode="numeric" pattern="[0-9]*" className={campo} placeholder="350" />
        </label>
        <label className="grid gap-2">
          <Etiqueta opcional>Provincia</Etiqueta>
          <select name="provincia" className={campo} defaultValue="">
            <option value="">Elegí</option>
            {PROVINCIAS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
      </div>

      {estado === "error" && <p className="rounded-2xl bg-[var(--red)]/10 p-3 text-[15px] text-[var(--red)]">{error}</p>}
      <button
        type="submit"
        disabled={estado === "enviando"}
        className="group flex min-h-[58px] items-center justify-center gap-2 rounded-2xl bg-[var(--hero-cta)] px-6 text-[17px] font-semibold text-[var(--hero-cta-on)] shadow-[0_12px_30px_-12px_rgb(22_163_74_/_0.7)] transition hover:brightness-95 active:scale-[0.985] disabled:opacity-60"
      >
        {estado === "enviando" ? "Enviando…" : "Recibir la información"}
        {estado !== "enviando" && <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />}
      </button>
    </form>
  );
}
