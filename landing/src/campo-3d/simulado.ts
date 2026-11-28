// Hacienda y eventos simulados para el Campo 3D de la landing, sobre los
// potreros reales de San Alfonso. Determinístico (semilla fija): cada visita
// ve el mismo rodeo. Nada de esto sale de la base de rumen360.
import { SAN_ALFONSO } from "@/lib/san-alfonso";
import type { ActivityItem } from "@/types/api.types";
import type { PotreroParaEscena } from "./armar";
import type { AnimalDelCampo } from "./clasificar";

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

export const POTREROS: PotreroParaEscena[] = SAN_ALFONSO.potreros.map((p, i) => ({
  id: i + 1,
  name: p.nombre,
  color: p.color,
  isActive: true,
  geoJson: { type: "Feature", properties: {}, geometry: p.geo as GeoJSON.Polygon },
  hectares: p.ha,
  forageType: p.pasto,
  animalCount: 0,
  categorias: [],
  daysOccupied: null,
}));
const idDe = (nombre: string) => POTREROS.find((p) => p.name === nombre)!.id;

const RAZAS = ["Angus negro", "Angus negro", "Angus negro", "Angus negro", "Angus colorado", "Hereford", "Brangus negro"];
const TOROS_PADRE = ["PAYCHECK", "HORUS", "TOPPER", "RESOURCE"];
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const DIA = 86_400_000;

function armar() {
  const r = rng(20_261_128);
  const animales: AnimalDelCampo[] = [];
  let id = 1;
  let caravana = 4_416;
  const hoy = Date.parse("2026-11-28");
  const nuevo = (categoria: string, potrero: string, nacio: number, raza?: string, madre?: number): AnimalDelCampo => {
    caravana += 1 + Math.floor(r() * 3);
    return {
      id: id++,
      electronicId: `0320100024${String(94_000 + caravana).padStart(5, "0")}`,
      visualId: String(caravana),
      breed: raza ?? RAZAS[Math.floor(r() * RAZAS.length)],
      birthDate: iso(nacio),
      senasaCategory: categoria,
      currentPaddockId: idDe(potrero),
      motherId: madre ?? null,
      currentWeight: null,
    };
  };
  // Rodeo de cría en el 7 (en Rumen es el potrero con hacienda): vacas y sus terneros de esta parición.
  const vacas: AnimalDelCampo[] = [];
  for (let i = 0; i < 420; i++) vacas.push(nuevo("Vaca", "7", hoy - (3 + r() * 6) * 365 * DIA));
  animales.push(...vacas);
  for (const v of vacas) if (r() < 0.78) animales.push(nuevo("Ternero", "7", Date.parse("2026-08-10") + r() * 75 * DIA, v.breed ?? undefined, v.id));
  for (let i = 0; i < 16; i++) animales.push(nuevo("Toro", "Toros", hoy - (3 + r() * 4) * 365 * DIA, "Angus negro"));
  for (let i = 0; i < 110; i++) animales.push(nuevo("Vaquillona", "1", hoy - (1.2 + r() * 0.6) * 365 * DIA));
  for (let i = 0; i < 95; i++) animales.push(nuevo("Vaquillona", "2A", hoy - (1.2 + r() * 0.6) * 365 * DIA));
  for (let i = 0; i < 120; i++) animales.push(nuevo("Novillito", "10", hoy - (1 + r() * 0.5) * 365 * DIA));

  for (const p of POTREROS) {
    const adentro = animales.filter((a) => a.currentPaddockId === p.id);
    p.animalCount = adentro.length;
    const cats = new Map<string, number>();
    for (const a of adentro) cats.set(a.senasaCategory!, (cats.get(a.senasaCategory!) ?? 0) + 1);
    p.categorias = Array.from(cats, ([categoria, cabezas]) => ({ categoria, cabezas }));
    p.daysOccupied = adentro.length ? 12 + Math.floor(r() * 40) : null;
  }
  return animales;
}

export const ANIMALES = armar();

// ── Eventos ──────────────────────────────────────────────────────────────────
let idEvento = 1;
const evento = (a: AnimalDelCampo | null, type: string, fecha: string, extra: Partial<ActivityItem> = {}): ActivityItem => ({
  id: idEvento++,
  type,
  eventDate: fecha,
  notes: null,
  animal: a ? { id: a.id, electronicId: a.electronicId, visualId: a.visualId } : null,
  ...extra,
});

function eventosDel(a: AnimalDelCampo): ActivityItem[] {
  const r = rng(a.id * 7919);
  const ev: ActivityItem[] = [];
  const cat = a.senasaCategory;
  if (cat === "Ternero") {
    ev.push(evento(a, "BIRTH", a.birthDate!, { calfSex: r() < 0.5 ? "MALE" : "FEMALE", birthWeight: 30 + Math.round(r() * 9), fatherName: TOROS_PADRE[Math.floor(r() * 4)] }));
    ev.push(evento(a, "HEALTH", "2026-11-05", { productName: "Clostridial 8 vías", productType: "VACCINE" }));
  } else {
    ev.push(evento(a, "HEALTH", "2026-03-18", { productName: "Aftosa", productType: "VACCINE" }));
    ev.push(evento(a, "HEALTH", "2026-09-22", { productName: "Ivermectina 1 %", productType: "ANTIPARASITIC" }));
    const kg = cat === "Toro" ? 720 : cat === "Vaca" ? 430 : cat === "Novillito" ? 260 : 290;
    ev.push(evento(a, "WEIGHING", "2026-06-14", { weight: Math.round(kg - 30 + r() * 30) }));
    ev.push(evento(a, "WEIGHING", "2026-10-20", { weight: Math.round(kg + r() * 35) }));
    if (cat === "Vaca") ev.push(evento(a, "PALPATION", "2026-04-09", { palpationResult: r() < 0.89 ? "PREGNANT" : "EMPTY" }));
  }
  return ev.sort((x, y) => y.eventDate.localeCompare(x.eventDate));
}

export function eventosDeAnimal(id: number) {
  const a = ANIMALES.find((x) => x.id === id);
  const items = a ? eventosDel(a) : [];
  return { items, total: items.length };
}

/** Lo que pide el análisis del campo: todo el rodeo, por tipo. */
export function eventosDelCampo() {
  const todos = ANIMALES.flatMap(eventosDel);
  const de = (t: string) => todos.filter((e) => e.type === t);
  const r = rng(77);
  const lluvias = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"].flatMap((m, i) =>
    Array.from({ length: 3 }, (_, k) => evento(null, "RAIN", `${m}-${String(5 + k * 9).padStart(2, "0")}`, { millimeters: Math.round([38, 31, 44, 29, 18, 9, 12, 16, 27, 41, 35][i] * (0.5 + r())) })),
  );
  const servicios = ANIMALES.filter((a) => a.senasaCategory === "Vaca").map((a, i) => evento(a, "SERVICE", "2025-11-20", { bullName: ["Paycheck", "Horus", "Topper", "Resource"][i % 4] }));
  return { BIRTH: de("BIRTH"), SERVICE: servicios, HEALTH: de("HEALTH"), WEIGHING: de("WEIGHING"), PALPATION: de("PALPATION"), RAIN: lluvias };
}
