import { CampoVivo } from "@/components/landing/campo-vivo";
import { Cierre, SiteFooter } from "@/components/landing/cierre";
import { Credito } from "@/components/landing/credito";
import { Equipos } from "@/components/landing/equipos";
import { Flotantes } from "@/components/landing/flotantes";
import { LandingNav } from "@/components/landing/nav";

/**
 * Lista de espera de Rumen TAC. Tres pasos, en este orden (pedido del dueño):
 * 1. el Campo 3D de rumen360 sobre un campo real, para usarlo apenas se entra;
 * 2. los productos;
 * 3. el formulario.
 */
export default function Reservas() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      <LandingNav />
      <main>
        <CampoVivo />
        <Credito />
        <Equipos />
        <Cierre />
      </main>
      <SiteFooter />
      <Flotantes />
    </div>
  );
}
