import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type CSSProperties } from "react";
import {
  Bell,
  BellRing,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { AnimatedRupiah, FadeUp } from "@/components/Motion";
import { downloadTrackerPdf } from "@/lib/pdf";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCatatan } from "@/lib/useCatatan";
import { useJadwal } from "@/lib/useJadwal";
import {
  BAZNAS_PAY_URL,
  advanceJadwalDate,
  getDueStatus,
  rupiah,
  todayIsoDate,
  type Catatan,
  type FrekuensiJadwal,
  type JadwalZakat,
  type Jenis,
  type StatusCatatan,
} from "@/lib/zakat";

export const Route = createFileRoute("/tracker")({
  head: () => ({
    meta: [
      { title: "Tracker & Pengingat Zakat — ZakaTalk" },
      {
        name: "description",
        content: "Catat amal, atur jadwal zakat rutin, dan terima notifikasi jatuh tempo.",
      },
      { property: "og:title", content: "Tracker & Pengingat Zakat — ZakaTalk" },
      { property: "og:description", content: "Catat amal dan jadwalkan pengingat zakat rutin." },
      { property: "og:url", content: "https://zakatalk.web.id/tracker" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://zakatalk.web.id/tracker" }],
  }),
  component: Tracker,
});

const JENIS: Jenis[] = ["Zakat", "Infak", "Sedekah", "Wakaf"];

const JENIS_BADGE: Record<Jenis, string> = {
  Zakat: "bg-primary/10 text-primary",
  Infak: "bg-emerald-500/10 text-emerald-700",
  Sedekah: "bg-amber-500/15 text-amber-800",
  Wakaf: "bg-teal-600/10 text-teal-800",
};

function Tracker() {
  const [data, setData] = useCatatan();
  const [jadwal, setJadwal] = useJadwal();
  const [activeTab, setActiveTab] = useState<"riwayat" | "jadwal">("riwayat");

  const [f, setF] = useState<{
    jenis: Jenis;
    nominal: number;
    tanggal: string;
    lembaga: string;
    ket: string;
    status: StatusCatatan;
  }>({
    jenis: "Zakat",
    nominal: 0,
    tanggal: todayIsoDate(),
    lembaga: "",
    ket: "",
    status: "dibayar",
  });

  const [jf, setJf] = useState<{
    judul: string;
    jenis: Jenis;
    nominal: number;
    frekuensi: FrekuensiJadwal;
    jatuhTempo: string;
    lembaga: string;
  }>({
    judul: "Zakat Penghasilan",
    jenis: "Zakat",
    nominal: 250000,
    frekuensi: "bulanan",
    jatuhTempo: todayIsoDate(),
    lembaga: "BAZNAS",
  });

  const [filterJenis, setFilterJenis] = useState<Jenis | "Semua">("Semua");
  const [filterStatus, setFilterStatus] = useState<StatusCatatan | "Semua">("Semua");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Catatan | null>(null);
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "unsupported",
  );

  const today = todayIsoDate();

  const dueCount = useMemo(
    () =>
      jadwal.filter((j) => {
        if (!j.aktif) return false;
        const st = getDueStatus(j.jatuhTempo, today).status;
        return st === "hari-ini" || st === "terlewat";
      }).length,
    [jadwal, today],
  );

  const requestNotifPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      toast.info(
        "Notifikasi browser tidak didukung di perangkat ini; gunakan banner pengingat aplikasi.",
      );
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === "granted") {
      new Notification("ZakaTalk — Pengingat Aktif", {
        body: "Anda akan diingatkan saat hari pembayaran zakat tiba.",
        icon: "/icons/icon-192.png",
      });
      toast.success("Notifikasi browser diaktifkan!");
    } else {
      toast.info("Izin notifikasi ditolak; pengingat tetap tampil di dalam aplikasi.");
    }
  };

  const testNotification = () => {
    const first = jadwal.find((j) => j.aktif);
    const title = first ? `Waktunya bayar ${first.judul}` : "Pengingat Zakat ZakaTalk";
    const body = first
      ? `${rupiah(first.nominal)} · ${first.lembaga} — klik Catat Lunas di Tracker.`
      : "Jangan lupa menunaikan zakat atau amal rutin Anda hari ini.";

    toast.warning(title, { description: body });
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      new Notification(title, { body, icon: "/icons/icon-192.png" });
    }
  };

  const tambah = () => {
    if (!f.nominal || f.nominal <= 0) {
      toast.error("Masukkan nominal lebih dari Rp0.");
      return;
    }
    const item: Catatan = { ...f, id: crypto.randomUUID(), sumber: "manual" };
    setData((prev) => [item, ...prev]);
    setF((prev) => ({ ...prev, nominal: 0, ket: "" }));
    toast.success(`${item.jenis} ${rupiah(item.nominal)} dicatat.`);
  };

  const tambahJadwal = () => {
    if (!jf.judul.trim() || jf.nominal <= 0) {
      toast.error("Isi judul dan nominal jadwal zakat.");
      return;
    }
    const item: JadwalZakat = { ...jf, id: crypto.randomUUID(), aktif: true };
    setJadwal((prev) => [item, ...prev]);
    toast.success(`Jadwal "${item.judul}" ditambahkan.`);
  };

  const bayarJadwal = (item: JadwalZakat) => {
    setData((prev) => [
      {
        id: crypto.randomUUID(),
        jenis: item.jenis,
        nominal: item.nominal,
        tanggal: today,
        lembaga: item.lembaga || "BAZNAS",
        ket: `${item.judul} (lunas)`,
        status: "dibayar",
        sumber: "jadwal",
      },
      ...prev,
    ]);
    const nextDate = advanceJadwalDate(item.jatuhTempo, item.frekuensi);
    setJadwal((prev) =>
      prev.map((j) =>
        j.id === item.id ? { ...j, jatuhTempo: nextDate, terakhirDibayar: today } : j,
      ),
    );
    toast.success(`Lunas! Jadwal berikutnya: ${nextDate}.`);
  };

  const hapus = (item: Catatan) => {
    setData((prev) => prev.filter((x) => x.id !== item.id));
    toast.success("Catatan dihapus.", {
      action: { label: "Urungkan", onClick: () => setData((prev) => [item, ...prev]) },
    });
  };

  const toggleStatus = (item: Catatan) => {
    const nextStatus: StatusCatatan = item.status === "direncanakan" ? "dibayar" : "direncanakan";
    setData((prev) => prev.map((x) => (x.id === item.id ? { ...x, status: nextStatus } : x)));
    toast.success(nextStatus === "dibayar" ? "Ditandai sudah dibayar." : "Diubah ke direncanakan.");
  };

  const saveEdit = () => {
    if (!editing || editing.nominal <= 0) {
      toast.error("Nominal harus > 0.");
      return;
    }
    setData((prev) => prev.map((x) => (x.id === editing.id ? editing : x)));
    setEditing(null);
    toast.success("Catatan diperbarui.");
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...data]
      .filter((d) => filterJenis === "Semua" || d.jenis === filterJenis)
      .filter((d) => filterStatus === "Semua" || (d.status ?? "dibayar") === filterStatus)
      .filter(
        (d) =>
          !q ||
          d.ket.toLowerCase().includes(q) ||
          d.lembaga.toLowerCase().includes(q) ||
          d.jenis.toLowerCase().includes(q),
      )
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [data, filterJenis, filterStatus, query]);

  const totalFiltered = useMemo(() => list.reduce((acc, item) => acc + item.nominal, 0), [list]);

  const exportCsv = () => {
    if (!list.length) {
      toast.error("Tidak ada catatan untuk diekspor.");
      return;
    }
    const esc = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const header = ["Tanggal", "Kategori", "Nominal", "Lembaga", "Status", "Keterangan"];
    const rows = list.map((d) => [
      esc(d.tanggal),
      esc(d.jenis),
      String(d.nominal),
      esc(d.lembaga || "-"),
      esc(d.status === "direncanakan" ? "Direncanakan" : "Sudah dibayar"),
      esc(d.ket || "-"),
    ]);
    const csv = "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `zakatalk-tracker-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV berhasil diunduh.");
  };

  const inp =
    "min-w-0 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10";

  return (
    <div className="pb-6">
      <PageHeader
        title="Tracker & Pengingat"
        sub="Catat amal, atur jadwal zakat rutin, dan aktifkan notifikasi jatuh tempo"
        badge={dueCount > 0 ? `${dueCount} jatuh tempo` : `${data.length} catatan`}
      />

      <div className="space-y-4 p-4">
        {/* Sub-tab Switcher */}
        <div
          data-tour="tracker-tabs"
          className="no-print grid grid-cols-2 gap-1.5 rounded-2xl bg-secondary p-1.5"
        >
          <button
            type="button"
            onClick={() => setActiveTab("riwayat")}
            className={`rounded-xl py-2.5 text-xs font-bold transition ${
              activeTab === "riwayat"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-secondary-foreground"
            }`}
          >
            Riwayat Amal ({data.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("jadwal")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
              activeTab === "jadwal"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-secondary-foreground"
            }`}
          >
            <CalendarCheck2 className="h-3.5 w-3.5" />
            Jadwal &amp; Notifikasi
            {dueCount > 0 && (
              <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] text-white">
                {dueCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === "riwayat" ? (
          <div className="space-y-4">
            {/* Form Catat */}
            <FadeUp index={0} className="no-print space-y-3">
              <div className="surface-card space-y-3 rounded-3xl p-4 sm:p-5">
                <h2 className="font-display text-lg font-bold">Catatan baru</h2>
                <div className="grid grid-cols-4 gap-1 rounded-2xl bg-secondary p-1">
                  {JENIS.map((j) => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => setF({ ...f, jenis: j })}
                      className={`rounded-xl py-2 text-xs font-semibold transition ${
                        f.jenis === j ? "bg-primary text-primary-foreground shadow-sm" : ""
                      }`}
                    >
                      {j}
                    </button>
                  ))}
                </div>
                <input
                  className={inp}
                  inputMode="numeric"
                  placeholder="Nominal (Rp)"
                  value={f.nominal ? f.nominal.toLocaleString("id-ID") : ""}
                  onChange={(e) =>
                    setF({ ...f, nominal: Number(e.target.value.replace(/\D/g, "")) || 0 })
                  }
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    className={inp}
                    type="date"
                    value={f.tanggal}
                    onChange={(e) => setF({ ...f, tanggal: e.target.value })}
                  />
                  <input
                    className={inp}
                    placeholder="Lembaga"
                    value={f.lembaga}
                    onChange={(e) => setF({ ...f, lembaga: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
                  <button
                    type="button"
                    onClick={() => setF({ ...f, status: "dibayar" })}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      f.status === "dibayar"
                        ? "bg-card text-primary shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    Sudah dibayar
                  </button>
                  <button
                    type="button"
                    onClick={() => setF({ ...f, status: "direncanakan" })}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      f.status === "direncanakan"
                        ? "bg-card text-amber-700 shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    Direncanakan
                  </button>
                </div>
                <input
                  className={inp}
                  placeholder="Keterangan"
                  value={f.ket}
                  onChange={(e) => setF({ ...f, ket: e.target.value })}
                />
                <button
                  type="button"
                  onClick={tambah}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-sm active:scale-[0.99]"
                >
                  <Plus className="h-4 w-4" />
                  Simpan
                </button>
              </div>
            </FadeUp>

            {/* Daftar & Filter */}
            <FadeUp index={1} className="space-y-3">
              <div className="surface-card flex flex-wrap items-center justify-between gap-2 rounded-3xl p-4">
                <div>
                  <p className="text-[11px] text-muted-foreground">Total ({list.length} catatan)</p>
                  <p className="font-display text-2xl font-bold text-primary">
                    <AnimatedRupiah value={totalFiltered} />
                  </p>
                </div>
                <div className="no-print flex gap-2">
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="inline-flex items-center gap-1 rounded-xl border bg-background px-3 py-2 text-xs font-semibold hover:bg-secondary"
                  >
                    <Download className="h-3.5 w-3.5 text-primary" />
                    CSV
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!list.length) {
                        toast.error("Tidak ada catatan untuk diekspor.");
                        return;
                      }
                      await downloadTrackerPdf(
                        list,
                        `${filterJenis} · ${filterStatus}`,
                        totalFiltered,
                      );
                      toast.success("Laporan PDF berhasil diunduh.");
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border bg-background px-3 py-2 text-xs font-semibold hover:bg-secondary"
                  >
                    <Printer className="h-3.5 w-3.5 text-primary" />
                    PDF
                  </button>
                </div>
              </div>

              <div className="no-print min-w-0 space-y-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari catatan / lembaga…"
                    className="w-full min-w-0 rounded-2xl border bg-card py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div className="no-scrollbar flex w-full gap-1.5 overflow-x-auto pb-1">
                  {(["Semua", ...JENIS] as const).map((j) => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => setFilterJenis(j)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        filterJenis === j
                          ? "bg-primary text-primary-foreground"
                          : "surface-card text-muted-foreground"
                      }`}
                    >
                      {j}
                    </button>
                  ))}
                  {(["dibayar", "direncanakan"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setFilterStatus(filterStatus === st ? "Semua" : st)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        filterStatus === st
                          ? "bg-secondary text-primary ring-1 ring-primary/30"
                          : "text-muted-foreground"
                      }`}
                    >
                      {st === "dibayar" ? "Lunas" : "Rencana"}
                    </button>
                  ))}
                </div>
              </div>

              <ul className="space-y-2">
                {list.map((d, idx) => {
                  const planned = d.status === "direncanakan";
                  return (
                    <li
                      key={d.id}
                      style={{ "--stagger": Math.min(idx, 6) } as CSSProperties}
                      className="animate-fade-up surface-card flex items-center justify-between gap-2 rounded-2xl p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${JENIS_BADGE[d.jenis]}`}
                          >
                            {d.jenis}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleStatus(d)}
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              planned
                                ? "bg-amber-500/15 text-amber-800"
                                : "bg-emerald-500/10 text-emerald-700"
                            }`}
                          >
                            {planned ? (
                              <Clock className="h-3 w-3" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3" />
                            )}
                            {planned ? "Rencana" : "Dibayar"}
                          </button>
                        </div>
                        <p className="mt-1 text-sm font-bold">{rupiah(d.nominal)}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {d.tanggal} · {d.lembaga || "Langsung"} {d.ket && `· ${d.ket}`}
                        </p>
                      </div>
                      <div className="no-print flex shrink-0 items-center">
                        {planned && d.jenis === "Zakat" && (
                          <a
                            href={BAZNAS_PAY_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="mr-1 inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2 py-1 text-[11px] font-bold text-primary hover:bg-primary/15"
                          >
                            Bayar
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          aria-label="Edit catatan"
                          onClick={() => setEditing({ ...d })}
                          className="p-2 text-muted-foreground hover:text-primary"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Hapus"
                          onClick={() => hapus(d)}
                          className="p-2 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
                {!list.length && (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    Tidak ada catatan.
                  </p>
                )}
              </ul>
            </FadeUp>
          </div>
        ) : (
          /* Tab Jadwal & Notifikasi Zakat */
          <div className="space-y-4">
            <FadeUp index={0} className="space-y-3">
              {/* Kontrol Notifikasi */}
              <div className="rounded-3xl border border-accent/70 bg-secondary p-4 shadow-card">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BellRing className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-bold">Notifikasi Jatuh Tempo</p>
                      <p className="text-[11px] text-muted-foreground">
                        Status izin:{" "}
                        <b>
                          {notifPerm === "granted"
                            ? "Aktif"
                            : notifPerm === "denied"
                              ? "Diblokir browser"
                              : notifPerm === "default"
                                ? "Belum diaktifkan"
                                : "Banner aplikasi"}
                        </b>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {notifPerm !== "granted" && notifPerm !== "unsupported" && (
                    <button
                      type="button"
                      onClick={requestNotifPermission}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      Aktifkan Notifikasi HP/Browser
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={testNotification}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border bg-card px-3 py-2 text-xs font-semibold hover:bg-background"
                  >
                    <BellRing className="h-3.5 w-3.5 text-primary" />
                    Uji Notifikasi
                  </button>
                </div>
              </div>

              {/* Tambah Jadwal Rutin */}
              <div className="surface-card space-y-3 rounded-3xl p-4 sm:p-5">
                <h2 className="font-display text-lg font-bold">Buat jadwal rutin</h2>
                <input
                  className={inp}
                  placeholder="Nama jadwal (misal: Zakat Gajian)"
                  value={jf.judul}
                  onChange={(e) => setJf({ ...jf, judul: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    className={inp}
                    value={jf.jenis}
                    onChange={(e) => setJf({ ...jf, jenis: e.target.value as Jenis })}
                  >
                    {JENIS.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </select>
                  <select
                    className={inp}
                    value={jf.frekuensi}
                    onChange={(e) => setJf({ ...jf, frekuensi: e.target.value as FrekuensiJadwal })}
                  >
                    <option value="bulanan">Setiap Bulan</option>
                    <option value="tahunan">Setiap Tahun (Haul)</option>
                  </select>
                </div>
                <input
                  className={inp}
                  inputMode="numeric"
                  placeholder="Nominal (Rp)"
                  value={jf.nominal ? jf.nominal.toLocaleString("id-ID") : ""}
                  onChange={(e) =>
                    setJf({ ...jf, nominal: Number(e.target.value.replace(/\D/g, "")) || 0 })
                  }
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    className={inp}
                    type="date"
                    value={jf.jatuhTempo}
                    onChange={(e) => setJf({ ...jf, jatuhTempo: e.target.value })}
                  />
                  <input
                    className={inp}
                    placeholder="Lembaga"
                    value={jf.lembaga}
                    onChange={(e) => setJf({ ...jf, lembaga: e.target.value })}
                  />
                </div>
                <button
                  type="button"
                  onClick={tambahJadwal}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground"
                >
                  <Plus className="h-4 w-4" />
                  Tambah Jadwal
                </button>
              </div>
            </FadeUp>

            <FadeUp index={1} className="space-y-2.5">
              {jadwal.map((j) => {
                const { status, diffDays } = getDueStatus(j.jatuhTempo, today);
                const isDue = j.aktif && (status === "hari-ini" || status === "terlewat");
                return (
                  <div
                    key={j.id}
                    className={`surface-card rounded-3xl p-4 transition ${
                      isDue ? "border-amber-400 bg-amber-50/70" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${JENIS_BADGE[j.jenis]}`}
                          >
                            {j.jenis}
                          </span>
                          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold">
                            {j.frekuensi === "bulanan" ? "Bulanan" : "Tahunan"}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              status === "terlewat"
                                ? "bg-destructive/15 text-destructive"
                                : status === "hari-ini"
                                  ? "bg-amber-500 text-white"
                                  : status === "segera"
                                    ? "bg-amber-500/15 text-amber-800"
                                    : "bg-primary/10 text-primary"
                            }`}
                          >
                            {status === "terlewat"
                              ? `Terlewat ${Math.abs(diffDays)} hari`
                              : status === "hari-ini"
                                ? "Jatuh tempo hari ini!"
                                : `${diffDays} hari lagi (${j.jatuhTempo})`}
                          </span>
                        </div>
                        <p className="mt-1.5 text-base font-bold text-foreground">{j.judul}</p>
                        <p className="text-xs text-muted-foreground">
                          {rupiah(j.nominal)} · {j.lembaga || "BAZNAS"}
                          {j.terakhirDibayar && ` · Terakhir lunas ${j.terakhirDibayar}`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setJadwal((prev) =>
                            prev.map((x) => (x.id === j.id ? { ...x, aktif: !x.aktif } : x)),
                          )
                        }
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          j.aktif
                            ? "bg-primary text-primary-foreground"
                            : "border bg-card text-muted-foreground"
                        }`}
                      >
                        {j.aktif ? "Aktif" : "Jeda"}
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 border-t pt-3">
                      <a
                        href={BAZNAS_PAY_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-primary/25 bg-primary/10 px-3 py-2 text-xs font-bold text-primary hover:bg-primary/15"
                      >
                        Bayar BAZNAS
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => bayarJadwal(j)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Catat Lunas
                      </button>
                      <button
                        type="button"
                        aria-label="Hapus jadwal"
                        onClick={() => {
                          setJadwal((prev) => prev.filter((x) => x.id !== j.id));
                          toast.success("Jadwal dihapus.");
                        }}
                        className="rounded-xl border px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {!jadwal.length && (
                <div className="surface-card rounded-3xl p-6 text-center text-xs text-muted-foreground">
                  Belum ada jadwal pembayaran zakat rutin.
                </div>
              )}
            </FadeUp>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Edit Catatan</DialogTitle>
            <DialogDescription>Ubah nominal, tanggal, atau keterangan.</DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="space-y-3 py-2">
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-secondary p-1">
                {JENIS.map((j) => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => setEditing({ ...editing, jenis: j })}
                    className={`rounded-lg py-1.5 text-xs font-semibold ${
                      editing.jenis === j
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {j}
                  </button>
                ))}
              </div>
              <input
                className={inp}
                inputMode="numeric"
                value={editing.nominal ? editing.nominal.toLocaleString("id-ID") : ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    nominal: Number(e.target.value.replace(/\D/g, "")) || 0,
                  })
                }
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  className={inp}
                  type="date"
                  value={editing.tanggal}
                  onChange={(e) => setEditing({ ...editing, tanggal: e.target.value })}
                />
                <input
                  className={inp}
                  placeholder="Lembaga"
                  value={editing.lembaga}
                  onChange={(e) => setEditing({ ...editing, lembaga: e.target.value })}
                />
              </div>
              <input
                className={inp}
                placeholder="Keterangan"
                value={editing.ket}
                onChange={(e) => setEditing({ ...editing, ket: e.target.value })}
              />
            </div>
          )}
          <DialogFooter>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border px-4 py-2 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={saveEdit}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            >
              Simpan
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
