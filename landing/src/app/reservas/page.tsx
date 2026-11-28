import { Campo } from "@/components/landing/campo";
import { Cierre, SiteFooter } from "@/components/landing/cierre";
import { Equipos } from "@/components/landing/equipos";
import { Hero } from "@/components/landing/hero";
import { LandingNav } from "@/components/landing/nav";
import { Precio } from "@/components/landing/precio";
import { Problema } from "@/components/landing/problema";
import { Reservaron } from "@/components/landing/reservaron";

/**
 * Lista de espera de Rumen TAC, con la composición del home de rumen360.
 * El orden es un argumento: qué te ofrezco (hero) → qué te pasa hoy
 * (problema, banda ink) → probalo (campo 3D) → con qué (equipos) → cuánto
 * sale (precio) → quiénes ya reservaron → reservá (cierre ink con el formulario).
 */
export default function Reservas() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg)] text-[var(--text)]">
      <LandingNav />
      <main>
        <Hero />
        <Problema />
        <Campo />
        <Equipos />
        <Precio />
        <Reservaron />
        <Cierre />
      </main>
      <SiteFooter />
    </div>
  );
}
