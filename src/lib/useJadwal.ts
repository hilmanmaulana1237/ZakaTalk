import { useCallback, useEffect, useState } from "react";
import { loadJadwal, saveJadwal, type JadwalZakat } from "./zakat";

export function useJadwal() {
  const [jadwal, setJadwal] = useState<JadwalZakat[]>([]);

  useEffect(() => {
    setJadwal(loadJadwal());
    const sync = () => setJadwal(loadJadwal());
    const onStorage = (e: StorageEvent) => {
      if (e.key === "zakatalk-jadwal") sync();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("zakatalk-jadwal-updated", sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("zakatalk-jadwal-updated", sync);
    };
  }, []);

  const update = useCallback((next: JadwalZakat[] | ((prev: JadwalZakat[]) => JadwalZakat[])) => {
    setJadwal((prev) => {
      const resolved = typeof next === "function" ? next(prev) : next;
      saveJadwal(resolved);
      return resolved;
    });
  }, []);

  return [jadwal, update] as const;
}
