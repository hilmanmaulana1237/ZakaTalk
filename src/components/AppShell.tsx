import { Link, useRouterState } from "@tanstack/react-router";
import {
  BellRing,
  Building2,
  Calculator,
  CheckCircle2,
  ExternalLink,
  HeartHandshake,
  Home,
  MessageCircle,
  NotebookPen,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { GuidedTour } from "@/components/GuidedTour";
import { SplashScreen } from "@/components/SplashScreen";
import { useCatatan } from "@/lib/useCatatan";
import { useJadwal } from "@/lib/useJadwal";
import {
  BAZNAS_PAY_URL,
  advanceJadwalDate,
  getDueStatus,
  rupiah,
  todayIsoDate,
  type JadwalZakat,
} from "@/lib/zakat";

const NAV_ITEMS = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/kalkulator", label: "Hitung", icon: Calculator },
  { to: "/tracker", label: "Tracker", icon: NotebookPen },
  { to: "/lembaga", label: "Lembaga", icon: Building2 },
  { to: "/chat", label: "Tanya AI", icon: MessageCircle },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [jadwal, setJadwal] = useJadwal();
  const [, setCatatan] = useCatatan();
  const [splashState, setSplashState] = useState({ checked: false, visible: false });
  const [isOffline, setIsOffline] = useState(false);
  const notifiedRef = useRef(false);

  // Daftarkan Service Worker agar PWA tetap berjalan saat offline
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOffline(!navigator.onLine);
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const handleSplashStatus = useCallback((status: { checked: boolean; visible: boolean }) => {
    setSplashState(status);
  }, []);

  const activeIndex = useMemo(() => {
    if (pathname.startsWith("/edukasi")) return 1;
    const idx = NAV_ITEMS.findIndex((item) =>
      item.to === "/" ? pathname === "/" : pathname.startsWith(item.to),
    );
    return idx >= 0 ? idx : 0;
  }, [pathname]);

  const ActiveIcon = NAV_ITEMS[activeIndex]!.icon;

  const dueItems = useMemo(() => {
    const today = todayIsoDate();
    return jadwal
      .filter((j) => j.aktif)
      .map((j) => ({ item: j, ...getDueStatus(j.jatuhTempo, today) }))
      .filter((x) => x.status === "hari-ini" || x.status === "terlewat");
  }, [jadwal]);

  useEffect(() => {
    if (pathname === "/demo") return;
    if (!splashState.checked || splashState.visible) return;
    if (notifiedRef.current || dueItems.length === 0) return;
    notifiedRef.current = true;
    const first = dueItems[0]!;
    toast.warning(`Pengingat: ${first.item.judul} (${rupiah(first.item.nominal)}) jatuh tempo!`, {
      duration: 6000,
    });
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      try {
        new Notification("ZakaTalk — Waktunya Membayar Zakat", {
          body: `${first.item.judul}: ${rupiah(first.item.nominal)} (${first.item.lembaga})`,
          icon: "/icons/icon-192.png",
        });
      } catch {
        /* ignore browser restriction */
      }
    }
  }, [dueItems, pathname, splashState.checked, splashState.visible]);

  const bayarJadwalCepat = (item: JadwalZakat) => {
    const today = todayIsoDate();
    setCatatan((prev) => [
      {
        id: crypto.randomUUID(),
        jenis: item.jenis,
        nominal: item.nominal,
        tanggal: today,
        lembaga: item.lembaga || "BAZNAS",
        ket: `${item.judul} (lunas tepat waktu)`,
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
    toast.success(`${item.judul} dicatat lunas! Jadwal dimajukan.`);
  };

  // Hitung posisi horizontal slot aktif (5 kolom dengan padding horizontal 20px)
  const slotCenterExpr = `20px + (100% - 40px) * ${(activeIndex + 0.5) / 5}`;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_oklch(0.92_0.03_155),_oklch(0.95_0.015_85))] font-sans sm:py-3">
      {pathname !== "/demo" && <SplashScreen onStatusChange={handleSplashStatus} />}
      <GuidedTour enabled={splashState.checked && !splashState.visible} />
      {/* Frame Full PWA (Mobile & Desktop konsisten seperti aplikasi PWA) */}
      <div className="relative mx-auto flex min-h-screen w-full max-w-[440px] flex-col overflow-x-hidden bg-background pb-28 shadow-[0_24px_70px_-20px_rgba(15,60,48,0.28)] sm:min-h-[calc(100vh-1.5rem)] sm:rounded-[2.25rem] sm:border sm:border-border/80">
        {isOffline && splashState.checked && !splashState.visible && (
          <div className="no-print flex items-center justify-center gap-1.5 border-b border-emerald-500/30 bg-emerald-950 px-3 py-1.5 text-[11px] font-medium text-emerald-100 sm:rounded-t-[2.25rem]">
            <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span className="truncate">
              Mode Offline · Kalkulator, Tracker &amp; Edukasi tetap aktif
            </span>
          </div>
        )}

        {pathname !== "/demo" &&
          splashState.checked &&
          !splashState.visible &&
          dueItems.length > 0 && (
            <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/50 bg-amber-50 px-4 py-2.5 text-xs text-amber-950 sm:rounded-t-[2.25rem]">
              <div className="flex min-w-0 items-center gap-2">
                <BellRing className="h-4 w-4 shrink-0 animate-pulse text-amber-600" />
                <p className="truncate font-semibold">
                  Bayar: {dueItems[0]!.item.judul} ({rupiah(dueItems[0]!.item.nominal)})
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={BAZNAS_PAY_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-600"
                >
                  Bayar
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => bayarJadwalCepat(dueItems[0]!.item)}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground hover:bg-primary/90"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  Lunas
                </button>
                <Link
                  to="/tracker"
                  className="rounded-lg border border-amber-400/60 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                >
                  Jadwal
                </Link>
              </div>
            </div>
          )}

        <main className="min-w-0 flex-1">
          <div key={pathname} className="animate-page-enter min-w-0 flex-1">
            {children}
          </div>
        </main>
      </div>

      {/* Bottom Navigation Bar dengan Curved Notch + Floating Orb (PC & Android) */}
      <nav
        aria-label="Navigasi utama"
        className="no-print fixed bottom-2.5 left-1/2 z-30 w-[calc(100%-1.25rem)] max-w-[420px] -translate-x-1/2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="relative h-[74px] w-full [filter:drop-shadow(0_10px_24px_rgba(15,60,48,0.16))]">
          {/* Lapisan Latar: Sayap Kiri + SVG Lekukan Notch + Sayap Kanan */}
          <div className="pointer-events-none absolute inset-0 flex overflow-hidden rounded-[1.5rem]">
            <div
              className="h-full bg-card transition-[width] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
              style={{ width: `calc(${slotCenterExpr} - 38px)` }}
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 76 74"
              preserveAspectRatio="none"
              className="h-full w-[76px] shrink-0 text-card"
            >
              <path
                fill="currentColor"
                d="M0 0 C8 0 12 13 17 22 C23 32 30 35 38 35 C46 35 53 32 59 22 C64 13 68 0 76 0 L76 74 L0 74 Z"
              />
            </svg>
            <div className="h-full flex-1 bg-card" />
          </div>

          {/* Orb Aktif Mengambang di atas Lekukan */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-[18px] z-20 grid h-[48px] w-[48px] place-items-center rounded-full bg-card shadow-[0_8px_20px_-6px_rgba(15,90,70,0.42)] ring-1 ring-border/40 transition-[left] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{ left: `calc(${slotCenterExpr} - 24px)` }}
          >
            <span className="relative grid h-[38px] w-[38px] place-items-center rounded-full bg-gradient-to-br from-primary via-[#18795e] to-[#2ea483] text-primary-foreground shadow-inner">
              <ActiveIcon className="h-[18px] w-[18px]" strokeWidth={2.3} />
              {NAV_ITEMS[activeIndex]!.to === "/tracker" && dueItems.length > 0 && (
                <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-amber-500" />
              )}
            </span>
          </div>

          {/* 5 Item Navigasi */}
          <div className="relative z-10 grid h-full grid-cols-5 px-5">
            {NAV_ITEMS.map(({ to, label, icon: Icon }, idx) => {
              const isActive = idx === activeIndex;
              return (
                <Link
                  key={to}
                  to={to}
                  activeOptions={{ exact: to === "/" }}
                  className="group relative flex flex-col items-center justify-end pb-2.5 pt-1 focus:outline-none"
                >
                  <span
                    className={`relative mb-1 transition-all duration-300 ${
                      isActive
                        ? "-translate-y-4 scale-75 opacity-0"
                        : "text-foreground/75 group-hover:text-primary group-active:scale-90"
                    }`}
                  >
                    <Icon className="h-[19px] w-[19px]" strokeWidth={1.9} />
                    {to === "/tracker" && dueItems.length > 0 && (
                      <span className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-amber-500" />
                    )}
                  </span>
                  <span
                    className={`whitespace-nowrap text-[11px] leading-snug transition-colors ${
                      isActive ? "font-bold text-foreground" : "font-medium text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}

export function PageHeader({ title, sub, badge }: { title: string; sub?: string; badge?: string }) {
  return (
    <header className="relative overflow-hidden rounded-b-[1.75rem] bg-hero px-5 pb-6 pt-6 text-primary-foreground shadow-soft">
      <div aria-hidden="true" className="pattern absolute inset-0 opacity-40" />
      <div
        aria-hidden="true"
        className="animate-float-slow pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-accent/20 blur-2xl"
      />
      <div className="relative">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold tracking-[0.16em]">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-foreground/15 backdrop-blur-sm">
              <HeartHandshake className="h-4 w-4" />
            </span>
            ZAKATALK
          </div>
          {badge ? (
            <span className="inline-flex max-w-[58%] items-center gap-1.5 truncate rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-2.5 py-1 text-[10px] font-semibold text-primary-foreground/95 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 shrink-0 text-accent" />
              <span className="truncate">{badge}</span>
            </span>
          ) : (
            <Sparkles className="h-5 w-5 text-accent" />
          )}
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
        {sub && <p className="mt-1.5 text-xs leading-relaxed text-primary-foreground/80">{sub}</p>}
      </div>
    </header>
  );
}
