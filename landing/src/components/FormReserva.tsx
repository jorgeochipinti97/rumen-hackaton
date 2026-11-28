"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

const PROVINCIAS = [
  "Buenos Aires", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa",
  "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe",
  "Santiago del Estero", "Tierra del Fuego", "Tucumán", "Otro país",
];

const KITS = [
  { id: "grano", nombre: "Kit grano", trae: "1 antena + 3 sondas", precio: "USD 1.180 a 1.400" },
  { id: "hacienda", nombre: "Kit hacienda", trae: "1 antena + 10 caravanas", precio: "USD 1.700 a 2.000" },
  { id: "metano", nombre: "Hacienda con metano", trae: "Kit hacienda + 5 medidores", precio: "USD 2.100 a 2.500" },
  { id: "no-se", nombre: "Todavía no sé", trae: "Lo vemos juntos por WhatsApp", precio: "" },
];

const titulo = { fontFamily: "var(--font-display)", letterSpacing: "-0.03em" } as const;
const campo =
  "min-h-[52px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-[16px] text-[var(--text)] outline-none transition placeholder:text-[var(--text-3)] focus:border-[var(--green)] focus:ring-4 focus:ring-[var(--green)]/15";

function Paso({ n, titulo: t, children }: { n: string; titulo: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-2.5 border-t border-[var(--border)] pt-5 first:border-0 first:pt-0">
      <legend className="flex items-center gap-3 pr-3">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--ink)] font-mono text-[11px] font-semibold text-[var(--on-ink)]">{n}</span>
        <span className="text-[17px] font-bold tracking-tight" style={titulo}>
          {t}
        </span>
      </legend>
      {children}
    </fieldset>
  );
}

function Opcion({ activa, onClick, children, className = "" }: { activa: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={`relative rounded-2xl border p-4 text-left transition active:scale-[0.985] ${activa ? "border-[var(--green)] bg-[var(--green)]/8 shadow-[0_0_0_3px_color-mix(in_srgb,var(--green)_18%,transparent)]" : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--text-3)]"} ${className}`}
    >
      {activa && (
        <span className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-[var(--green)] text-white sm:right-3 sm:top-3 sm:h-5 sm:w-5">
          <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" strokeWidth={3} />
        </span>
      )}
      {children}
    </button>
  );
}

