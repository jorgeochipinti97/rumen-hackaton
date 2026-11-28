export type Tono = "verde" | "ambar" | "rojo" | "gris";

export const ESTADO: Record<string, [string, Tono]> = {
  pedido: ["Solicitado", "ambar"],
  cotizado: ["Cotizado", "ambar"],
  enviado: ["En evaluación", "ambar"],
  aprobado: ["Aprobado · falta aceptar", "ambar"],
  activo: ["Vigente", "verde"],
  terminado: ["Terminado", "gris"],
  rechazado: ["Rechazado", "rojo"],
};

export const ROL = { productor: "Productor", tac: "Rumen TAC", presta: "Prestamista" } as const;
