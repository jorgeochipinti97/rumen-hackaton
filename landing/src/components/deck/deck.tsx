"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import type { Equipo, Escena } from "@/components/landing/escena-equipo";
import { REGLAS, simular } from "@/lib/credito";


const EASE = [0.16, 1, 0.3, 1] as const;
const MENTA = "#4ee3a2";

const titulo = { fontFamily: "var(--font-display)", letterSpacing: "-0.05em" } as const;

function Sube({ d = 0, className, children }: { d?: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 46, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, ease: EASE, delay: d * 0.09 }}>
      {children}
    </motion.div>
  );
}

function Cuenta({ hasta, decimales = 0 }: { hasta: number; decimales?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const c = animate(0, hasta, {
      duration: 1.6,
      ease: EASE,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = v.toLocaleString("es-AR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
      },
    });
    return () => c.stop();
  }, [hasta, decimales]);
  return <span ref={ref} className="tabular-nums">0</span>;
}

function Rotulo({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[22px] uppercase tracking-[0.22em]" style={{ color: MENTA }}>{children}</p>;
}

type Pieza = { id: string; funcion: string; pieza: string };

function Modelo({ equipo, abierto, lado, piezas = [], rotulosA, fundir = false, cerca = 1 }: { equipo: Equipo; abierto: boolean; lado: number; piezas?: Pieza[]; rotulosA?: "izq" | "der"; fundir?: boolean; cerca?: number }) {
  const caja = useRef<HTMLDivElement>(null);
  const escena = useRef<Escena | null>(null);
  const lineas = useRef(new Map<string, SVGPolylineElement>());
  const puntos = useRef(new Map<string, SVGCircleElement>());
  const rotulos = useRef(new Map<string, HTMLLIElement>());
  const [listo, setListo] = useState(false);
  const izquierda = rotulosA ? rotulosA === "izq" : lado < 0;
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    let vivo = true;
    import("@/components/landing/escena-equipo").then(({ montar }) => {
      if (!vivo) return;
      escena.current = montar(el, equipo, (medidos) => {
        if (!piezas.length) return;
        const orden = piezas.filter((p) => medidos[p.id]).sort((a, b) => medidos[a.id].y - medidos[b.id].y);
        const w = el.clientWidth, h = el.clientHeight, col = 250;
        const paso = (h - 110) / Math.max(1, orden.length - 1);
        orden.forEach((p, i) => {
          const m = medidos[p.id], y = 40 + i * paso, x = izquierda ? col + 16 : w - col - 16;
          rotulos.current.get(p.id)?.style.setProperty("transform", `translateY(${y - 22}px)`);
          lineas.current.get(p.id)?.setAttribute("points", `${x},${y} ${x + (izquierda ? 36 : -36)},${y} ${m.x},${m.y}`);
          const c = puntos.current.get(p.id);
          c?.setAttribute("cx", String(m.x));
          c?.setAttribute("cy", String(m.y));
        });
      });
      escena.current.rotar(true);
      escena.current.acercar(cerca);
      escena.current.correr(lado, 0);
      escena.current.avanzar(abierto ? 0.52 : 0.1);
      requestAnimationFrame(() => requestAnimationFrame(() => vivo && setListo(true)));
    });
    return () => {
      vivo = false;
      escena.current?.desmontar();
      escena.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [equipo]);
  useEffect(() => {
    escena.current?.avanzar(abierto ? 0.52 : 0.1);
    escena.current?.correr(lado, 0);
  }, [abierto, lado]);
  return (
    <>
      <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: `radial-gradient(ellipse 32% 44% at ${50 + lado * 23}% 50%, rgb(78 227 162 / 0.16), transparent 70%)` }} />
      <div ref={caja} className={`absolute inset-0 transition-[opacity,transform] duration-1000 ease-out ${listo ? "opacity-100" : "translate-y-6 opacity-0"} ${fundir ? "[mask-image:linear-gradient(#000_78%,transparent)]" : ""}`} />
      {piezas.length > 0 && (
        <div className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${abierto ? "opacity-100 delay-700" : "opacity-0"}`}>
          <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
            {piezas.map((p) => (
              <g key={p.id}>
                <polyline ref={(n) => { if (n) lineas.current.set(p.id, n); }} fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth="1.5" />
                <circle ref={(n) => { if (n) puntos.current.set(p.id, n); }} r="6" fill={MENTA} stroke="rgb(78 227 162 / 0.3)" strokeWidth="10" />
              </g>
            ))}
          </svg>
          <ul className={`absolute top-0 w-[250px] ${izquierda ? "left-0 text-right" : "right-0"}`}>
            {piezas.map((p) => (
              <li key={p.id} ref={(n) => { if (n) rotulos.current.set(p.id, n); }} className="absolute inset-x-0 top-0 transition-transform duration-500">
                <p className="font-mono text-[13px] uppercase tracking-[0.18em]" style={{ color: MENTA }}>{p.funcion}</p>
                <p className="mt-0.5 text-[22px] font-semibold leading-tight">{p.pieza}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

type Lamina = { pasos: number; ritmo?: number | number[]; ciclo?: boolean; ver: (paso: number) => React.ReactNode };

const CASOS = [
  { foto: "/casos/novillo.jpg", rubro: "Ganadería", nombre: "Comprar vientres", entra: "Al comprar las vacas.", garantia: "Cada vaca en garantía, con su caravana.", paga: "Con los terneros de cada año.", plazo: "Cinco años o más." },
  { foto: "/casos/vientres.jpg", rubro: "Ganadería", nombre: "Sumar kilos al novillo", entra: "Para el corral y la alimentación.", garantia: "Cada animal en garantía, con su caravana.", paga: "Al vender el novillo, con más kilos.", plazo: "Unos 200 días, de 360 a 500 kilos." },
  { foto: "/casos/grano.jpg", rubro: "Agricultura", nombre: "Guardar el grano", entra: "Con el grano ya embolsado.", garantia: "La bolsa, vigilada por sonda y satélite.", paga: "Al vender, cuando el precio sirve.", plazo: "De seis meses a un año." },
  { foto: "/casos/siembra.jpg", rubro: "Agricultura", nombre: "Sembrar", entra: "Antes de la siembra.", garantia: "El cultivo en pie, seguido por satélite.", paga: "Con la cosecha.", plazo: "De 180 a 270 días, hasta la cosecha." },
];

const L = {
  arca: { src: "/sellos/arca.png", n: "ARCA", zoom: 2.5 } as Marca,
  bcra: { src: "/sellos/bcra.svg", n: "Banco Central" },
  senasa: { src: "/sellos/senasa.jpg", n: "SENASA" },
  copernicus: { src: "/sellos/copernicus240.png", n: "Copernicus" },
  nasa: { src: "/sellos/nasa.svg", n: "NASA" },
  bfa: { src: "/sellos/bfa.svg", n: "Blockchain Federal" },
  whatsapp: { src: "/sellos/whatsapp.svg", n: "WhatsApp" },
  sonda: { src: "/home/sonda-en-silobolsa.jpg", n: "Sonda", foto: true },
  caravana: { src: "/home/caravana.jpg", n: "Caravana", foto: true },
};
type Marca = { src: string; n: string; foto?: boolean; zoom?: number };

function Marcas({ lista, lado = 104, d = 0 }: { lista: Marca[]; lado?: number; d?: number }) {
  return (
    <ul className="flex gap-5">
      {lista.map((m, i) => (
        <motion.li
          key={m.n}
          className="flex flex-col items-center"
          style={{ width: lado }}
          initial={{ opacity: 0, scale: 0.5, y: 26 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: d * 0.09 + i * 0.11 }}
        >
          <span className="relative block overflow-hidden rounded-[22px] bg-white shadow-[0_18px_40px_-18px_rgb(0_0_0_/_0.8)]" style={{ width: lado, height: lado }}>
            <Image src={m.src} alt={m.n} fill unoptimized sizes="120px" className={m.foto ? "object-cover" : "object-contain p-[9%]"} style={m.zoom ? { transform: `scale(${m.zoom})`, transformOrigin: "17% 50%" } : undefined} />
          </span>
          <span className="mt-3 text-center font-mono text-[13px] uppercase leading-[1.25] tracking-[0.08em] text-white/55">{m.n}</span>
        </motion.li>
      ))}
    </ul>
  );
}

const HACEMOS: { que: string; con: [Marca, string][] }[] = [
  {
    que: "Calificamos al productor",
    con: [
      [L.arca, "Quién es: razón social y clave fiscal activa."],
      [L.bcra, "Qué debe: su situación en la central de deudores."],
      [L.senasa, "Qué tiene declarado: RENSPA y DT-e de su hacienda."],
    ],
  },
  {
    que: "Medimos su garantía",
    con: [
      [L.caravana, "Dónde está cada animal, cuánto se mueve y su temperatura."],
      [L.sonda, "CO2 y humedad dentro de la silobolsa."],
      [L.copernicus, "Imagen satelital: la bolsa y el cultivo siguen en su lote."],
      [L.nasa, "Lluvia y temperatura del campo."],
    ],
  },
  {
    que: "Lo llevamos a quien presta",
    con: [
      [L.bfa, "Sella la cotización: nadie la cambia después."],
      [L.whatsapp, "Avisos y seguimiento, para el productor y para quien presta."],
    ],
  },
];

const PASA = [
  { donde: "Brasil · hacienda · 2026", cifra: "R$ 100.000", que: "prestados contra diez vacas lecheras con collares de sensores, registrado en B3.", fuente: "Decrypt, 23/07/2026", logos: [["/sellos/b3.svg", 62], ["/sellos/cowmed.png", 110]] },
  { donde: "Argentina · grano · 2024", cifra: "USD 600.000", que: "prestó Galicia contra 19 silobolsas monitoreadas por SiloReal, que ya informa 80 créditos.", fuente: "Agrofy, 14/03/2024 · Forbes Argentina, 10/2026", logos: [["/sellos/galicia.png", 116], ["/sellos/siloreal.png", 46]] },
  { donde: "Argentina · warrants · 2025", cifra: "USD 2.079 M", que: "emitidos en un año, récord: 93 % más que en 2024.", fuente: "SAGyP, vía Infocampo, 29/01/2026", logos: [["/sellos/argentina.svg", 130]] },
  { donde: "Argentina · hacienda · 2026", cifra: "60 meses", que: "de plazo, en dólares y con el rodeo como garantía: el Crédito Ganadero Garantizado.", fuente: "Bichos de Campo, 17/03/2026", logos: [["/sellos/nera.png", 100], ["/sellos/siloreal.png", 46], ["/sellos/galicia.png", 116]] },
] as { donde: string; cifra: string; que: string; fuente: string; logos: [string, number][] }[];

function equipoLamina(equipo: Equipo, lado: number, d: { para: string; nombre: string; titular: string; precio: string; kilos: string; piezas: Pieza[]; gana: string[] }): Lamina {
  return {
    pasos: 2,
    ritmo: 1000,
    ver: (paso) => (
      <>
        <Modelo equipo={equipo} abierto={paso > 0} lado={paso > 0 ? lado * 0.42 : lado} piezas={d.piezas} />
        <div className={`absolute top-[130px] w-[640px] ${lado > 0 ? "left-[120px]" : "right-[100px]"}`}>
          <Sube><Rotulo>{d.para} · {d.nombre}</Rotulo></Sube>
          <Sube d={1}><h2 className="mt-6 text-[92px] font-bold leading-[0.9]" style={titulo}>{d.titular}</h2></Sube>
          <Sube d={2}>
            <p className="mt-7 flex items-baseline gap-5">
              <span className="text-[64px] font-bold leading-none" style={{ ...titulo, color: MENTA }}>{d.precio}</span>
              <span className="font-mono text-[22px] uppercase tracking-[0.14em] text-white/55">{d.kilos}</span>
            </p>
          </Sube>
          <ul className="mt-9">
            {d.gana.map((g, i) => (
              <li key={g}>
                <Sube d={3 + i}><p className="flex items-baseline gap-5 py-[9px] text-[35px] font-bold leading-[1.08]" style={titulo}><span className="h-[10px] w-[10px] shrink-0 -translate-y-[6px] rounded-full" style={{ background: MENTA }} />{g}</p></Sube>
              </li>
            ))}
          </ul>
        </div>
        <Sube d={7} className="absolute inset-x-[120px] bottom-[50px]">
          <p className="flex items-center gap-10 rounded-[20px] border border-white/12 bg-[#0d1712] px-8 py-4 text-[23px] text-white/75">
            <span className="font-mono text-[16px] uppercase tracking-[0.18em]" style={{ color: MENTA }}>Qué necesita el campo</span>
            <span>La antena del kit, con luz e internet.</span>
            <span>Equipos a batería y panel solar.</span>
            <span>Sin señal de celular.</span>
          </p>
        </Sube>
      </>
    ),
  };
}

const PANTALLAS = [
  { foto: "/pantallas/inicio.jpg", quien: "El productor", que: "Pide el crédito y sigue cada paso.", detalle: "Solicitud, cotización, aprobación y aceptación, a la vista." },
  { foto: "/pantallas/presta.jpg", quien: "Quien presta", que: "Ve su cartera y la garantía de cada crédito.", detalle: "Capital prestado, próximos cobros y cada campo por satélite." },
  { foto: "/pantallas/silo.jpg", quien: "La garantía · grano", que: "La silobolsa, en su lote.", detalle: "La sonda informa CO2 y humedad; el satélite, que la bolsa sigue ahí." },
];

const BASE: Lamina[] = [
  {
    pasos: 2,
    ritmo: [2600, 5000],
    ciclo: true,
    ver: (paso) => (
      <>
        <div className="absolute left-[1000px] top-[70px] h-[700px] w-[520px]"><Modelo equipo="caravana" abierto={paso > 0} lado={0} /></div>
        <div className="absolute left-[1450px] top-[40px] h-[1040px] w-[440px]"><Modelo equipo="sonda" abierto={paso > 0} lado={0} /></div>
        <Sube d={5} className="absolute left-[1100px] top-[770px] w-[340px]">
          <p className="font-mono text-[20px] uppercase tracking-[0.18em]" style={{ color: MENTA }}>Caravana inteligente</p>
          <p className="mt-2 text-[30px] text-white/65">Mide la hacienda.</p>
        </Sube>
        <Sube d={6} className="absolute left-[1400px] top-[900px] w-[240px] text-right">
          <p className="font-mono text-[20px] uppercase leading-[1.4] tracking-[0.18em]" style={{ color: MENTA }}>Sonda de silobolsa</p>
          <p className="mt-2 text-[30px] text-white/65">Mide el grano.</p>
        </Sube>
        <div className="absolute left-[120px] top-[140px] w-[900px]">
          <Sube><Rotulo>Aleph Hackathon Rosario · Track Finanzas</Rotulo></Sube>
          <Sube d={1}><h1 className="mt-8 whitespace-nowrap text-[160px] font-bold leading-[0.85]" style={{ ...titulo, letterSpacing: "-0.065em" }}>Rumen <span style={{ color: MENTA }}>TAC</span></h1></Sube>
          <Sube d={2}><p className="mt-6 whitespace-nowrap font-mono text-[22px] uppercase tracking-[0.18em] text-white/60">Trazabilidad Apta Crédito · Un producto de Rumen360</p></Sube>
          <Sube d={3}><p className="mt-12 text-[76px] font-bold leading-[0.98]" style={titulo}>Crédito al ritmo<br />del campo.</p></Sube>
          <Sube d={4}><p className="mt-5 text-[34px] text-white/65">Hacienda y grano, a la vista de quien presta.</p></Sube>
        </div>
        <Sube d={5} className="absolute bottom-[80px] left-[120px]">
          <p className="mb-5 font-mono text-[18px] uppercase tracking-[0.2em] text-white/50">Se conecta con</p>
          <Marcas lista={[L.arca, L.bcra, L.senasa, L.copernicus, L.nasa, L.bfa, L.whatsapp]} lado={98} d={6} />
        </Sube>
      </>
    ),
  },
  {
    pasos: 1,
    ver: () => (
      <>
        <div className="absolute left-[120px] top-[130px] w-[760px]">
          <Sube><Image unoptimized src="/brand/logo-dark.png" alt="Rumen360" width={260} height={80} priority className="h-[68px] w-auto" /></Sube>
          <Sube d={1}><h2 className="mt-10 text-[108px] font-bold leading-[0.9]" style={titulo}>Ya estamos<br /><span className="text-white/45">en el campo.</span></h2></Sube>
          <Sube d={2}><p className="mt-7 text-[32px] leading-[1.3] text-white/70">Gestión ganadera que se carga por WhatsApp: audio, foto o planilla.</p></Sube>
          <Sube d={3}><p className="mt-7 inline-flex items-center gap-3 rounded-full px-6 py-2.5 font-mono text-[20px] text-[#06201a]" style={{ background: MENTA }}><span className="h-2.5 w-2.5 rounded-full bg-[#06201a]" />En el mercado hace dos meses</p></Sube>
          <div className="mt-10 grid grid-cols-[auto_auto_auto] justify-start gap-14">
            {[
              { n: 1488, r: "registrados" },
              { n: 862, r: "campos" },
              { n: 147621, r: "cabezas" },
            ].map((x, i) => (
              <Sube key={x.r} d={i + 4}>
                <p className="text-[78px] font-bold leading-[0.9]" style={{ ...titulo, color: i === 2 ? MENTA : undefined }}><Cuenta hasta={x.n} /></p>
                <p className="mt-2 text-[26px] text-white/65">{x.r}</p>
              </Sube>
            ))}
          </div>
        </div>
        <Sube d={7} className="absolute bottom-[70px] left-[120px] flex w-[760px] items-end justify-between">
          <div>
            <p className="font-mono text-[18px] uppercase tracking-[0.2em]" style={{ color: MENTA }}>El equipo</p>
            <p className="mt-3 text-[30px] font-semibold leading-[1.4]">Santiago Martínez Burgos<br />Jorge Ochipinti<br />Santiago Rodríguez Gramajo</p>
          </div>
          <div className="text-center">
            <span className="relative block h-[150px] w-[150px] overflow-hidden rounded-[18px] bg-white"><Image src="/sellos/qr-rumen360.svg" alt="QR a rumen360.com" fill unoptimized className="object-contain p-2" /></span>
            <p className="mt-2 font-mono text-[17px]" style={{ color: MENTA }}>rumen360.com</p>
          </div>
        </Sube>
        <motion.div initial={{ opacity: 0, x: 160, scale: 0.94 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ duration: 1.1, ease: EASE, delay: 0.2 }} className="absolute right-[60px] top-[120px] w-[960px] overflow-hidden rounded-[28px] border border-white/15 shadow-[0_60px_120px_-40px_rgb(0_0_0_/_0.9)]">
          <Image unoptimized src="/rumen/campo-3d.jpg" alt="Campo 3D de Rumen360" width={1600} height={700} priority className="block h-[520px] w-full object-cover" />
          <span className="absolute left-5 top-5 rounded-full bg-black/60 px-4 py-2 font-mono text-[16px] uppercase tracking-[0.14em] backdrop-blur-md">Campo 3D · cada animal, en su potrero</span>
        </motion.div>
        {[
          { src: "/rumen/panel.png", n: "Panel del campo", x: 540 },
          { src: "/rumen/analisis.png", n: "Análisis del rodeo", x: 60 },
        ].map((f, i) => (
          <motion.div key={f.src} initial={{ opacity: 0, y: 120 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.5 + i * 0.15 }} className="absolute top-[670px] w-[460px]" style={{ right: f.x }}>
            <Image unoptimized src={f.src} alt={f.n} width={1500} height={860} className="block w-full drop-shadow-[0_40px_60px_rgb(0_0_0_/_0.8)]" />
            <p className="mt-3 text-center font-mono text-[16px] uppercase tracking-[0.16em] text-white/50">{f.n}</p>
          </motion.div>
        ))}
      </>
    ),
  },
  {
    pasos: 1,
    ver: () => (
      <div className="absolute inset-0 px-[120px] pt-[108px]">
        <Sube><Rotulo>El problema</Rotulo></Sube>
        <Sube d={1}><h2 className="mt-4 text-[72px] font-bold leading-[0.95]" style={titulo}>El crédito para crecer existe.<br /><span className="text-white/45">Casi nadie lo consigue.</span></h2></Sube>
        <div className="mt-7 grid grid-cols-2 gap-20">
          <Sube d={2}>
            <p className="font-mono text-[17px] uppercase tracking-[0.2em] text-white/45">Todo el campo</p>
            <div className="mt-1 flex items-end gap-7">
              <p className="text-[150px] font-bold leading-[0.82]" style={{ ...titulo, letterSpacing: "-0.07em", color: MENTA }}><Cuenta hasta={16} /></p>
              <p className="pb-1 text-[36px] font-semibold leading-[1.12]">de cada 100 productores<br />tienen crédito en un banco.</p>
            </div>
            <div className="mt-5 h-[8px] overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" style={{ background: MENTA }} initial={{ width: 0 }} animate={{ width: "16%" }} transition={{ duration: 1.6, ease: EASE, delay: 0.5 }} /></div>
            <p className="mt-3 font-mono text-[15px] text-white/40">39.000 de 250.000 explotaciones · Bichos de Campo, 14/08/2026</p>
          </Sube>
          <div>
            <Sube d={3}><p className="font-mono text-[17px] uppercase tracking-[0.2em] text-white/45">Por qué</p></Sube>
            {[
              <>El que presta <b className="font-semibold text-white">no puede ver</b> el grano ni los animales.</>,
              <>Para cubrirse, <b className="font-semibold text-white">pide garantías</b>: avales, antigüedad, bienes fijos.</>,
              <>La mayoría de los productores <b className="font-semibold text-white">no las tiene</b>.</>,
            ].map((t, i) => (
              <Sube key={i} d={4 + i}><p className="border-t border-white/10 py-[11px] text-[28px] text-white/60">{t}</p></Sube>
            ))}
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-10">
          {[
            { foto: "/casos/novillo.jpg", rubro: "Ganadería", n: 440, u: "", que: "productores", a: "Tomaron en dos años el crédito del Estado en kilos de novillo.", b: "Ninguno dejó de pagar.", c: "El ganadero recría sus hembras en vez de comprar vientres.", d: "El rodeo no escala.", f: "BICE, vía Bichos de Campo, 03/09/2026 · Entrevistas a productores de Rumen360" },
            { foto: "/casos/siembra.jpg", rubro: "Agricultura", n: 70, u: "%", que: "del área agrícola", a: "Se siembra en campo alquilado.", b: "El que produce no tiene tierra para hipotecar.", c: "El agricultor vende el grano en cosecha para hacerse de plata.", d: "Cuando menos vale.", f: "Bolsa de Comercio de Rosario, vía Agrofy News, 25/08/2025 · Infocampo, 03/12/2025" },
          ].map((x, i) => (
            <Sube key={x.rubro} d={7 + i}>
              <div className="relative h-[345px] overflow-hidden rounded-[28px] border border-white/12 bg-[#0c1a13] px-9 py-6">
                <Image unoptimized src={x.foto} alt="" fill sizes="900px" className="object-cover opacity-45 [mask-image:linear-gradient(to_right,transparent_35%,#000)]" />
                <div className="relative">
                  <span className="rounded-full px-4 py-1.5 font-mono text-[15px] uppercase tracking-[0.12em] text-[#06201a]" style={{ background: MENTA }}>{x.rubro}</span>
                  <p className="mt-4 flex items-baseline gap-4"><span className="text-[84px] font-bold leading-[0.9]" style={titulo}><Cuenta hasta={x.n} />{x.u}</span><span className="text-[36px] font-semibold">{x.que}</span></p>
                  <p className="mt-2 text-[23px] leading-[1.3] text-white/70">{x.a}<br /><b className="font-semibold text-white">{x.b}</b></p>
                  <p className="mt-2 text-[23px] leading-[1.3] text-white/70">{x.c}<br /><b className="font-semibold" style={{ color: MENTA }}>{x.d}</b></p>
                  <p className="mt-3 font-mono text-[13px] text-white/40">{x.f}</p>
                </div>
              </div>
            </Sube>
          ))}
        </div>
      </div>
    ),
  },
  {
    pasos: 1,
    ver: () => (
      <div className="absolute inset-0 px-[120px] pt-[118px]">
        <Sube><Rotulo>Qué hacemos</Rotulo></Sube>
        <Sube d={1}><h2 className="mt-4 text-[66px] font-bold leading-[0.98]" style={titulo}>Le llevamos un productor ya calificado a quien presta.<br /><span className="text-white/45">Su garantía queda a la vista todos los días.</span></h2></Sube>
        <ol className="mt-12 grid grid-cols-3 gap-11">
          {HACEMOS.map((h, i) => {
            const d = 2 + i * 5;
            return (
              <li key={h.que} className="relative">
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, ease: EASE, delay: d * 0.09 }}
                  className={`h-[625px] rounded-[30px] border px-9 py-9 ${i === 2 ? "border-[#4ee3a2]/60 bg-[#4ee3a2]/[0.07]" : "border-white/12 bg-white/[0.03]"}`}
                >
                  <Sube d={d + 1}><p className="font-mono text-[22px]" style={{ color: MENTA }}>0{i + 1}</p></Sube>
                  <Sube d={d + 2}><p className="mt-3 text-[42px] font-bold leading-[1]" style={titulo}>{h.que}</p></Sube>
                  <ul className="mt-7 grid gap-[18px]">
                    {h.con.map(([m, para], k) => (
                      <motion.li
                        key={m.n}
                        className="flex items-center gap-5"
                        initial={{ opacity: 0, x: -24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ type: "spring", stiffness: 220, damping: 22, delay: (d + 3) * 0.09 + k * 0.14 }}
                      >
                        <span className="relative block h-[78px] w-[78px] shrink-0 overflow-hidden rounded-[18px] bg-white">
                          <Image unoptimized src={m.src} alt="" fill sizes="80px" className={m.foto ? "object-cover" : "object-contain p-[9%]"} style={m.zoom ? { transform: `scale(${m.zoom})`, transformOrigin: "17% 50%" } : undefined} />
                        </span>
                        <span>
                          <span className="block font-mono text-[15px] uppercase tracking-[0.14em]" style={{ color: MENTA }}>{m.n}</span>
                          <span className="mt-1 block text-[23px] leading-[1.22] text-white/80">{para}</span>
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
                {i < 2 && (
                  <motion.span aria-hidden="true" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: (d + 5) * 0.09 }} className="absolute -right-[34px] top-1/2 text-[30px] text-white/40">→</motion.span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    ),
  },
  {
    pasos: 1,
    ver: () => (
      <div className="absolute inset-0 px-[100px] pt-[112px]">
        <Sube><Rotulo>Cómo funciona</Rotulo></Sube>
        <Sube d={1}><h2 className="mt-4 text-[70px] font-bold leading-[0.96]" style={titulo}>Nosotros llevamos la cotización. <span className="text-white/45">Un banco o un privado pone la plata.</span></h2></Sube>
        <ol className="mt-7 grid grid-cols-[1fr_1.35fr_1fr_0.8fr] gap-10">
          {[
            ["El productor", "Pide el crédito, desde la app o por WhatsApp."],
            ["Nosotros", "Verificamos, cotizamos y negociamos el plazo."],
            ["Banco o privado", "Aprueba y pone la plata."],
            ["El productor", "Recibe la plata."],
          ].map(([quien, que], i) => (
            <li key={i} className="relative">
              <Sube d={2 + i}>
                <div className={`flex h-[112px] items-center gap-5 rounded-[22px] border px-6 ${i === 1 ? "border-[#4ee3a2]/60 bg-[#4ee3a2]/[0.07]" : "border-white/12 bg-white/[0.03]"}`}>
                  <span className="text-[44px] font-bold" style={{ ...titulo, color: MENTA }}>{i + 1}</span>
                  <span>
                    <span className="block text-[30px] font-bold leading-none" style={{ ...titulo, letterSpacing: "-0.03em", color: i === 1 ? MENTA : undefined }}>{quien}</span>
                    <span className="mt-1.5 block text-[20px] leading-[1.2] text-white/65">{que}</span>
                  </span>
                </div>
              </Sube>
              {i < 3 && <span aria-hidden="true" className="absolute -right-[30px] top-1/2 -translate-y-1/2 text-[26px] text-white/40">→</span>}
            </li>
          ))}
        </ol>
        <Sube d={6}><p className="mt-6 font-mono text-[17px] uppercase tracking-[0.2em] text-white/50">Cuatro casos · el crédito se paga con lo que el campo produce</p></Sube>
        <ul className="mt-4 grid grid-cols-2 gap-5">
          {CASOS.map((c, i) => (
            <li key={c.nombre}>
              <Sube d={7 + i}>
                <div className="flex h-[232px] overflow-hidden rounded-[24px] border border-white/12 bg-white/[0.03]">
                  <div className="relative w-[210px] shrink-0">
                    <Image unoptimized src={c.foto} alt="" fill sizes="240px" className="object-cover" />
                    <span className="absolute left-3 top-3 rounded-full px-3 py-1 font-mono text-[13px] uppercase tracking-[0.1em] text-[#06201a]" style={{ background: MENTA }}>{c.rubro}</span>
                  </div>
                  <div className="px-7 py-5">
                    <p className="text-[34px] font-bold leading-none" style={{ ...titulo, letterSpacing: "-0.035em" }}>{c.nombre}</p>
                    <dl className="mt-3 grid grid-cols-[150px_1fr] gap-y-[5px] text-[21px] leading-[1.3]">
                      <dt className="pt-1 font-mono text-[13px] uppercase tracking-[0.14em] text-white/45">Entra la plata</dt><dd className="text-white/75">{c.entra}</dd>
                      <dt className="pt-1 font-mono text-[13px] uppercase tracking-[0.14em] text-white/45">Garantía</dt><dd className="text-white/75">{c.garantia}</dd>
                      <dt className="pt-1 font-mono text-[13px] uppercase tracking-[0.14em] text-white/45">Se paga</dt><dd className="font-semibold">{c.paga}</dd>
                      <dt className="pt-1 font-mono text-[13px] uppercase tracking-[0.14em]" style={{ color: MENTA }}>Plazo</dt><dd className="font-semibold" style={{ color: MENTA }}>{c.plazo}</dd>
                    </dl>
                  </div>
                </div>
              </Sube>
            </li>
          ))}
        </ul>
        <Sube d={11}>
          <p className="mt-5 flex items-center justify-between text-[23px] text-white/65">
            <span><b className="font-semibold text-white">El plazo se negocia:</b> lo acordamos con quien presta según el ciclo de cada producción.</span>
            <span className="text-[27px] font-semibold" style={{ color: MENTA }}>El campo crece sin vender lo propio.</span>
          </p>
        </Sube>
      </div>
    ),
  },
  equipoLamina("caravana", 1, {
    para: "Hacienda",
    nombre: "Caravana inteligente",
    titular: "Cada animal, en el mapa.",
    precio: "USD 78",
    kilos: "31 kg de novillo",
    piezas: [
      { id: "Energía", funcion: "Energía", pieza: "Celda solar + LiPo" },
      { id: "Procesador", funcion: "Procesador", pieza: "Nordic nRF52840" },
      { id: "Radio", funcion: "Radio", pieza: "LoRaWAN 915 MHz" },
      { id: "Posición", funcion: "Posición", pieza: "GPS u-blox MAX-M10S" },
      { id: "Movimiento", funcion: "Movimiento", pieza: "Acelerómetro de 3 ejes" },
      { id: "Temperatura", funcion: "Temperatura", pieza: "TMP117 · ±0,1 °C" },
      { id: "Firma", funcion: "Firma", pieza: "ATECC608B" },
    ],
    gana: ["Va en la oreja, con el número oficial del animal.", "Sabés dónde está y cuánto se mueve.", "Te avisa si levanta fiebre o se queda quieto.", "Cada lectura va firmada: vale ante quien presta."],
  }),
  equipoLamina("sonda", -1, {
    para: "Grano",
    nombre: "Sonda de silobolsa",
    titular: "La bolsa avisa antes.",
    precio: "USD 127",
    kilos: "51 kg de novillo",
    piezas: [
      { id: "Energía", funcion: "Energía", pieza: "Panel 2 W + 18650" },
      { id: "Radio", funcion: "Radio", pieza: "LoRaWAN 915 MHz" },
      { id: "Procesador", funcion: "Procesador", pieza: "Espressif ESP32-C3" },
      { id: "Firma", funcion: "Firma", pieza: "ATECC608B" },
      { id: "CO2", funcion: "CO2", pieza: "Sensirion STC31-C" },
      { id: "Humedad", funcion: "Humedad", pieza: "Sensirion SHT45" },
    ],
    gana: ["Se clava en la bolsa y mide CO2 y humedad.", "Avisa antes de que el grano se deteriore.", "Tu grano sirve de garantía.", "Anda sin señal de celular."],
  }),
  {
    pasos: 1,
    ver: () => (
      <>
      </>
    ),
  },
  {
    pasos: PANTALLAS.length,
    ritmo: 3600,
    ciclo: true,
    ver: (paso) => {
      const p = PANTALLAS[paso];
      return (
        <>
          <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "radial-gradient(ellipse 45% 55% at 68% 50%, rgb(78 227 162 / 0.14), transparent 70%)" }} />
          <div className="absolute inset-y-0 left-[120px] flex w-[560px] flex-col justify-center">
            <Rotulo>Lo que construimos hoy</Rotulo>
            <div key={p.foto}>
              <Sube><p className="mt-10 font-mono text-[22px] uppercase tracking-[0.18em] text-white/50">{String(paso + 1).padStart(2, "0")} · {p.quien}</p></Sube>
              <Sube d={1}><h2 className="mt-5 text-[78px] font-bold leading-[0.95]" style={titulo}>{p.que}</h2></Sube>
              <Sube d={2}><p className="mt-8 text-[30px] leading-[1.35] text-white/65">{p.detalle}</p></Sube>
            </div>
            <ul className="mt-14 flex gap-3">
              {PANTALLAS.map((x, i) => (
                <li key={x.foto} className="h-[5px] rounded-full transition-all duration-500" style={{ width: i === paso ? 70 : 26, background: i === paso ? MENTA : "rgb(255 255 255 / 0.18)" }} />
              ))}
            </ul>
          </div>
          <div className="absolute right-[70px] top-1/2 w-[1130px] -translate-y-1/2 [perspective:2400px]">
            <motion.div
              key={p.foto}
              initial={{ opacity: 0, rotateY: -24, rotateX: 8, x: 140, scale: 0.92 }}
              animate={{ opacity: 1, rotateY: -7, rotateX: 2, x: 0, scale: 1 }}
              transition={{ duration: 1, ease: EASE }}
              className="overflow-hidden rounded-[30px] border border-white/15 shadow-[0_70px_140px_-40px_rgb(0_0_0_/_0.9),0_0_0_1px_rgb(78_227_162_/_0.12)]"
            >
              <div className="flex h-[46px] items-center gap-2.5 bg-[#0b1711] px-5">
                <span className="h-3 w-3 rounded-full bg-white/20" />
                <span className="h-3 w-3 rounded-full bg-white/20" />
                <span className="h-3 w-3 rounded-full bg-white/20" />
                <span className="ml-5 font-mono text-[15px] tracking-[0.08em] text-white/40">Rumen TAC</span>
              </div>
              <Image unoptimized src={p.foto} alt={p.que} width={1600} height={900} priority className="block w-full" />
            </motion.div>
          </div>
        </>
      );
    },
  },
  {
    pasos: 1,
    ver: () => (
      <div className="absolute inset-0 px-[100px] pt-[116px]">
        <Sube><Rotulo>Ya está pasando</Rotulo></Sube>
        <Sube d={1}>
          <div className="mt-4 flex items-center gap-10">
            <h2 className="text-[92px] font-bold leading-[0.95]" style={titulo}>No es una idea. <span className="text-white/45">Ya está pasando.</span></h2>
          </div>
        </Sube>
        <Sube d={2}><p className="mt-5 inline-flex items-center gap-3 rounded-full px-6 py-2.5 font-mono text-[21px] text-[#06201a]" style={{ background: MENTA }}><span className="h-2.5 w-2.5 rounded-full bg-[#06201a]" />Ya nos reservaron 4 productores</p></Sube>
        <ul className="mt-8 grid grid-cols-4 gap-5">
          {PASA.map((p, i) => (
            <li key={p.cifra}>
              <Sube d={3 + i}>
                <div className="flex h-[330px] flex-col rounded-[24px] border border-white/12 bg-white/[0.03] px-7 py-6">
                  <p className="font-mono text-[15px] uppercase tracking-[0.14em]" style={{ color: MENTA }}>{p.donde}</p>
                  <p className="mt-3 whitespace-nowrap text-[56px] font-bold leading-[1]" style={titulo}>{p.cifra}</p>
                  <p className="mt-3 text-[21px] leading-[1.32] text-white/70">{p.que}</p>
                  <div className="mt-auto flex items-center gap-2">
                    {p.logos.map(([src, w]) => (
                      <span key={src} className="relative block h-[38px] overflow-hidden rounded-[8px] bg-white" style={{ width: w }}><Image src={src} alt="" fill unoptimized className="object-contain p-[5px]" /></span>
                    ))}
                  </div>
                  <p className="mt-3 font-mono text-[13px] text-white/40">{p.fuente}</p>
                </div>
              </Sube>
            </li>
          ))}
        </ul>
        <Sube d={7}>
          <div className="mt-6 rounded-[24px] border border-white/12 bg-white/[0.03] px-8 py-5">
            <div className="grid grid-cols-[1fr_1.15fr_1.15fr_1.35fr] gap-x-8 text-[22px] leading-[1.3]">
              <p className="pb-3 font-mono text-[14px] uppercase tracking-[0.14em]" style={{ color: MENTA }}>En qué nos diferenciamos</p>
              <p className="pb-3 font-mono text-[14px] uppercase tracking-[0.14em] text-white/45">Quién trae al productor</p>
              <p className="pb-3 font-mono text-[14px] uppercase tracking-[0.14em] text-white/45">Qué recibe quien presta</p>
              <p className="pb-3 font-mono text-[14px] uppercase tracking-[0.14em] text-white/45">Cómo se sigue la garantía</p>
              <p className="border-t border-white/10 py-3 text-[25px] font-semibold text-white/75">SiloReal, con Nera y Galicia</p>
              <p className="border-t border-white/10 py-3 text-white/60">El banco, con sus propios clientes.</p>
              <p className="border-t border-white/10 py-3 text-white/60">La verificación de un cliente que ya tiene.</p>
              <p className="border-t border-white/10 py-3 text-white/60">Caravana obligatoria, foto y DT-e. Los sensores son opcionales.</p>
              <p className="border-t border-white/10 pt-3 text-[25px] font-semibold" style={{ color: MENTA }}>Nosotros</p>
              <p className="border-t border-white/10 pt-3">Se lo llevamos a un banco o a un privado.</p>
              <p className="border-t border-white/10 pt-3">Un cliente nuevo, con la cotización y el legajo ya armados.</p>
              <p className="border-t border-white/10 pt-3">Sensor en cada animal y bolsa en garantía, todo el tiempo.</p>
            </div>
          </div>
        </Sube>
      </div>
    ),
  },
  {
    pasos: 1,
    ver: () => (
      <div className="absolute inset-0 flex flex-col justify-center px-[120px]">
        <Sube><Rotulo>Precio</Rotulo></Sube>
        <Sube d={1}><h2 className="mt-8 text-[112px] font-bold leading-[0.92]" style={titulo}>El software es gratis.<br /><span className="text-white/45">El productor solo compra el kit.</span></h2></Sube>
        <ul className="mt-20 grid grid-cols-3 gap-16">
          {[
            { n: "Software", p: "USD 0", k: "Incluido con el kit", d: "Sin abono mensual." },
            { n: "Kit hacienda", p: "USD 1.098", k: "439 kg de novillo", d: "1 antena + 10 caravanas. Caravana adicional: USD 78." },
            { n: "Kit grano", p: "USD 699", k: "280 kg de novillo", d: "1 antena + 3 sondas. Sonda adicional: USD 127." },
          ].map((x, i) => (
            <li key={x.n}>
              <Sube d={i + 2}>
                <p className="font-mono text-[22px] uppercase tracking-[0.18em] text-white/50">{x.n}</p>
                <p className="mt-4 whitespace-nowrap text-[116px] font-bold leading-[0.9]" style={{ ...titulo, color: MENTA }}>{x.p}</p>
                <p className="mt-5 text-[38px] font-bold" style={titulo}>{x.k}</p>
                <p className="mt-2 text-[28px] text-white/60">{x.d}</p>
              </Sube>
            </li>
          ))}
        </ul>
        <Sube d={6}><p className="mt-16 font-mono text-[18px] uppercase tracking-[0.14em] text-white/35">El kit se compra una vez y se puede pagar en cuotas dentro del crédito · Novillo en Cañuelas $ 4.061 por kilo vivo (MAG, 27/11/2026) · Dólar BNA venta $ 1.625</p></Sube>
      </div>
    ),
  },
  {
    pasos: 1,
    ver: () => (
      <>
        <Modelo equipo="sonda" abierto={false} lado={1.2} />
        <div className="absolute inset-y-0 left-[120px] flex w-[1250px] flex-col justify-center">
          <Sube><Rotulo>Rumen TAC · Trazabilidad Apta Crédito</Rotulo></Sube>
          <Sube d={1}><h2 className="mt-7 whitespace-nowrap text-[112px] font-bold leading-[0.9]" style={{ ...titulo, letterSpacing: "-0.06em" }}>El campo crece<br /><span style={{ color: MENTA }}>sin vender lo propio.</span></h2></Sube>
          <Sube d={2}><p className="mt-8 text-[30px] text-white/70">Santiago Martínez Burgos · Jorge Ochipinti · Santiago Rodríguez Gramajo</p></Sube>
          <ul className="mt-12 flex gap-9">
            {[
              { src: "/sellos/qr-app.svg", n: "App", u: "tac.rumen360.com/app" },
              { src: "/sellos/qr-landing.svg", n: "Landing", u: "tac.rumen360.com" },
              { src: "/sellos/qr-rumen360.svg", n: "Rumen360", u: "rumen360.com" },
            ].map((q, i) => (
              <motion.li key={q.n} initial={{ opacity: 0, scale: 0.6, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 240, damping: 18, delay: 0.5 + i * 0.14 }}>
                <span className="relative block h-[210px] w-[210px] overflow-hidden rounded-[22px] bg-white"><Image unoptimized src={q.src} alt={`QR a ${q.u}`} fill className="object-contain p-3" /></span>
                <p className="mt-4 text-[30px] font-bold leading-none" style={titulo}>{q.n}</p>
                <p className="mt-2 font-mono text-[17px] tracking-[0.06em]" style={{ color: MENTA }}>{q.u}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      </>
    ),
  },
];

const EQUIPOS: { equipo: Equipo; para: string; nombre: string; titular: string; precio: string; kilos: string; gana: string[]; piezas: Pieza[] }[] = [
  {
    equipo: "caravana",
    para: "Hacienda",
    nombre: "Caravana inteligente",
    titular: "Cada animal, en el mapa.",
    precio: "USD 78",
    kilos: "31 kg de novillo",
    gana: ["Va en la oreja, con el número oficial del animal.", "Avisa si levanta fiebre, se queda quieto o sale del campo."],
    piezas: [
      { id: "Energía", funcion: "Energía", pieza: "Celda solar + LiPo" },
      { id: "Procesador", funcion: "Procesador", pieza: "Nordic nRF52840" },
      { id: "Radio", funcion: "Radio", pieza: "LoRaWAN 915 MHz" },
      { id: "Posición", funcion: "Posición", pieza: "GPS u-blox M10S" },
      { id: "Movimiento", funcion: "Movimiento", pieza: "Acelerómetro 3 ejes" },
      { id: "Temperatura", funcion: "Temperatura", pieza: "TMP117 · ±0,1 °C" },
      { id: "Firma", funcion: "Firma", pieza: "ATECC608B" },
    ],
  },
  {
    equipo: "sonda",
    para: "Grano",
    nombre: "Sonda de silobolsa",
    titular: "La bolsa avisa antes.",
    precio: "USD 127",
    kilos: "51 kg de novillo",
    gana: ["Se clava en la bolsa y mide CO2 y humedad.", "Avisa antes de que el grano se deteriore."],
    piezas: [
      { id: "Energía", funcion: "Energía", pieza: "Panel 2 W + 18650" },
      { id: "Radio", funcion: "Radio", pieza: "LoRaWAN 915 MHz" },
      { id: "Procesador", funcion: "Procesador", pieza: "ESP32-C3" },
      { id: "Firma", funcion: "Firma", pieza: "ATECC608B" },
      { id: "CO2", funcion: "CO2", pieza: "Sensirion STC31-C" },
      { id: "Humedad", funcion: "Humedad", pieza: "Sensirion SHT45" },
    ],
  },
];

BASE.push({
  pasos: 2,
  ritmo: [3200, 6500],
  ciclo: true,
  ver: (paso) => (
    <>
      <div aria-hidden="true" className="absolute left-1/2 top-[130px] h-[780px] w-px bg-white/10" />
      {EQUIPOS.map((e, i) => (
        <div key={e.equipo} className="absolute top-[112px] h-[860px] w-[900px]" style={{ left: i === 0 ? 50 : 970 }}>
          <div className={i === 0 ? "pl-[70px]" : "pl-[50px]"}>
            <Sube d={i * 2}><Rotulo>{e.para} · {e.nombre}</Rotulo></Sube>
            <Sube d={i * 2 + 1}>
              <div className="mt-4 flex items-end justify-between gap-6 pr-[40px]">
                <h2 className="text-[62px] font-bold leading-[0.92]" style={titulo}>{e.titular}</h2>
                <p className="shrink-0 pb-1 text-right">
                  <span className="block text-[52px] font-bold leading-none" style={{ ...titulo, color: MENTA }}>{e.precio}</span>
                  <span className="mt-1 block font-mono text-[16px] uppercase tracking-[0.14em] text-white/55">{e.kilos}</span>
                </p>
              </div>
            </Sube>
          </div>
          <div className="absolute inset-x-0 top-[190px] h-[500px]">
            <Modelo equipo={e.equipo} abierto={paso > 0} lado={paso > 0 ? (i === 0 ? 0.75 : -0.5) : 0} piezas={e.piezas} rotulosA={i === 0 ? "izq" : "der"} fundir={e.equipo === "sonda"} cerca={e.equipo === "sonda" ? 0.7 : 0.68} />
          </div>
          <ul className={`absolute inset-x-0 top-[710px] ${i === 0 ? "pl-[70px]" : "pl-[50px]"} pr-[40px]`}>
            {e.gana.map((g, k) => (
              <li key={g}>
                <Sube d={4 + i + k}><p className="flex items-baseline gap-4 py-[5px] text-[27px] font-semibold leading-[1.15]"><span className="h-[9px] w-[9px] shrink-0 -translate-y-[4px] rounded-full" style={{ background: MENTA }} />{g}</p></Sube>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Sube d={8} className="absolute inset-x-[120px] bottom-[42px]">
        <p className="flex items-center justify-center gap-10 rounded-[20px] border border-white/12 bg-[#0d1712] px-8 py-3.5 text-[22px] text-white/75">
          <span className="font-mono text-[15px] uppercase tracking-[0.18em]" style={{ color: MENTA }}>Qué necesita el campo</span>
          <span>La antena del kit, con luz e internet.</span>
          <span>Equipos a batería y panel solar.</span>
          <span>Sin señal de celular.</span>
        </p>
      </Sube>
    </>
  ),
});

const UNO = [
  {
    de: "1 % de Rumen360",
    base: "147.621 cabezas en 433 campos",
    antes: "USD ",
    cifra: 116718,
    decimales: 0,
    despues: "",
    filas: [
      ["Cabezas con caravana", "1.476"],
      ["Campos (a 341 cabezas cada uno)", "5"],
      ["Costo de fábrica", "USD 74.550 a 90.060"],
      ["Margen bruto", "USD 16.658 a 39.168", "ya restado el molde"],
    ],
  },
  {
    de: "1 % de la Argentina",
    base: "50.920.790 cabezas",
    antes: "USD ",
    cifra: 40.2,
    decimales: 1,
    despues: " millones",
    filas: [
      ["Cabezas con caravana", "509.208"],
      ["Campos (a 341 cabezas cada uno)", "1.493"],
      ["Costo de fábrica", "USD 25,7 a 31,0 millones"],
      ["Margen bruto", "USD 9,2 a 14,5 millones"],
    ],
  },
];

BASE.push({
  pasos: 1,
  ver: () => (
    <div className="absolute inset-0 px-[120px] pt-[116px]">
      <Sube><Rotulo>El tamaño</Rotulo></Sube>
      <Sube d={1}>
        <div className="mt-4 flex items-end justify-between gap-10">
          <h2 className="text-[104px] font-bold leading-[0.92]" style={titulo}>Cuánto es <span style={{ color: MENTA }}>el 1 %.</span></h2>
          <p className="pb-3 text-right font-mono text-[17px] uppercase leading-[1.7] tracking-[0.14em] text-white/50">Caravana USD 78 · Antena USD 318<br />Una antena por campo · 341 cabezas por campo</p>
        </div>
      </Sube>
      <div className="mt-10 grid grid-cols-2 gap-10">
        {UNO.map((u, i) => (
          <motion.div
            key={u.de}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.25 + i * 0.35 }}
            className={`h-[600px] rounded-[30px] border px-11 py-9 ${i === 1 ? "border-[#4ee3a2]/60 bg-[#4ee3a2]/[0.07]" : "border-white/12 bg-white/[0.03]"}`}
          >
            <Sube d={3 + i * 4}>
              <p className="font-mono text-[20px] uppercase tracking-[0.18em]" style={{ color: MENTA }}>{u.de}</p>
              <p className="mt-2 text-[25px] text-white/60">{u.base}</p>
            </Sube>
            <Sube d={4 + i * 4}>
              <p className="mt-6 font-mono text-[16px] uppercase tracking-[0.18em] text-white/45">Facturación</p>
              <p className="mt-1 whitespace-nowrap text-[104px] font-bold leading-[0.95]" style={{ ...titulo, color: i === 1 ? MENTA : undefined }}>
                {u.antes}<Cuenta hasta={u.cifra} decimales={u.decimales} /><span className="text-[58px]">{u.despues}</span>
              </p>
            </Sube>
            <dl className="mt-7">
              {u.filas.map(([rotulo, valor, nota], k) => (
                <Sube key={rotulo} d={5 + i * 4 + k}>
                  <div className="flex items-baseline justify-between gap-6 border-t border-white/10 py-[13px]">
                    <dt className="text-[24px] text-white/60">{rotulo}</dt>
                    <dd className="text-right text-[28px] font-semibold">{valor}{nota ? <span className="ml-3 font-mono text-[14px] font-normal uppercase tracking-[0.1em] text-white/40">{nota}</span> : null}</dd>
                  </div>
                </Sube>
              ))}
            </dl>
          </motion.div>
        ))}
      </div>
      <Sube d={12}>
        <p className="mt-6 flex items-start justify-between gap-12 text-[20px] leading-[1.35] text-white/60">
          <span><b className="font-semibold text-white">El margen es de fábrica:</b> no resta importación, envío, sueldos ni soporte. <b className="font-semibold text-white">El 1 % de la Argentina es tamaño de mercado</b>, no un plan.</span>
          <span className="shrink-0 text-right font-mono text-[14px] uppercase leading-[1.6] tracking-[0.1em] text-white/40">Rumen360, 28/11/2026<br />Existencias bovinas al 31/12/2025 · SENASA</span>
        </p>
      </Sube>
    </div>
  ),
});

const MADRES = 1340;
const CRECE = simular({ madres: MADRES, destete: 78 });
const miles = (x: number) => Math.round(x).toLocaleString("es-AR");
const millones = (pesos: number) => `$ ${(pesos / 1e6).toLocaleString("es-AR", { maximumFractionDigits: 1 })} M`;
const TOPE = Math.max(...CRECE.anios.map((a) => Math.max(a.quedaCon, a.quedaSin)));

BASE.push({
  pasos: 1,
  ver: () => (
    <div className="absolute inset-0 px-[110px] pt-[112px]">
      <Sube><Rotulo>El escalado</Rotulo></Sube>
      <Sube d={1}><h2 className="mt-4 text-[84px] font-bold leading-[0.94]" style={titulo}>Cuánto crece un productor <span style={{ color: MENTA }}>con el crédito.</span></h2></Sube>
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: EASE, delay: 0.25 }} className="mt-7 grid h-[610px] grid-cols-[590px_1fr] gap-14 rounded-[30px] border border-[#4ee3a2]/60 bg-[#4ee3a2]/[0.06] px-11 py-9">
        <div>
          <Sube d={3}><p className="font-mono text-[18px] uppercase tracking-[0.18em]" style={{ color: MENTA }}>Comprar vientres · La Cara Negra</p></Sube>
          <Sube d={4}>
            <p className="mt-6 font-mono text-[15px] uppercase tracking-[0.18em] text-white/45">Madres</p>
            <p className="mt-1 whitespace-nowrap text-[90px] font-bold leading-[0.9]" style={titulo}>{miles(MADRES)} <span className="text-white/40">→</span> <span style={{ color: MENTA }}><Cuenta hasta={MADRES + CRECE.vacas} /></span></p>
          </Sube>
          <dl className="mt-8">
            {[
              ["El banco le presta", millones(CRECE.pesos)],
              ["Compra", `${miles(CRECE.vacas)} vacas preñadas, con su caravana`],
              ["Suma", `${miles(CRECE.ternerosMas)} terneros por año`],
              ["Paga por mes", `${miles(CRECE.cuotaPlena)} kg de novillo`],
            ].map(([r, v], k) => (
              <Sube key={r} d={5 + k}>
                <div className="flex items-baseline justify-between gap-6 border-t border-white/10 py-[13px]">
                  <dt className="shrink-0 text-[23px] text-white/60">{r}</dt>
                  <dd className="text-right text-[26px] font-semibold">{v}</dd>
                </div>
              </Sube>
            ))}
          </dl>
        </div>
        <div className="flex flex-col">
          <Sube d={5}>
            <div className="flex items-center justify-between gap-6">
              <p className="text-[27px] font-bold" style={{ ...titulo, letterSpacing: "-0.03em" }}>Lo que le queda cada año</p>
              <p className="flex gap-6 text-[18px] text-white/65"><span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full" style={{ background: MENTA }} />Con crédito</span><span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-white/25" />Sin crédito</span></p>
            </div>
          </Sube>
          <ol className="mt-4 grid h-[300px] grid-cols-7 gap-6">
            {CRECE.anios.map((a, i) => (
              <li key={a.anio} className="flex flex-col items-center gap-2">
                <span className="font-mono text-[18px] font-semibold tabular-nums">{miles(a.quedaCon / 1000)}</span>
                <div className="flex w-full flex-1 items-end justify-center gap-2">
                  <motion.div className="w-12 origin-bottom rounded-t-[8px]" style={{ height: `${(a.quedaCon / TOPE) * 100}%`, background: MENTA }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.8, ease: EASE, delay: 0.9 + i * 0.1 }} />
                  <motion.div className="w-12 origin-bottom rounded-t-[8px] bg-white/25" style={{ height: `${(a.quedaSin / TOPE) * 100}%` }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.8, ease: EASE, delay: 0.95 + i * 0.1 }} />
                </div>
                <span className="whitespace-nowrap text-[19px] font-semibold text-white/70">{a.anio === 0 ? "Hoy" : a.anio === REGLAS.anios ? `Año ${a.anio}+` : `Año ${a.anio}`}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-[16px] text-white/45">Miles de kilos de novillo por año, después de gastos y de la cuota. Campo propio.</p>
          <div className="mt-auto grid grid-cols-2 gap-5">
            <Sube d={10}>
              <div className="rounded-[20px] border border-white/12 bg-white/[0.04] px-6 py-4">
                <p className="font-mono text-[14px] uppercase tracking-[0.16em] text-white/50">Mientras paga · 5 años</p>
                <p className="mt-1 text-[46px] font-bold leading-none" style={titulo}>{Math.round(CRECE.mientrasPaga * 100)} % <span className="text-[22px] font-semibold text-white/60">por año</span></p>
              </div>
            </Sube>
            <Sube d={11}>
              <div className="rounded-[20px] px-6 py-4 text-[#06201a]" style={{ background: MENTA }}>
                <p className="font-mono text-[14px] uppercase tracking-[0.16em]">Cuando termina</p>
                <p className="mt-1 text-[46px] font-bold leading-none" style={titulo}>+{Math.round(CRECE.despues * 100)} % <span className="text-[22px] font-semibold">por año, para siempre</span></p>
              </div>
            </Sube>
          </div>
        </div>
      </motion.div>
      <Sube d={12}><p className="mt-5 text-[22px] text-white/65"><b className="font-semibold text-white">En grano es el mismo camino:</b> guardar la silobolsa nueve meses cuesta 6 %, y el productor no malvende en cosecha.</p></Sube>
      <Sube d={13}><p className="mt-3 font-mono text-[13px] uppercase leading-[1.6] tracking-[0.08em] text-white/40">Ejemplo, no una oferta de crédito · Línea en kilos de novillo del BICE: hasta el 30 % de las madres, 5 años con 6 meses de gracia · Novillo $ 4.061 (Cañuelas, 27/11) · Vaca preñada $ 2,04 M (Pampa Húmeda, 25/11) · 122 kg por madre con 78 % de destete (modelo oficial de cría) · Madres: La Cara Negra en Rumen360</p></Sube>
    </div>
  ),
});

const LAMINAS = [0, 2, 1, 12, 7, 9, 13, 3, 14, 11].map((i) => BASE[i]);
const EN_VIVO = 4;

export function Deck() {
  const [pos, setPos] = useState({ lamina: 0, paso: 0 });
  const [app, setApp] = useState("");
  useEffect(() => {
    const local = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    queueMicrotask(() => setApp(process.env.NEXT_PUBLIC_TAC_APP || (local ? "http://localhost:6969" : "/app")));
  }, []);
  const [escala, setEscala] = useState(1);

  const mover = useCallback((dir: 1 | -1) => {
    setPos((p) => {
      const lamina = Math.max(0, Math.min(LAMINAS.length - 1, p.lamina + dir));
      return lamina === p.lamina ? p : { lamina, paso: 0 };
    });
  }, []);

  useEffect(() => {
    const l = LAMINAS[pos.lamina];
    if (l.pasos < 2 || (!l.ciclo && pos.paso >= l.pasos - 1)) return;
    const t = setTimeout(() => setPos((p) => (p.lamina === pos.lamina ? { lamina: p.lamina, paso: (p.paso + 1) % l.pasos } : p)), (Array.isArray(l.ritmo) ? l.ritmo[pos.paso] : l.ritmo) ?? 1500);
    return () => clearTimeout(t);
  }, [pos]);

  useEffect(() => {
    import("@/components/landing/escena-equipo");
    const fotos = ["/brand/logo-dark.png", "/rumen/campo-3d.jpg", "/rumen/panel.png", "/rumen/analisis.png", "/casos/vientres.jpg", "/casos/novillo.jpg", "/casos/grano.jpg", "/casos/siembra.jpg", "/pantallas/inicio.jpg", "/pantallas/presta.jpg", "/pantallas/silo.jpg", ...Object.values(L).map((m) => m.src), ...PASA.flatMap((x) => x.logos.map(([src]) => src))];
    const cargadas = fotos.map((src) => {
      const img = new window.Image();
      img.src = src;
      return img;
    });
    return () => cargadas.forEach((img) => (img.src = ""));
  }, []);

  useEffect(() => {
    const medir = () => setEscala(Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
    const tecla = (e: KeyboardEvent) => {
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); mover(1); }
      else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); mover(-1); }
      else if (e.key === "Home") setPos({ lamina: 0, paso: 0 });
      else if (e.key === "End") setPos({ lamina: LAMINAS.length - 1, paso: 0 });
      else if (e.key.toLowerCase() === "f") { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
    };
    medir();
    window.addEventListener("resize", medir);
    window.addEventListener("keydown", tecla);
    return () => {
      window.removeEventListener("resize", medir);
      window.removeEventListener("keydown", tecla);
    };
  }, [mover]);

  const total = LAMINAS.length;
  const hecho = pos.lamina + 1;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#040a07] text-[#eef3ea]">
      <div className="absolute left-1/2 top-1/2 h-[1080px] w-[1920px] overflow-hidden bg-[#07110c]" style={{ transform: `translate(-50%, -50%) scale(${escala})` }}>
        <div aria-hidden="true" className="absolute inset-0 opacity-50" style={{ backgroundImage: "linear-gradient(rgb(255 255 255 / 0.04) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.04) 1px, transparent 1px)", backgroundSize: "96px 96px", maskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, #000, transparent 80%)" }} />
        <motion.div key={pos.lamina} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: EASE }}>
          {LAMINAS[pos.lamina].ver(pos.paso)}
        </motion.div>

        {app && pos.lamina >= EN_VIVO - 3 && pos.lamina <= EN_VIVO + 1 && (
          <iframe
            src={`${app}/presta`}
            title="Rumen TAC: la cartera de quien presta"
            allow="fullscreen"
            tabIndex={pos.lamina === EN_VIVO ? 0 : -1}
            className={`absolute inset-0 h-full w-full border-0 bg-[#07110c] transition-opacity duration-700 ${pos.lamina === EN_VIVO ? "opacity-100" : "pointer-events-none opacity-0"}`}
          />
        )}
        <div className={`pointer-events-none absolute inset-x-[120px] top-[56px] z-[70] flex items-center justify-between font-mono text-[18px] uppercase tracking-[0.2em] text-white/45 ${pos.lamina === EN_VIVO ? "hidden" : ""}`}>
          <span>Rumen <span style={{ color: MENTA }}>TAC</span></span>
          <span className="tabular-nums">{String(pos.lamina + 1).padStart(2, "0")} / {String(LAMINAS.length).padStart(2, "0")}</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 z-[70] h-[5px] bg-white/10">
          <div className="h-full transition-[width] duration-700 ease-out" style={{ width: `${(hecho / total) * 100}%`, background: MENTA }} />
        </div>
        <button type="button" aria-label="Anterior" onClick={() => mover(-1)} className="absolute inset-y-0 left-0 z-[65] w-[90px] cursor-w-resize" />
        <button type="button" aria-label="Siguiente" onClick={() => mover(1)} className="absolute inset-y-0 right-0 z-[65] w-[90px] cursor-e-resize" />
      </div>
    </div>
  );
}
