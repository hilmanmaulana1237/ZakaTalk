import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AnimatedRupiah, SmoothProgress } from "@/components/Motion";
import { SPLASH_INACTIVITY_MS, shouldShowSplash } from "@/components/SplashScreen";
import { downloadTrackerPdf, downloadZakatPdf } from "@/lib/pdf";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
      it.each([
        "/",
        "/kalkulator",
        "/tracker",
        "/lembaga",
        "/chat",
        "/demo",
        "/api/chat",
        "/api/market-prices",
      ])("matches a page for %s instead of falling back to not found", (path) => {
        const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

        const matches = router.matchRoutes(path);

      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    });
});

describe("Motion components", () => {
  it("renders AnimatedRupiah in IDR format and clamps SmoothProgress", () => {
    const { container } = render(
      <div>
        <AnimatedRupiah value={250000} />
        <SmoothProgress percent={140} />
      </div>,
    );

    expect(screen.getByText(/250\.000/)).toBeInTheDocument();
    const bar = container.querySelector('[style*="width: 100%"]');
    expect(bar).not.toBeNull();
    expect(typeof downloadZakatPdf).toBe("function");
    expect(typeof downloadTrackerPdf).toBe("function");
  });

  it("shows splash on first entry or after 20 minutes of inactivity, not before", () => {
    const now = 1_700_000_000_000;
    expect(shouldShowSplash(null, now)).toBe(true);
    expect(shouldShowSplash(String(now - (SPLASH_INACTIVITY_MS - 1000)), now)).toBe(false);
    expect(shouldShowSplash(String(now - SPLASH_INACTIVITY_MS), now)).toBe(true);
    expect(shouldShowSplash(String(now - 5000), now, true)).toBe(true);
  });
});
