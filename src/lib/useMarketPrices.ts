import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { MarketPricesResponse } from "./market";
import { DEFAULT_EMAS } from "./zakat";

const MARKET_CACHE_KEY = "zakatalk-market-cache";

const FALLBACK_DATA: MarketPricesResponse = {
  emasPerGram: DEFAULT_EMAS,
  xauUsd: null,
  usdIdr: null,
  sourceMode: "fallback",
  emasSource: "Acuan Lokal ZakaTalk",
  fetchedAt: "",
  berasUpdatedLabel: "38 Provinsi (14 Des 2026)",
};

function readCachedPrices(): MarketPricesResponse | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem(MARKET_CACHE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as MarketPricesResponse;
    return parsed?.emasPerGram > 0 ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function writeCachedPrices(data: MarketPricesResponse) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MARKET_CACHE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

async function fetchMarketPrices(refresh = false): Promise<MarketPricesResponse> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return readCachedPrices() ?? FALLBACK_DATA;
  }
  try {
    const res = await fetch(refresh ? "/api/market-prices?refresh=1" : "/api/market-prices");
    if (!res.ok) throw new Error("Gagal memuat harga pasar");
    const json = (await res.json()) as MarketPricesResponse;
    writeCachedPrices(json);
    return json;
  } catch {
    return readCachedPrices() ?? FALLBACK_DATA;
  }
}

export function useMarketPrices() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["market-prices"],
    queryFn: () => fetchMarketPrices(false),
    initialData: readCachedPrices,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const refresh = async () => {
    const fresh = await fetchMarketPrices(true);
    queryClient.setQueryData(["market-prices"], fresh);
    return fresh;
  };

  return {
    prices: query.data ?? FALLBACK_DATA,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    refresh,
  };
}
