import { useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowRight, Compass, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export const TOUR_DONE_KEY = "zakatalk-tour-done";

const TOUR_STEPS = [
  {
    path: "/",
    title: "1. Beranda & Ringkasan",
    desc: "Pantau total amal dan progres bulanan. Semua catatan tersimpan aman di cache perangkat Anda.",
    cta: "Coba Kalkulator",
    nextPath: "/kalkulator",
  },
  {
    path: "/kalkulator",
    title: "2. Coba Hitung Zakat",
    desc: "Pilih jenis zakat, masukkan nominal (emas realtime & beras 38 provinsi otomatis tersedia), lalu simpan atau unduh PDF.",
    cta: "Coba Tracker",
    nextPath: "/tracker",
  },
  {
    path: "/tracker",
    title: "3. Tracker & Pengingat",
    desc: "Catat amal, ekspor CSV/PDF, atau buat jadwal rutin bulanan/tahunan agar tidak lupa menunaikan zakat.",
    cta: "Coba Tanya AI",
    nextPath: "/chat",
  },
  {
    path: "/chat",
    title: "4. Tanya AI & Lembaga",
    desc: "Tanyakan fikih zakat ke AI berbasis rujukan BAZNAS, lalu salurkan lewat kanal resmi di menu Lembaga.",
    cta: "Selesai & Mulai",
    nextPath: "/",
  },
] as const;

export function startGuidedTour() {
  try {
    localStorage.removeItem(TOUR_DONE_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("zakatalk-tour-start"));
}

export function GuidedTour({ enabled }: { enabled: boolean }) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!enabled || pathname === "/demo") {
      setOpen(false);
      return;
    }
    try {
      const done = localStorage.getItem(TOUR_DONE_KEY);
      if (!done) {
        setStep(0);
        setOpen(true);
      }
    } catch {
      /* ignore */
    }
  }, [enabled, pathname]);

  useEffect(() => {
    const onReplay = () => {
      setStep(0);
      setOpen(true);
      navigate({ to: "/" });
    };
    window.addEventListener("zakatalk-tour-start", onReplay);
    return () => window.removeEventListener("zakatalk-tour-start", onReplay);
  }, [navigate]);

  const finish = useCallback(() => {
    setOpen(false);
    try {
      localStorage.setItem(TOUR_DONE_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);

  const next = () => {
    const current = TOUR_STEPS[step]!;
    if (step >= TOUR_STEPS.length - 1) {
      finish();
      navigate({ to: "/" });
      return;
    }
    const nextIdx = step + 1;
    setStep(nextIdx);
    navigate({ to: current.nextPath });
  };

  if (!open || !enabled || pathname === "/demo") return null;

  const current = TOUR_STEPS[step]!;

  return (
    <div
      role="dialog"
      aria-label="Panduan interaktif ZakaTalk"
      className="animate-fade-up fixed left-1/2 top-3 z-[60] w-[calc(100%-1.5rem)] max-w-[416px] -translate-x-1/2 sm:top-5"
    >
      <div className="rounded-3xl border-2 border-primary/80 bg-card/95 p-4 shadow-[0_18px_45px_-14px_rgba(15,60,48,0.4)] backdrop-blur-xl">
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
            <Compass className="h-3 w-3" />
            Tur Fitur ({step + 1}/{TOUR_STEPS.length})
          </span>
          <button
            type="button"
            onClick={finish}
            aria-label="Tutup panduan"
            className="rounded-full p-1 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="mt-2 flex items-center gap-1.5 font-display text-base font-bold text-foreground">
          <Sparkles className="h-4 w-4 text-accent" />
          {current.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{current.desc}</p>

        {/* Progress Dots + Actions */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === step ? "w-5 bg-primary" : "w-1.5 bg-primary/25"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={finish}
              className="px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Lewati
            </button>
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90 active:scale-95"
            >
              {current.cta}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
