export const TROY_OUNCE_IN_GRAMS = 31.1034768;

export type RiceGrade = "medium" | "premium" | "manual";

export interface ProvinceRiceReference {
  id: string;
  provinsi: string;
  berasMediumPerKg: number;
  berasPremiumPerKg: number;
  sumber: string;
}

export interface MarketPricesResponse {
  emasPerGram: number;
  xauUsd: number | null;
  usdIdr: number | null;
  sourceMode: "realtime" | "fallback";
  emasSource: string;
  fetchedAt: string;
  berasUpdatedLabel: string;
}

export const BERAS_UPDATED_DATE = "14 Des 2026 · PIHPS BI & Panel Harga Bapanas";

/**
 * Acuan harga beras konsumen per provinsi di Indonesia (38 provinsi + rata-rata nasional)
 * merujuk sebaran data PIHPS BI & Panel Harga Pangan Bapanas per 14 Desember 2026.
 */
export const PROVINSI_BERAS_LIST: ProvinceRiceReference[] = [
  {
    id: "nasional",
    provinsi: "Rata-rata Nasional",
    berasMediumPerKg: 13900,
    berasPremiumPerKg: 16500,
    sumber: "Bapanas Nasional (14 Des 2026)",
  },
  {
    id: "aceh",
    provinsi: "Aceh",
    berasMediumPerKg: 14500,
    berasPremiumPerKg: 15650,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "sumut",
    provinsi: "Sumatera Utara",
    berasMediumPerKg: 14200,
    berasPremiumPerKg: 15500,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "sumbar",
    provinsi: "Sumatera Barat",
    berasMediumPerKg: 15200,
    berasPremiumPerKg: 17000,
    sumber: "Bapanas Zona 1 (14 Des 2026)",
  },
  {
    id: "riau",
    provinsi: "Riau",
    berasMediumPerKg: 14900,
    berasPremiumPerKg: 16800,
    sumber: "Bapanas Zona 2 (14 Des 2026)",
  },
  {
    id: "kepri",
    provinsi: "Kepulauan Riau",
    berasMediumPerKg: 15200,
    berasPremiumPerKg: 17200,
    sumber: "Bapanas Zona 2 (14 Des 2026)",
  },
  {
    id: "jambi",
    provinsi: "Jambi",
    berasMediumPerKg: 15100,
    berasPremiumPerKg: 16550,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "sumsel",
    provinsi: "Sumatera Selatan",
    berasMediumPerKg: 14700,
    berasPremiumPerKg: 16350,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "babel",
    provinsi: "Kep. Bangka Belitung",
    berasMediumPerKg: 14900,
    berasPremiumPerKg: 15900,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "bengkulu",
    provinsi: "Bengkulu",
    berasMediumPerKg: 15000,
    berasPremiumPerKg: 16600,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "lampung",
    provinsi: "Lampung",
    berasMediumPerKg: 14600,
    berasPremiumPerKg: 16450,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "jakarta",
    provinsi: "DKI Jakarta",
    berasMediumPerKg: 15000,
    berasPremiumPerKg: 17000,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "banten",
    provinsi: "Banten",
    berasMediumPerKg: 14600,
    berasPremiumPerKg: 16550,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "jabar",
    provinsi: "Jawa Barat",
    berasMediumPerKg: 14300,
    berasPremiumPerKg: 15650,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "jateng",
    provinsi: "Jawa Tengah",
    berasMediumPerKg: 14200,
    berasPremiumPerKg: 15800,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "diy",
    provinsi: "DI Yogyakarta",
    berasMediumPerKg: 13900,
    berasPremiumPerKg: 14800,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "jatim",
    provinsi: "Jawa Timur",
    berasMediumPerKg: 14100,
    berasPremiumPerKg: 15650,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "bali",
    provinsi: "Bali",
    berasMediumPerKg: 14800,
    berasPremiumPerKg: 16150,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "ntb",
    provinsi: "Nusa Tenggara Barat",
    berasMediumPerKg: 13800,
    berasPremiumPerKg: 14500,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "ntt",
    provinsi: "Nusa Tenggara Timur",
    berasMediumPerKg: 14800,
    berasPremiumPerKg: 15900,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "kalbar",
    provinsi: "Kalimantan Barat",
    berasMediumPerKg: 14900,
    berasPremiumPerKg: 16800,
    sumber: "Bapanas Zona 2 (14 Des 2026)",
  },
  {
    id: "kalteng",
    provinsi: "Kalimantan Tengah",
    berasMediumPerKg: 15000,
    berasPremiumPerKg: 16900,
    sumber: "Bapanas Zona 2 (14 Des 2026)",
  },
  {
    id: "kalsel",
    provinsi: "Kalimantan Selatan",
    berasMediumPerKg: 14900,
    berasPremiumPerKg: 16800,
    sumber: "Bapanas Zona 2 (14 Des 2026)",
  },
  {
    id: "kaltim",
    provinsi: "Kalimantan Timur",
    berasMediumPerKg: 15300,
    berasPremiumPerKg: 16600,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "kaltara",
    provinsi: "Kalimantan Utara",
    berasMediumPerKg: 15500,
    berasPremiumPerKg: 17500,
    sumber: "Bapanas Zona 2 (14 Des 2026)",
  },
  {
    id: "sulut",
    provinsi: "Sulawesi Utara",
    berasMediumPerKg: 15100,
    berasPremiumPerKg: 16350,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "gorontalo",
    provinsi: "Gorontalo",
    berasMediumPerKg: 15200,
    berasPremiumPerKg: 16700,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "sulteng",
    provinsi: "Sulawesi Tengah",
    berasMediumPerKg: 14900,
    berasPremiumPerKg: 16250,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "sulbar",
    provinsi: "Sulawesi Barat",
    berasMediumPerKg: 13900,
    berasPremiumPerKg: 14650,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "sulsel",
    provinsi: "Sulawesi Selatan",
    berasMediumPerKg: 13900,
    berasPremiumPerKg: 14650,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "sultra",
    provinsi: "Sulawesi Tenggara",
    berasMediumPerKg: 14800,
    berasPremiumPerKg: 15900,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "maluku",
    provinsi: "Maluku",
    berasMediumPerKg: 15600,
    berasPremiumPerKg: 17000,
    sumber: "PIHPS BI & Bapanas (14 Des 2026)",
  },
  {
    id: "malut",
    provinsi: "Maluku Utara",
    berasMediumPerKg: 15800,
    berasPremiumPerKg: 17800,
    sumber: "Bapanas Zona 3 (14 Des 2026)",
  },
  {
    id: "papua",
    provinsi: "Papua",
    berasMediumPerKg: 16500,
    berasPremiumPerKg: 18800,
    sumber: "Bapanas Zona 3 (14 Des 2026)",
  },
  {
    id: "papuabarat",
    provinsi: "Papua Barat",
    berasMediumPerKg: 16300,
    berasPremiumPerKg: 18500,
    sumber: "Bapanas Zona 3 (14 Des 2026)",
  },
  {
    id: "pbd",
    provinsi: "Papua Barat Daya",
    berasMediumPerKg: 16400,
    berasPremiumPerKg: 18600,
    sumber: "Bapanas Zona 3 (14 Des 2026)",
  },
  {
    id: "papsel",
    provinsi: "Papua Selatan",
    berasMediumPerKg: 16600,
    berasPremiumPerKg: 18900,
    sumber: "Bapanas Zona 3 (14 Des 2026)",
  },
  {
    id: "papteng",
    provinsi: "Papua Tengah",
    berasMediumPerKg: 17000,
    berasPremiumPerKg: 19400,
    sumber: "Bapanas Zona 3 (14 Des 2026)",
  },
  {
    id: "pappeg",
    provinsi: "Papua Pegunungan",
    berasMediumPerKg: 17500,
    berasPremiumPerKg: 20000,
    sumber: "Bapanas Zona 3 (14 Des 2026)",
  },
];

const PROV_STORAGE_KEY = "zakatalk-provinsi-beras";

export function findProvinceById(id: string): ProvinceRiceReference {
  return PROVINSI_BERAS_LIST.find((p) => p.id === id) ?? PROVINSI_BERAS_LIST[13]!; // default Jawa Barat / fallback
}

export function getProvinceRicePrice(
  prov: ProvinceRiceReference,
  grade: Exclude<RiceGrade, "manual">,
): number {
  return grade === "premium" ? prov.berasPremiumPerKg : prov.berasMediumPerKg;
}

export function loadSavedProvinceId(): string {
  try {
    return localStorage.getItem(PROV_STORAGE_KEY) || "jabar";
  } catch {
    return "jabar";
  }
}

export function saveProvinceId(id: string) {
  try {
    localStorage.setItem(PROV_STORAGE_KEY, id);
  } catch {
    /* ignore */
  }
}
