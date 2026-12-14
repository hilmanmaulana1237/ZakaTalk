import type { EdukasiSlug, KategoriZakat } from "./zakat";

export interface BaznasGuide {
  slug: EdukasiSlug;
  kategori: KategoriZakat;
  shortLabel: string;
  title: string;
  subtitle: string;
  sourceUrl: string;
  pengertian: string;
  dalil: string[];
  syarat: string[];
  rumus: string;
  contoh: string;
  caraBayar: string;
  extraListTitle?: string;
  extraList?: string[];
}

export const BAZNAS_GUIDES: Record<EdukasiSlug, BaznasGuide> = {
  fitrah: {
    slug: "fitrah",
    kategori: "Fitrah",
    shortLabel: "Fitrah",
    title: "Apa itu Zakat Fitrah?",
    subtitle: "Zakat penyucian diri setiap jiwa Muslim pada bulan Ramadan sebelum Idul Fitri",
    sourceUrl: "https://baznas.go.id/zakatfitrah",
    pengertian:
      "Zakat fitrah (zakat al-fitr) adalah zakat yang diwajibkan atas setiap jiwa Muslim, baik laki-laki maupun perempuan, kecil maupun besar, yang ditunaikan pada bulan Ramadan dan disempurnakan sebelum shalat Idul Fitri sebagai bentuk penyucian diri dan kepedulian kepada masyarakat kurang mampu.",
    dalil: [
      "HR. Bukhari & Muslim (Ibnu Umar ra.): Rasulullah SAW mewajibkan zakat fitrah satu sha' kurma atau gandum atas umat Muslim sebelum orang-orang keluar shalat Id.",
      "SK Ketua BAZNAS No. 14 Tahun 2026: besaran zakat fitrah 2,5 kg atau 3,5 liter beras/makanan pokok per jiwa (atau setara uang menurut ketetapan wilayah).",
    ],
    syarat: [
      "Beragama Islam.",
      "Hidup pada saat bulan Ramadan hingga malam Idul Fitri.",
      "Memiliki kelebihan rezeki atau kebutuhan pokok untuk malam dan Hari Raya Idul Fitri.",
    ],
    rumus: "Jumlah jiwa × 2,5 kg (atau 3,5 liter) beras/makanan pokok, atau konversi uang setara",
    contoh:
      "Untuk keluarga beranggotakan 4 jiwa dengan acuan beras Rp15.000/kg: 4 × 2,5 kg = 10 kg beras (atau 10 × Rp15.000 = Rp150.000).",
    caraBayar:
      "Dapat ditunaikan sejak awal bulan Ramadan dan paling lambat sebelum pelaksanaan shalat Idul Fitri, berupa beras/makanan pokok atau uang yang disalurkan kepada fakir miskin melalui amil resmi.",
  },
  mal: {
    slug: "mal",
    kategori: "Mal",
    shortLabel: "Tentang Mal",
    title: "Tentang Zakat Mal (Harta)",
    subtitle: "Zakat atas segala jenis kekayaan yang dimiliki secara halal dan mencapai syarat",
    sourceUrl: "https://baznas.go.id/zakatmal",
    pengertian:
      "Mal berarti harta atau kekayaan. Zakat mal adalah zakat yang dikenakan atas segala jenis harta (seperti uang simpanan, emas, surat berharga, aset perdagangan, perusahaan, dan hasil pendapatan) yang secara zat maupun cara perolehannya halal.",
    dalil: [
      'QS. At-Taubah: 103 — "Ambillah zakat dari harta mereka (guna) menyucikan dan membersihkan mereka, dan doakanlah mereka..."',
      "UU No. 23 Tahun 2011 tentang Pengelolaan Zakat yang merinci cakupan zakat mal di Indonesia.",
    ],
    syarat: [
      "Kepemilikan penuh atas harta.",
      "Harta halal dan diperoleh dengan cara halal.",
      "Harta berpotensi berkembang atau diproduktifkan.",
      "Mencapai nisab (senilai 85 gram emas untuk simpanan uang/harta).",
      "Bebas dari utang jatuh tempo.",
      "Mencapai haul 1 tahun Hijriah (kecuali penghasilan/panen saat diterima).",
    ],
    rumus: "2,5% × (Total harta simpanan & investasi bersih − Utang jatuh tempo)",
    contoh:
      "Jika tabungan, deposito, dan piutang bersih Anda mencapai Rp250.000.000 (melebihi nisab 85g emas) dan sudah bertahan 1 tahun (haul), maka zakat malnya 2,5% × Rp250.000.000 = Rp6.250.000.",
    caraBayar:
      "Dapat ditunaikan kapan saja begitu mencapai nisab dan haul selama 1 tahun melalui BAZNAS atau LAZ resmi.",
    extraListTitle: "Jenis Zakat Mal (UU No. 23 Tahun 2011 & Fiqhuz-Zakah)",
    extraList: [
      "Emas, perak, dan logam mulia lainnya",
      "Uang dan surat berharga (tabungan, deposito, saham, obligasi)",
      "Perniagaan / perdagangan dan perusahaan",
      "Pendapatan dan jasa (zakat penghasilan)",
      "Pertanian, perkebunan, kehutanan, peternakan, dan perikanan",
      "Pertambangan, perindustrian, hasil sewa aset, dan rikaz",
    ],
  },
  penghasilan: {
    slug: "penghasilan",
    kategori: "Penghasilan",
    shortLabel: "Penghasilan",
    title: "Apa itu Zakat Penghasilan?",
    subtitle: "Zakat dari gaji, honorarium, upah, jasa profesi, atau pekerjaan bebas yang halal",
    sourceUrl: "https://baznas.go.id/zakatpenghasilan",
    pengertian:
      "Zakat Penghasilan (Zakat Pendapatan/Profesi) adalah bagian dari zakat mal yang wajib dikeluarkan atas harta dari pendapatan rutin maupun tidak rutin (seperti gaji pegawai, dokter, pengacara, konsultan, freelancer) yang halal.",
    dalil: [
      "Fatwa MUI No. 3 Tahun 2003 tentang Zakat Penghasilan.",
      "SK Ketua BAZNAS No. 15 Tahun 2026: nisab penghasilan & jasa tahun 2026 senilai 85 gram emas 14 karat yaitu Rp91.681.728/tahun atau Rp7.640.144/bulan.",
    ],
    syarat: [
      "Penghasilan diperoleh dari pekerjaan atau jasa yang halal.",
      "Mencapai nisab 85 gram emas per tahun (atau acuan SK BAZNAS 2026: Rp7.640.144/bulan / Rp91.681.728/tahun).",
      "Tidak perlu menunggu haul 1 tahun; dapat langsung ditunaikan saat gaji/pendapatan diterima.",
    ],
    rumus: "2,5% × Total penghasilan (gaji + pendapatan lain) jika ≥ nisab",
    contoh:
      "Gaji bulanan Rp10.000.000 melewati nisab BAZNAS 2026 (Rp7.640.144/bln), sehingga zakat penghasilannya = 2,5% × Rp10.000.000 = Rp250.000 per bulan.",
    caraBayar:
      "Dapat dibayarkan setiap bulan saat menerima gaji atau diakumulasikan setahun sekali jika pendapatan berfluktuasi.",
  },
  perusahaan: {
    slug: "perusahaan",
    kategori: "Perusahaan",
    shortLabel: "Perusahaan",
    title: "Apa itu Zakat Perusahaan?",
    subtitle: "Zakat perniagaan badan usaha berdasarkan neraca aktiva lancar dikurangi kewajiban",
    sourceUrl: "https://baznas.go.id/zakatperusahaan",
    pengertian:
      "Zakat perusahaan adalah zakat perniagaan yang dikenakan atas badan usaha/perseroan (syirkah) yang menjalankan kegiatan usaha halal, dihitung berdasarkan laporan neraca (aktiva lancar dikurangi kewajiban jangka pendek), bukan sekadar laporan laba rugi.",
    dalil: [
      "QS. At-Taubah: 103 & QS. Shad: 24 tentang syirkah (perserikatan usaha) yang halal dan amanah.",
      "HR. Abu Dawud (hadits qudsi): Allah bersama dua pihak yang berserikat selama tidak saling mengkhianati.",
      "UU No. 23 Tahun 2011 Pasal 4: zakat mal mencakup badan usaha/perusahaan.",
    ],
    syarat: [
      "Bidang usaha halal dan tidak bertentangan dengan prinsip syariat Islam.",
      "Aktiva lancar bersih (aktiva lancar − kewajiban jangka pendek) mencapai nisab senilai 85 gram emas.",
      "Usaha telah berjalan selama 1 tahun (genap haul).",
    ],
    rumus: "2,5% × (Aktiva Lancar − Kewajiban Jangka Pendek)",
    contoh:
      "Sebuah perusahaan memiliki aktiva lancar di neraca sebesar Rp500.000.000 dan kewajiban jangka pendek Rp150.000.000. Selisihnya Rp350.000.000 (melampaui nisab 85g emas), sehingga zakat perusahaannya = 2,5% × Rp350.000.000 = Rp8.750.000.",
    caraBayar:
      "Dihitung pada tutup buku tahunan setelah mencapai haul dan disalurkan atas nama perusahaan melalui BAZNAS atau LAZ resmi.",
  },
  perdagangan: {
    slug: "perdagangan",
    kategori: "Perdagangan",
    shortLabel: "Perdagangan",
    title: "Apa itu Zakat Perdagangan?",
    subtitle:
      "Zakat atas harta niaga (modal diputar, stok barang, dan piutang) dikurangi utang pendek",
    sourceUrl: "https://baznas.go.id/zakatperdagangan",
    pengertian:
      "Zakat perdagangan adalah zakat yang dikeluarkan dari harta niaga, yaitu aset atau barang yang dimiliki dengan dua motivasi utama: diperjualbelikan untuk berbisnis dan memperoleh keuntungan.",
    dalil: [
      'QS. At-Taubah: 103 — "Ambillah zakat dari sebagian harta mereka, dengan zakat itu kamu membersihkan dan mensucikan mereka..."',
      "Ketentuan resmi BAZNAS RI: perhitungan berdasarkan aset lancar usaha dikurangi utang jangka pendek (jatuh tempo ≤ 1 tahun).",
    ],
    syarat: [
      "Niat memperjualbelikan aset untuk memperoleh keuntungan.",
      "Selisih aset lancar (kas + stok + keuntungan + piutang) dikurangi utang jangka pendek mencapai nisab 85 gram emas.",
      "Usaha sudah berlangsung minimal 1 tahun (haul).",
    ],
    rumus: "2,5% × (Aset Lancar Usaha − Utang Jangka Pendek)",
    contoh:
      "Mengacu contoh BAZNAS: aset lancar usaha Rp200.000.000 dan utang jangka pendek Rp50.000.000 menghasilkan dasar Rp150.000.000. Setelah melewati nisab & haul, zakatnya = 2,5% × (Rp200.000.000 − Rp50.000.000) = Rp3.750.000.",
    caraBayar:
      "Dibayarkan setahun sekali pada akhir haul dalam bentuk uang senilai 2,5% dari modal kerja bersih usaha.",
  },
  emas: {
    slug: "emas",
    kategori: "Emas",
    shortLabel: "Emas",
    title: "Apa itu Zakat Emas?",
    subtitle: "Zakat logam mulia simpanan yang telah mencapai nisab 85 gram dan tersimpan 1 tahun",
    sourceUrl: "https://baznas.go.id/zakatemas",
    pengertian:
      "Zakat emas adalah zakat yang dikenakan atas emas simpanan (batangan, koin, maupun perhiasan berlebih di luar pemakaian wajar) yang dimiliki secara sempurna serta telah memenuhi batas nisab dan haul.",
    dalil: [
      "QS. At-Taubah: 34 tentang peringatan bagi penyimpan emas dan perak yang tidak menunaikan hak zakatnya.",
      "HR. Abu Dawud: kewajiban zakat emas mulai berlaku ketika mencapai 20 dinar (setara 85 gram emas) dengan kadar setengah dinar (2,5%).",
    ],
    syarat: [
      "Milik sendiri secara penuh dan sah (bukan pinjaman atau milik orang lain).",
      "Mencapai nisab minimal 85 gram emas (perak: 595 gram).",
      "Tersimpan genap 1 tahun Hijriah (haul).",
    ],
    rumus: "2,5% × Jumlah gram emas × Harga emas saat menunaikan zakat",
    contoh:
      "Mengacu contoh BAZNAS: Bapak Fulan menyimpan 100 gram emas selama 1 tahun. Jika harga emas Rp2.000.000/gram (total Rp200.000.000), zakatnya = 2,5% × 100g = 2,5 gram emas atau Rp5.000.000.",
    caraBayar:
      "Dapat ditunaikan langsung berupa emas seberat 2,5% maupun dikonversi ke rupiah sesuai harga emas (buyback/pasar) saat pembayaran.",
  },
  saham: {
    slug: "saham",
    kategori: "Saham",
    shortLabel: "Saham",
    title: "Apa itu Zakat Saham?",
    subtitle:
      "Zakat atas investasi saham syariah (DES) berdasarkan nilai pasar, capital gain, dan dividen",
    sourceUrl: "https://baznas.go.id/zakatsaham",
    pengertian:
      "Zakat saham adalah zakat atas kepemilikan saham atau surat bukti persero pada suatu Perusahaan Terbatas (PT) yang tercantum dalam Daftar Efek Syariah (DES). Jika saham tidak termasuk DES namun bisnis utamanya halal, penyalurannya diterima sebagai infak/sedekah.",
    dalil: [
      "Panduan resmi BAZNAS RI (baznas.go.id/zakatsaham): penyetaraan nisab zakat saham dengan zakat mal senilai 85 gram emas.",
      "Ketentuan Daftar Efek Syariah (DES) oleh OJK & DSN-MUI sebagai syarat saham yang dapat dizakatkan.",
    ],
    syarat: [
      "Saham tercatat dalam Daftar Efek Syariah (DES); jika non-DES, dicatat sebagai sedekah/infak.",
      "Total nilai portofolio saham (berdasarkan harga pasar bursa, bukan harga beli) bersama dividen mencapai nisab senilai 85 gram emas.",
      "Telah mencapai haul 1 tahun (biasanya dihitung pada setiap akhir tahun).",
    ],
    rumus: "2,5% × (Capital Gain + Dividen) — apabila total portofolio ≥ 85g emas & genap haul",
    contoh:
      "Jika portofolio saham DES Anda bernilai Rp250.000.000 (di atas nisab 85g emas) selama 1 tahun dengan Capital Gain Rp30.000.000 dan Dividen Rp10.000.000, maka zakat sahamnya = 2,5% × (Rp30.000.000 + Rp10.000.000) = Rp1.000.000.",
    caraBayar:
      "Investor dapat membayar dalam bentuk uang rupiah seperti biasa atau mentransfer langsung lembaran saham syariah senilai zakat ke Rekening Dana Investor milik BAZNAS.",
  },
};

export const BAZNAS_GUIDE_LIST: BaznasGuide[] = [
  BAZNAS_GUIDES.fitrah,
  BAZNAS_GUIDES.mal,
  BAZNAS_GUIDES.penghasilan,
  BAZNAS_GUIDES.perusahaan,
  BAZNAS_GUIDES.perdagangan,
  BAZNAS_GUIDES.emas,
  BAZNAS_GUIDES.saham,
];

export function getBaznasGuide(slug: string): BaznasGuide {
  const normalized = slug.toLowerCase() as EdukasiSlug;
  return BAZNAS_GUIDES[normalized] ?? BAZNAS_GUIDES.mal;
}
