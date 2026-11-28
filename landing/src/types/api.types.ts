// Los tipos de rumen360 que usa el Campo 3D (copiados de apps/web/src/types/api.types.ts).
export interface ActivityItem {
  id: number;
  type: string;
  eventDate: string;
  notes: string | null;
  animal: {
    id: number;
    electronicId: string;
    visualId: string | null;
  } | null;
  weight?: number | null;
  dailyGain?: number | null;
  productName?: string | null;
  productType?: string | null;
  palpationResult?: string | null;
  teethCategory?: string | null;
  deathCause?: string | null;
  deathLocation?: string | null;
  // Lluvia, Paricion, Servicio y Movimiento mostraban "--" en Detalle siempre:
  // la query no los traia y el tipo tampoco los nombraba. Ver `activity.query.ts`.
  millimeters?: number | null;
  calfSex?: string | null;
  birthWeight?: number | null;
  birthType?: string | null;
  fatherName?: string | null;
  /** BIRTH: la madre no reconoció a la cría. */
  motherRejected?: boolean;
  serviceType?: string | null;
  bullName?: string | null;
  paddockName?: string | null;
  paddockFrom?: string | null;
  // Pre servicio: tampoco venia, y en el historial salia "Sin detalle adicional".
  preService?: PreServiceDetalle | null;
  attachments?: { fileName: string; filePath: string; mimeType: string | null }[];
}

/** Lo que se muestra de una revisión pre servicio, venga de donde venga. */
export interface PreServiceDetalle {
  ovary: string | null;
  bodyCondition: string | null;
  semen: string | null;
  result: string | null; // APTA | NO_APTA
  reason: string | null;
  deviceApplied: boolean | null;
  deviceType: string | null;
  veterinarian?: string | null;
}

export interface ActivityResponse {
  items: ActivityItem[];
  total: number;
}
