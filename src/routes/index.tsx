import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  Building2,
  Calculator,
  Compass,
  MessageCircle,
  NotebookPen,
  Plus,
  Sparkles,
} from "lucide-react";
import { format, subMonths } from "date-fns";
import { AnimatedRupiah, FadeUp, SmoothProgress } from "@/components/Motion";
import { startGuidedTour } from "@/components/GuidedTour";
import { useCatatan } from "@/lib/useCatatan";
import { useJadwal } from "@/lib/useJadwal";
import { useMarketPrices } from "@/lib/useMarketPrices";
import {
  BAZNAS_2026_NISAB_BULANAN,
  getDueStatus,
  nisabMaal,
  rupiah,
  rupiahCompact,
  todayIsoDate,
  type Jenis,
} from "@/lib/zakat";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZakaTalk — Aplikasi Zakat, Wealth & Wellbeing" },
      {
        name: "description",
        content:
          "ZakaTalk membantu hitung zakat (Penghasilan, Maal, Perdagangan, Fitrah), catat tracker amal, jadwalkan pengingat, dan tanya AI zakat berbasis BAZNAS 2026.",
      },
      { property: "og:title", content: "ZakaTalk — Aplikasi Zakat, Wealth & Wellbeing" },
      {
        property: "og:description",
        content: "Kalkulator zakat BAZNAS 2026, tracker amal, dan asisten edukasi AI.",
      },
      { property: "og:url", content: "https://zakatalk.web.id/" },
      { property: "og:image", content: "https://zakatalk.web.id/icons/icon-512.png" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://zakatalk.web.id/icons/icon-512.png" },
    ],
    links: [{ rel: "canonical", href: "https://zakatalk.web.id/" }],
  }),
  component: Index,
});

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const PERIODE_OPTIONS = [
  { id: "bulan-ini", label: "Bulan ini" },
  { id: "3-bulan", label: "3 Bulan" },
  { id: "6-bulan", label: "6 Bulan" },
  { id: "tahun-ini", label: "Tahun ini" },
  { id: "semua", label: "Semua" },
] as const;

type PeriodeFilter = (typeof PERIODE_OPTIONS)[number]["id"];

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

