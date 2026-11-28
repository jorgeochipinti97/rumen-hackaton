"use client";
import { Shell } from "@/components/Shell";
import { Presta } from "@/components/Roles";

export default function P() {
  return <Shell rol="Prestamista" nav={[["/presta", "Mi cartera"], ["/presta/agente", "Agente"]]}><Presta /></Shell>;
}
