// Campo simulado: todo es función del tiempo y de una semilla fija, así la
// escena 3D y el panel de datos muestran lo mismo sin compartir estado.

export type Potrero = { id: string; nombre: string; uso: string; x: number; z: number; ancho: number; largo: number; color: string };
export type Animal = {
  caravana: string;
  categoria: "Vaca" | "Vaquillona" | "Ternero" | "Toro";
  raza: "Angus negro" | "Angus colorado" | "Hereford";
  potrero: string;
  kg: number;
  metano: boolean;
  cx: number; cz: number; radio: number; fase: number; vel: number;
};
export type Bolsa = { id: string; grano: "Soja" | "Maíz"; toneladas: number; x: number; z: number; largo: number };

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

export const POTREROS: Potrero[] = [
  { id: "L1", nombre: "Lote 1", uso: "Vacas de cría", x: -22, z: -14, ancho: 40, largo: 26, color: "#6f9a4a" },
  { id: "L2", nombre: "Lote 2", uso: "Recría", x: 22, z: -14, ancho: 40, largo: 26, color: "#86a957" },
  { id: "L3", nombre: "Lote 3", uso: "Silobolsas", x: -22, z: 16, ancho: 40, largo: 26, color: "#b9a46a" },
  { id: "L4", nombre: "Lote 4", uso: "Pastura de alfalfa", x: 22, z: 16, ancho: 40, largo: 26, color: "#5e8c43" },
];

const RAZAS: Animal["raza"][] = ["Angus negro", "Angus negro", "Angus colorado", "Hereford"];

function armarRodeo(): Animal[] {
  const r = rng(347);
  const animales: Animal[] = [];
  let numero = 1183;
  const sumar = (potrero: Potrero, cuantos: number, categoria: (i: number) => Animal["categoria"], kg: [number, number]) => {
    for (let i = 0; i < cuantos; i++) {
      numero += 3 + Math.floor(r() * 9);
      const cat = categoria(i);
      animales.push({
        caravana: `AR ${String(numero).padStart(4, "0")}`,
        categoria: cat,
        raza: RAZAS[Math.floor(r() * RAZAS.length)],
        potrero: potrero.id,
        kg: Math.round(kg[0] + r() * (kg[1] - kg[0])) + (cat === "Toro" ? 260 : 0),
        metano: false,
        cx: potrero.x + (r() - 0.5) * (potrero.ancho - 12),
        cz: potrero.z + (r() - 0.5) * (potrero.largo - 10),
        radio: 1.5 + r() * 3.5,
        fase: r() * Math.PI * 2,
        vel: 0.02 + r() * 0.05,
      });
    }
  };
  sumar(POTREROS[0], 22, (i) => (i === 0 ? "Toro" : "Vaca"), [395, 470]);
  sumar(POTREROS[1], 13, (i) => (i < 8 ? "Vaquillona" : "Ternero"), [180, 290]);
  sumar(POTREROS[3], 7, () => "Vaca", [410, 480]);
  // Cinco vacas del lote 1 llevan medidor de metano (el kit con metano trae 5).
  [1, 4, 7, 11, 15].forEach((i) => (animales[i].metano = true));
  return animales;
}

export const ANIMALES = armarRodeo();
// La que se queda quieta cuando se simula una alerta.
export const VACA_ALERTA = ANIMALES[9].caravana;

export const BOLSAS: Bolsa[] = [
  { id: "Bolsa 1", grano: "Soja", toneladas: 198, x: -30, z: 9, largo: 16 },
  { id: "Bolsa 2", grano: "Soja", toneladas: 204, x: -30, z: 15, largo: 16 },
  { id: "Bolsa 3", grano: "Maíz", toneladas: 187, x: -30, z: 21, largo: 15 },
  { id: "Bolsa 4", grano: "Maíz", toneladas: 191, x: -12, z: 15, largo: 15 },
];
export const BOLSA_ALERTA = "Bolsa 3";

const ruido = (t: number, fase: number) => Math.sin(t * 0.7 + fase) * 0.5 + Math.sin(t * 1.9 + fase * 2.3) * 0.5;

export function posicion(a: Animal, t: number, alerta: boolean) {
  if (alerta && a.caravana === VACA_ALERTA) return { x: a.cx + 6, z: a.cz + 3, rumbo: 0.4, quieta: true };
  const ang = t * a.vel + a.fase;
  return { x: a.cx + Math.cos(ang) * a.radio, z: a.cz + Math.sin(ang * 1.3) * a.radio * 0.6, rumbo: -ang, quieta: false };
}

export function lecturaAnimal(a: Animal, t: number, alerta: boolean) {
  const p = posicion(a, t, alerta);
  const quieta = p.quieta;
  return {
    temperatura: quieta ? 40.6 + ruido(t, a.fase) * 0.1 : 38.6 + ruido(t, a.fase) * 0.35,
    pasosHora: quieta ? 0 : Math.round(260 + ruido(t * 0.3, a.fase) * 90),
    lat: -33.1712 + p.z * 0.00009,
    lon: -61.0384 + p.x * 0.00011,
    metanoG: a.metano ? Math.round(318 + ruido(t * 0.2, a.fase) * 40) : null,
    eructosHora: a.metano ? Math.round(21 + ruido(t * 0.4, a.fase) * 5) : null,
    estado: quieta ? ("alerta" as const) : ("ok" as const),
  };
}

export function lecturaBolsa(b: Bolsa, t: number, alerta: boolean) {
  const mala = alerta && b.id === BOLSA_ALERTA;
  const fase = b.z;
  const co2 = mala ? 6.8 + ruido(t, fase) * 0.3 : 1.6 + (b.z % 4) * 0.2 + ruido(t, fase) * 0.15;
  return {
    co2,
    humedad: mala ? 74 + ruido(t, fase) : 61 + ruido(t, fase) * 1.5,
    temperatura: mala ? 31 + ruido(t, fase) * 0.4 : 19.5 + ruido(t, fase) * 0.8,
    // INTA: CO2 por encima de ~4-5 % indica actividad biológica en la bolsa.
    estado: co2 > 4 ? ("alerta" as const) : ("ok" as const),
  };
}
