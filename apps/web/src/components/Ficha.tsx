import type { Cotizacion } from "@/lib/api";
import { nf } from "@/lib/api";
import { Dato, Pastilla, Rotulo, Tarjeta } from "./ui";
import { Verificaciones } from "./Verificaciones";

export function Ficha({ c }: { c: Cotizacion }) {
  return (
    <Tarjeta>
      <div className="flex items-start justify-between gap-6">
        <div>
          <Rotulo>Cotización · {new Date(c.fecha).toLocaleDateString("es-AR")}</Rotulo>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">{c.productor}</h2>
          <p className="mt-1 text-suave">{c.razonSocial ? `${c.razonSocial} · ` : ""}CUIT {c.cuit}</p>
          <p className="mt-1 text-suave">{c.destino}{c.campo ? ` · ${c.campo}` : ""}</p>
        </div>
        <Pastilla tono={c.sello.ok ? "verde" : "ambar"}>{c.sello.ok ? "Sellada" : "Sin sello"}</Pastilla>
      </div>

      <div className="mt-6 grid md:grid-cols-3 gap-6 border-t border-linea pt-6">
        <Dato rotulo="Pide" valor={`${nf(c.total.kg)} kg de ${c.especie ?? "novillo"}`} nota={`$ ${nf(c.total.pesos)} · USD ${nf(c.total.usd)}`} />
        <Dato rotulo="Plazo" valor={c.plazoTexto} nota={c.pago} />
        <Dato rotulo="Garantía" valor={`${c.garantia.cobertura} %`} nota={c.garantia.que} />
      </div>

      <div className="mt-6 grid md:grid-cols-2 gap-x-10 gap-y-2 border-t border-linea pt-5 text-[15px]">
        <Fila a="Monto pedido" b={`${nf(c.hacienda.kg)} kg · $ ${nf(c.hacienda.pesos)}`} />
        <Fila a="Kit de equipos, en cuotas" b={c.kit.usd ? `${nf(c.kit.kg)} kg · USD ${nf(c.kit.usd)}` : "No incluido"} />
        <Fila a={c.especie === "soja" ? "Soja en Rosario" : "Novillo en Cañuelas"} b={`$ ${nf(c.novillo)} por kilo`} />
        <Fila a="Dólar Banco Nación" b={`$ ${nf(c.dolar)}`} />
      </div>

      <div className="mt-6 border-t border-linea pt-6">
        <Verificaciones c={c} />
      </div>
    </Tarjeta>
  );
}

const Fila = ({ a, b }: { a: string; b: string }) => (
  <div className="flex justify-between gap-4">
    <span className="text-suave">{a}</span>
    <span className="font-medium">{b}</span>
  </div>
);
