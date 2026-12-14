import { buildCuratedOfflineAnswer } from "./zakat-rag";

export type KategoriLembaga = "BAZNAS" | "LAZ Nasional" | "Lembaga Wakaf";

export interface LembagaItem {
  id: string;
  nama: string;
  kategori: KategoriLembaga;
  deskripsi: string;
  wilayah: string;
  program: string[];
  url: string;
  verifiedAt: string;
  status: "Terverifikasi";
}

export const LEMBAGA_LIST: LembagaItem[] = [
  {
    id: "baznas",
    nama: "BAZNAS RI",
    kategori: "BAZNAS",
    deskripsi: "Lembaga zakat resmi pemerintah.",
    wilayah: "Nasional",
    program: ["Zakat Maal & Profesi", "Zakat Fitrah", "Beasiswa"],
    url: "https://baznas.go.id",
    verifiedAt: "14 Des 2026",
    status: "Terverifikasi",
  },
  {
    id: "dompet-dhuafa",
    nama: "Dompet Dhuafa",
    kategori: "LAZ Nasional",
    deskripsi: "LAZ nasional pemberdayaan dhuafa.",
    wilayah: "Nasional",
    program: ["Pendidikan", "Kesehatan", "Ekonomi"],
    url: "https://www.dompetdhuafa.org",
    verifiedAt: "14 Des 2026",
    status: "Terverifikasi",
  },
  {
    id: "rumah-zakat",
    nama: "Rumah Zakat",
    kategori: "LAZ Nasional",
    deskripsi: "LAZ nasional filantropi modern.",
    wilayah: "Nasional",
    program: ["Desa Berdaya", "Pangan", "Pendidikan"],
    url: "https://www.rumahzakat.org",
    verifiedAt: "14 Des 2026",
    status: "Terverifikasi",
  },
  {
    id: "lazismu",
    nama: "LAZISMU",
    kategori: "LAZ Nasional",
    deskripsi: "LAZ Muhammadiyah tingkat nasional.",
    wilayah: "Nasional",
    program: ["Kemanusiaan", "Beasiswa", "Pangan"],
    url: "https://lazismu.org",
    verifiedAt: "14 Des 2026",
    status: "Terverifikasi",
  },
  {
    id: "lazisnu",
    nama: "NU Care-LAZISNU",
    kategori: "LAZ Nasional",
    deskripsi: "LAZ Nahdlatul Ulama tingkat nasional.",
    wilayah: "Nasional",
    program: ["Cerdas", "Berdaya", "Bencana"],
    url: "https://nucare.id",
    verifiedAt: "14 Des 2026",
    status: "Terverifikasi",
  },
  {
    id: "bwi",
    nama: "Badan Wakaf Indonesia (BWI)",
    kategori: "Lembaga Wakaf",
    deskripsi: "Lembaga pengembang perwakafan nasional.",
    wilayah: "Nasional",
    program: ["Wakaf Uang", "Wakaf Produktif"],
    url: "https://www.bwi.go.id",
    verifiedAt: "14 Des 2026",
    status: "Terverifikasi",
  },
];

export interface AyatItem {
  sumber: string;
  judul: string;
  teks: string;
}

export const AYAT_LANDASAN: AyatItem[] = [
  {
    sumber: "QS. At-Taubah: 60",
    judul: "8 Golongan Penerima Zakat",
    teks: "Sesungguhnya zakat itu hanyalah untuk orang-orang fakir, miskin, amil zakat, mualaf, untuk (memerdekakan) hamba sahaya, orang yang berutang, untuk jalan Allah dan untuk orang yang sedang dalam perjalanan…",
  },
  {
    sumber: "QS. At-Taubah: 103",
    judul: "Zakat Menyucikan Harta",
    teks: "Ambillah zakat dari harta mereka, guna membersihkan dan menyucikan mereka, dan berdoalah untuk mereka…",
  },
  {
    sumber: "QS. Al-Baqarah: 43",
    judul: "Kewajiban Salat & Zakat",
    teks: "Dan laksanakanlah salat, tunaikanlah zakat, dan rukuklah beserta orang yang rukuk.",
  },
];

export interface EdukasiTopic {
  id: string;
  judul: string;
  ringkas: string;
  detail: string[];
  rujukan: string;
}

export const EDUKASI_TOPICS: EdukasiTopic[] = [
  {
    id: "nisab-haul",
    judul: "Apa itu Nisab & Haul?",
    ringkas: "Batas minimal harta dan lama kepemilikan 1 tahun.",
    detail: [
      "Batas wajib (nisab) Zakat Harta & Perdagangan: setara 85 gram emas yang sudah dimiliki selama 1 tahun (haul).",
      "Batas wajib Zakat Penghasilan 2026 (BAZNAS): Rp91.681.728/tahun atau Rp7.640.144/bulan.",
      "Zakat penghasilan & zakat fitrah langsung dibayarkan tanpa menunggu 1 tahun.",
    ],
    rujukan: "BAZNAS RI & Fatwa MUI",
  },
  {
    id: "perbedaan-ziswaf",
    judul: "Beda Zakat, Infak, Sedekah & Wakaf",
    ringkas: "Perbedaan kewajiban, besaran, dan penerimanya.",
    detail: [
      "Zakat: wajib (2,5%) bila memenuhi batas minimal harta untuk 8 golongan penerima.",
      "Infak & Sedekah: sukarela (sunah), nominal bebas tanpa batas minimal.",
      "Wakaf: harta pokoknya dijaga (seperti tanah/bangunan), lalu hasil manfaatnya disalurkan terus-menerus.",
    ],
    rujukan: "Panduan BAZNAS & BWI",
  },
  {
    id: "asnaf",
    judul: "8 Golongan Penerima Zakat",
    ringkas: "Pihak yang berhak menerima zakat sesuai Al-Qur'an (QS. At-Taubah: 60).",
    detail: [
      "Fakir (tidak punya penghasilan), Miskin (penghasilan tidak cukup), Amil (pengelola zakat), Mualaf (baru masuk Islam), Riqab (pembebasan hamba), Gharimin (orang terlilit utang pokok), Fisabilillah (pejuang di jalan Allah), Ibnu Sabil (musafir kehabisan bekal).",
    ],
    rujukan: "QS. At-Taubah: 60",
  },
  {
    id: "panduan-kalkulator",
    judul: "Cara Pakai Kalkulator",
    ringkas: "3 langkah mudah hitung & bayar zakat.",
    detail: [
      "1) Pilih jenis zakat. 2) Masukkan nominal sesuai data Anda. 3) Klik Bayar via BAZNAS atau simpan ke Tracker untuk catatan.",
    ],
    rujukan: "ZakaTalk",
  },
];

export interface CuratedFaqAnswer {
  answer: string;
  citations: { label: string; url?: string }[];
}

export function matchCuratedZakatFaq(question: string): CuratedFaqAnswer {
  return buildCuratedOfflineAnswer(question);
}
