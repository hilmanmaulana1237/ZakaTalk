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
    judul: "Nisab & Haul",
    ringkas: "Batas minimal harta dan lama kepemilikan 1 tahun Hijriah.",
    detail: [
      "Nisab Maal & Perdagangan: setara 85 gram emas (haul 1 tahun Hijriah).",
      "Nisab Penghasilan 2026 (BAZNAS): Rp91.681.728/thn atau Rp7.640.144/bln.",
      "Zakat penghasilan & fitrah tidak menunggu haul 1 tahun.",
    ],
    rujukan: "BAZNAS RI & Fatwa MUI",
  },
  {
    id: "perbedaan-ziswaf",
    judul: "Zakat, Infak, Sedekah & Wakaf",
    ringkas: "Perbedaan hukum, kadar, dan peruntukan.",
    detail: [
      "Zakat: wajib bila memenuhi nisab/haul (2,5%) untuk 8 asnaf.",
      "Infak & Sedekah: sunah, tanpa batas nominal.",
      "Wakaf: pokok harta ditahan, manfaatnya disalurkan terus-menerus.",
    ],
    rujukan: "Panduan ZISWAF BAZNAS & BWI",
  },
  {
    id: "asnaf",
    judul: "8 Asnaf Mustahik",
    ringkas: "Golongan penerima zakat sesuai QS. At-Taubah: 60.",
    detail: ["Fakir, Miskin, Amil, Mualaf, Riqab, Gharimin, Fisabilillah, Ibnu Sabil."],
    rujukan: "QS. At-Taubah: 60",
  },
  {
    id: "panduan-kalkulator",
    judul: "Cara Pakai Kalkulator",
    ringkas: "3 langkah cepat hitung zakat.",
    detail: [
      "1) Pilih kategori zakat. 2) Isi nominal & cek harga emas/beras provinsi. 3) Simpan hasil ke Tracker atau jadwalkan pengingat.",
    ],
    rujukan: "ZakaTalk",
  },
];

export interface CuratedFaqAnswer {
  answer: string;
  citations: { label: string; url?: string }[];
}

export function matchCuratedZakatFaq(question: string): CuratedFaqAnswer {
  const q = question.toLowerCase();

  if (
    q.includes("nisab") &&
    (q.includes("penghasilan") || q.includes("gaji") || q.includes("2026"))
  ) {
    return {
      answer: [
        "Ketentuan **BAZNAS RI 2026** untuk zakat penghasilan:",
        "- **Nisab tahunan:** Rp91.681.728/thn",
        "- **Nisab bulanan:** Rp7.640.144/bln",
        "- **Kadar:** 2,5% (tanpa menunggu haul).",
      ].join("\n"),
      citations: [{ label: "BAZNAS RI", url: "https://www.baznas.go.id/zakatpenghasilan" }],
    };
  }

  if (q.includes("nisab") || q.includes("haul")) {
    return {
      answer: [
        "- **Nisab:** batas minimal harta wajib zakat (85g emas untuk maal/perdagangan; Rp7.640.144/bln untuk penghasilan 2026).",
        "- **Haul:** masa kepemilikan 1 tahun Hijriah untuk maal & perdagangan.",
      ].join("\n"),
      citations: [{ label: "BAZNAS RI", url: "https://baznas.go.id" }],
    };
  }

  if (q.includes("asnaf") || q.includes("penerima")) {
    return {
      answer:
        "8 asnaf penerima zakat (**QS. At-Taubah: 60**): Fakir, Miskin, Amil, Mualaf, Riqab, Gharimin, Fisabilillah, dan Ibnu Sabil.",
      citations: [{ label: "QS. At-Taubah: 60" }],
    };
  }

  if (q.includes("perdagangan") || q.includes("maal")) {
    return {
      answer:
        "- **Maal:** tabungan + emas + investasi − utang jatuh tempo.\n- **Perdagangan:** aset lancar (stok + laba + piutang) − utang jangka pendek.\nKeduanya wajib **2,5%** jika ≥ 85g emas dan mencapai haul 1 tahun.",
      citations: [{ label: "BAZNAS RI", url: "https://www.baznas.go.id/zakatperdagangan" }],
    };
  }

  return {
    answer:
      "Silakan tanyakan seputar **nisab 2026, haul, 8 asnaf, maal, perdagangan, atau fitrah**. Untuk kasus khusus, konsultasikan dengan amil BAZNAS/LAZ resmi.",
    citations: [{ label: "BAZNAS RI", url: "https://baznas.go.id" }],
  };
}
