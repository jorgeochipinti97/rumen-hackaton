"use client";
import { useRef, useState } from "react";
import { Shell } from "@/components/Shell";
import { Accion, Anillo, Aviso, Barra, Campo, Deslizador, Esqueleto, Hoja, Insignia, Interruptor, Pasos, Pista, Puntos, Segmento, Vidrio } from "@/components/ds";

const COLORES = [["Fondo", "#0a1f17"], ["Panel", "#0f271e"], ["Tinta", "#edf3ee"], ["Verde", "#4ee3a2"], ["Ámbar", "#f2b84b"], ["Rojo", "#ff6b5e"]];
const SECCIONES = ["Base", "Botones", "Tooltips", "Carga", "Formularios", "Navegación", "Estados", "Vidrio", "Avisos"];
const Titulo = ({ id, n, children, nota }: { id: string; n: string; children: React.ReactNode; nota: string }) => (
  <div id={id} className="scroll-mt-24 pt-6">
    <div className="font-mono text-[13px] uppercase tracking-wider text-verde">{n}</div>
    <h2 className="mt-1 text-3xl font-semibold tracking-tighter">{children}</h2>
    <p className="mt-1 text-suave">{nota}</p>
  </div>
);
const Fila = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center gap-4">{children}</div>;

export default function Kit() {
  const [vista, setVista] = useState<"inicio" | "creditos" | "perfil">("inicio");
  const [rol, setRol] = useState<"productor" | "tac" | "presta">("productor");
  const [kit, setKit] = useState(true);
  const [avisos, setAvisos] = useState(true);
  const [cabezas, setCabezas] = useState(10);
  const [plazo, setPlazo] = useState(5);
  const [paso, setPaso] = useState(1);
  const [cargando, setCargando] = useState(false);
  const [hoja, setHoja] = useState(false);
  const [mostrar, setMostrar] = useState(true);
  const carril = useRef<HTMLDivElement>(null);
  const enviar = () => { setCargando(true); setTimeout(() => setCargando(false), 1800); };

  return (
    <Shell rol="Todos">
      <div className="relative">
        <div className="pointer-events-none absolute -inset-x-40 -top-24 h-[1400px] overflow-hidden">
          <div className="aurora left-[6%] top-10 size-[480px] bg-verde/30" />
          <div className="aurora right-[8%] top-72 size-[520px] bg-[#2a9d8f]/28" style={{ animationDelay: "-6s" }} />
          <div className="aurora left-[38%] top-[760px] size-[440px] bg-[#f2b84b]/14" style={{ animationDelay: "-10s" }} />
        </div>

        <div className="relative space-y-6">
          <div>
            <div className="font-mono text-[13px] uppercase tracking-wider text-verde">Sistema de diseño · Rumen TAC</div>
            <h1 className="mt-1 text-6xl font-semibold tracking-tighter">Vidrio líquido, <span className="text-verde">verde campo.</span></h1>
            <p className="mt-3 max-w-2xl text-lg text-suave">Una sola familia de piezas para los tres roles. Todo lo que ves acá se puede tocar.</p>
          </div>
          <nav className="vidrio sticky top-20 z-10 flex gap-1 overflow-x-auto rounded-full p-1.5">
            {SECCIONES.map((s) => <a key={s} href={`#${s}`} className="whitespace-nowrap rounded-full px-4 py-1.5 text-sm text-suave transition hover:bg-white/10 hover:text-tinta">{s}</a>)}
          </nav>

          <Titulo id="Base" n="01" nota="Geist para leer, Geist Mono para rótulos y números técnicos. Un solo acento.">Color y letra</Titulo>
          <div className="grid grid-cols-[1.2fr_1fr] gap-5">
            <Vidrio>
              <div className="grid grid-cols-3 gap-3">
                {COLORES.map(([n, c]) => (
                  <div key={n} className="overflow-hidden rounded-2xl border border-white/10">
                    <div className="h-20" style={{ background: c }} />
                    <div className="px-3 py-2"><div className="text-sm font-medium">{n}</div><div className="font-mono text-xs text-suave">{c}</div></div>
                  </div>
                ))}
              </div>
            </Vidrio>
            <Vidrio>
              <div className="text-5xl font-semibold tracking-tighter">6.539 kg</div>
              <div className="mt-2 text-2xl font-semibold tracking-tight">Crédito al ritmo del campo</div>
              <p className="mt-2 text-suave">Hacienda y grano, a la vista del prestamista.</p>
              <div className="mt-3 font-mono text-[13px] uppercase tracking-wider text-verde">Rótulo · en vivo</div>
              <div className="mt-1 font-mono text-sm text-suave">032010002494716</div>
            </Vidrio>
          </div>

          <Titulo id="Botones" n="02" nota="Cinco variantes, tres tamaños. Se hunden al apretar y muestran que están trabajando.">Botones</Titulo>
          <Vidrio className="space-y-6">
            <Fila>
              <Accion onClick={enviar} cargando={cargando}>{cargando ? "Enviando" : "Enviar la solicitud"}</Accion>
              <Accion variante="vidrio">Ver la garantía</Accion>
              <Accion variante="borde">Solicitar otro crédito</Accion>
              <Accion variante="fantasma">Cancelar</Accion>
              <Accion variante="peligro">Rechazar</Accion>
            </Fila>
            <Fila>
              <Accion tamano="chico">Chico</Accion>
              <Accion tamano="medio">Medio</Accion>
              <Accion tamano="grande">Grande</Accion>
              <Accion disabled>Deshabilitado</Accion>
              <Accion variante="vidrio" tamano="chico" aria-label="Anterior" className="!w-9 !px-0">←</Accion>
              <Accion variante="vidrio" tamano="chico" aria-label="Siguiente" className="!w-9 !px-0">→</Accion>
            </Fila>
          </Vidrio>

          <Titulo id="Tooltips" n="03" nota="Aparecen al pasar el mouse o al enfocar con el teclado. Explican el dato, no lo repiten.">Tooltips</Titulo>
          <Vidrio>
            <Fila>
              <Pista texto="Promedio de la rueda del 27/11 en Cañuelas"><Insignia punto>$ 4.061 por kilo vivo</Insignia></Pista>
              <Pista texto="La lectura llegó con la firma del equipo"><Insignia punto>Firma válida</Insignia></Pista>
              <Pista texto="CO2 entre 4 y 12 %: el grano empezó a deteriorarse"><Insignia tono="ambar" punto>Bolsa riesgosa</Insignia></Pista>
              <Pista texto="La sonda no reporta desde hace 12 minutos" abajo><Insignia tono="gris" punto>Sin señal</Insignia></Pista>
              <Pista texto="Sella la cotización en Blockchain Federal"><Accion variante="vidrio">Verificar y cotizar</Accion></Pista>
            </Fila>
          </Vidrio>

          <Titulo id="Carga" n="04" nota="Cada espera tiene su forma: una acción, una lista, una pantalla entera.">Carga</Titulo>
          <div className="grid grid-cols-3 gap-5">
            <Vidrio className="space-y-6">
              <Fila><Anillo className="text-verde" medida={28} /><Puntos /><span className="text-suave">Consultando el Banco Central</span></Fila>
              <Barra />
              <Barra valor={cabezas * 10 > 100 ? 100 : cabezas * 10} />
            </Vidrio>
            <Vidrio className="space-y-3">
              <Esqueleto className="h-5 w-1/3" />
              <Esqueleto className="h-10 w-3/4" />
              <Esqueleto className="h-4 w-full" />
              <Esqueleto className="h-4 w-5/6" />
            </Vidrio>
            <Vidrio className="flex gap-4">
              <Esqueleto className="size-24 shrink-0 !rounded-2xl" />
              <div className="flex-1 space-y-3"><Esqueleto className="h-4 w-1/2" /><Esqueleto className="h-8 w-full" /><Esqueleto className="h-4 w-2/3" /></div>
            </Vidrio>
          </div>

          <Titulo id="Formularios" n="05" nota="Campos grandes, con unidad y con el error dicho en criollo.">Formularios</Titulo>
          <div className="grid grid-cols-2 gap-5">
            <Vidrio className="space-y-5">
              <Campo rotulo="Precio por vientre" unidad="$" defaultValue="2.500.000" ayuda="Se convierte a kilos de novillo al precio de Cañuelas." />
              <Campo rotulo="CUIT" defaultValue="30-1234" error="El CUIT tiene 11 números." />
              <div className="flex flex-col gap-4">
                <Interruptor activo={kit} onCambio={setKit} rotulo="Sumar el kit hacienda al crédito" />
                <Interruptor activo={avisos} onCambio={setAvisos} rotulo="Avisarme por WhatsApp" />
              </div>
            </Vidrio>
            <Vidrio realce className="space-y-7">
              <Deslizador rotulo="Vientres a comprar" valor={cabezas} min={1} max={50} unidad="cabezas" onCambio={setCabezas} />
              <Deslizador rotulo="Plazo" valor={plazo} min={1} max={10} unidad="años" onCambio={setPlazo} />
              <div className="border-t border-verde/25 pt-5">
                <div className="font-mono text-xs uppercase tracking-wider text-verde">Vas a pedir</div>
                <div className="text-5xl font-semibold tracking-tighter">{Math.round((cabezas * 2500000) / 4061).toLocaleString("es-AR")}<span className="ml-2 text-xl text-suave">kg de novillo</span></div>
              </div>
            </Vidrio>
          </div>

          <Titulo id="Navegación" n="06" nota="La gota de vidrio se desliza hasta la opción elegida.">Navegación</Titulo>
          <Vidrio className="space-y-7">
            <Fila>
              <Segmento opciones={[["inicio", "Inicio"], ["creditos", "Créditos vigentes"], ["perfil", "Perfil"]]} valor={vista} onCambio={setVista} />
              <Segmento opciones={[["productor", "Productor"], ["tac", "Rumen TAC"], ["presta", "Prestamista"]]} valor={rol} onCambio={setRol} />
            </Fila>
            <div className="flex items-center justify-between gap-6">
              <Pasos pasos={["Solicitud", "Cotización", "Aprobación", "Aceptación"]} actual={paso} />
              <Fila><Accion variante="borde" tamano="chico" onClick={() => setPaso(Math.max(0, paso - 1))}>Atrás</Accion><Accion tamano="chico" onClick={() => setPaso(Math.min(4, paso + 1))}>Avanzar</Accion></Fila>
            </div>
          </Vidrio>

          <Titulo id="Estados" n="07" nota="Un solo vocabulario para los tres roles.">Estados</Titulo>
          <Vidrio>
            <Fila>
              <Insignia tono="ambar" punto>Solicitado</Insignia>
              <Insignia tono="ambar" punto>Cotizado</Insignia>
              <Insignia tono="ambar" punto>En evaluación</Insignia>
              <Insignia tono="ambar" punto>Aprobado · falta aceptar</Insignia>
              <Insignia punto>Vigente</Insignia>
              <Insignia tono="rojo" punto>Rechazado</Insignia>
              <Insignia tono="gris" punto>Sin señal</Insignia>
            </Fila>
          </Vidrio>

          <Titulo id="Vidrio" n="08" nota="Tarjetas que se deslizan de costado. Arrastrá o usá las flechas.">Vidrio deslizable</Titulo>
          <div className="relative">
            <div className="absolute -top-14 right-0 flex gap-2">
              {[-1, 1].map((s) => <Accion key={s} variante="vidrio" tamano="chico" className="!w-9 !px-0" aria-label={s < 0 ? "Anterior" : "Siguiente"} onClick={() => carril.current?.scrollBy({ left: s * 380, behavior: "smooth" })}>{s < 0 ? "←" : "→"}</Accion>)}
            </div>
            <div ref={carril} className="carril -mx-8 flex gap-5 overflow-x-auto px-8 pb-6">
              {[["Préstamo 1", "768 kg", "Comprar vientres · 5 años", "/img/ganado.jpg"], ["Préstamo 2", "5.103 kg", "Guardar el grano · 9 meses", "/img/silobolsa.jpg"], ["Caravana", "38,5 °C", "Tranquila · firma válida", "/img/caravana.jpg"], ["Sonda", "CO2 2,1 %", "Bolsa segura", "/img/sonda.jpg"], ["Cosecha", "180 días", "Sembrar · se paga con la cosecha", "/img/soja.jpg"]].map(([r, v, d, f]) => (
                <article key={r} className="group relative h-64 w-[360px] shrink-0 overflow-hidden rounded-[28px] border border-white/15 transition duration-300 hover:-translate-y-1">
                  <img src={f} alt="" width={1600} height={900} className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="vidrio vidrio-oscuro absolute inset-x-3 bottom-3 rounded-[20px] px-5 py-4">
                    <div className="font-mono text-xs uppercase tracking-wider text-verde">{r}</div>
                    <div className="text-3xl font-semibold tracking-tighter">{v}</div>
                    <div className="text-sm text-tinta/75">{d}</div>
                  </div>
                </article>
              ))}
              <div className="w-3 shrink-0" />
            </div>
          </div>

          <Titulo id="Avisos" n="09" nota="Lo que pasa en el campo llega como aviso. Lo que hay que decidir, como una hoja.">Avisos y hojas</Titulo>
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-3">
              {mostrar && <Aviso tono="rojo" titulo="Fiebre: 40,6 °C" onCerrar={() => setMostrar(false)}>Animal 032010002494716 · San Alfonso</Aviso>}
              <Aviso tono="ambar" titulo="Bolsa riesgosa: CO2 8,6 %">Lote 1 · Los Jazmines</Aviso>
              <Aviso titulo="Cotización sellada">Quedó registrada en Blockchain Federal Argentina.</Aviso>
              {!mostrar && <Accion variante="fantasma" tamano="chico" onClick={() => setMostrar(true)}>Volver a mostrar el aviso</Accion>}
            </div>
            <Vidrio className="flex flex-col items-start justify-between">
              <p className="text-suave">Una hoja de vidrio frena la pantalla para una decisión que no tiene vuelta atrás.</p>
              <Accion variante="vidrio" onClick={() => setHoja(true)}>Abrir una hoja</Accion>
            </Vidrio>
          </div>
        </div>
      </div>

      <Hoja abierta={hoja} titulo="¿Aprobar el crédito?" onCerrar={() => setHoja(false)}>
        <p>Vas a prestar 768 kg de novillo a 5 años, con 1 vientre en garantía.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Accion variante="fantasma" onClick={() => setHoja(false)}>Cancelar</Accion>
          <Accion onClick={() => setHoja(false)}>Aprobar</Accion>
        </div>
      </Hoja>
    </Shell>
  );
}
