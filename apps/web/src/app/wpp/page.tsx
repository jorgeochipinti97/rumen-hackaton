"use client";
import Link from "next/link";
import { useState } from "react";
import { Fondo } from "@/components/Shell";
import { Boton, Fallo, Rotulo } from "@/components/ui";
import { useAccion, useWpp } from "@/lib/api";

export default function P() {
  const { data, isLoading } = useWpp();
  const conectar = useAccion(() => "/wpp/conectar");
  const salir = useAccion(() => "/wpp/salir");
  const permitir = useAccion<string>(() => "/wpp/permitir", (numero) => ({ numero }));
  const quitar = useAccion<string>(() => "/wpp/quitar", (numero) => ({ numero }));
  const [numero, setNumero] = useState("");
  const todos = data?.permitidos.includes("*") ?? false;
  const TEXTO = { apagado: "Sin vincular", esperando: "Esperando que escanees", conectado: "Vinculado" };
  const COLOR = { apagado: "bg-white/40", esperando: "bg-ambar", conectado: "bg-verde" };

  return (
    <main className="entra mx-auto min-h-[100dvh] max-w-[1100px] px-4 py-8 md:px-8 md:py-12">
      <Fondo />
      <Link href="/" className="text-2xl font-semibold tracking-tighter">Rumen <span className="text-verde">TAC</span></Link>
      <div className="mt-8 grid gap-5 md:grid-cols-[440px_1fr]">
        <section className="vidrio flex flex-col items-center rounded-[28px] p-6 text-center">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-suave"><span className={`size-2 rounded-full ${COLOR[data?.estado ?? "apagado"]}`} />{isLoading ? "Consultando…" : TEXTO[data?.estado ?? "apagado"]}</div>
          <div className="mt-5 flex aspect-square w-full max-w-[360px] items-center justify-center overflow-hidden rounded-3xl bg-white p-3">
            {data?.estado === "conectado" ? (
              <div className="text-[#06201a]"><div className="text-6xl">✓</div><div className="mt-2 text-xl font-semibold">WhatsApp vinculado</div>{data.numero && <div className="font-mono text-sm text-[#06201a]/70">+{data.numero}</div>}</div>
            ) : data?.qr ? (
              <img src={data.qr} alt="Código QR para vincular WhatsApp" width={440} height={440} className="size-full" />
            ) : (
              <div className="px-6 text-[#06201a]/70">{data?.estado === "esperando" ? "Generando el código…" : "Tocá «Generar código» para vincular un WhatsApp."}</div>
            )}
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {data?.estado === "apagado" && <Boton onClick={() => conectar.mutate()} disabled={conectar.isPending}>{conectar.isPending ? "Generando…" : "Generar código"}</Boton>}
            {data?.estado !== "apagado" && <Boton tono="borde" onClick={() => salir.mutate()} disabled={salir.isPending}>{data?.estado === "conectado" ? "Desvincular" : "Cancelar"}</Boton>}
          </div>
          <Fallo error={conectar.error ?? salir.error} />
        </section>

        <section className="space-y-5">
          <div>
            <Rotulo>Agente por WhatsApp</Rotulo>
            <h1 className="mt-1 text-4xl font-semibold tracking-tighter">Vinculá el WhatsApp de Rumen TAC</h1>
            <p className="mt-2 max-w-[60ch] text-lg text-suave">El productor y su prestamista le escriben a este número y el agente responde con los datos del crédito y de la garantía.</p>
          </div>
          <ol className="vidrio space-y-3 rounded-[26px] p-6 text-[17px]">
            <li><b className="font-semibold text-verde">1.</b> Abrí WhatsApp en el teléfono que va a atender.</li>
            <li><b className="font-semibold text-verde">2.</b> Ajustes → Dispositivos vinculados → Vincular un dispositivo.</li>
            <li><b className="font-semibold text-verde">3.</b> Escaneá el código. Queda vinculado hasta que lo desvincules.</li>
          </ol>
          <div className="vidrio rounded-[26px] p-6">
            <Rotulo>Quién puede consultar</Rotulo>
            <p className="mt-1 text-sm text-suave">El agente contesta con datos del productor, así que solo responde a los números de esta lista.</p>
            <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (numero.trim()) permitir.mutate(numero, { onSuccess: () => setNumero("") }); }}>
              <input value={numero} onChange={(e) => setNumero(e.target.value)} inputMode="tel" placeholder="54 9 11 2345 6789" aria-label="Número con código de país" className="h-11 min-w-[220px] flex-1 rounded-full border border-linea bg-black/25 px-4 text-[15px] outline-none transition focus:border-verde" />
              <Boton type="submit" disabled={permitir.isPending}>Agregar</Boton>
            </form>
            <ul className="mt-4 flex flex-wrap gap-2">
              {(data?.permitidos ?? []).filter((n) => n !== "*").map((n) => (
                <li key={n} className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-3.5 pr-2 font-mono text-sm">+{n}<button onClick={() => quitar.mutate(n)} aria-label={`Quitar ${n}`} className="flex size-6 items-center justify-center rounded-full text-suave transition hover:bg-white/15 hover:text-tinta">×</button></li>
              ))}
              {data && data.permitidos.length === 0 && <li className="text-sm text-suave">Todavía no hay ningún número: el agente no le contesta a nadie.</li>}
            </ul>
            <label className="mt-4 flex cursor-pointer items-center gap-3 text-[15px]">
              <input type="checkbox" checked={todos} onChange={() => (todos ? quitar.mutate("*") : permitir.mutate("*"))} className="size-5 accent-[#4ee3a2]" />
              Responder a cualquiera que escriba <span className="text-suave">(solo para la demo)</span>
            </label>
          </div>
          {data && !data.agente && <p className="rounded-2xl border border-ambar/40 bg-ambar/10 px-4 py-3 text-[15px] text-ambar">El agente todavía no tiene su clave: por ahora contesta que no está encendido.</p>}
        </section>
      </div>
    </main>
  );
}
