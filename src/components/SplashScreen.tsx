import { HeartHandshake } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export const SPLASH_LAST_ACTIVE_KEY = "zakatalk-last-active";
export const SPLASH_INACTIVITY_MS = 20 * 60 * 1000; // 20 menit

export function shouldShowSplash(
  lastActiveRaw: string | null,
  now = Date.now(),
  forceSplash = false,
): boolean {
  if (forceSplash) return true;
  if (!lastActiveRaw) return true;
  const ts = Number(lastActiveRaw);
  if (!Number.isFinite(ts) || ts <= 0) return true;
  return now - ts >= SPLASH_INACTIVITY_MS;
}

export function SplashScreen({
  onStatusChange,
}: {
  onStatusChange?: (status: { checked: boolean; visible: boolean }) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const lastActiveRef = useRef<number>(0);
  const lastWriteRef = useRef<number>(0);

  const report = useCallback(
    (isVisible: boolean) => {
      onStatusChange?.({ checked: true, visible: isVisible });
    },
    [onStatusChange],
  );

  const markActive = useCallback((forceWrite = false) => {
    const now = Date.now();
    lastActiveRef.current = now;
    if (forceWrite || now - lastWriteRef.current >= 10_000) {
      lastWriteRef.current = now;
      try {
        localStorage.setItem(SPLASH_LAST_ACTIVE_KEY, String(now));
      } catch {
        /* ignore storage error */
      }
    }
  }, []);

  const dismiss = useCallback(() => {
    setFading(true);
    markActive(true);
    window.setTimeout(() => {
      setVisible(false);
      setFading(false);
      report(false);
    }, 420);
  }, [markActive, report]);

  // Cek saat pertama masuk apakah baru buka atau sudah tidak aktif >= 20 menit
  useEffect(() => {
    const force = new URLSearchParams(window.location.search).get("splash") === "1";
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(SPLASH_LAST_ACTIVE_KEY);
    } catch {
      raw = null;
    }

    if (shouldShowSplash(raw, Date.now(), force)) {
      setVisible(true);
      setFading(false);
      report(true);
    } else {
      markActive(true);
      report(false);
    }
  }, [markActive, report]);

  // Auto-tutup splash setelah 2.4 detik
  useEffect(() => {
    if (!visible) return;
    const fadeTimer = window.setTimeout(() => dismiss(), 2400);
    return () => window.clearTimeout(fadeTimer);
  }, [visible, dismiss]);

  // Pantau aktivitas pengguna & cek idle 20 menit selama tab terbuka atau saat kembali aktif
  useEffect(() => {
    if (!visible) {
      const onActivity = () => markActive(false);
      const checkIdle = () => {
        let stored: string | null = null;
        try {
          stored = localStorage.getItem(SPLASH_LAST_ACTIVE_KEY);
        } catch {
          stored = String(lastActiveRef.current || Date.now());
        }
        if (shouldShowSplash(stored, Date.now(), false)) {
          setVisible(true);
          setFading(false);
          report(true);
        }
      };

      const onVisibility = () => {
        if (document.visibilityState === "visible") {
          checkIdle();
        }
      };

      window.addEventListener("pointerdown", onActivity, { passive: true });
      window.addEventListener("keydown", onActivity, { passive: true });
      window.addEventListener("touchstart", onActivity, { passive: true });
      window.addEventListener("scroll", onActivity, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);

      const interval = window.setInterval(checkIdle, 30_000);

      return () => {
        window.removeEventListener("pointerdown", onActivity);
        window.removeEventListener("keydown", onActivity);
        window.removeEventListener("touchstart", onActivity);
        window.removeEventListener("scroll", onActivity);
        document.removeEventListener("visibilitychange", onVisibility);
        window.clearInterval(interval);
      };
    }
    return undefined;
  }, [visible, markActive, report]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Splash screen ZakaTalk"
      onClick={dismiss}
      className={`fixed inset-y-0 left-1/2 z-[100] flex w-full max-w-[440px] -translate-x-1/2 cursor-pointer flex-col justify-between overflow-hidden bg-[#f8f5ec] transition-all duration-500 ease-out sm:inset-y-3 sm:rounded-[2.25rem] sm:shadow-2xl ${
        fading ? "pointer-events-none scale-[1.03] opacity-0" : "scale-100 opacity-100"
      }`}
    >
      <img
        src="/images/splash-bg.jpg"
        alt="Ilustrasi ZakaTalk"
        className="absolute inset-0 h-full w-full object-cover object-bottom"
      />

      {/* Judul di ruang atas dalam lengkungan gerbang Islami */}
      <div className="animate-fade-up relative z-10 flex flex-col items-center px-6 pt-16 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-hero text-primary-foreground shadow-soft ring-4 ring-white/70">
          <HeartHandshake className="h-7 w-7" />
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary">
          ZakaTalk
        </h1>
        <p className="mt-1 text-xs font-semibold tracking-wide text-foreground/80">
          Zakat, Wealth &amp; Wellbeing
        </p>
      </div>

      {/* Indikator bawah */}
      <div className="relative z-10 flex flex-col items-center gap-2 bg-gradient-to-t from-black/35 via-black/10 to-transparent px-6 pb-8 pt-10">
        <span className="rounded-full bg-card/90 px-4 py-1.5 text-[11px] font-semibold text-foreground shadow-sm backdrop-blur-md">
          Ketuk layar untuk masuk
        </span>
      </div>
    </div>
  );
}