export function FormReserva() {
  const [estado, setEstado] = useState<"listo" | "enviando" | "ok" | "error">("listo");
  const [error, setError] = useState("");
  const [produce, setProduce] = useState("Hacienda");
  const [kit, setKit] = useState("hacienda");
  const [usuario, setUsuario] = useState<"si" | "no" | null>(null);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!usuario) {
      setError("Contanos si ya usás Rumen.");
      setEstado("error");
      return;
    }
    setEstado("enviando");
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/reservas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...datos, produce, kit, usuarioRumen: usuario === "si", origen: window.location.search.slice(0, 200) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "No se pudo guardar. Probá de nuevo.");
      setEstado("ok");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar. Probá de nuevo.");
      setEstado("error");
    }
  }

  if (estado === "ok") {
    return (
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sm:p-12">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--green)] text-white">
          <Check className="h-7 w-7" strokeWidth={3} />
        </span>
        <p className="mt-6 text-[1.8rem] font-bold leading-tight" style={titulo}>
          Listo, estás en la lista.
        </p>
        <p className="mx-auto mt-3 max-w-sm text-[16px] leading-relaxed text-[var(--text-2)]">
          Te escribimos por WhatsApp antes de marzo para armar el kit según tu campo. No pagás nada hasta entonces.
        </p>
      </div>
    );
  }

  const esGrano = produce === "Grano";

  return (
    <form onSubmit={enviar} className="grid gap-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_24px_60px_-30px_rgb(15_42_29_/_0.45)] sm:p-8">
      <input type="text" name="web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <Paso n="1" titulo="¿Qué producís?">
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Hacienda", "Cría o invernada"],
            ["Grano", "Silobolsas"],
            ["Las dos", "Mixto"],
          ].map(([o, sub]) => (
            <Opcion key={o} activa={produce === o} onClick={() => setProduce(o)} className="p-3 sm:p-4">
              <span className="block pr-4 text-[15px] font-bold" style={titulo}>
                {o}
              </span>
              <span className="mt-0.5 block text-[12px] text-[var(--text-3)]">{sub}</span>
            </Opcion>
          ))}
        </div>
      </Paso>

      <Paso n="2" titulo="¿Qué kit te interesa?">
        <div className="grid gap-2 sm:grid-cols-2">
          {KITS.map((k) => (
            <Opcion key={k.id} activa={kit === k.id} onClick={() => setKit(k.id)}>
              <span className="block pr-6 text-[15px] font-bold" style={titulo}>
                {k.nombre}
              </span>
              <span className="mt-0.5 block text-[12px] text-[var(--text-3)]">{k.trae}</span>
              {k.precio && <span className="mt-2 block font-mono text-[12px] font-semibold text-[var(--text-2)]">{k.precio}</span>}
            </Opcion>
          ))}
        </div>
      </Paso>

      <Paso n="3" titulo="¿Ya usás Rumen?">
        <div className="grid grid-cols-2 gap-2">
          <Opcion activa={usuario === "si"} onClick={() => setUsuario("si")} className="p-3 sm:p-4">
            <span className="block pr-4 text-[15px] font-bold" style={titulo}>
              Sí, tengo cuenta
            </span>
            <span className="mt-0.5 block text-[12px] text-[var(--text-3)]">Lo sumamos a tu campo</span>
          </Opcion>
          <Opcion activa={usuario === "no"} onClick={() => setUsuario("no")} className="p-3 sm:p-4">
            <span className="block pr-4 text-[15px] font-bold" style={titulo}>
              Todavía no
            </span>
            <span className="mt-0.5 block text-[12px] text-[var(--text-3)]">Te la creamos gratis</span>
          </Opcion>
        </div>
        {usuario === "si" && (
          <input name="cuentaRumen" autoComplete="email" className={campo} placeholder="Email o teléfono de tu cuenta de Rumen" />
        )}
      </Paso>

      <Paso n="4" titulo="¿Cómo te contactamos?">
        <input name="nombre" required autoComplete="name" className={campo} placeholder="Nombre y apellido" />
        <input name="whatsapp" required type="tel" inputMode="tel" autoComplete="tel" className={campo} placeholder="WhatsApp (ej. 11 2345 6789)" />
        <div className="grid grid-cols-2 gap-2">
          <input name="cantidad" inputMode="numeric" pattern="[0-9]*" className={campo} placeholder={esGrano ? "Silobolsas" : "Cabezas"} />
          <select name="provincia" className={campo} defaultValue="">
            <option value="" disabled>
              Provincia
            </option>
            {PROVINCIAS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
      </Paso>

      {estado === "error" && <p className="rounded-xl bg-[var(--red)]/10 p-3 text-[14px] text-[var(--red)]">{error}</p>}
      <button
        type="submit"
        disabled={estado === "enviando"}
        className="group flex min-h-[56px] items-center justify-center gap-2 rounded-xl bg-[var(--hero-cta)] px-6 text-[16px] font-semibold text-[var(--hero-cta-on)] shadow-[0_10px_30px_-10px_rgb(22_163_74_/_0.6)] transition hover:brightness-95 active:scale-[0.985] disabled:opacity-60"
      >
        {estado === "enviando" ? "Guardando…" : "Reservar mi lugar"}
        {estado !== "enviando" && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
      </button>
      <p className="-mt-2 text-center text-[12px] text-[var(--text-3)]">No pagás nada ahora. Te escribimos por WhatsApp.</p>
    </form>
  );
}
