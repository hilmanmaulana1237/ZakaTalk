import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  BellPlus,
  BookmarkPlus,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  ExternalLink,
  Info,
  MapPin,
  RefreshCw,
  Scale,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { BayarBaznasDialog } from "@/components/BayarBaznasDialog";
import { AnimatedRupiah, FadeUp, SmoothProgress } from "@/components/Motion";
import {
  BERAS_UPDATED_DATE,
  PROVINSI_BERAS_LIST,
  findProvinceById,
  getProvinceRicePrice,
  loadSavedProvinceId,
  saveProvinceId,
  type RiceGrade,
} from "@/lib/market";
import { downloadZakatPdf } from "@/lib/pdf";
import { useCatatan } from "@/lib/useCatatan";
import { useJadwal } from "@/lib/useJadwal";
import { useMarketPrices } from "@/lib/useMarketPrices";
import {
  BAZNAS_2026_NISAB_BULANAN,
  BAZNAS_2026_NISAB_TAHUNAN,
  DEFAULT_EMAS,
  NISAB_EMAS_GRAM,
  ZAKAT_RULES,
  advanceJadwalDate,
  nisabMaal,
  rupiah,
  todayIsoDate,
  zakatEmas,
  zakatFitrah,
  zakatMaal,
  zakatPenghasilan,
  zakatPerdagangan,
  zakatPerusahaan,
  zakatSaham,
  type AcuanPenghasilan,
  type Hasil,
  type KategoriZakat,
} from "@/lib/zakat";

const TABS: KategoriZakat[] = [
  "Penghasilan",
  "Fitrah",
  "Mal",
  "Perusahaan",
  "Perdagangan",
  "Emas",
  "Saham",
];

export const Route = createFileRoute("/kalkulator")({
  validateSearch: (search: Record<string, unknown>): { tab?: KategoriZakat } => {
    const raw = typeof search["tab"] === "string" ? search["tab"] : undefined;
    if (raw && (TABS as string[]).includes(raw)) {
      return { tab: raw as KategoriZakat };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: "Kalkulator Zakat BAZNAS — ZakaTalk" },
      {
        name: "description",
        content:
          "Hitung zakat fitrah, mal, penghasilan, perusahaan, perdagangan, emas, dan saham mengacu BAZNAS RI.",
      },
      { property: "og:title", content: "Kalkulator Zakat BAZNAS — ZakaTalk" },
      {
        property: "og:description",
        content: "Kalkulator zakat resmi mengacu BAZNAS RI & harga pasar terkini.",
      },
      { property: "og:url", content: "https://zakatalk.web.id/kalkulator" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://zakatalk.web.id/kalkulator" }],
  }),
  component: Kalkulator,
});

function Field({
  label,
  hint,
  v,
  set,
  prefix = "Rp",
}: {
  label: string;
  hint?: string | undefined;
  v: number;
  set: (n: number) => void;
  prefix?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold text-foreground/85">
        <span>{label}</span>
        {hint && <span className="truncate font-normal text-muted-foreground">{hint}</span>}
      </span>
      <div className="relative mt-1.5">
        {prefix && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
            {prefix}
          </span>
        )}
        <input
          inputMode="numeric"
          value={v ? v.toLocaleString("id-ID") : ""}
          placeholder="0"
          onChange={(e) => set(Number(e.target.value.replace(/\D/g, "")) || 0)}
          className={`w-full min-w-0 rounded-xl border bg-background py-2.5 pr-3.5 text-base font-semibold outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10 ${
            prefix ? "pl-10" : "pl-3.5"
          }`}
        />
      </div>
    </label>
  );
}

