import { addMonths, addYears, format, parseISO } from "date-fns";

export const NISAB_EMAS_GRAM = 85;
export const TARIF = 0.025;

/** Acuan resmi SK Ketua BAZNAS RI untuk Zakat Pendapatan & Jasa Tahun 2026. */
export const BAZNAS_2026_NISAB_TAHUNAN = 91_681_728;
export const BAZNAS_2026_NISAB_BULANAN = 7_640_144;

export type AcuanPenghasilan = "emas" | "baznas-2026";
export type KategoriZakat = "Penghasilan" | "Maal" | "Perdagangan" | "Fitrah";

export interface RuleVersionMeta {
  id: string;
  version: string;
  category: KategoriZakat;
  effectiveFrom: string;
  sourceName: string;
  sourceUrl: string;
  rateLabel: string;
  haulRequired: boolean;
  note: string;
}

export const ZAKAT_RULES: Record<KategoriZakat, RuleVersionMeta> = {
  Penghasilan: {
    id: "rule-penghasilan-2026.1",
    version: "v2026.1",
    category: "Penghasilan",
    effectiveFrom: "1 Jan 2026",
    sourceName: "BAZNAS RI (2026)",
    sourceUrl: "https://www.baznas.go.id/zakatpenghasilan",
    rateLabel: "2,5%",
    haulRequired: false,
    note: "Nisab BAZNAS 2026: Rp91.681.728/thn (Rp7.640.144/bln) atau pembanding 85g emas.",
  },
  Maal: {
    id: "rule-maal-2026.1",
    version: "v2026.1",
    category: "Maal",
    effectiveFrom: "1 Jan 2026",
    sourceName: "BAZNAS RI & Fatwa MUI",
    sourceUrl:
      "https://baznas.go.id/artikel-show/Dari-Nisab-hingga-Perhitungan%2C-Panduan-Menunaikan-Zakat-Mal/2746",
    rateLabel: "2,5%",
    haulRequired: true,
    note: "Wajib jika harta bersih ≥ 85g emas dan tersimpan 1 tahun Hijriah (haul).",
  },
  Perdagangan: {
    id: "rule-perdagangan-2026.1",
    version: "v2026.1",
    category: "Perdagangan",
    effectiveFrom: "1 Jan 2026",
    sourceName: "BAZNAS RI — Perdagangan",
    sourceUrl: "https://www.baznas.go.id/zakatperdagangan",
    rateLabel: "2,5%",
    haulRequired: true,
    note: "(Aset lancar − Utang jangka pendek) × 2,5% bila ≥ 85g emas & genap haul 1 tahun.",
  },
  Fitrah: {
    id: "rule-fitrah-2026.1",
    version: "v2026.1",
    category: "Fitrah",
    effectiveFrom: "1447H / 2026",
    sourceName: "BAZNAS RI & Bapanas",
    sourceUrl: "https://baznas.go.id",
    rateLabel: "2,5 kg beras/jiwa",
    haulRequired: false,
    note: "2,5 kg beras per jiwa atau uang setara harga beras provinsi setempat.",
  },
};

export const nisabMaal = (hargaEmas: number) => NISAB_EMAS_GRAM * hargaEmas;
export const nisabBulanan = (hargaEmas: number) => nisabMaal(hargaEmas) / 12;

export type Hasil = {
  wajib: boolean;
  nisab: number;
  dasar: number;
  zakat: number;
  statusKode?: "belum-nisab" | "tunggu-haul" | "wajib";
};

export function zakatPenghasilan(
  gajiBulanan: number,
  lainBulanan: number,
  hargaEmas: number,
  acuan: AcuanPenghasilan = "emas",
  periode: "bulanan" | "tahunan" = "bulanan",
): Hasil {
  const dasar = gajiBulanan + lainBulanan;
  const nisab =
    acuan === "baznas-2026"
      ? periode === "tahunan"
        ? BAZNAS_2026_NISAB_TAHUNAN
        : BAZNAS_2026_NISAB_BULANAN
      : periode === "tahunan"
        ? nisabMaal(hargaEmas)
        : nisabBulanan(hargaEmas);
  const wajib = dasar >= nisab && dasar > 0;
  return {
    wajib,
    nisab,
    dasar,
    zakat: wajib ? dasar * TARIF : 0,
    statusKode: wajib ? "wajib" : "belum-nisab",
  };
}

