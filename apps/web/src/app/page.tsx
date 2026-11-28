"use client";
import { useEffect, useState } from "react";
import { usePedido } from "@/lib/api";
import { Linea } from "@/components/Linea";
import { Presta, Productor, Tac } from "@/components/Roles";

const ROLES = [
  ["productor", "Productor", "Pide el crédito"],
  ["tac", "Rumen TAC", "Verifica y cotiza"],
  ["presta", "Quien presta", "Aprueba y ve la garantía"],
] as const;
type Rol = (typeof ROLES)[number][0];

export default function Inicio() {
  const [rol, setRol] = useState<Rol>("productor");
  const { data: pedido = null, isError } = usePedido();
  // ?rol=presta abre directo en ese rol: sirve para tener cada uno en su pantalla.
  useEffect(() => {
    const r = new URLSearchParams(location.search).get("rol");
    if (ROLES.some(([id]) => id === r)) setRol(r as Rol);
  }, []);

  return (
    <main className="mx-auto max-w-[1280px] px-8 py-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tighter">Rumen <span className="text-verde">TAC</span></h1>
          <p className="font-mono text-xs uppercase tracking-wider text-suave">Trazabilidad Apta Crédito</p>
        </div>
        <nav className="flex gap-2 rounded-full border border-linea p-1.5">
          {ROLES.map(([id, nombre, que]) => (
            <button key={id} onClick={() => setRol(id)} title={que} className={`rounded-full px-5 py-2 text-[15px] font-medium transition ${rol === id ? "bg-verde text-[#06201a]" : "text-suave hover:text-tinta"}`}>
              {nombre}
            </button>
          ))}
        </nav>
      </header>

      <div className="mt-7"><Linea pedido={pedido} /></div>
      {isError && <p className="mt-4 text-rojo">No hay conexión con la API.</p>}

      <div className="mt-6">
        {rol === "productor" && <Productor pedido={pedido} />}
        {rol === "tac" && <Tac pedido={pedido} />}
        {rol === "presta" && <Presta pedido={pedido} />}
      </div>
    </main>
  );
}