function HasilCard({
  h,
  kategori,
  langkah,
  onBayar,
  onSaveTracker,
  onSchedule,
  onDownloadPdf,
  pdfBusy,
  children,
}: {
  h: Hasil;
  kategori: KategoriZakat;
  langkah: string[];
  onBayar: (nominal: number) => void;
  onSaveTracker: (nominal: number) => void;
  onSchedule: (nominal: number) => void;
  onDownloadPdf: () => void;
  pdfBusy: boolean;
  children?: ReactNode;
}) {
  const [showSteps, setShowSteps] = useState(false);
  const progressPct = h.nisab > 0 ? Math.min(100, Math.round((h.dasar / h.nisab) * 100)) : 0;
  const statusLabel =
    h.statusKode === "wajib"
      ? "Wajib zakat (2,5%)"
      : h.statusKode === "tunggu-haul"
        ? "Capai batas wajib, tunggu genap 1 tahun"
        : "Belum mencapai batas wajib";

  return (
    <div
      className={`rounded-3xl p-5 shadow-soft transition-all duration-300 ${
        h.wajib
          ? "bg-hero text-primary-foreground"
          : h.statusKode === "tunggu-haul"
            ? "border border-amber-400/70 bg-amber-50/90 text-foreground"
            : "border border-accent/60 bg-secondary text-foreground"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className={h.wajib ? "text-primary-foreground/80" : "text-muted-foreground"}>
          Harta dihitung: <b>{rupiah(h.dasar)}</b>
        </span>
        <span className={h.wajib ? "text-primary-foreground/80" : "text-muted-foreground"}>
          Batas wajib: <b>{rupiah(h.nisab)}</b>
        </span>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-[11px] font-semibold">
          <span>Progres batas wajib</span>
          <span>{progressPct}%</span>
        </div>
        <SmoothProgress
          percent={progressPct}
          trackClassName={h.wajib ? "bg-primary-foreground/20 h-2" : "bg-card h-2"}
          barClassName={
            h.wajib ? "bg-accent" : h.statusKode === "tunggu-haul" ? "bg-amber-500" : "bg-primary"
          }
        />
      </div>

      <div className="mt-4 flex items-center gap-2 text-sm font-semibold">
        {h.wajib ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
        ) : h.statusKode === "tunggu-haul" ? (
          <Clock className="h-4 w-4 shrink-0 text-amber-600" />
        ) : (
          <Info className="h-4 w-4 shrink-0 text-primary" />
        )}
        <span>{statusLabel}</span>
      </div>

      <p className="mt-1 font-display text-3xl font-bold tracking-tight">
        <AnimatedRupiah value={h.zakat} />
      </p>

      {children}

      <div
        className={`mt-4 rounded-2xl p-3 text-xs ${
          h.wajib
            ? "border border-primary-foreground/15 bg-primary-foreground/10 text-primary-foreground/90"
            : "border bg-card/85 text-foreground"
        }`}
      >
        <button
          type="button"
          onClick={() => setShowSteps((s) => !s)}
          className="flex w-full items-center justify-between font-semibold"
        >
          <span className="inline-flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5" />
            Rincian hitung ({kategori})
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${showSteps ? "rotate-180" : ""}`}
          />
        </button>
        {showSteps && (
          <ol className="mt-2 list-decimal space-y-1 pl-4 leading-relaxed opacity-90">
            {langkah.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        )}
      </div>

      <div className="mt-4 space-y-2">
        <button
          type="button"
          disabled={h.zakat <= 0}
          onClick={() => onBayar(Math.round(h.zakat))}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-bold shadow-sm transition active:scale-[0.98] disabled:opacity-45 ${
            h.wajib
              ? "bg-accent text-accent-foreground hover:bg-accent/90"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          <Wallet className="h-4 w-4" />
          Bayar via BAZNAS Resmi
          <ExternalLink className="h-3.5 w-3.5" />
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={h.zakat <= 0}
            onClick={() => onSaveTracker(Math.round(h.zakat))}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition active:scale-[0.98] disabled:opacity-45 ${
              h.wajib
                ? "border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
                : "bg-card text-foreground hover:bg-secondary"
            }`}
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Simpan Tracker
          </button>
          <button
            type="button"
            disabled={h.zakat <= 0}
            onClick={() => onSchedule(Math.round(h.zakat))}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition active:scale-[0.98] disabled:opacity-45 ${
              h.wajib
                ? "border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
                : "bg-card text-foreground hover:bg-secondary"
            }`}
          >
            <BellPlus className="h-3.5 w-3.5" />
            Jadwalkan
          </button>
        </div>
      </div>
      <button
        type="button"
        disabled={pdfBusy}
        onClick={onDownloadPdf}
        className={`mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition disabled:opacity-55 ${
          h.wajib
            ? "border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
            : "bg-card text-foreground hover:bg-secondary"
        }`}
      >
        <Download className="h-3.5 w-3.5" />
        {pdfBusy ? "Menyiapkan PDF…" : "Unduh Ringkasan PDF"}
      </button>
    </div>
  );
}

function Kalkulator() {
  const navigate = useNavigate();
  const { tab: searchTab } = Route.useSearch();
  const [, setData] = useCatatan();
  const [, setJadwal] = useJadwal();
  const { prices, isFetching, refresh } = useMarketPrices();

  const [tab, setTab] = useState<KategoriZakat>(searchTab ?? "Penghasilan");
  const [emas, setEmas] = useState(DEFAULT_EMAS);
  const [emasManual, setEmasManual] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [bayarModal, setBayarModal] = useState<{ nominal: number; label: string } | null>(null);

  const [acuanPenghasilan, setAcuanPenghasilan] = useState<AcuanPenghasilan>("baznas-2026");
  const [periodePenghasilan, setPeriodePenghasilan] = useState<"bulanan" | "tahunan">("bulanan");
  const [haulTerpenuhi, setHaulTerpenuhi] = useState(true);
  const [masukDes, setMasukDes] = useState(true);

  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);
  const [d, setD] = useState(0);

  const [jiwa, setJiwa] = useState(1);
  const [provId, setProvId] = useState("jabar");
  const [provFilter, setProvFilter] = useState("");
  const [riceGrade, setRiceGrade] = useState<RiceGrade>("medium");
  const [manualBeras, setManualBeras] = useState(14300);

  useEffect(() => {
    if (searchTab) {
      setTab(searchTab);
    }
  }, [searchTab]);

  useEffect(() => {
    setProvId(loadSavedProvinceId());
  }, []);

  useEffect(() => {
    if (!emasManual && prices.emasPerGram > 0) {
      setEmas(prices.emasPerGram);
    }
  }, [prices.emasPerGram, emasManual]);

  const selectedProv = useMemo(() => findProvinceById(provId), [provId]);

  const filteredProvs = useMemo(() => {
    const q = provFilter.trim().toLowerCase();
    if (!q) return PROVINSI_BERAS_LIST;
    return PROVINSI_BERAS_LIST.filter((item) => item.provinsi.toLowerCase().includes(q));
  }, [provFilter]);

  const effectiveBerasPerKg =
    riceGrade === "manual"
      ? manualBeras
      : getProvinceRicePrice(selectedProv, riceGrade === "premium" ? "premium" : "medium");

  const handleProvChange = (nextId: string) => {
    setProvId(nextId);
    saveProvinceId(nextId);
    if (riceGrade === "manual") setRiceGrade("medium");
  };

  const handleRefreshGold = async () => {
    try {
      const fresh = await refresh();
      setEmasManual(false);
      setEmas(fresh.emasPerGram);
      toast.success(`Harga emas: ${rupiah(fresh.emasPerGram)}/g`);
    } catch {
      toast.error("Gagal memperbarui harga.");
    }
  };

  const resetTab = (t: KategoriZakat) => {
    setTab(t);
    setA(0);
    setB(0);
    setC(0);
    setD(0);
    setHaulTerpenuhi(true);
    setMasukDes(true);
  };

  const rule = ZAKAT_RULES[tab];
  const hasilPenghasilan = zakatPenghasilan(a, b, emas, acuanPenghasilan, periodePenghasilan);
  const hasilMal = zakatMaal(a, b, c, d, emas, haulTerpenuhi);
  const hasilPerusahaan = zakatPerusahaan(a, d, emas, haulTerpenuhi);
  const hasilPerdagangan = zakatPerdagangan(a, b, c, d, emas, haulTerpenuhi);
  const hasilEmas = zakatEmas(a, emas, haulTerpenuhi);
  const hasilSaham = zakatSaham(a, b, c, emas, haulTerpenuhi, masukDes);
  const hasilFitrah = zakatFitrah(jiwa, effectiveBerasPerKg);

  const fetchedTimeLabel = prices.fetchedAt
    ? new Date(prices.fetchedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    : "";

  const saveToTracker = (
    nominal: number,
    label: string,
    status: "dibayar" | "direncanakan" = "direncanakan",
    lembaga = "Rencana Penyaluran",
  ) => {
    if (nominal <= 0) return;
    setData((prev) => [
      {
        id: crypto.randomUUID(),
        jenis: "Zakat",
        nominal,
        tanggal: todayIsoDate(),
        lembaga,
        ket: label,
        status,
        sumber: "kalkulator",
      },
      ...prev,
    ]);
    toast.success(
      status === "dibayar" ? "Pembayaran dicatat ke Tracker!" : "Disimpan ke Tracker!",
      {
        action: { label: "Buka", onClick: () => navigate({ to: "/tracker" }) },
      },
    );
  };

  const createScheduleFromCalc = (
    nominal: number,
    judul: string,
    frekuensi: "bulanan" | "tahunan",
  ) => {
    if (nominal <= 0) return;
    const nextDate = advanceJadwalDate(todayIsoDate(), frekuensi);
    setJadwal((prev) => [
      {
        id: crypto.randomUUID(),
        judul,
        jenis: "Zakat",
        nominal,
        frekuensi,
        jatuhTempo: nextDate,
        lembaga: "BAZNAS",
        aktif: true,
      },
      ...prev,
    ]);
    toast.success(`Pengingat ${frekuensi} dibuat (${nextDate}).`, {
      action: { label: "Lihat Jadwal", onClick: () => navigate({ to: "/tracker" }) },
    });
  };

  const handleExportPdf = async (
    kategori: string,
    statusText: string,
    isWajib: boolean,
    zakatNominal: number,
    rows: Array<{ label: string; value: string }>,
    steps: string[],
  ) => {
    setPdfBusy(true);
    try {
      await downloadZakatPdf({
        kategori,
        statusText,
        isWajib,
        zakatNominal,
        ruleVersion: rule.version,
        sourceName: rule.sourceName,
        rows,
        steps,
        fileName: `zakatalk-${tab.toLowerCase()}-${todayIsoDate()}.pdf`,
      });
      toast.success("Ringkasan PDF berhasil diunduh.");
    } catch {
      toast.error("Gagal membuat PDF.");
    } finally {
      setPdfBusy(false);
    }
  };

  const showGoldLivePanel =
    tab === "Mal" ||
    tab === "Perusahaan" ||
    tab === "Perdagangan" ||
    tab === "Emas" ||
    tab === "Saham" ||
    (tab === "Penghasilan" && acuanPenghasilan === "emas");

  return (
    <div className="pb-4">
      <PageHeader
        title="Kalkulator Zakat"
        sub="Mengacu BAZNAS RI: Fitrah, Mal, Penghasilan, Perusahaan, Perdagangan, Emas & Saham"
        badge={
          prices.sourceMode === "realtime"
            ? `Emas ${rupiah(prices.emasPerGram)}/g`
            : `${rule.version} · BAZNAS`
        }
      />

      <div className="space-y-4 p-4">
        <FadeUp index={0}>
          <div
            role="tablist"
            aria-label="Kategori zakat BAZNAS"
            className="flex flex-wrap gap-1.5 rounded-2xl bg-secondary p-1.5"
          >
            {TABS.map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={tab === t}
                onClick={() => resetTab(t)}
                className={`flex-1 basis-[22%] rounded-xl px-2 py-2 text-[11px] font-bold transition-all duration-200 ${
                  tab === t
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-secondary-foreground hover:bg-card/60"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </FadeUp>

        <FadeUp index={1} className="space-y-4">
          <div className="surface-card rounded-3xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                <BookOpenCheck className="h-3.5 w-3.5" />
                Zakat {rule.category} · {rule.version}
              </span>
              <a
                href={rule.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
              >
                {rule.sourceName}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{rule.note}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                to="/edukasi/$slug"
                params={{ slug: rule.slug }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary transition hover:bg-primary/15"
              >
                <BookOpen className="h-3.5 w-3.5" />
                {tab === "Mal" ? "Tentang Zakat Mal" : `Apa itu Zakat ${tab}?`}
              </Link>
              {tab !== "Mal" && (
                <Link
                  to="/edukasi/$slug"
                  params={{ slug: "mal" }}
                  className="inline-flex items-center gap-1 rounded-xl border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                >
                  Tentang Zakat Mal
                </Link>
              )}
            </div>
          </div>

          <div
            key={tab}
            data-tour="calc-form"
            className="animate-page-enter surface-card space-y-4 rounded-3xl p-4"
          >
            {tab === "Penghasilan" && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <p className="mb-1 text-xs font-semibold text-foreground/85">Acuan Nisab</p>
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
                    <button
                      type="button"
                      onClick={() => setAcuanPenghasilan("baznas-2026")}
                      className={`rounded-lg py-2 text-[10.5px] font-bold transition ${
                        acuanPenghasilan === "baznas-2026"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground"
                      }`}
                    >
                      BAZNAS
                    </button>
                    <button
                      type="button"
                      onClick={() => setAcuanPenghasilan("emas")}
                      className={`rounded-lg py-2 text-[10.5px] font-bold transition ${
                        acuanPenghasilan === "emas"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground"
                      }`}
                    >
                      85g Emas
                    </button>
                  </div>
                </div>

                <div>
                  <p className="mb-1 text-xs font-semibold text-foreground/85">Periode</p>
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
                    <button
                      type="button"
                      onClick={() => setPeriodePenghasilan("bulanan")}
                      className={`rounded-lg py-2 text-[10.5px] font-bold transition ${
                        periodePenghasilan === "bulanan"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground"
                      }`}
                    >
                      Bulanan
                    </button>
                    <button
                      type="button"
                      onClick={() => setPeriodePenghasilan("tahunan")}
                      className={`rounded-lg py-2 text-[10.5px] font-bold transition ${
                        periodePenghasilan === "tahunan"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground"
                      }`}
                    >
                      Tahunan
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showGoldLivePanel && (
              <div className="space-y-3 rounded-2xl border border-primary/20 bg-secondary/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      emasManual
                        ? "bg-amber-500/15 text-amber-800"
                        : prices.sourceMode === "realtime"
                          ? "bg-emerald-500/15 text-emerald-700"
                          : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    <TrendingUp className="h-3 w-3" />
                    {emasManual
                      ? "Manual"
                      : prices.sourceMode === "realtime"
                        ? `Realtime ${fetchedTimeLabel ? `· ${fetchedTimeLabel}` : ""}`
                        : "Acuan Lokal"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {emasManual && (
                      <button
                        type="button"
                        onClick={() => {
                          setEmasManual(false);
                          setEmas(prices.emasPerGram);
                        }}
                        className="rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary"
                      >
                        Pakai Live
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isFetching}
                      onClick={handleRefreshGold}
                      className="inline-flex items-center gap-1 rounded-lg border bg-card px-2.5 py-1 text-[11px] font-semibold"
                    >
                      <RefreshCw className={`h-3 w-3 ${isFetching ? "animate-spin" : ""}`} />
                      Perbarui
                    </button>
                  </div>
                </div>

                <Field
                  label="Harga emas / gram"
                  hint={
                    prices.xauUsd && prices.usdIdr
                      ? `$${prices.xauUsd.toFixed(0)}/oz · ${Math.round(prices.usdIdr).toLocaleString("id-ID")}`
                      : undefined
                  }
                  v={emas}
                  set={(val) => {
                    setEmasManual(true);
                    setEmas(val);
                  }}
                />

                <p className="text-xs text-muted-foreground">
                  Batas wajib ({NISAB_EMAS_GRAM}g emas) ={" "}
                  <b className="text-foreground">{rupiah(nisabMaal(emas))}</b>
                </p>
              </div>
            )}

            {tab === "Penghasilan" && (
              <>
                <Field label={`Gaji pokok (${periodePenghasilan})`} v={a} set={setA} />
                <Field label={`Pendapatan lain (${periodePenghasilan})`} v={b} set={setB} />
              </>
            )}

            {tab === "Mal" && (
              <>
                <Field label="Tabungan & deposito" v={a} set={setA} />
                <Field label="Emas / perak simpanan" v={b} set={setB} />
                <Field label="Investasi & piutang bisa ditagih" v={c} set={setC} />
                <Field label="Utang yang segera dibayar" v={d} set={setD} />
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border bg-secondary/60 p-3 text-xs">
                  <span className="font-semibold text-foreground">
                    Sudah dimiliki minimal 1 tahun?
                  </span>
                  <input
                    type="checkbox"
                    checked={haulTerpenuhi}
                    onChange={(e) => setHaulTerpenuhi(e.target.checked)}
                    className="h-5 w-5 accent-primary"
                  />
                </label>
              </>
            )}

            {tab === "Perusahaan" && (
              <>
                <Field label="Harta lancar usaha" hint="Uang kas, piutang, stok" v={a} set={setA} />
                <Field label="Utang usaha jatuh tempo (≤ 1 tahun)" v={d} set={setD} />
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border bg-secondary/60 p-3 text-xs">
                  <span className="font-semibold text-foreground">
                    Usaha sudah berjalan minimal 1 tahun?
                  </span>
                  <input
                    type="checkbox"
                    checked={haulTerpenuhi}
                    onChange={(e) => setHaulTerpenuhi(e.target.checked)}
                    className="h-5 w-5 accent-primary"
                  />
                </label>
              </>
            )}

            {tab === "Perdagangan" && (
              <>
                <Field label="Uang kas & nilai stok barang" v={a} set={setA} />
                <Field label="Keuntungan usaha" v={b} set={setB} />
                <Field label="Piutang dagang yang lancar" v={c} set={setC} />
                <Field label="Utang usaha jatuh tempo" v={d} set={setD} />
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border bg-secondary/60 p-3 text-xs">
                  <span className="font-semibold text-foreground">
                    Usaha sudah berjalan minimal 1 tahun?
                  </span>
                  <input
                    type="checkbox"
                    checked={haulTerpenuhi}
                    onChange={(e) => setHaulTerpenuhi(e.target.checked)}
                    className="h-5 w-5 accent-primary"
                  />
                </label>
              </>
            )}

            {tab === "Emas" && (
              <>
                <Field
                  label="Berat emas simpanan (gram)"
                  hint={`Minimal ${NISAB_EMAS_GRAM}g`}
                  prefix="g"
                  v={a}
                  set={setA}
                />
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border bg-secondary/60 p-3 text-xs">
                  <span className="font-semibold text-foreground">
                    Emas sudah disimpan minimal 1 tahun?
                  </span>
                  <input
                    type="checkbox"
                    checked={haulTerpenuhi}
                    onChange={(e) => setHaulTerpenuhi(e.target.checked)}
                    className="h-5 w-5 accent-primary"
                  />
                </label>
              </>
            )}

            {tab === "Saham" && (
              <>
                <Field
                  label="Total nilai saham saat ini"
                  hint="Cek batas wajib 85g emas"
                  v={a}
                  set={setA}
                />
                <Field label="Untung jual saham (Capital Gain)" v={b} set={setB} />
                <Field label="Bagi hasil saham (Dividen)" v={c} set={setC} />
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border bg-secondary/60 p-3 text-xs">
                  <span className="font-semibold text-foreground">
                    Termasuk saham syariah (DES)?
                  </span>
                  <input
                    type="checkbox"
                    checked={masukDes}
                    onChange={(e) => setMasukDes(e.target.checked)}
                    className="h-5 w-5 accent-primary"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border bg-secondary/60 p-3 text-xs">
                  <span className="font-semibold text-foreground">
                    Sudah dimiliki minimal 1 tahun?
                  </span>
                  <input
                    type="checkbox"
                    checked={haulTerpenuhi}
                    onChange={(e) => setHaulTerpenuhi(e.target.checked)}
                    className="h-5 w-5 accent-primary"
                  />
                </label>
              </>
            )}

            {tab === "Fitrah" && (
              <>
                <div className="space-y-3 rounded-2xl border border-primary/20 bg-secondary/60 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                      <MapPin className="h-3.5 w-3.5" />
                      Acuan Beras Provinsi
                    </span>
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {BERAS_UPDATED_DATE}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      value={provFilter}
                      onChange={(e) => setProvFilter(e.target.value)}
                      placeholder="Cari provinsi…"
                      className="w-full min-w-0 rounded-xl border bg-card px-3 py-2 text-xs outline-none focus:border-primary"
                    />
                    <select
                      aria-label="Pilih provinsi acuan beras"
                      value={provId}
                      onChange={(e) => handleProvChange(e.target.value)}
                      className="w-full min-w-0 rounded-xl border bg-card px-3 py-2 text-xs font-semibold outline-none focus:border-primary"
                    >
                      {filteredProvs.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.provinsi} — {rupiah(item.berasMediumPerKg)}/kg
                        </option>
                      ))}
                      {!filteredProvs.length && (
                        <option value={provId}>{selectedProv.provinsi}</option>
                      )}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-1 rounded-xl bg-card p-1">
                    <button
                      type="button"
                      onClick={() => setRiceGrade("medium")}
                      className={`rounded-lg px-1 py-1.5 text-[11px] font-bold leading-tight transition ${
                        riceGrade === "medium"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground"
                      }`}
                    >
                      <span className="block">Medium</span>
                      <span className="block text-[10px] font-medium opacity-80">
                        {rupiah(selectedProv.berasMediumPerKg)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRiceGrade("premium")}
                      className={`rounded-lg px-1 py-1.5 text-[11px] font-bold leading-tight transition ${
                        riceGrade === "premium"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground"
                      }`}
                    >
                      <span className="block">Premium</span>
                      <span className="block text-[10px] font-medium opacity-80">
                        {rupiah(selectedProv.berasPremiumPerKg)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setManualBeras(effectiveBerasPerKg);
                        setRiceGrade("manual");
                      }}
                      className={`rounded-lg px-1 py-1.5 text-[11px] font-bold leading-tight transition ${
                        riceGrade === "manual"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground"
                      }`}
                    >
                      <span className="block">Manual</span>
                      <span className="block text-[10px] font-medium opacity-80">Ubah</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    {selectedProv.provinsi} · {selectedProv.sumber}
                  </p>
                </div>

                <Field label="Jumlah jiwa" prefix="" v={jiwa} set={setJiwa} />

                {riceGrade === "manual" ? (
                  <Field label="Harga beras / kg" v={manualBeras} set={setManualBeras} />
                ) : (
                  <div className="flex items-center justify-between rounded-2xl border bg-background/70 px-4 py-3 text-xs">
                    <span className="text-muted-foreground">
                      Beras {riceGrade} ({selectedProv.provinsi})
                    </span>
                    <span className="text-sm font-bold">{rupiah(effectiveBerasPerKg)}/kg</span>
                  </div>
                )}
              </>
            )}
          </div>
        </FadeUp>

        <FadeUp index={2}>
          {tab === "Penghasilan" && (
            <HasilCard
              h={hasilPenghasilan}
              kategori="Penghasilan"
              pdfBusy={pdfBusy}
              langkah={[
                `Dasar: ${rupiah(a)} + ${rupiah(b)} = ${rupiah(hasilPenghasilan.dasar)}`,
                `Nisab: ${rupiah(hasilPenghasilan.nisab)} (${acuanPenghasilan === "baznas-2026" ? "BAZNAS 2026" : "85g emas"})`,
                hasilPenghasilan.wajib
                  ? `Zakat = 2,5% × ${rupiah(hasilPenghasilan.dasar)} = ${rupiah(hasilPenghasilan.zakat)}`
                  : "Belum mencapai nisab.",
              ]}
              onBayar={(n) =>
                setBayarModal({ nominal: n, label: `Zakat Penghasilan (${periodePenghasilan})` })
              }
              onSaveTracker={(n) => saveToTracker(n, `Zakat penghasilan (${periodePenghasilan})`)}
              onSchedule={(n) =>
                createScheduleFromCalc(
                  n,
                  "Zakat Penghasilan Rutin",
                  periodePenghasilan === "tahunan" ? "tahunan" : "bulanan",
                )
              }
              onDownloadPdf={() =>
                handleExportPdf(
                  "Zakat Penghasilan",
                  hasilPenghasilan.wajib ? "Wajib zakat (2,5%)" : "Belum mencapai nisab",
                  hasilPenghasilan.wajib,
                  hasilPenghasilan.zakat,
                  [
                    { label: "Periode Perhitungan", value: periodePenghasilan },
                    {
                      label: "Acuan Nisab",
                      value:
                        acuanPenghasilan === "baznas-2026"
                          ? "SK BAZNAS 2026"
                          : `85g Emas (${rupiah(emas)}/g)`,
                    },
                    { label: "Gaji Pokok", value: rupiah(a) },
                    { label: "Pendapatan Lain", value: rupiah(b) },
                    { label: "Total Dasar Hitung", value: rupiah(hasilPenghasilan.dasar) },
                    { label: "Batas Nisab", value: rupiah(hasilPenghasilan.nisab) },
                  ],
                  [
                    `Total penghasilan (${periodePenghasilan}): ${rupiah(a)} + ${rupiah(b)} = ${rupiah(hasilPenghasilan.dasar)}`,
                    `Batas nisab berlaku: ${rupiah(hasilPenghasilan.nisab)}`,
                    hasilPenghasilan.wajib
                      ? `Zakat wajib = 2,5% x ${rupiah(hasilPenghasilan.dasar)} = ${rupiah(hasilPenghasilan.zakat)}`
                      : "Belum mencapai batas nisab.",
                  ],
                )
              }
            >
              <p className="mt-1 text-xs opacity-85">
                {acuanPenghasilan === "baznas-2026"
                  ? `Nisab BAZNAS 2026 (${periodePenghasilan === "tahunan" ? rupiah(BAZNAS_2026_NISAB_TAHUNAN) : rupiah(BAZNAS_2026_NISAB_BULANAN)})`
                  : "Acuan 85g Emas Live"}{" "}
                · 2,5%
              </p>
            </HasilCard>
          )}

          {tab === "Mal" && (
            <HasilCard
              h={hasilMal}
              kategori="Mal"
              pdfBusy={pdfBusy}
              langkah={[
                `Harta bersih: (${rupiah(a + b + c)}) − ${rupiah(d)} = ${rupiah(hasilMal.dasar)}`,
                `Nisab 85g emas = ${rupiah(hasilMal.nisab)}`,
                hasilMal.wajib
                  ? `Zakat = 2,5% × ${rupiah(hasilMal.dasar)} = ${rupiah(hasilMal.zakat)}`
                  : hasilMal.statusKode === "tunggu-haul"
                    ? "Menunggu genap haul 1 tahun."
                    : "Belum mencapai nisab.",
              ]}
              onBayar={(n) => setBayarModal({ nominal: n, label: "Zakat Mal (2,5%)" })}
              onSaveTracker={(n) => saveToTracker(n, "Zakat Mal (2,5%)")}
              onSchedule={(n) => createScheduleFromCalc(n, "Zakat Mal Tahunan", "tahunan")}
              onDownloadPdf={() =>
                handleExportPdf(
                  "Zakat Mal",
                  hasilMal.wajib
                    ? "Wajib zakat (2,5%)"
                    : hasilMal.statusKode === "tunggu-haul"
                      ? "Capai nisab, tunggu haul 1 tahun"
                      : "Belum mencapai nisab",
                  hasilMal.wajib,
                  hasilMal.zakat,
                  [
                    { label: "Harga Emas Acuan", value: `${rupiah(emas)}/g` },
                    { label: "Tabungan & Deposito", value: rupiah(a) },
                    { label: "Emas / Perak Simpanan", value: rupiah(b) },
                    { label: "Investasi & Piutang", value: rupiah(c) },
                    { label: "Utang Jatuh Tempo", value: rupiah(d) },
                    { label: "Harta Bersih", value: rupiah(hasilMal.dasar) },
                    { label: "Nisab (85g Emas)", value: rupiah(hasilMal.nisab) },
                    {
                      label: "Status Haul (1 Tahun)",
                      value: haulTerpenuhi ? "Terpenuhi" : "Belum",
                    },
                  ],
                  [
                    `Total harta kotor: ${rupiah(a + b + c)}`,
                    `Dikurangi utang jatuh tempo (${rupiah(d)}) = ${rupiah(hasilMal.dasar)}`,
                    `Dibandingkan nisab 85g emas = ${rupiah(hasilMal.nisab)}`,
                    hasilMal.wajib
                      ? `Zakat = 2,5% x ${rupiah(hasilMal.dasar)} = ${rupiah(hasilMal.zakat)}`
                      : "Belum wajib ditunaikan.",
                  ],
                )
              }
            >
              <p className="mt-1 text-xs opacity-85">
                Harta bersih minimal setara 85g emas &amp; dimiliki 1 tahun
              </p>
            </HasilCard>
          )}

          {tab === "Perusahaan" && (
            <HasilCard
              h={hasilPerusahaan}
              kategori="Perusahaan"
              pdfBusy={pdfBusy}
              langkah={[
                `Aktiva lancar bersih: ${rupiah(a)} − ${rupiah(d)} = ${rupiah(hasilPerusahaan.dasar)}`,
                `Nisab 85g emas = ${rupiah(hasilPerusahaan.nisab)}`,
                hasilPerusahaan.wajib
                  ? `Zakat = 2,5% × ${rupiah(hasilPerusahaan.dasar)} = ${rupiah(hasilPerusahaan.zakat)}`
                  : hasilPerusahaan.statusKode === "tunggu-haul"
                    ? "Menunggu genap haul 1 tahun."
                    : "Belum mencapai nisab.",
              ]}
              onBayar={(n) => setBayarModal({ nominal: n, label: "Zakat Perusahaan (2,5%)" })}
              onSaveTracker={(n) => saveToTracker(n, "Zakat Perusahaan (2,5%)")}
              onSchedule={(n) => createScheduleFromCalc(n, "Zakat Perusahaan Tahunan", "tahunan")}
              onDownloadPdf={() =>
                handleExportPdf(
                  "Zakat Perusahaan",
                  hasilPerusahaan.wajib
                    ? "Wajib zakat (2,5%)"
                    : hasilPerusahaan.statusKode === "tunggu-haul"
                      ? "Capai nisab, tunggu haul 1 tahun"
                      : "Belum mencapai nisab",
                  hasilPerusahaan.wajib,
                  hasilPerusahaan.zakat,
                  [
                    { label: "Harga Emas Acuan", value: `${rupiah(emas)}/g` },
                    { label: "Aktiva Lancar (Neraca)", value: rupiah(a) },
                    { label: "Kewajiban Jangka Pendek", value: rupiah(d) },
                    { label: "Aktiva Lancar Bersih", value: rupiah(hasilPerusahaan.dasar) },
                    { label: "Nisab (85g Emas)", value: rupiah(hasilPerusahaan.nisab) },
                    {
                      label: "Status Haul (1 Tahun)",
                      value: haulTerpenuhi ? "Terpenuhi" : "Belum",
                    },
                  ],
                  [
                    `Aktiva lancar bersih = ${rupiah(a)} - ${rupiah(d)} = ${rupiah(hasilPerusahaan.dasar)}`,
                    `Nisab 85g emas = ${rupiah(hasilPerusahaan.nisab)}`,
                    hasilPerusahaan.wajib
                      ? `Zakat perusahaan = 2,5% x ${rupiah(hasilPerusahaan.dasar)} = ${rupiah(hasilPerusahaan.zakat)}`
                      : "Belum wajib ditunaikan.",
                  ],
                )
              }
            >
              <p className="mt-1 text-xs opacity-85">
                Harta lancar usaha dikurangi utang jangka pendek (2,5%)
              </p>
            </HasilCard>
          )}

          {tab === "Emas" && (
            <HasilCard
              h={hasilEmas}
              kategori="Emas"
              pdfBusy={pdfBusy}
              langkah={[
                `Nilai emas: ${a}g × ${rupiah(emas)}/g = ${rupiah(hasilEmas.dasar)}`,
                `Nisab: ${NISAB_EMAS_GRAM}g (${rupiah(hasilEmas.nisab)})`,
                hasilEmas.wajib
                  ? `Zakat = 2,5% × ${a}g = ${hasilEmas.gramZakat.toFixed(2)}g (${rupiah(hasilEmas.zakat)})`
                  : hasilEmas.statusKode === "tunggu-haul"
                    ? "Menunggu tersimpan 1 tahun (haul)."
                    : `Belum mencapai ${NISAB_EMAS_GRAM} gram.`,
              ]}
              onBayar={(n) => setBayarModal({ nominal: n, label: `Zakat Emas (${a}g)` })}
              onSaveTracker={(n) => saveToTracker(n, `Zakat Emas (${a}g)`)}
              onSchedule={(n) => createScheduleFromCalc(n, "Zakat Emas Tahunan", "tahunan")}
              onDownloadPdf={() =>
                handleExportPdf(
                  "Zakat Emas",
                  hasilEmas.wajib
                    ? `Wajib zakat (${hasilEmas.gramZakat.toFixed(2)}g emas)`
                    : hasilEmas.statusKode === "tunggu-haul"
                      ? "Capai nisab, tunggu haul 1 tahun"
                      : "Belum mencapai nisab 85g",
                  hasilEmas.wajib,
                  hasilEmas.zakat,
                  [
                    { label: "Berat Emas Simpanan", value: `${a} gram` },
                    { label: "Harga Emas Acuan", value: `${rupiah(emas)}/g` },
                    { label: "Total Nilai Emas", value: rupiah(hasilEmas.dasar) },
                    { label: "Nisab (85g Emas)", value: rupiah(hasilEmas.nisab) },
                    {
                      label: "Takaran Zakat Emas",
                      value: `${hasilEmas.gramZakat.toFixed(2)} gram`,
                    },
                  ],
                  [
                    `Berat emas = ${a} gram (nisab minimal 85 gram)`,
                    `Nilai emas = ${rupiah(hasilEmas.dasar)}`,
                    hasilEmas.wajib
                      ? `Zakat = 2,5% x ${a}g = ${hasilEmas.gramZakat.toFixed(2)}g (${rupiah(hasilEmas.zakat)})`
                      : "Belum wajib ditunaikan.",
                  ],
                )
              }
            >
              <p className="mt-1 text-xs opacity-85">
                {hasilEmas.wajib
                  ? `Setara ${hasilEmas.gramZakat.toFixed(2)} gram emas · 2,5%`
                  : `Minimal ${NISAB_EMAS_GRAM}g emas & tersimpan 1 tahun`}
              </p>
            </HasilCard>
          )}

          {tab === "Saham" && (
            <HasilCard
              h={hasilSaham}
              kategori="Saham"
              pdfBusy={pdfBusy}
              langkah={[
                `Nilai portofolio + dividen: ${rupiah(a)} + ${rupiah(c)} = ${rupiah(hasilSaham.dasar)}`,
                `Nisab 85g emas = ${rupiah(hasilSaham.nisab)}`,
                !masukDes
                  ? "Saham non-DES: menurut BAZNAS diterima sebagai sedekah/infak."
                  : hasilSaham.wajib
                    ? `Zakat = 2,5% × (${rupiah(b)} + ${rupiah(c)}) = ${rupiah(hasilSaham.zakat)}`
                    : hasilSaham.statusKode === "tunggu-haul"
                      ? "Menunggu genap haul 1 tahun."
                      : "Belum mencapai nisab.",
              ]}
              onBayar={(n) => setBayarModal({ nominal: n, label: "Zakat Saham DES (2,5%)" })}
              onSaveTracker={(n) => saveToTracker(n, "Zakat Saham DES (2,5%)")}
              onSchedule={(n) => createScheduleFromCalc(n, "Zakat Saham Tahunan", "tahunan")}
              onDownloadPdf={() =>
                handleExportPdf(
                  "Zakat Saham",
                  !masukDes
                    ? "Non-DES (hanya infak/sedekah)"
                    : hasilSaham.wajib
                      ? "Wajib zakat (2,5%)"
                      : hasilSaham.statusKode === "tunggu-haul"
                        ? "Capai nisab, tunggu haul 1 tahun"
                        : "Belum mencapai nisab",
                  hasilSaham.wajib,
                  hasilSaham.zakat,
                  [
                    { label: "Total Nilai Saham (Pasar)", value: rupiah(a) },
                    { label: "Capital Gain", value: rupiah(b) },
                    { label: "Dividen", value: rupiah(c) },
                    { label: "Status DES", value: masukDes ? "Ya (Efek Syariah)" : "Non-DES" },
                    { label: "Nisab (85g Emas)", value: rupiah(hasilSaham.nisab) },
                  ],
                  [
                    `Portofolio + dividen = ${rupiah(hasilSaham.dasar)} (nisab ${rupiah(hasilSaham.nisab)})`,
                    `Objek zakat (Capital Gain + Dividen) = ${rupiah(hasilSaham.objekZakat)}`,
                    !masukDes
                      ? "Saham di luar Daftar Efek Syariah (DES) dialihkan sebagai sedekah/infak."
                      : hasilSaham.wajib
                        ? `Zakat saham = 2,5% x ${rupiah(hasilSaham.objekZakat)} = ${rupiah(hasilSaham.zakat)}`
                        : "Belum wajib ditunaikan.",
                  ],
                )
              }
            >
              <p className="mt-1 text-xs opacity-85">
                {hasilSaham.hanyaSedekah
                  ? "Saham non-syariah: dicatat sebagai sedekah/infak (bukan zakat)."
                  : "Saham syariah: 2,5% dari (untung jual + dividen)"}
              </p>
            </HasilCard>
          )}

          {tab === "Perdagangan" && (
            <HasilCard
              h={hasilPerdagangan}
              kategori="Perdagangan"
              pdfBusy={pdfBusy}
              langkah={[
                `Aset lancar bersih: (${rupiah(a + b + c)}) − ${rupiah(d)} = ${rupiah(hasilPerdagangan.dasar)}`,
                `Nisab 85g emas = ${rupiah(hasilPerdagangan.nisab)}`,
                hasilPerdagangan.wajib
                  ? `Zakat = 2,5% × ${rupiah(hasilPerdagangan.dasar)} = ${rupiah(hasilPerdagangan.zakat)}`
                  : hasilPerdagangan.statusKode === "tunggu-haul"
                    ? "Menunggu genap haul 1 tahun."
                    : "Belum mencapai nisab.",
              ]}
              onBayar={(n) => setBayarModal({ nominal: n, label: "Zakat Perdagangan (2,5%)" })}
              onSaveTracker={(n) => saveToTracker(n, "Zakat Perdagangan (2,5%)")}
              onSchedule={(n) => createScheduleFromCalc(n, "Zakat Perdagangan Tahunan", "tahunan")}
              onDownloadPdf={() =>
                handleExportPdf(
                  "Zakat Perdagangan",
                  hasilPerdagangan.wajib
                    ? "Wajib zakat (2,5%)"
                    : hasilPerdagangan.statusKode === "tunggu-haul"
                      ? "Capai nisab, tunggu haul 1 tahun"
                      : "Belum mencapai nisab",
                  hasilPerdagangan.wajib,
                  hasilPerdagangan.zakat,
                  [
                    { label: "Harga Emas Acuan", value: `${rupiah(emas)}/g` },
                    { label: "Kas & Stok Barang", value: rupiah(a) },
                    { label: "Keuntungan Usaha", value: rupiah(b) },
                    { label: "Piutang Lancar", value: rupiah(c) },
                    { label: "Utang Jangka Pendek", value: rupiah(d) },
                    { label: "Aset Lancar Bersih", value: rupiah(hasilPerdagangan.dasar) },
                    { label: "Nisab (85g Emas)", value: rupiah(hasilPerdagangan.nisab) },
                    {
                      label: "Status Haul (1 Tahun)",
                      value: haulTerpenuhi ? "Terpenuhi" : "Belum",
                    },
                  ],
                  [
                    `Aset lancar = ${rupiah(a + b + c)}`,
                    `Dikurangi utang jangka pendek (${rupiah(d)}) = ${rupiah(hasilPerdagangan.dasar)}`,
                    `Nisab 85g emas = ${rupiah(hasilPerdagangan.nisab)}`,
                    hasilPerdagangan.wajib
                      ? `Zakat = 2,5% x ${rupiah(hasilPerdagangan.dasar)} = ${rupiah(hasilPerdagangan.zakat)}`
                      : "Belum wajib ditunaikan.",
                  ],
                )
              }
            >
              <p className="mt-1 text-xs opacity-85">
                Modal &amp; stok usaha dikurangi utang pendek (2,5%)
              </p>
            </HasilCard>
          )}

          {tab === "Fitrah" && (
            <div className="rounded-3xl bg-hero p-5 text-primary-foreground shadow-soft">
              <div className="flex items-center justify-between gap-2 text-xs text-primary-foreground/80">
                <span>
                  {jiwa} jiwa × 2,5 kg = <b>{hasilFitrah.beras} kg</b>
                </span>
                <span className="rounded-full bg-primary-foreground/15 px-2.5 py-0.5 font-semibold">
                  {riceGrade === "manual" ? "Manual" : selectedProv.provinsi}
                </span>
              </div>

              <p className="mt-2 font-display text-3xl font-bold tracking-tight">
                <AnimatedRupiah value={hasilFitrah.zakat} />
              </p>
              <p className="mt-1 text-xs text-primary-foreground/80">
                {hasilFitrah.beras} kg × {rupiah(effectiveBerasPerKg)}/kg
              </p>

              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  disabled={hasilFitrah.zakat <= 0}
                  onClick={() =>
                    setBayarModal({
                      nominal: Math.round(hasilFitrah.zakat),
                      label: `Zakat Fitrah (${jiwa} jiwa)`,
                    })
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-3 py-3 text-xs font-bold text-accent-foreground shadow-sm transition hover:bg-accent/90 active:scale-[0.98] disabled:opacity-45"
                >
                  <Wallet className="h-4 w-4" />
                  Bayar via BAZNAS Resmi
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={hasilFitrah.zakat <= 0}
                    onClick={() =>
                      saveToTracker(
                        Math.round(hasilFitrah.zakat),
                        `Zakat fitrah (${jiwa} jiwa, ${riceGrade === "manual" ? "manual" : selectedProv.provinsi})`,
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary-foreground/25 bg-primary-foreground/10 px-3 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-foreground/20 disabled:opacity-45"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    Simpan Tracker
                  </button>
                  <button
                    type="button"
                    disabled={pdfBusy}
                    onClick={() =>
                      handleExportPdf(
                        "Zakat Fitrah",
                        `${jiwa} jiwa (${hasilFitrah.beras} kg beras)`,
                        true,
                        hasilFitrah.zakat,
                        [
                          {
                            label: "Provinsi Acuan",
                            value: riceGrade === "manual" ? "Input Manual" : selectedProv.provinsi,
                          },
                          { label: "Kualitas Beras", value: riceGrade.toUpperCase() },
                          { label: "Jumlah Jiwa", value: `${jiwa} orang` },
                          { label: "Total Beras (2,5 kg/jiwa)", value: `${hasilFitrah.beras} kg` },
                          { label: "Harga Beras / kg", value: rupiah(effectiveBerasPerKg) },
                        ],
                        [
                          `Kebutuhan beras = ${jiwa} jiwa x 2,5 kg = ${hasilFitrah.beras} kg`,
                          `Harga beras acuan = ${rupiah(effectiveBerasPerKg)}/kg`,
                          `Estimasi nilai uang = ${hasilFitrah.beras} x ${rupiah(effectiveBerasPerKg)} = ${rupiah(hasilFitrah.zakat)}`,
                        ],
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary-foreground/25 bg-primary-foreground/10 px-3 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-foreground/20 disabled:opacity-55"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {pdfBusy ? "Menyiapkan…" : "Unduh PDF"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </FadeUp>
      </div>

      <BayarBaznasDialog
        open={Boolean(bayarModal)}
        onOpenChange={(open) => {
          if (!open) setBayarModal(null);
        }}
        kategoriLabel={bayarModal?.label ?? "Zakat"}
        nominal={bayarModal?.nominal ?? 0}
        onRecord={(status) => {
          if (!bayarModal) return;
          saveToTracker(
            bayarModal.nominal,
            `${bayarModal.label} (via bayarzakat.baznas.go.id)`,
            status,
            "BAZNAS RI",
          );
        }}
      />
    </div>
  );
}
