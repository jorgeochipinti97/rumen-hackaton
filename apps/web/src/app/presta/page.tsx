"use client";
import { usePedido } from "@/lib/api";
import { Shell } from "@/components/Shell";
import { Linea } from "@/components/Linea";
import { Presta } from "@/components/Roles";

export default function P() {
  const { data: pedido = null } = usePedido();
  return <Shell rol="Quien presta"><Linea pedido={pedido} /><Presta pedido={pedido} /></Shell>;
}
