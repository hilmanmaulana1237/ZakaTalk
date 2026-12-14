import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Compass,
  Download,
  FlaskConical,
  Presentation,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { startGuidedTour } from "@/components/GuidedTour";
import { AnimatedRupiah, FadeUp, SmoothProgress } from "@/components/Motion";
import { findProvinceById, getProvinceRicePrice } from "@/lib/market";
import { downloadTrackerPdf, downloadZakatPdf } from "@/lib/pdf";
import { useMarketPrices } from "@/lib/useMarketPrices";
import {
  BAZNAS_2026_NISAB_BULANAN,
  advanceJadwalDate,
  nisabMaal,
  rupiah,
  rupiahCompact,
  todayIsoDate,
  zakatFitrah,
  zakatMaal,
  zakatPenghasilan,
  type Catatan,
  type JadwalZakat,
  type Jenis,
} from "@/lib/zakat";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Mode Presentasi UAS — ZakaTalk" },
      { name: "description", content: "Halaman khusus simulasi demo presentasi UAS Kelompok 7." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: DemoPresentasi,
});

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const DEMO_CATATAN_AWAL: Catatan[] = [
  {
    id: "d1",
    jenis: "Zakat",
    nominal: 250000,
    tanggal: "2026-01-25",
    lembaga: "BAZNAS RI",
    ket: "Zakat penghasilan Jan",
    status: "dibayar",
    sumber: "kalkulator",
  },
  {
    id: "d2",
    jenis: "Sedekah",
    nominal: 150000,
    tanggal: "2026-02-14",
    lembaga: "Masjid Al-Ikhlas",
    ket: "Jumat berkah",
    status: "dibayar",
    sumber: "manual",
  },
  {
    id: "d3",
    jenis: "Infak",
    nominal: 200000,
    tanggal: "2026-03-19",
    lembaga: "Dompet Dhuafa",
    ket: "Beasiswa yatim",
    status: "dibayar",
    sumber: "manual",
  },
  {
    id: "d4",
    jenis: "Zakat",
    nominal: 143000,
    tanggal: "2026-03-28",
    lembaga: "BAZNAS Jabar",
    ket: "Zakat fitrah (4 jiwa)",
    status: "dibayar",
    sumber: "kalkulator",
  },
  {
    id: "d5",
    jenis: "Zakat",
    nominal: 250000,
    tanggal: "2026-05-25",
    lembaga: "BAZNAS RI",
    ket: "Zakat penghasilan Mei",
    status: "dibayar",
    sumber: "kalkulator",
  },
  {
    id: "d6",
    jenis: "Wakaf",
    nominal: 1000000,
    tanggal: "2026-07-10",
    lembaga: "Badan Wakaf Indonesia",
    ket: "Wakaf sumur air bersih",
    status: "dibayar",
    sumber: "manual",
  },
  {
    id: "d7",
    jenis: "Zakat",
    nominal: 500000,
    tanggal: "2026-09-25",
    lembaga: "LAZISMU",
    ket: "Zakat penghasilan & bonus",
    status: "dibayar",
    sumber: "kalkulator",
  },
  {
    id: "d8",
    jenis: "Infak",
    nominal: 300000,
    tanggal: "2026-11-15",
    lembaga: "Rumah Zakat",
    ket: "Ketahanan pangan",
    status: "dibayar",
    sumber: "manual",
  },
];

const DEMO_JADWAL_AWAL: JadwalZakat[] = [
  {
    id: "dj1",
    judul: "Zakat Penghasilan Bulanan",
    jenis: "Zakat",
    nominal: 250000,
    frekuensi: "bulanan",
    jatuhTempo: todayIsoDate(),
    lembaga: "BAZNAS RI",
    aktif: true,
  },
  {
    id: "dj2",
    judul: "Zakat Maal Tahunan (Haul)",
    jenis: "Zakat",
    nominal: 6250000,
    frekuensi: "tahunan",
    jatuhTempo: "2027-03-10",
    lembaga: "Dompet Dhuafa",
    aktif: true,
  },
];

