import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { MarketPricesResponse } from "./market";
import { DEFAULT_EMAS } from "./zakat";

const FALLBACK_DATA: MarketPricesResponse = {
  emasPerGram: DEFAULT_EMAS,
  xauUsd: null,
  usdIdr: null,
  sourceMode: "fallback",
  emasSource: "Acuan Lokal ZakaTalk",
  fetchedAt: "",
  berasUpdatedLabel: "Acuan Regional 26 Kota + Rata-rata Nasional",
};

async function fetchMarketPrices(refresh = false): Promise<MarketPricesResponse> {
  const res = await fetch(refresh ? "/api/market-prices?refresh=1" : "/api/market-prices");
  if (!res.ok) throw new Error("Gagal memuat harga pasar");
  return (await res.json()) as MarketPricesResponse;
}

export function useMarketPrices() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["market-prices"],
    queryFn: () => fetchMarketPrices(false),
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
