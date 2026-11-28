"use client";

import { useState } from "react";

const PROVINCIAS = [
  "Buenos Aires", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa",
  "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe",
  "Santiago del Estero", "Tierra del Fuego", "Tucumán", "Otro país",
];

const campo = "min-h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-base outline-none transition focus:border-[var(--green)]";

export function FormReserva() {
  const [estado, setEstado] = useState<"listo" | "enviando" | "ok" | "error">("listo");
  const [error, setError] = useState("");
  const [produce, setProduce] = useState("Hacienda");

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado("enviando");
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/reservas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...datos, produce, origen: window.location.search.slice(0, 200) }),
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
      <div className="rounded-2xl border border-[var(--green)] bg-[var(--surface)] p-6">
        <p className="font-[family-name:var(--font-display)] text-2xl font-bold">Listo, quedaste en la lista.</p>
        <p className="mt-2 text-[var(--text-2)]">Te escribimos por WhatsApp antes de marzo para armar tu kit. Sin pagar nada ahora.</p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
      <input type="text" name="web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold">Nombre</span>
        <input name="nombre" required autoComplete="name" className={campo} placeholder="Cómo te llamás" />
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold">WhatsApp</span>
        <input name="whatsapp" required type="tel" inputMode="tel" autoComplete="tel" className={campo} placeholder="11 2345 6789" />
      </label>
      <fieldset className="grid gap-1.5">
        <legend className="mb-1.5 text-sm font-semibold">¿Qué producís?</legend>
        <div className="grid grid-cols-3 gap-2">
          {["Hacienda", "Grano", "Las dos"].map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setProduce(o)}
              aria-pressed={produce === o}
              className={`min-h-12 rounded-xl border px-2 font-semibold transition active:scale-[0.98] ${produce === o ? "border-[var(--green)] bg-[var(--green)] text-white" : "border-[var(--border)]"}`}
            >
              {o}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">{produce === "Grano" ? "Silobolsas" : "Cabezas"}</span>
          <input name="cantidad" inputMode="numeric" pattern="[0-9]*" className={campo} placeholder={produce === "Grano" ? "8" : "350"} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">Provincia</span>
          <select name="provincia" className={campo} defaultValue="">
            <option value="" disabled>Elegí</option>
            {PROVINCIAS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
      </div>
      {estado === "error" && <p className="rounded-xl bg-[var(--red)]/10 p-3 text-sm text-[var(--red)]">{error}</p>}
      <button
        type="submit"
        disabled={estado === "enviando"}
        className="min-h-12 rounded-full bg-[var(--green)] px-6 font-[family-name:var(--font-display)] text-lg font-bold text-white transition active:scale-[0.98] disabled:opacity-60"
      >
        {estado === "enviando" ? "Guardando…" : "Reservar mi lugar"}
      </button>
      <p className="text-center text-xs text-[var(--text-2)]">No pagás nada ahora. Te contactamos por WhatsApp.</p>
    </form>
  );
}