export function zakatMaal(
  tabungan: number,
  emasNilai: number,
  investasi: number,
  utang: number,
  hargaEmas: number,
  haulTerpenuhi = true,
): Hasil {
  const dasar = Math.max(0, tabungan + emasNilai + investasi - utang);
  const nisab = nisabMaal(hargaEmas);
  const capaiNisab = dasar >= nisab && dasar > 0;
  const wajib = capaiNisab && haulTerpenuhi;
  return {
    wajib,
    nisab,
    dasar,
    zakat: wajib ? dasar * TARIF : 0,
    statusKode: !capaiNisab ? "belum-nisab" : haulTerpenuhi ? "wajib" : "tunggu-haul",
  };
}

export function zakatPerdagangan(
  modal: number,
  laba: number,
  piutang: number,
  utang: number,
  hargaEmas: number,
  haulTerpenuhi = true,
): Hasil {
  const dasar = Math.max(0, modal + laba + piutang - utang);
  const nisab = nisabMaal(hargaEmas);
  const capaiNisab = dasar >= nisab && dasar > 0;
  const wajib = capaiNisab && haulTerpenuhi;
  return {
    wajib,
    nisab,
    dasar,
    zakat: wajib ? dasar * TARIF : 0,
    statusKode: !capaiNisab ? "belum-nisab" : haulTerpenuhi ? "wajib" : "tunggu-haul",
  };
}

/** Zakat fitrah: 2,5 kg makanan pokok per jiwa. */
export function zakatFitrah(jiwa: number, hargaBerasPerKg: number) {
  return { beras: jiwa * 2.5, zakat: jiwa * 2.5 * hargaBerasPerKg };
}

export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

export const rupiahCompact = (n: number) => {
  if (n >= 1_000_000_000) return `Rp${(n / 1_000_000_000).toFixed(1).replace(".0", "")}M`;
  if (n >= 1_000_000) return `Rp${(n / 1_000_000).toFixed(1).replace(".0", "")}jt`;
  if (n >= 1_000) return `Rp${Math.round(n / 1_000)}rb`;
  return `Rp${n}`;
};

export type Jenis = "Zakat" | "Infak" | "Sedekah" | "Wakaf";
export type StatusCatatan = "dibayar" | "direncanakan";
export type SumberCatatan = "manual" | "kalkulator" | "jadwal";

export type Catatan = {
  id: string;
  jenis: Jenis;
  nominal: number;
  tanggal: string;
  lembaga: string;
  ket: string;
  status?: StatusCatatan;
  sumber?: SumberCatatan;
};

export type FrekuensiJadwal = "bulanan" | "tahunan";

export type JadwalZakat = {
  id: string;
  judul: string;
  jenis: Jenis;
  nominal: number;
  frekuensi: FrekuensiJadwal;
  jatuhTempo: string;
  lembaga: string;
  aktif: boolean;
  terakhirDibayar?: string;
};

export type HaulConfig = {
  tanggal: string;
  asetLabel: string;
  aktif: boolean;
  pengingatHari: number[];
};

const KEY = "zakatalk-catatan";
const JADWAL_KEY = "zakatalk-jadwal";
const HAUL_KEY = "zakatalk-haul";
const HAUL_CONFIG_KEY = "zakatalk-haul-config";
export const DEFAULT_EMAS = 2_400_000;
export const DEFAULT_EMAS_UPDATED = "Acuan Lokal";

export function todayIsoDate(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function getDueStatus(
  jatuhTempo: string,
  refDateStr = todayIsoDate(),
): {
  status: "terlewat" | "hari-ini" | "segera" | "terjadwal";
  diffDays: number;
} {
  const target = parseISO(jatuhTempo);
  const today = parseISO(refDateStr);
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: "terlewat", diffDays };
  if (diffDays === 0) return { status: "hari-ini", diffDays: 0 };
  if (diffDays <= 7) return { status: "segera", diffDays };
  return { status: "terjadwal", diffDays };
}

export function advanceJadwalDate(dateStr: string, frekuensi: FrekuensiJadwal): string {
  const base = parseISO(dateStr);
  const next = frekuensi === "bulanan" ? addMonths(base, 1) : addYears(base, 1);
  return format(next, "yyyy-MM-dd");
}

export function loadCatatan(): Catatan[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null") as Catatan[] | null;
    if (!raw) return contoh();
    return raw.map((item) => ({
      ...item,
      status: item.status ?? "dibayar",
      sumber: item.sumber ?? "manual",
    }));
  } catch {
    return contoh();
  }
}

