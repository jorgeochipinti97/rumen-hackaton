"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const API = process.env.NEXT_PUBLIC_API_URL ?? `${process.env.NEXT_PUBLIC_BASE ?? ""}/api`;

export type Paso = "pedido" | "cotizado" | "enviado" | "aprobado" | "rechazado" | "activo" | "terminado";
export type Cotizacion = {
  cuit: string; productor: string; razonSocial: string | null; campo: string | null; destino: string;
  hacienda: { pesos: number; kg: number }; kit: { usd: number; pesos: number; kg: number };
  total: { pesos: number; usd: number; kg: number };
  garantia: { que: string; pesos: number; kg: number; cobertura: number };
  plazo: number; plazoTexto: string; pago: string; novillo: number; especie?: string; mercado?: string; dolar: number; fecha: string;
  verificacion: { fuente: string; que?: string; estado: "ok" | "alerta"; texto: string; imagen?: string; datos?: { rotulo: string; valor: string }[] }[];
  huella: string; sello: { ok: boolean; recibo: string | null; texto: string };
};
export type Pedido = {
  id: number; cuit: string; productor: string; campo: string | null; destino: string; titulo: string; unidad: string; plazoUnidad: string; plazoTexto: string; cantidad: number; precio: number; plazo: number; kit: boolean; paso: Paso;
  cotizacion: Cotizacion | null; oferta: { tasa: number; plazo: number; plazoTexto: string; cuotas: number; cuotaKg: number; totalKg: number; desde?: string; pagado?: string } | null;
  eventos: { id: number; paso: string; quien: string; texto: string; ts: string }[];
};
export type Rumen = { numero: string; visual: string | null; raza: string; categoria: string; nacimiento: string | null; peso: number | null; potrero: string | null; eventos: { tipo: string; fecha: string; detalle: string }[] };
export type Animal = { numero: string; rumen: Rumen | null; equipo: string; lat: number; lon: number; temp_c: number; motion_mg: number; estado: string; ts: string; fuente: "simulador" | "local"; firma: boolean; verificada?: "plataforma" | "servidor" | "no" };
export type Campo = { id: number; nombre: string; localidad: string; foto: string; hectareas: number; cabezas: number; vientres: number; potreros: number };
export type Perfil = { nombre: string; cuit: string; provincia: string; rumenDesde: string; campos: Campo[] };
export type Bolsa = { equipo: string; verificada?: "plataforma" | "servidor" | "no"; lote: string; lat: number; lon: number; ts: string; co2: number | null; humedad: number | null; temp_c: number | null; estado: string; senal: boolean };
export type Garantia = { centro: { lat: number; lon: number } | null; tipo: "hacienda" | "grano" | null; campoId: number | null; animales: Animal[]; bolsas: Bolsa[]; avisos: { numero: string; texto: string; ts: string; fuente: string }[] };

async function pedir<T>(ruta: string, cuerpo?: unknown): Promise<T> {
  const r = await fetch(`${API}${ruta}`, cuerpo === undefined ? undefined : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
  const texto = await r.text();
  const j = texto ? JSON.parse(texto) : null;
  if (!r.ok) throw new Error(Array.isArray(j?.message) ? j.message.join(". ") : (j?.message ?? "No se pudo completar"));
  return j as T;
}

export const usePedidos = () => useQuery({ queryKey: ["pedidos"], queryFn: () => pedir<Pedido[]>("/pedidos"), refetchInterval: 2000 });
export const usePedido = () => useQuery({ queryKey: ["pedido"], queryFn: () => pedir<Pedido | null>("/pedidos/actual"), refetchInterval: 2000 });
export const useGarantia = (id?: number) => useQuery({ queryKey: ["garantia", id ?? 0], queryFn: () => pedir<Garantia>(`/garantia${id ? `?id=${id}` : ""}`), refetchInterval: 3000 });
export const API_URL = API;
export const useCampo3d = () => useQuery({ queryKey: ["campo3d"], queryFn: () => pedir<{ disponible: boolean }>("/campo3d/estado"), staleTime: Infinity });
export const usePerfil = () => useQuery({ queryKey: ["perfil"], queryFn: () => pedir<Perfil>("/pedidos/productor"), staleTime: Infinity });

export function useAccion<T = void>(ruta: (v: T) => string, cuerpo: (v: T) => unknown = () => ({})) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (v: T) => pedir(ruta(v), cuerpo(v)), onSuccess: () => qc.invalidateQueries() });
}

export type Wpp = { estado: "apagado" | "esperando" | "conectado"; qr: string | null; numero: string | null; agente: boolean };
export const useWpp = () => useQuery({ queryKey: ["wpp"], queryFn: () => pedir<Wpp>("/wpp"), refetchInterval: 2000 });
export const nf = (n: number, d = 0) => n.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });
export type Reglas = { dolar: number; equipos: { caravana: number; sonda: number; antena: number }; destinos: Record<string, { nombre: string; categoria: "hacienda" | "grano"; especie: string; precio: number; mercado: string }> };
export const useReglas = () => useQuery({ queryKey: ["reglas"], queryFn: () => pedir<Reglas>("/reglas"), staleTime: Infinity });
export const esp = (c?: { especie?: string } | null) => c?.especie ?? "novillo";
export const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });
