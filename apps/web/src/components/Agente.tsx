"use client";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API_URL } from "@/lib/api";
import { Boton, Pastilla, Rotulo, Tarjeta } from "./ui";

type Turno = { rol: "usuario" | "agente"; texto: string; herramientas?: string[]; fallo?: boolean };
type Estado = { disponible: boolean; herramientas: { nombre: string; que: string }[] };
const SUGERENCIAS = {
  productor: ["¿Cómo está mi hacienda en garantía?", "¿Cuándo pago la próxima cuota y cuánto?", "¿Cómo está la silobolsa?", "¿Qué dice el Banco Central de mí?"],
  prestamista: ["¿Cómo están mis garantías?", "¿Cuánto me falta cobrar y cuándo es el próximo cobro?", "¿Hay algún aviso en la cartera?", "¿Qué dice el Banco Central del productor?"],
};

export function Agente({ rol = "productor" }: { rol?: "productor" | "prestamista" }) {
  const { data: estado } = useQuery({ queryKey: ["agente"], queryFn: async () => (await fetch(`${API_URL}/agente/estado`)).json() as Promise<Estado> });
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [texto, setTexto] = useState("");
  const [esperando, setEsperando] = useState(false);
  const fin = useRef<HTMLDivElement>(null);
  useEffect(() => { fin.current?.scrollIntoView({ behavior: "smooth" }); }, [turnos, esperando]);

  const preguntar = async (pregunta: string) => {
    if (!pregunta.trim() || esperando) return;
    const mensajes: Turno[] = [...turnos, { rol: "usuario", texto: pregunta.trim() }];
    setTurnos(mensajes); setTexto(""); setEsperando(true);
    try {
      const r = await fetch(`${API_URL}/agente`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rol, mensajes: mensajes.filter((m) => !m.fallo).map(({ rol, texto }) => ({ rol, texto })) }) });
      const j = await r.json();
      setTurnos([...mensajes, r.ok ? { rol: "agente", texto: j.texto, herramientas: j.herramientas } : { rol: "agente", texto: j.message ?? "No se pudo responder.", fallo: true }]);
    } catch {
      setTurnos([...mensajes, { rol: "agente", texto: "No hay conexión con el agente.", fallo: true }]);
    } finally {
      setEsperando(false);
    }
  };

  return (
    <div className="grid gap-5 md:grid-cols-[1.6fr_1fr]">
      <Tarjeta className="flex h-[640px] flex-col max-md:h-[72dvh]">
        <div className="flex items-center justify-between">
          <Rotulo>Agente TAC</Rotulo>
          {estado && <Pastilla tono={estado.disponible ? "verde" : "ambar"}>{estado.disponible ? "En línea" : "Falta la clave del modelo"}</Pastilla>}
        </div>
        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-2">
          {turnos.length === 0 && (
            <div className="flex h-full flex-col justify-end gap-2">
              <p className="mb-2 text-lg text-suave">{rol === "prestamista" ? "Preguntale por tu cartera, tus cobros y el estado de cada garantía." : "Preguntale por tus créditos y tu garantía."} Responde con los datos del sistema.</p>
              {SUGERENCIAS[rol].map((s) => (
                <button key={s} onClick={() => preguntar(s)} className="w-fit rounded-full border border-linea px-4 py-2 text-left text-[15px] transition hover:border-verde/60 active:scale-[0.98]">{s}</button>
              ))}
            </div>
          )}
          {turnos.map((t, k) => (
            <div key={k} className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${t.rol === "usuario" ? "ml-auto bg-verde text-[#06201a]" : t.fallo ? "border border-rojo/50 bg-rojo/[0.08] text-rojo" : "border border-linea bg-white/[0.03]"}`}>
              <p className="whitespace-pre-wrap">{t.texto}</p>
              {t.herramientas && t.herramientas.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">{[...new Set(t.herramientas)].map((h) => <span key={h} className="rounded-full bg-verde/15 px-2 py-0.5 font-mono text-xs text-verde">{h}</span>)}</div>
              )}
            </div>
          ))}
          {esperando && <div className="w-fit animate-pulse rounded-2xl border border-linea px-4 py-3 text-suave">Consultando…</div>}
          <div ref={fin} />
        </div>
        <form className="mt-4 flex gap-3" onSubmit={(e) => { e.preventDefault(); preguntar(texto); }}>
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribí tu pregunta" className="flex-1 rounded-full border border-linea bg-black/20 px-5 py-3 outline-none focus:border-verde" />
          <Boton type="submit" disabled={esperando || !texto.trim()}>Enviar</Boton>
        </form>
      </Tarjeta>

      <Tarjeta className="h-fit">
        <Rotulo>Servidor MCP · herramientas</Rotulo>
        <p className="mt-2 text-sm text-suave">El agente de un banco se conecta al mismo servidor, en <span className="font-mono">/api/mcp</span>, y consulta la misma garantía.</p>
        <ul className="mt-4 space-y-3">
          {estado?.herramientas.map((h) => (
            <li key={h.nombre}>
              <div className="font-mono text-[15px] text-verde">{h.nombre}</div>
              <div className="text-sm text-suave">{h.que}</div>
            </li>
          ))}
        </ul>
      </Tarjeta>
    </div>
  );
}
