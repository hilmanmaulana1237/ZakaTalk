import { addMonths, addYears, format, parseISO } from "date-fns";

export const NISAB_EMAS_GRAM = 85;
export const TARIF = 0.025;
export const BAZNAS_PAY_URL = "https://bayarzakat.baznas.go.id/zakat";

/** Acuan resmi SK Ketua BAZNAS RI untuk Zakat Pendapatan & Jasa Tahun 2026. */
export const BAZNAS_2026_NISAB_TAHUNAN = 91_681_728;
export const BAZNAS_2026_NISAB_BULANAN = 7_640_144;

export type AcuanPenghasilan = "emas" | "baznas-2026";
export type KategoriZakat =
  "Fitrah" | "Mal" | "Penghasilan" | "Perusahaan" | "Perdagangan" | "Emas" | "Saham";

export type EdukasiSlug =
  "fitrah" | "mal" | "penghasilan" | "perusahaan" | "perdagangan" | "emas" | "saham";

export interface RuleVersionMeta {
  id: string;
  slug: EdukasiSlug;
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
    slug: "penghasilan",
    version: "BAZNAS 2026",
    category: "Penghasilan",
    effectiveFrom: "1 Jan 2026",
    sourceName: "BAZNAS RI — Penghasilan",
    sourceUrl: "https://baznas.go.id/zakatpenghasilan",
    rateLabel: "2,5%",
    haulRequired: false,
    note: "Batas wajib gaji/pendapatan tahun 2026: Rp7.640.144 per bulan (Rp91.681.728 per tahun) atau setara 85 gram emas.",
  },
  Fitrah: {
    id: "rule-fitrah-2026.1",
    slug: "fitrah",
    version: "Ramadan 2026",
    category: "Fitrah",
    effectiveFrom: "1447H / 2026",
    sourceName: "BAZNAS RI — Fitrah",
    sourceUrl: "https://baznas.go.id/zakatfitrah",
    rateLabel: "2,5 kg beras/orang",
    haulRequired: false,
    note: "Sebesar 2,5 kg (3,5 liter) beras per orang atau uang sesuai harga beras di daerah Anda.",
  },
  Mal: {
    id: "rule-mal-2026.1",
    slug: "mal",
    version: "BAZNAS 2026",
    category: "Mal",
    effectiveFrom: "1 Jan 2026",
    sourceName: "BAZNAS RI — Zakat Mal",
    sourceUrl: "https://baznas.go.id/zakatmal",
    rateLabel: "2,5%",
    haulRequired: true,
    note: "Wajib 2,5% jika total tabungan & harta bersih mencapai nilai 85 gram emas dan sudah disimpan minimal 1 tahun.",
  },
  Perusahaan: {
    id: "rule-perusahaan-2026.1",
    slug: "perusahaan",
    version: "BAZNAS 2026",
    category: "Perusahaan",
    effectiveFrom: "1 Jan 2026",
    sourceName: "BAZNAS RI — Perusahaan",
    sourceUrl: "https://baznas.go.id/zakatperusahaan",
    rateLabel: "2,5%",
    haulRequired: true,
    note: "Dihitung 2,5% dari harta lancar usaha (kas, piutang, stok) dikurangi utang jangka pendek jika mencapai 85 gram emas dan usaha berjalan 1 tahun.",
  },
  Perdagangan: {
    id: "rule-perdagangan-2026.1",
    slug: "perdagangan",
    version: "BAZNAS 2026",
    category: "Perdagangan",
    effectiveFrom: "1 Jan 2026",
    sourceName: "BAZNAS RI — Perdagangan",
    sourceUrl: "https://baznas.go.id/zakatperdagangan",
    rateLabel: "2,5%",
    haulRequired: true,
    note: "Dihitung 2,5% dari modal usaha & stok dikurangi utang jangka pendek jika mencapai nilai 85 gram emas dan berjalan 1 tahun.",
  },
  Emas: {
    id: "rule-emas-2026.1",
    slug: "emas",
    version: "BAZNAS 2026",
    category: "Emas",
    effectiveFrom: "1 Jan 2026",
    sourceName: "BAZNAS RI — Emas",
    sourceUrl: "https://baznas.go.id/zakatemas",
    rateLabel: "2,5%",
    haulRequired: true,
    note: "Wajib 2,5% jika jumlah emas simpanan mencapai minimal 85 gram dan sudah disimpan selama 1 tahun.",
  },
  Saham: {
    id: "rule-saham-2026.1",
    slug: "saham",
    version: "BAZNAS 2026",
    category: "Saham",
    effectiveFrom: "1 Jan 2026",
    sourceName: "BAZNAS RI — Saham",
    sourceUrl: "https://baznas.go.id/zakatsaham",
    rateLabel: "2,5%",
    haulRequired: true,
    note: "Untuk saham syariah: 2,5% dari keuntungan jual & dividen jika total portofolio mencapai nilai 85 gram emas selama 1 tahun.",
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

/** Zakat perusahaan (BAZNAS): 2,5% x (Aktiva lancar - Kewajiban jangka pendek). */
export function zakatPerusahaan(
  aktivaLancar: number,
  kewajibanJangkaPendek: number,
  hargaEmas: number,
  haulTerpenuhi = true,
): Hasil {
  const dasar = Math.max(0, aktivaLancar - kewajibanJangkaPendek);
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

/** Zakat emas (BAZNAS): nisab 85 gram, kadar 2,5% x gram emas. */
export function zakatEmas(
  gramEmas: number,
  hargaEmasPerGram: number,
  haulTerpenuhi = true,
): Hasil & { gramZakat: number } {
  const dasar = Math.max(0, gramEmas) * Math.max(0, hargaEmasPerGram);
  const nisab = nisabMaal(hargaEmasPerGram);
  const capaiNisab = gramEmas >= NISAB_EMAS_GRAM && gramEmas > 0;
  const wajib = capaiNisab && haulTerpenuhi;
  const gramZakat = wajib ? gramEmas * TARIF : 0;
  return {
    wajib,
    nisab,
    dasar,
    gramZakat,
    zakat: wajib ? gramZakat * hargaEmasPerGram : 0,
    statusKode: !capaiNisab ? "belum-nisab" : haulTerpenuhi ? "wajib" : "tunggu-haul",
  };
}

/**
 * Zakat saham (BAZNAS): 2,5% x (Capital Gain + Dividen) untuk saham DES
 * bila total aset saham + dividen mencapai nisab 85g emas & haul 1 tahun.
 */
export function zakatSaham(
  nilaiSaham: number,
  capitalGain: number,
  dividen: number,
  hargaEmas: number,
  haulTerpenuhi = true,
  masukDes = true,
): Hasil & { objekZakat: number; hanyaSedekah: boolean } {
  const dasar = Math.max(0, nilaiSaham) + Math.max(0, dividen);
  const nisab = nisabMaal(hargaEmas);
  const capaiNisab = dasar >= nisab && dasar > 0;
  const objekZakat = Math.max(0, capitalGain) + Math.max(0, dividen);
  const hanyaSedekah = !masukDes;
  const wajib = masukDes && capaiNisab && haulTerpenuhi;
  return {
    wajib,
    nisab,
    dasar,
    objekZakat,
    hanyaSedekah,
    zakat: wajib ? objekZakat * TARIF : 0,
    statusKode: !capaiNisab ? "belum-nisab" : haulTerpenuhi ? "wajib" : "tunggu-haul",
  };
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
    if (!Array.isArray(raw)) return [];
    return raw.map((item) => ({
      ...item,
      status: item.status ?? "dibayar",
      sumber: item.sumber ?? "manual",
    }));
  } catch {
    return [];
  }
}

export function saveCatatan(c: Catatan[]) {
  localStorage.setItem(KEY, JSON.stringify(c));
  window.dispatchEvent(new Event("zakatalk-catatan-updated"));
}

export function loadJadwal(): JadwalZakat[] {
  try {
    const raw = JSON.parse(localStorage.getItem(JADWAL_KEY) || "null") as JadwalZakat[] | null;
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveJadwal(j: JadwalZakat[]) {
  localStorage.setItem(JADWAL_KEY, JSON.stringify(j));
  window.dispatchEvent(new Event("zakatalk-jadwal-updated"));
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
