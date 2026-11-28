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
  millimeters?: number | null;
  calfSex?: string | null;
  birthWeight?: number | null;
  birthType?: string | null;
  fatherName?: string | null;
  motherRejected?: boolean;
  serviceType?: string | null;
  bullName?: string | null;
  paddockName?: string | null;
  paddockFrom?: string | null;
  preService?: PreServiceDetalle | null;
  attachments?: { fileName: string; filePath: string; mimeType: string | null }[];
}

export interface PreServiceDetalle {
  ovary: string | null;
  bodyCondition: string | null;
  semen: string | null;
  result: string | null;
  reason: string | null;
  deviceApplied: boolean | null;
  deviceType: string | null;
  veterinarian?: string | null;
}

export interface ActivityResponse {
  items: ActivityItem[];
  total: number;
}
