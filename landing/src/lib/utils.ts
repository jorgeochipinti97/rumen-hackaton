import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** cn() — igual que en rumen360: junta clases de Tailwind resolviendo conflictos. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
