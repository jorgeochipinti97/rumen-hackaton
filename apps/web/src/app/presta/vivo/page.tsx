"use client";
import { Shell } from "@/components/Shell";
import { Creditos } from "@/components/Productor";

export default function P() {
  return <Shell rol="Prestamista"><Creditos base="/presta" volverA="Cartera" /></Shell>;
}
