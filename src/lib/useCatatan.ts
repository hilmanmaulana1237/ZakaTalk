import { useCallback, useEffect, useState } from "react";
import { loadCatatan, saveCatatan, type Catatan } from "./zakat";

export function useCatatan() {
  const [data, setData] = useState<Catatan[]>([]);

  useEffect(() => {
    setData(loadCatatan());
    const sync = () => setData(loadCatatan());
    const onStorage = (e: StorageEvent) => {
      if (e.key === "zakatalk-catatan") sync();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("zakatalk-catatan-updated", sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("zakatalk-catatan-updated", sync);
    };
  }, []);

  const update = useCallback((next: Catatan[] | ((prev: Catatan[]) => Catatan[])) => {
    setData((prev) => {
      const resolved = typeof next === "function" ? next(prev) : next;
      saveCatatan(resolved);
      return resolved;
    });
  }, []);

  return [data, update] as const;
}
