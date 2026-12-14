# ZakaTalk — Aplikasi Zakat, Wealth and Wellbeing

![Project](https://img.shields.io/badge/Project-ICT%20dan%20Islam-0f5a46)
![Prototype](https://img.shields.io/badge/Model-Prototype-d4a843)
![Platform](<https://img.shields.io/badge/Platform-Full%20PWA%20(Web%20%26%20Android)-18795e>)

# Our Team

![Teams](https://img.shields.io/badge/Our%20Team-Kelompok%207-blue)

<div align="center">

### Tim Pengembang

|                             Muhammad Faraby Thahrurrasyid                              |                                      Nabila Aulia                                      |                                     Hilman Maulana                                     |                                    Naisila Zia Ulhaq                                     |
| :------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------: |
|                                      `1237050142`                                      |                                      `1237050002`                                      |                                      `1237050020`                                      |                                       `1237050035`                                       |
| [![Faraby](https://img.shields.io/badge/Developer-Faraby-0f5a46)](https://github.com/) | [![Nabila](https://img.shields.io/badge/Developer-Nabila-0f5a46)](https://github.com/) | [![Hilman](https://img.shields.io/badge/Developer-Hilman-0f5a46)](https://github.com/) | [![Naisila](https://img.shields.io/badge/Developer-Naisila-0f5a46)](https://github.com/) |

<br>

[Teknik Informatika](http://if.uinsgd.ac.id/) · [UIN Sunan Gunung Djati Bandung](https://uinsgd.ac.id/)

---

### Dosen Pengampu

<a href="https://scholar.google.com/citations?user=6hTCGRUAAAAJ&hl=id">
  <img src="https://scholar.googleusercontent.com/citations?view_op=medium_photo&user=6hTCGRUAAAAJ&citpid=1" width="128" alt="Eva Nurlatifah, S.T., M.Sc." />
</a>

**Eva Nurlatifah, S.T., M.Sc.**

[![Google Scholar](https://img.shields.io/badge/Google%20Scholar-Eva%20Nurlatifah%2C%20S.T.%2C%20M.Sc.-4285F4?logo=googlescholar&logoColor=white)](https://scholar.google.com/citations?user=6hTCGRUAAAAJ&hl=id)

</div>

---

# Business Understanding

![Schedule](https://img.shields.io/badge/Schedule-Desember%202026-green)

## Latar Belakang Masalah

Calon pembayar zakat sering kali harus mencari informasi dari berbagai sumber untuk memahami jenis zakat, menentukan apakah hartanya telah mencapai batas nisab, menghitung nominal kewajiban yang tepat, dan mengingat jadwal penunaiannya. Setelah menunaikan zakat atau amal lainnya, catatan transaksi juga perlu disimpan secara rapi agar mudah ditinjau kembali.

**ZakaTalk** hadir sebagai aplikasi web **Progressive Web App (PWA)** yang menggabungkan kalkulator zakat dengan acuan nisab terpisah, harga emas realtime, harga beras per provinsi, tracker pencatatan amal beserta pengingat jatuh tempo, direktori lembaga penyalur resmi, serta asisten edukasi berbasis AI dalam satu platform terpadu.

## Identifikasi Masalah

1. **Informasi Tersebar**: Ketentuan nisab, haul, dan rumus tiap jenis zakat masih sering disamakan padahal memiliki aturan berbeda (misalnya nisab zakat penghasilan vs zakat maal/perdagangan).
2. **Harga Acuan Dinamis**: Nilai nisab emas bergantung pada fluktuasi harga emas terkini, sedangkan nilai zakat fitrah berbeda di tiap provinsi sesuai harga beras setempat.
3. **Pencatatan Tidak Teratur**: Catatan zakat, infak, sedekah, dan wakaf kerap terpisah sehingga sulit dipantau dan diekspor sebagai arsip pribadi.
4. **Lupa Jadwal Pembayaran**: Pembayar zakat membutuhkan jadwal rutin dan pengingat aktif ketika waktu pembayaran tiba.
5. **Edukasi Tanpa Rujukan**: Pertanyaan fikih dasar sering dijawab tanpa mencantumkan sumber resmi atau batasan kewenangan.

## Metode Pendekatan Penyelesaian Masalah

Pengembangan menggunakan **Model Prototype** dengan antarmuka **Mobile-First Full PWA** (`440px` app shell) yang konsisten saat dibuka di Android maupun PC.

Tahapan pengembangan meliputi:

1. **Pemahaman Kebutuhan**: Konfirmasi masalah, sasaran pengguna, dan ketentuan resmi BAZNAS RI & Fatwa MUI.
2. **Perancangan**: Penyusunan blueprint, struktur data, alur kalkulasi terpisah per kategori, dan desain UI/UX.
3. **Pembuatan Prototipe**: Implementasi bertahap Dashboard, Kalkulator (emas realtime & 38 provinsi), Tracker + Jadwal, Direktori Lembaga & Edukasi, serta Tanya AI.
4. **Pengujian & Umpan Balik**: Unit testing rumus zakat, routing, validasi input, dan verifikasi build produksi.
5. **Revisi & Deployment**: Penyempurnaan UI/UX responsif PWA, ekspor PDF, dan konfigurasi deploy ke Vercel.

## Tujuan Teknis dan Kriteria Kesuksesan

1. **Perhitungan Akurat & Transparan**: Memisahkan aturan nisab BAZNAS 2026 untuk penghasilan (`Rp91.681.728/thn` atau `Rp7.640.144/bln`), `85g` emas + haul untuk maal/perdagangan, serta `2,5 kg` beras/jiwa untuk fitrah, lengkap dengan rincian langkah hitung.
2. **Harga Pasar Adaptif**: Mengambil harga emas spot realtime (`XAU/USD × USD/IDR`) dan menyediakan acuan harga beras **38 provinsi** di Indonesia (per 14 Desember 2026).
3. **Tracker & Pengingat Aktif**: Mendukung CRUD riwayat amal, ekspor CSV & PDF berdesain rapi, jadwal zakat bulanan/tahunan, serta notifikasi banner dan Browser Notification saat jatuh tempo.
4. **Edukasi Berbasis Rujukan**: Direktori kanal resmi terverifikasi dan Tanya AI yang menyertakan rujukan sumber.

## Timeline Riset & Pengembangan

1. Studi literatur fikih zakat, ketentuan BAZNAS 2026, dan perumusan blueprint.
2. Perancangan antarmuka PWA, sistem animasi, dan navigasi _curved-notch_.
3. Implementasi mesin kalkulasi zakat, API harga emas realtime, dan dataset beras 38 provinsi.
4. Implementasi Tracker CRUD, jadwal pengingat, notifikasi, dan generator laporan PDF.
5. Integrasi Tanya AI (OpenRouter DeepSeek V4.1 Flash) + basis pengetahuan terkurasi.
6. Pengujian unit test, lint, typecheck, build Vercel, dan penyusunan dokumentasi.

![Timeline_Assets](https://img.shields.io/badge/Status-Prototype%20Ready-success)

---

# Data Understanding

![Platform](<https://img.shields.io/badge/Platform-Full%20PWA%20(Web%20%26%20Android)-orange>)

## Kebutuhan Data

Data utama aplikasi mencakup data transaksi amal pengguna (`Catatan`), jadwal pengingat rutin (`JadwalZakat`), metadata versi aturan zakat (`RuleVersionMeta`), referensi harga emas spot global, harga beras per provinsi, serta direktori lembaga penyalur resmi.

## Struktur Data

### 1. Catatan Amal (`Catatan`)

| Field       | Tipe Data                                    | Deskripsi                            |
| :---------- | :------------------------------------------- | :----------------------------------- |
| **id**      | `string`                                     | Identifikasi unik catatan transaksi. |
| **jenis**   | `"Zakat" \| "Infak" \| "Sedekah" \| "Wakaf"` | Kategori amal.                       |
| **nominal** | `number`                                     | Jumlah nominal dalam Rupiah (`IDR`). |
| **tanggal** | `string`                                     | Tanggal transaksi (`YYYY-MM-DD`).    |
| **lembaga** | `string`                                     | Nama lembaga penyalur atau penerima. |
| **ket**     | `string`                                     | Keterangan tambahan transaksi.       |
| **status**  | `"dibayar" \| "direncanakan"`                | Status catatan pribadi pengguna.     |
| **sumber**  | `"manual" \| "kalkulator" \| "jadwal"`       | Asal pencatatan transaksi.           |

### 2. Jadwal Pengingat Zakat (`JadwalZakat`)

| Field          | Tipe Data                | Deskripsi                                       |
| :------------- | :----------------------- | :---------------------------------------------- |
| **id**         | `string`                 | Identifikasi unik jadwal.                       |
| **judul**      | `string`                 | Nama jadwal (misal: Zakat Penghasilan Bulanan). |
| **jenis**      | `Jenis`                  | Kategori amal yang dijadwalkan.                 |
| **nominal**    | `number`                 | Estimasi nominal yang akan dibayarkan.          |
| **frekuensi**  | `"bulanan" \| "tahunan"` | Siklus pengulangan jadwal otomatis.             |
| **jatuhTempo** | `string`                 | Tanggal jatuh tempo berikutnya (`YYYY-MM-DD`).  |
| **lembaga**    | `string`                 | Target lembaga penyalur.                        |
| **aktif**      | `boolean`                | Status aktif/jeda pengingat.                    |

### 3. Acuan Harga Beras Provinsi (`ProvinceRiceReference`)

| Field                 | Tipe Data | Deskripsi                                                  |
| :-------------------- | :-------- | :--------------------------------------------------------- |
| **id**                | `string`  | Kode provinsi (`jabar`, `jakarta`, `jatim`, dll.).         |
| **provinsi**          | `string`  | Nama provinsi (38 provinsi + Rata-rata Nasional).          |
| **berasMediumPerKg**  | `number`  | Acuan harga beras medium per kg (IDR).                     |
| **berasPremiumPerKg** | `number`  | Acuan harga beras premium per kg (IDR).                    |
| **sumber**            | `string`  | Sumber acuan PIHPS BI & Panel Harga Bapanas (14 Des 2026). |

## Fitur Utama Aplikasi

1. **Splash Screen Cerdas**: Tampil saat awal masuk atau setelah pengguna tidak aktif selama **20 menit** (`SPLASH_INACTIVITY_MS`).
2. **Dashboard Ringkas**: Menampilkan total amal, filter periode (`Bulan ini`, `3 Bulan`, `6 Bulan`, `Tahun ini`, `Semua`), grafik bulanan interaktif, ringkasan per jenis amal, jadwal zakat terdekat, dan nisab live.
3. **Kalkulator Zakat (4 Kategori)**:
   - **Penghasilan**: Mendukung acuan SK BAZNAS 2026 (`Rp7.640.144/bln` / `Rp91.681.728/thn`) atau `85g` emas live.
   - **Maal & Perdagangan**: Harga emas realtime + cek status haul 1 tahun Hijriah.
   - **Fitrah**: Pilihan **38 provinsi** di Indonesia (medium, premium, atau manual).
   - Dilengkapi rincian langkah hitung, tombol **Simpan Tracker**, **Jadwalkan**, dan **Unduh Ringkasan PDF**.
4. **Tracker & Notifikasi Jatuh Tempo**: CRUD transaksi, pencarian, filter kategori/status, ekspor **CSV & PDF**, jadwal rutin otomatis, serta banner dan notifikasi browser saat hari pembayaran zakat tiba.
5. **Lembaga & Edukasi**: Direktori kanal resmi terverifikasi (BAZNAS, Dompet Dhuafa, Rumah Zakat, LAZISMU, NU Care-LAZISNU, BWI), materi ringkas ZISWAF, dan dalil Al-Qur'an.
6. **Tanya AI**: Chatbot edukasi zakat menggunakan OpenRouter (`deepseek/deepseek-v4.1-flash-1214`) dengan fallback referensi terkurasi lokal, rujukan sumber, dan fitur laporkan jawaban.

---

# Software Architecture

![Tech Stack](https://img.shields.io/badge/Tech-React%2019%20%7C%20TanStack%20Start%20%7C%20Tailwind%20v4%20%7C%20Vercel-purple)

- **Frontend**: **React 19**, **TypeScript**, **TanStack Start / Router**, **Tailwind CSS v4**, **Lucide Icons**, **Sonner**, dan **jsPDF**.
- **Server Routes (API)**:
  - `POST /api/chat` — Streaming SSE ke **OpenRouter** (`deepseek/deepseek-v4.1-flash-1214`) atau Lovable AI Gateway.
  - `GET /api/market-prices` — Mengambil spot `XAU/USD` (`api.gold-api.com`) & kurs `USD/IDR` (`open.er-api.com`) secara realtime.
- **Penyimpanan Lokal**: `localStorage` untuk catatan amal, jadwal pengingat, pilihan provinsi, dan status idle splash screen.
- **Deployment**: Dikonfigurasi menggunakan **Nitro Vercel Preset** (`vite.config.ts`).

---

# Visualization & Dashboard

![Dashboard](https://img.shields.io/badge/View-Live%20Prototype-success)

- **Preview Publik Awal**: https://zakat-wealth-and-wellbeing.lovable.app
- **Landasan Islam**: QS. At-Taubah: 60, QS. At-Taubah: 103, QS. Al-Baqarah: 43.

## Menjalankan Secara Lokal

```sh
npm install
# Salin .env.example menjadi .env.local lalu isi OPENROUTER_API_KEY
npm run dev
```

Buka http://localhost:8080/ di browser atau perangkat mobile pada jaringan yang sama.

---

_Dokumentasi ini disusun oleh Kelompok 7 sebagai bagian dari Project Akhir ICT dan Islam — Teknik Informatika UIN Sunan Gunung Djati Bandung (2026M / 1447H)._