export function saveCatatan(c: Catatan[]) {
  localStorage.setItem(KEY, JSON.stringify(c));
}

export function loadJadwal(): JadwalZakat[] {
  try {
    const raw = JSON.parse(localStorage.getItem(JADWAL_KEY) || "null") as JadwalZakat[] | null;
    if (!raw) return contohJadwal();
    return raw;
  } catch {
    return contohJadwal();
  }
}

export function saveJadwal(j: JadwalZakat[]) {
  localStorage.setItem(JADWAL_KEY, JSON.stringify(j));
}

export function loadHaul(): string | null {
  return localStorage.getItem(HAUL_KEY);
}

export function saveHaul(d: string) {
  localStorage.setItem(HAUL_KEY, d);
}

export function loadHaulConfig(): HaulConfig {
  const legacyDate = loadHaul() ?? "";
  try {
    const parsed = JSON.parse(
      localStorage.getItem(HAUL_CONFIG_KEY) || "null",
    ) as Partial<HaulConfig> | null;
    return {
      tanggal: parsed?.tanggal ?? legacyDate,
      asetLabel: parsed?.asetLabel ?? "Tabungan & Emas",
      aktif: parsed?.aktif ?? true,
      pengingatHari: parsed?.pengingatHari ?? [30, 7, 1],
    };
  } catch {
    return {
      tanggal: legacyDate,
      asetLabel: "Tabungan & Emas",
      aktif: true,
      pengingatHari: [30, 7, 1],
    };
  }
}

export function saveHaulConfig(cfg: HaulConfig) {
  localStorage.setItem(HAUL_CONFIG_KEY, JSON.stringify(cfg));
  if (cfg.tanggal) saveHaul(cfg.tanggal);
  else localStorage.removeItem(HAUL_KEY);
}

export function formatHijriah(date: Date): string {
  try {
    return new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat("id-ID-u-ca-islamic", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(date);
    } catch {
      return "Hijriah tidak tersedia";
    }
  }
}

function contoh(): Catatan[] {
  const y = new Date().getFullYear();
  return [
    {
      id: "1",
      jenis: "Zakat",
      nominal: 250000,
      tanggal: `${y}-01-15`,
      lembaga: "BAZNAS",
      ket: "Zakat penghasilan",
      status: "dibayar",
      sumber: "kalkulator",
    },
    {
      id: "2",
      jenis: "Sedekah",
      nominal: 100000,
      tanggal: `${y}-02-07`,
      lembaga: "Masjid",
      ket: "Jumat berkah",
      status: "dibayar",
      sumber: "manual",
    },
    {
      id: "3",
      jenis: "Infak",
      nominal: 150000,
      tanggal: `${y}-03-20`,
      lembaga: "Dompet Dhuafa",
      ket: "Pendidikan",
      status: "dibayar",
      sumber: "manual",
    },
    {
      id: "4",
      jenis: "Zakat",
      nominal: 250000,
      tanggal: `${y}-04-15`,
      lembaga: "BAZNAS",
      ket: "Zakat penghasilan",
      status: "dibayar",
      sumber: "kalkulator",
    },
    {
      id: "5",
      jenis: "Wakaf",
      nominal: 500000,
      tanggal: `${y}-05-02`,
      lembaga: "Badan Wakaf Indonesia",
      ket: "Wakaf sumur",
      status: "dibayar",
      sumber: "manual",
    },
    {
      id: "6",
      jenis: "Sedekah",
      nominal: 75000,
      tanggal: `${y}-06-11`,
      lembaga: "Rumah Zakat",
      ket: "Pangan",
      status: "dibayar",
      sumber: "manual",
    },
  ];
}

function contohJadwal(): JadwalZakat[] {
  const today = todayIsoDate();
  const nextWeek = format(addMonths(new Date(), 1), "yyyy-MM-dd");
  return [
    {
      id: "j-1",
      judul: "Zakat Penghasilan Bulanan",
      jenis: "Zakat",
      nominal: 250000,
      frekuensi: "bulanan",
      jatuhTempo: today,
      lembaga: "BAZNAS",
      aktif: true,
    },
    {
      id: "j-2",
      judul: "Infak Rutin Bulanan",
      jenis: "Infak",
      nominal: 100000,
      frekuensi: "bulanan",
      jatuhTempo: nextWeek,
      lembaga: "Dompet Dhuafa",
      aktif: true,
    },
  ];
}
