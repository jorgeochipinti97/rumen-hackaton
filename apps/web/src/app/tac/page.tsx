"use client";
import { usePedido } from "@/lib/api";
import { Shell } from "@/components/Shell";
import { Linea } from "@/components/Linea";
import { Tac } from "@/components/Roles";

export default function P() {
  const { data: pedido = null } = usePedido();
  return <Shell rol="Rumen TAC"><Linea pedido={pedido} /><Tac pedido={pedido} /></Shell>;
}
