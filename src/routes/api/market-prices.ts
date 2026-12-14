import { createFileRoute } from "@tanstack/react-router";
import { BERAS_UPDATED_DATE, TROY_OUNCE_IN_GRAMS, type MarketPricesResponse } from "@/lib/market";
import { DEFAULT_EMAS } from "@/lib/zakat";

export const Route = createFileRoute("/api/market-prices")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const forceRefresh = url.searchParams.get("refresh") === "1";
        const nowIso = new Date().toISOString();

        try {
          const [goldRes, fxRes] = await Promise.all([
            fetch("https://api.gold-api.com/price/XAU", {
              signal: AbortSignal.timeout(5500),
              cache: forceRefresh ? "no-store" : "default",
            }),
            fetch("https://open.er-api.com/v6/latest/USD", {
              signal: AbortSignal.timeout(5500),
              cache: forceRefresh ? "no-store" : "default",
            }),
          ]);

          if (!goldRes.ok || !fxRes.ok) {
            throw new Error("Upstream price service error");
          }

          const goldJson = (await goldRes.json()) as { price?: number };
          const fxJson = (await fxRes.json()) as { rates?: { IDR?: number } };

          const xauUsd = typeof goldJson.price === "number" ? goldJson.price : null;
          const usdIdr = typeof fxJson.rates?.IDR === "number" ? fxJson.rates.IDR : null;

          if (!xauUsd || !usdIdr) {
            throw new Error("Invalid price payload");
          }

          const emasPerGram = Math.round((xauUsd / TROY_OUNCE_IN_GRAMS) * usdIdr);

          const payload: MarketPricesResponse = {
            emasPerGram,
            xauUsd,
            usdIdr,
            sourceMode: "realtime",
            emasSource: "Spot XAU/USD × USD/IDR",
            fetchedAt: nowIso,
            berasUpdatedLabel: BERAS_UPDATED_DATE,
          };

          return new Response(JSON.stringify(payload), {
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": forceRefresh ? "no-store" : "public, max-age=300",
            },
          });
        } catch {
          const fallback: MarketPricesResponse = {
            emasPerGram: DEFAULT_EMAS,
            xauUsd: null,
            usdIdr: null,
            sourceMode: "fallback",
            emasSource: "Acuan lokal (offline)",
            fetchedAt: nowIso,
            berasUpdatedLabel: BERAS_UPDATED_DATE,
          };

          return new Response(JSON.stringify(fallback), {
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
            },
          });
        }
      },
    },
  },
});
