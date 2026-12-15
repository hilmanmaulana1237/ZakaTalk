<div align="center">

<img src="assets/banner.jpg" alt="ZakaTalk — Aplikasi Zakat, Wealth & Wellbeing" width="100%" />

<br />

<a href="https://zakatalk.web.id">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=3000&pause=1000&color=FACC15&center=true&vCenter=true&width=760&height=50&lines=ZakaTalk%3A+Aplikasi+Zakat%2C+Wealth+%26+Wellbeing;Kalkulator+BAZNAS+2026+%7C+Emas+Live+%26+38+Provinsi;Tracker+Amal%2C+Jadwal+Rutin+%26+Laporan+PDF;Asisten+Edukasi+Zakat+DeepSeek+V4.1+Flash" alt="Typing SVG" />
</a>

<br /><br />

![Release](https://img.shields.io/badge/Release-v1.9-FACC15?style=for-the-badge&logo=github&logoColor=black)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TanStack](https://img.shields.io/badge/TanStack_Start-0F5A46?style=for-the-badge&logo=reactrouter&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/Full_PWA-18795E?style=for-the-badge&logo=pwa&logoColor=white)
![OpenRouter](https://img.shields.io/badge/OpenRouter_DeepSeek-6366F1?style=for-the-badge&logo=openai&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

<br />

[**Our Team**](#our-team) &nbsp;•&nbsp;
[**Business Understanding**](#business-understanding) &nbsp;•&nbsp;
[**Data & Fitur**](#data-understanding) &nbsp;•&nbsp;
[**Arsitektur**](#software-architecture) &nbsp;•&nbsp;
[**Preview Aplikasi**](#preview-aplikasi-full-pwa) &nbsp;•&nbsp;
[**Cara Menjalankan**](#menjalankan-secara-lokal)

<br />

<a href="https://zakatalk.web.id">
  <img src="https://img.shields.io/badge/Live_Website-zakatalk.web.id_(v1.9)-0f5a46?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live Website ZakaTalk" />
</a>

</div>

<br />

# Our Team

![Teams](https://img.shields.io/badge/Our%20Team-Kelompok%207-blue)

<div align="center">

<table>
  <tr>
    <td align="center" width="185">
      <img src="assets/faraby.png" width="128" alt="Muhammad Faraby Thahrurrasyid" />
      <br /><br />
      <b>Muhammad Faraby T.</b>
      <br /><br />
      <img src="https://img.shields.io/badge/NIM-1237050142-0f5a46" alt="1237050142" />
    </td>
    <td align="center" width="185">
      <img src="assets/nabila.png" width="128" alt="Nabila Aulia" />
      <br /><br />
      <b>Nabila Aulia</b>
      <br /><br />
      <img src="https://img.shields.io/badge/NIM-1237050002-0f5a46" alt="1237050002" />
    </td>
    <td align="center" width="185">
      <img src="assets/hilman.png" width="128" alt="Hilman Maulana" />
      <br /><br />
      <b>Hilman Maulana</b>
      <br /><br />
      <img src="https://img.shields.io/badge/NIM-1237050020-0f5a46" alt="1237050020" />
    </td>
    <td align="center" width="185">
      <img src="assets/naisila.png" width="128" alt="Naisila Zia Ulhaq" />
      <br /><br />
      <b>Naisila Zia Ulhaq</b>
      <br /><br />
      <img src="https://img.shields.io/badge/NIM-1237050035-0f5a46" alt="1237050035" />
    </td>
  </tr>
</table>

<br />

[Teknik Informatika](http://if.uinsgd.ac.id/) · [UIN Sunan Gunung Djati Bandung](https://uinsgd.ac.id/)

<br />

### Dosen Pengampu

<a href="https://scholar.google.com/citations?user=6hTCGRUAAAAJ&hl=id">
  <img src="assets/eva-nurlatifah.png" width="128" alt="Eva Nurlatifah, S.T., M.Sc." />
</a>

<br />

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

![Dashboard](https://img.shields.io/badge/Release-v1.9-FACC15)
![Live](https://img.shields.io/badge/Live-zakatalk.web.id-success)

- **Website Resmi (v1.9)**: https://zakatalk.web.id
- **Mode Presentasi / Demo**: https://zakatalk.web.id/demo
- **Prototipe Awal**: https://zakat-wealth-and-wellbeing.lovable.app
- **Landasan Islam**: QS. At-Taubah: 60, QS. At-Taubah: 103, QS. Al-Baqarah: 43.

## Preview Aplikasi (Full PWA)

<div align="center">

<table>
  <tr>
    <td align="center" width="164">
      <img src="assets/preview-beranda.jpg" width="152" alt="Dashboard ZakaTalk" />
      <br /><br />
      <sub><b>Beranda</b></sub>
    </td>
    <td align="center" width="164">
      <img src="assets/preview-kalkulator.jpg" width="152" alt="Kalkulator Zakat" />
      <br /><br />
      <sub><b>Kalkulator</b></sub>
    </td>
    <td align="center" width="164">
      <img src="assets/preview-tracker.jpg" width="152" alt="Tracker & Pengingat" />
      <br /><br />
      <sub><b>Tracker</b></sub>
    </td>
    <td align="center" width="164">
      <img src="assets/preview-lembaga.jpg" width="152" alt="Lembaga & Edukasi" />
      <br /><br />
      <sub><b>Lembaga</b></sub>
    </td>
    <td align="center" width="164">
      <img src="assets/preview-chat.jpg" width="152" alt="Tanya AI ZakaTalk" />
      <br /><br />
      <sub><b>Tanya AI</b></sub>
    </td>
  </tr>
</table>

</div>

## Menjalankan Secara Lokal

```sh
npm install
# Salin .env.example menjadi .env.local lalu isi OPENROUTER_API_KEY
npm run dev
```

Buka http://localhost:8080/ di browser atau perangkat mobile pada jaringan yang sama.

---

_Dokumentasi ini disusun oleh Kelompok 7 sebagai bagian dari Project Akhir ICT dan Islam — Teknik Informatika UIN Sunan Gunung Djati Bandung (2026M / 1447H)._
