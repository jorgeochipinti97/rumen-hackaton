// Campo simulado sobre los potreros reales de San Alfonso (La Cara Negra).
// Los animales, las bolsas y las lecturas son simulados: todo es función del
// tiempo y de una semilla fija, así el mapa y los paneles muestran lo mismo.
import { SAN_ALFONSO } from "./san-alfonso";

type Anillo = number[][];
export type Potrero = (typeof SAN_ALFONSO.potreros)[number];
export type Animal = {
  caravana: string;
  categoria: "Vaca" | "Vaquillona" | "Ternero" | "Toro";
  raza: "Angus negro" | "Angus colorado" | "Hereford";
  potrero: string;
  kg: number;
  metano: boolean;
  lon: number;
  lat: number;
  fase: number;
  vel: number;
};
export type Bolsa = { id: string; grano: "Soja" | "Maíz"; toneladas: number; desde: [number, number]; hasta: [number, number]; sonda: [number, number] };

function rng(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function adentro([x, y]: number[], anillo: Anillo) {
  let dentro = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, yi] = anillo[i];
    const [xj, yj] = anillo[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

const anilloDe = (p: Potrero) => p.geo.coordinates[0] as Anillo;
const potrero = (nombre: string) => SAN_ALFONSO.potreros.find((p) => p.nombre === nombre)!;

export function centro(p: Potrero): [number, number] {
  const a = anilloDe(p);
  const n = a.length - 1;
  let x = 0, y = 0;
  for (let i = 0; i < n; i++) { x += a[i][0]; y += a[i][1]; }
  return [x / n, y / n];
}

function puntoAdentro(p: Potrero, r: () => number): [number, number] {
  const a = anilloDe(p);
  const xs = a.map((c) => c[0]), ys = a.map((c) => c[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  for (let i = 0; i < 200; i++) {
    const pt: [number, number] = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)];
    if (adentro(pt, a)) return pt;
  }
  return centro(p);
}

const RAZAS: Animal["raza"][] = ["Angus negro", "Angus negro", "Angus negro", "Angus colorado", "Hereford"];

// Dónde está la hacienda con caravana: potrero 7 tiene el rodeo de cría (es el
// único con animales cargados en Rumen), Toros los toros, y la recría en los verdeos.
const GRUPOS: { potrero: string; cuantos: number; categoria: (i: number) => Animal["categoria"]; kg: [number, number] }[] = [
  { potrero: "7", cuantos: 46, categoria: () => "Vaca", kg: [395, 480] },
  { potrero: "Toros", cuantos: 6, categoria: () => "Toro", kg: [680, 790] },
  { potrero: "1", cuantos: 14, categoria: (i) => (i < 9 ? "Vaquillona" : "Ternero"), kg: [170, 290] },
  { potrero: "2A", cuantos: 12, categoria: (i) => (i < 6 ? "Vaquillona" : "Ternero"), kg: [170, 290] },
  { potrero: "10", cuantos: 10, categoria: () => "Vaquillona", kg: [280, 340] },
];

function armarRodeo(): Animal[] {
  const r = rng(347);
  const animales: Animal[] = [];
  let numero = 1183;
  for (const g of GRUPOS) {
    const p = potrero(g.potrero);
    for (let i = 0; i < g.cuantos; i++) {
      numero += 3 + Math.floor(r() * 9);
      const [lon, lat] = puntoAdentro(p, r);
      animales.push({
        caravana: `AR ${numero}`,
        categoria: g.categoria(i),
        raza: RAZAS[Math.floor(r() * RAZAS.length)],
        potrero: p.nombre,
        kg: Math.round(g.kg[0] + r() * (g.kg[1] - g.kg[0])),
        metano: false,
        lon,
        lat,
        fase: r() * Math.PI * 2,
        vel: 0.05 + r() * 0.08,
      });
    }
  }
  // El kit con metano trae 5 medidores: van en vacas del 7.
  [2, 9, 17, 25, 33].forEach((i) => (animales[i].metano = true));
  return animales;
}

export const ANIMALES = armarRodeo();
export const VACA_ALERTA = ANIMALES[12].caravana;

// Cuatro bolsas en el 14, paralelas, de unos 60 m.
function armarBolsas(): Bolsa[] {
  const [lon, lat] = centro(potrero("14"));
  const largo = 0.00066; // ~60 m de longitud a esta latitud
  const sep = 0.00018; // ~20 m entre bolsas
  const datos: [Bolsa["grano"], number][] = [["Soja", 198], ["Soja", 204], ["Maíz", 187], ["Maíz", 191]];
  return datos.map(([grano, toneladas], i) => {
    const y = lat + (i - 1.5) * sep;
    return { id: `Bolsa ${i + 1}`, grano, toneladas, desde: [lon - largo / 2, y], hasta: [lon + largo / 2, y], sonda: [lon + largo / 4, y] };
  });
}

export const BOLSAS = armarBolsas();
export const BOLSA_ALERTA = "Bolsa 3";

const ruido = (t: number, fase: number) => Math.sin(t * 0.7 + fase) * 0.5 + Math.sin(t * 1.9 + fase * 2.3) * 0.5;

/** Posición del animal: deambula unos 25 m alrededor de su lugar. */
export function posicion(a: Animal, t: number, alerta: boolean): [number, number] {
  if (alerta && a.caravana === VACA_ALERTA) return [a.lon, a.lat];
  const ang = t * a.vel + a.fase;
  return [a.lon + Math.cos(ang) * 0.00025, a.lat + Math.sin(ang * 1.3) * 0.00016];
}

export function lecturaAnimal(a: Animal, t: number, alerta: boolean) {
  const quieta = alerta && a.caravana === VACA_ALERTA;
  const [lon, lat] = posicion(a, t, alerta);
  return {
    temperatura: quieta ? 40.6 + ruido(t, a.fase) * 0.1 : 38.6 + ruido(t, a.fase) * 0.35,
    pasosHora: quieta ? 0 : Math.round(260 + ruido(t * 0.3, a.fase) * 90),
    lat,
    lon,
    metanoG: a.metano ? Math.round(318 + ruido(t * 0.2, a.fase) * 40) : null,
    eructosHora: a.metano ? Math.round(21 + ruido(t * 0.4, a.fase) * 5) : null,
    estado: quieta ? ("alerta" as const) : ("ok" as const),
  };
}

export function lecturaBolsa(b: Bolsa, t: number, alerta: boolean) {
  const mala = alerta && b.id === BOLSA_ALERTA;
  const fase = b.desde[1] * 1e4;
  const co2 = mala ? 6.8 + ruido(t, fase) * 0.3 : 1.7 + ruido(t, fase) * 0.2;
  return {
    co2,
    humedad: mala ? 74 + ruido(t, fase) : 61 + ruido(t, fase) * 1.5,
    temperatura: mala ? 31 + ruido(t, fase) * 0.4 : 19.5 + ruido(t, fase) * 0.8,
    // INTA: CO2 por encima de ~4-5 % indica actividad biológica en la bolsa.
    estado: co2 > 4 ? ("alerta" as const) : ("ok" as const),
  };
}

export const HECTAREAS = Math.round(SAN_ALFONSO.potreros.reduce((s, p) => s + p.ha, 0));
