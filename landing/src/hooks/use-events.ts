// En rumen360 pide los eventos a la API. En la landing salen de la hacienda simulada.
import { eventosDeAnimal } from "@/campo-3d/simulado";
import type { ActivityResponse } from "@/types/api.types";

export function useEvents(filtros: { animalId?: number; limit?: number } = {}) {
  const data: ActivityResponse = eventosDeAnimal(filtros.animalId ?? -1);
  return { data, isLoading: false, isError: false };
}