function Index() {
  const [data] = useCatatan();
  const [jadwal] = useJadwal();
  const { prices } = useMarketPrices();
  const [periode, setPeriode] = useState<PeriodeFilter>("tahun-ini");
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  const now = useMemo(() => new Date(), []);
  const tahun = now.getFullYear();
  const bulanIniPrefix = `${tahun}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      if (periode === "semua") return true;
      if (periode === "tahun-ini") return item.tanggal.startsWith(String(tahun));
      if (periode === "bulan-ini") return item.tanggal.startsWith(bulanIniPrefix);
      const months = periode === "3-bulan" ? 3 : 6;
      const cutoff = format(subMonths(now, months - 1), "yyyy-MM-01");
      return item.tanggal >= cutoff;
    });
  }, [data, periode, tahun, bulanIniPrefix, now]);

  const perBulan = useMemo(() => {
    const arr = Array(12).fill(0) as number[];
    const source = periode === "semua" ? data : filteredData;
    source.forEach((d) => {
      if (periode === "semua" || d.tanggal.startsWith(String(tahun))) {
        const m = Number(d.tanggal.slice(5, 7)) - 1;
        if (m >= 0 && m < 12) arr[m]! += d.nominal;
      }
    });
    return arr;
  }, [data, filteredData, periode, tahun]);

  const total = useMemo(
    () => filteredData.reduce((acc, item) => acc + item.nominal, 0),
    [filteredData],
  );
  const max = Math.max(...perBulan, 1);

  const perJenis = useMemo(
    () =>
      (["Zakat", "Infak", "Sedekah", "Wakaf"] as Jenis[]).map((j) => {
        const n = filteredData.filter((d) => d.jenis === j).reduce((a, b) => a + b.nominal, 0);
        const pct = total > 0 ? Math.round((n / total) * 100) : 0;
        return { j, n, pct };
      }),
    [filteredData, total],
  );

  const transaksiTerbaru = useMemo(
    () => [...filteredData].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 4),
    [filteredData],
  );

  const jadwalTerdekat = useMemo(() => {
    const today = todayIsoDate();
    return jadwal
      .filter((j) => j.aktif)
      .map((j) => ({ item: j, ...getDueStatus(j.jatuhTempo, today) }))
      .sort((a, b) => a.diffDays - b.diffDays)
      .slice(0, 2);
  }, [jadwal]);

  return (
    <div className="pb-6">
      {/* Hero Header */}
      <header className="relative overflow-hidden rounded-b-[1.75rem] bg-hero px-5 pb-9 pt-6 text-primary-foreground shadow-soft">
        <div aria-hidden="true" className="pattern absolute inset-0 opacity-40" />
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-accent/25 blur-3xl"
        />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-primary-foreground/80">Assalamu&apos;alaikum</p>
              <h1 className="mt-0.5 font-display text-3xl font-bold tracking-tight">ZakaTalk</h1>
            </div>
            <button
              type="button"
              onClick={startGuidedTour}
              title="Ulangi panduan aplikasi"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-2 text-xs font-semibold text-primary-foreground backdrop-blur-sm transition hover:bg-primary-foreground/20"
            >
              <Compass className="h-4 w-4 text-accent" />
              Panduan
            </button>
          </div>

          <div className="mt-5 rounded-3xl border border-primary-foreground/15 bg-primary-foreground/10 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 text-xs text-primary-foreground/80">
              <span>Total amal ({PERIODE_OPTIONS.find((p) => p.id === periode)?.label})</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-foreground/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                <Sparkles className="h-3 w-3 text-accent" />
                {filteredData.length} catatan
              </span>
            </div>

            <p className="mt-1.5 font-display text-[1.9rem] font-bold leading-tight tracking-tight">
              <AnimatedRupiah value={total} />
            </p>

            <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-primary-foreground/15 pt-3 text-[11px] text-primary-foreground/80">
              <div className="min-w-0">
                <span className="block truncate opacity-80">
                  Batas Zakat Harta ({prices.sourceMode === "realtime" ? "Live" : "85g"})
                </span>
                <span className="font-semibold text-primary-foreground">
                  {rupiahCompact(nisabMaal(prices.emasPerGram))}
                </span>
              </div>
              <div className="min-w-0 text-right">
                <span className="block truncate opacity-80">Batas Zakat Gaji 2026</span>
                <span className="font-semibold text-primary-foreground">
                  {rupiahCompact(BAZNAS_2026_NISAB_BULANAN)}/bln
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Quick Actions */}
      <div className="relative -mt-4 grid grid-cols-2 gap-2.5 px-4">
        <Link
          to="/kalkulator"
          className="surface-card interactive-card group flex flex-col justify-between rounded-2xl p-3.5 sm:p-4"
        >
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-secondary text-primary transition-transform duration-300 group-hover:scale-110">
              <Calculator className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div className="mt-2.5">
            <p className="text-sm font-bold leading-tight">Hitung Zakat</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">7 jenis BAZNAS</p>
          </div>
        </Link>

        <Link
          to="/tracker"
          className="surface-card interactive-card group flex flex-col justify-between rounded-2xl p-3.5 sm:p-4"
        >
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-secondary text-primary transition-transform duration-300 group-hover:scale-110">
              <NotebookPen className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div className="mt-2.5">
            <p className="text-sm font-bold leading-tight">Tracker</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Catatan &amp; pengingat</p>
          </div>
        </Link>

        <Link
          to="/chat"
          className="interactive-card group flex flex-col justify-between rounded-2xl border border-accent/60 bg-accent p-3.5 text-accent-foreground shadow-soft sm:p-4"
        >
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-card/55 transition-transform duration-300 group-hover:scale-110">
              <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div className="mt-2.5">
            <p className="text-sm font-bold leading-tight">Tanya AI</p>
            <p className="mt-0.5 text-[11px] opacity-80">Edukasi zakat</p>
          </div>
        </Link>

        <Link
          to="/lembaga"
          className="surface-card interactive-card group flex flex-col justify-between rounded-2xl p-3.5 sm:p-4"
        >
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-secondary text-primary transition-transform duration-300 group-hover:scale-110">
              <Building2 className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div className="mt-2.5">
            <p className="text-sm font-bold leading-tight">Lembaga</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Penyalur resmi</p>
          </div>
        </Link>
      </div>

      {/* Period Filter Chips */}
      <FadeUp index={1} className="mt-5 px-4">
        <div data-tour="home-filter" className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {PERIODE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPeriode(opt.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                periode === opt.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "surface-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </FadeUp>

      {/* Main PWA Stack */}
      <div className="mt-4 space-y-4 px-4">
        <div className="min-w-0 space-y-4">
          <FadeUp index={2}>
            <section className="surface-card rounded-3xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                    Ringkasan
                  </p>
                  <h2 className="mt-0.5 font-display text-lg font-bold sm:text-xl">
                    Grafik bulanan
                  </h2>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-secondary-foreground">
                  {hoveredMonth !== null
                    ? `${BULAN[hoveredMonth]}: ${rupiah(perBulan[hoveredMonth] ?? 0)}`
                    : `${tahun}`}
                </span>
              </div>

              {total > 0 ? (
                <div className="mt-5 flex h-32 items-end gap-1.5">
                  {perBulan.map((v, i) => {
                    const pct = Math.max(v ? 10 : 4, Math.round((v / max) * 100));
                    const isActive = hoveredMonth === i;
                    return (
                      <button
                        key={`${periode}-${i}`}
                        type="button"
                        onClick={() => setHoveredMonth(isActive ? null : i)}
                        onMouseEnter={() => setHoveredMonth(i)}
                        onMouseLeave={() => setHoveredMonth(null)}
                        aria-label={`${BULAN[i]}: ${rupiah(v)}`}
                        className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5 focus:outline-none"
                      >
                        <div className="flex h-24 w-full items-end">
                          <div
                            className={`animate-bar-grow w-full rounded-t-md transition-all duration-300 ${
                              isActive
                                ? "bg-accent shadow-sm"
                                : v > 0
                                  ? "bg-primary group-hover:bg-primary/85"
                                  : "bg-primary/15"
                            }`}
                            style={
                              {
                                height: `${pct}%`,
                                "--bar-index": i,
                              } as CSSProperties
                            }
                          />
                        </div>
                        <span
                          className={`text-[9px] font-semibold tracking-tighter ${
                            isActive ? "text-primary" : "text-muted-foreground"
                          }`}
                        >
                          {BULAN[i]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-dashed bg-background/60 p-4 text-center">
                  <p className="text-xs font-medium text-muted-foreground">
                    Belum ada transaksi pada periode ini.
                  </p>
                  <div className="mt-2.5 flex justify-center gap-2">
                    <Link
                      to="/kalkulator"
                      className="rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                    >
                      Hitung Zakat
                    </Link>
                    <Link
                      to="/tracker"
                      className="rounded-xl bg-secondary px-3 py-1.5 text-xs font-semibold text-primary"
                    >
                      Catat Amal
                    </Link>
                  </div>
                </div>
              )}
            </section>
          </FadeUp>

          <FadeUp index={3}>
            <section>
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold sm:text-xl">Per jenis amal</h2>
                <Link
                  to="/tracker"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Tracker
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {perJenis.map(({ j, n, pct }) => (
                  <div key={j} className="surface-card interactive-card rounded-2xl p-3.5 sm:p-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <span className={`h-2 w-2 rounded-full ${JENIS_STYLE[j].dot}`} />
                        {j}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${JENIS_STYLE[j].badge}`}
                      >
                        {pct}%
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold tracking-tight sm:text-base">
                      <AnimatedRupiah value={n} />
                    </p>
                    <div className="mt-2">
                      <SmoothProgress
                        percent={pct}
                        barClassName={JENIS_STYLE[j].bar}
                        trackClassName="h-1.5"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </FadeUp>
        </div>

        <div className="min-w-0 space-y-4">
          {jadwalTerdekat.length > 0 && (
            <FadeUp index={4}>
              <section className="surface-card rounded-3xl p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Jadwal zakat</h2>
                  <Link
                    to="/tracker"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Kelola
                  </Link>
                </div>
                <div className="space-y-2">
                  {jadwalTerdekat.map(({ item, status, diffDays }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border bg-background/70 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-foreground">{item.judul}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {rupiah(item.nominal)} · {item.lembaga}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          status === "terlewat"
                            ? "bg-destructive/15 text-destructive"
                            : status === "hari-ini"
                              ? "bg-amber-500/20 text-amber-800"
                              : "bg-primary/10 text-primary"
                        }`}
                      >
                        {status === "terlewat"
                          ? `Telat ${Math.abs(diffDays)}h`
                          : status === "hari-ini"
                            ? "Hari ini!"
                            : `${diffDays} hari lagi`}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </FadeUp>
          )}

          {/* Aktivitas Terbaru */}
          <FadeUp index={5}>
            <section className="surface-card rounded-3xl p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Terakhir dicatat</h2>
                <Link
                  to="/tracker"
                  className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Catat
                </Link>
              </div>

              {transaksiTerbaru.length > 0 ? (
                <ul className="space-y-2">
                  {transaksiTerbaru.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2.5 rounded-2xl border bg-background/60 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${JENIS_STYLE[item.jenis].badge}`}
                          >
                            {item.jenis}
                          </span>
                          <span className="truncate text-[11px] text-muted-foreground">
                            {item.lembaga || "Langsung"}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-muted-foreground">
                          {item.tanggal}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-foreground">
                        {rupiah(item.nominal)}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-2xl border border-dashed bg-background/50 p-4 text-center">
                  <p className="text-xs font-semibold">Belum ada catatan pada periode ini.</p>
                  <Link
                    to="/tracker"
                    className="mt-2 inline-block rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                  >
                    Tambah Catatan
                  </Link>
                </div>
              )}
            </section>
          </FadeUp>
        </div>
      </div>
    </div>
  );
}
