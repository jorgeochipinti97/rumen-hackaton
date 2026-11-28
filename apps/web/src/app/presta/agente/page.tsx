"use client";
import { Shell } from "@/components/Shell";
import { Agente } from "@/components/Agente";

const NAV: [string, string][] = [["/presta", "Mi cartera"], ["/presta/agente", "Agente"]];

export default function P() {
  return <Shell rol="Prestamista" nav={NAV}><Agente rol="prestamista" /></Shell>;
}