const JENIS_STYLE: Record<Jenis, { dot: string; bar: string; badge: string }> = {
  Zakat: { dot: "bg-primary", bar: "bg-primary", badge: "bg-primary/10 text-primary" },
  Infak: {
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    badge: "bg-emerald-500/10 text-emerald-700",
  },
  Sedekah: { dot: "bg-amber-500", bar: "bg-amber-500", badge: "bg-amber-500/15 text-amber-800" },
  Wakaf: { dot: "bg-teal-600", bar: "bg-teal-600", badge: "bg-teal-600/10 text-teal-800" },
};

function DemoPresentasi() {
  const navigate = useNavigate();
  const { prices } = useMarketPrices();

  // State terisolasi di memori /demo — tidak mengubah localStorage pengguna real
  const [catatan, setCatatan] = useState<Catatan[]>(DEMO_CATATAN_AWAL);
  const [jadwal, setJadwal] = useState<JadwalZakat[]>(DEMO_JADWAL_AWAL);
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [preset, setPreset] = useState<"penghasilan" | "maal" | "fitrah">("penghasilan");

  const perBulan = useMemo(() => {
    const arr = Array(12).fill(0) as number[];
    catatan.forEach((d) => {
      const m = Number(d.tanggal.slice(5, 7)) - 1;
      if (m >= 0 && m < 12) arr[m]! += d.nominal;
    });
    return arr;
  }, [catatan]);

  const total = useMemo(() => catatan.reduce((acc, c) => acc + c.nominal, 0), [catatan]);
  const max = Math.max(...perBulan, 1);

  const perJenis = useMemo(
    () =>
      (["Zakat", "Infak", "Sedekah", "Wakaf"] as Jenis[]).map((j) => {
        const n = catatan.filter((d) => d.jenis === j).reduce((a, b) => a + b.nominal, 0);
        const pct = total > 0 ? Math.round((n / total) * 100) : 0;
        return { j, n, pct };
      }),
    [catatan, total],
  );

  const simBayarJadwal = (item: JadwalZakat) => {
    const today = todayIsoDate();
    setCatatan((prev) => [
      {
        id: crypto.randomUUID(),
        jenis: item.jenis,
        nominal: item.nominal,
        tanggal: today,
        lembaga: item.lembaga,
        ket: `${item.judul} (simulasi demo)`,
        status: "dibayar",
        sumber: "jadwal",
      },
      ...prev,
    ]);
    setJadwal((prev) =>
      prev.map((j) =>
        j.id === item.id
          ? {
              ...j,
              jatuhTempo: advanceJadwalDate(j.jatuhTempo, j.frekuensi),
              terakhirDibayar: today,
            }
          : j,
      ),
    );
    toast.success(`Simulasi lunas: ${item.judul} ditambahkan ke grafik demo!`);
  };

  const resetDemo = () => {
    setCatatan(DEMO_CATATAN_AWAL);
    setJadwal(DEMO_JADWAL_AWAL);
    toast.info("Data simulasi demo di-reset.");
  };

  const jabar = findProvinceById("jabar");
  const hargaBerasJabar = getProvinceRicePrice(jabar, "medium");
  const simPenghasilan = zakatPenghasilan(
    10_000_000,
    0,
    prices.emasPerGram,
    "baznas-2026",
    "bulanan",
  );
  const simMaal = zakatMaal(150_000_000, 50_000_000, 50_000_000, 0, prices.emasPerGram, true);
  const simFitrah = zakatFitrah(4, hargaBerasJabar);

  return (
    <div className="pb-6">
      <PageHeader
        title="Mode Presentasi UAS"
        sub="Lingkungan simulasi terisi data contoh — cache pengguna real tetap kosong & aman"
        badge="Demo Dosen · Kelompok 7"
      />

      <div className="space-y-4 p-4">
        {/* Banner Isolasi Data */}
        <FadeUp index={0}>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/60 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <FlaskConical className="h-4 w-4 text-amber-700" />
              Data Simulasi (tidak menyentuh cache real)
            </span>
            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/70 bg-white px-2.5 py-1 text-[11px] font-bold hover:bg-amber-100"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </FadeUp>

        {/* Hero KPI & Grafik Demo */}
        <FadeUp index={1}>
          <section className="surface-card rounded-3xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                  Simulasi Dashboard 2026
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-foreground">
                  <AnimatedRupiah value={total} />
                </p>
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-primary">
                {hoveredMonth !== null
                  ? `${BULAN[hoveredMonth]}: ${rupiah(perBulan[hoveredMonth] ?? 0)}`
                  : `${catatan.length} transaksi`}
              </span>
            </div>

            <div className="mt-4 flex h-32 items-end gap-1.5">
              {perBulan.map((v, i) => {
                const pct = Math.max(v ? 10 : 4, Math.round((v / max) * 100));
                const isActive = hoveredMonth === i;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setHoveredMonth(isActive ? null : i)}
                    onMouseEnter={() => setHoveredMonth(i)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                  >
                    <div className="flex h-24 w-full items-end">
                      <div
                        className={`animate-bar-grow w-full rounded-t-md transition-all ${
                          isActive ? "bg-accent" : v > 0 ? "bg-primary" : "bg-primary/15"
                        }`}
                        style={{ height: `${pct}%`, "--bar-index": i } as CSSProperties}
                      />
                    </div>
                    <span className="text-[9px] font-semibold text-muted-foreground">
                      {BULAN[i]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t pt-3">
              {perJenis.map(({ j, n, pct }) => (
                <div key={j} className="rounded-xl bg-background/70 p-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <span className={`h-2 w-2 rounded-full ${JENIS_STYLE[j].dot}`} />
                      {j}
                    </span>
                    <span className="font-bold text-primary">{pct}%</span>
                  </div>
                  <p className="mt-1 text-xs font-bold">{rupiah(n)}</p>
                  <div className="mt-1.5">
                    <SmoothProgress
                      percent={pct}
                      barClassName={JENIS_STYLE[j].bar}
                      trackClassName="h-1"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </FadeUp>

        {/* Simulasi Kalkulator Cepat + PDF */}
        <FadeUp index={2}>
          <section className="surface-card space-y-3 rounded-3xl p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-display text-lg font-bold">
                <TrendingUp className="h-4 w-4 text-primary" />
                Demo Kalkulator &amp; PDF
              </h2>
              <span className="text-[11px] font-semibold text-primary">
                Emas: {rupiahCompact(prices.emasPerGram)}/g
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1">
              {(
                [
                  { id: "penghasilan", label: "Penghasilan" },
                  { id: "maal", label: "Maal" },
                  { id: "fitrah", label: "Fitrah Jabar" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPreset(t.id)}
                  className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                    preset === t.id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {preset === "penghasilan" && (
              <div className="rounded-2xl bg-hero p-4 text-primary-foreground">
                <p className="text-xs opacity-80">
                  Gaji Rp10.000.000/bln · Nisab BAZNAS {rupiah(BAZNAS_2026_NISAB_BULANAN)}
                </p>
                <p className="mt-1 font-display text-2xl font-bold">
                  {rupiah(simPenghasilan.zakat)}/bln
                </p>
                <button
                  type="button"
                  onClick={() =>
                    downloadZakatPdf({
                      kategori: "Zakat Penghasilan (Demo)",
                      statusText: "Wajib zakat (2,5%)",
                      isWajib: true,
                      zakatNominal: simPenghasilan.zakat,
                      ruleVersion: "v2026.1",
                      sourceName: "BAZNAS RI (2026)",
                      rows: [
                        { label: "Gaji Bulanan", value: rupiah(10_000_000) },
                        { label: "Nisab BAZNAS 2026", value: rupiah(BAZNAS_2026_NISAB_BULANAN) },
                      ],
                      steps: [
                        "Gaji Rp10.000.000 >= Nisab Rp7.640.144",
                        "Zakat = 2,5% x Rp10.000.000 = Rp250.000",
                      ],
                      fileName: "demo-zakat-penghasilan.pdf",
                    })
                  }
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-bold text-accent-foreground"
                >
                  <Download className="h-3.5 w-3.5" />
                  Unduh Contoh PDF
                </button>
              </div>
            )}

            {preset === "maal" && (
              <div className="rounded-2xl bg-hero p-4 text-primary-foreground">
                <p className="text-xs opacity-80">
                  Harta Rp250jt · Nisab 85g emas live ({rupiah(nisabMaal(prices.emasPerGram))})
                </p>
                <p className="mt-1 font-display text-2xl font-bold">{rupiah(simMaal.zakat)}</p>
              </div>
            )}

            {preset === "fitrah" && (
              <div className="rounded-2xl bg-hero p-4 text-primary-foreground">
                <p className="text-xs opacity-80">
                  4 Jiwa × 2,5 kg · Jawa Barat ({rupiah(hargaBerasJabar)}/kg)
                </p>
                <p className="mt-1 font-display text-2xl font-bold">{rupiah(simFitrah.zakat)}</p>
              </div>
            )}
          </section>
        </FadeUp>

        {/* Simulasi Notifikasi & Laporan PDF Tracker */}
        <FadeUp index={3}>
          <section className="surface-card space-y-3 rounded-3xl p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-display text-lg font-bold">
                <BellRing className="h-4 w-4 text-primary" />
                Demo Pengingat &amp; Laporan
              </h2>
              <button
                type="button"
                onClick={async () => {
                  await downloadTrackerPdf(catatan, "Simulasi Presentasi UAS", total);
                  toast.success("Contoh laporan PDF diunduh!");
                }}
                className="inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold hover:bg-secondary"
              >
                <Download className="h-3.5 w-3.5 text-primary" />
                PDF Laporan
              </button>
            </div>

            {jadwal.map((j) => (
              <div key={j.id} className="rounded-2xl border bg-amber-50/70 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-foreground">{j.judul}</p>
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {j.jatuhTempo === todayIsoDate() ? "Hari ini!" : j.jatuhTempo}
                  </span>
                </div>
                <p className="mt-0.5 text-muted-foreground">
                  {rupiah(j.nominal)} · {j.lembaga}
                </p>
                <button
                  type="button"
                  onClick={() => simBayarJadwal(j)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Simulasi Catat Lunas
                </button>
              </div>
            ))}
          </section>
        </FadeUp>

        {/* Pintasan Presentasi ke Fitur Live */}
        <FadeUp index={4}>
          <section className="surface-card space-y-2.5 rounded-3xl p-4">
            <h2 className="flex items-center gap-1.5 font-display text-base font-bold">
              <Presentation className="h-4 w-4 text-primary" />
              Pintasan Demo Fitur Utama
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  window.location.href = "/?splash=1";
                }}
                className="flex items-center justify-between rounded-xl border bg-background px-3 py-2.5 hover:bg-secondary"
              >
                <span>Lihat Splash</span>
                <Sparkles className="h-3.5 w-3.5 text-primary" />
              </button>
              <button
                type="button"
                onClick={() => startGuidedTour()}
                className="flex items-center justify-between rounded-xl border bg-background px-3 py-2.5 hover:bg-secondary"
              >
                <span>Tur Pengguna Baru</span>
                <Compass className="h-3.5 w-3.5 text-primary" />
              </button>
              <button
                type="button"
                onClick={() => navigate({ to: "/chat" })}
                className="flex items-center justify-between rounded-xl border bg-background px-3 py-2.5 hover:bg-secondary"
              >
                <span>Demo Tanya AI</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
              </button>
              <Link
                to="/"
                className="flex items-center justify-between rounded-xl bg-primary px-3 py-2.5 text-primary-foreground"
              >
                <span>App Real (Kosong)</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </FadeUp>
      </div>
    </div>
  );
}
