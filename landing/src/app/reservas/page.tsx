import { Cierre, SiteFooter } from "@/components/landing/cierre";
import { Equipos } from "@/components/landing/equipos";
import { HeroCampo } from "@/components/landing/hero-campo";
import { Marcas } from "@/components/landing/marcas";
import { LandingNav } from "@/components/landing/nav";
import { Precio } from "@/components/landing/precio";
import { Problema } from "@/components/landing/problema";
import { Reservaron } from "@/components/landing/reservaron";

/**
 * Lista de espera de Rumen TAC, con el sistema del home actual de rumen360.
 * La primera pantalla ES la experiencia: el mapa de un campo real (San
 * Alfonso, La Cara Negra) con los equipos simulados andando. Después: powered
 * by → qué pasa hoy → equipos → precio → quiénes ya reservaron → reservá.
 */
export default function Reservas() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg)] text-[var(--text)]">
      <LandingNav />
      <main>
        <HeroCampo />
        <Marcas />
        <Problema />
        <Equipos />
        <Precio />
        <Reservaron />
        <Cierre />
      </main>
      <SiteFooter />
    </div>
  );
}
