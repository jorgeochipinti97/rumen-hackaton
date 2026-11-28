import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** cn() — igual que en rumen360: junta clases de Tailwind resolviendo conflictos. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Igual que en rumen360: fecha dd/mm/aaaa en UTC. */
export function formatFecha(
  fecha: string | Date | null | undefined,
  opciones: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric" },
): string {
  if (!fecha) return "—";
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-AR", { ...opciones, timeZone: "UTC" });
}
