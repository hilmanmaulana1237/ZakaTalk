import { QueryClient } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  rootRouteId,
} from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";

import { GuidedTour, TOUR_DONE_KEY } from "@/components/GuidedTour";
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
    "/edukasi/saham",
    "/edukasi/mal",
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

  it("requires trying each highlighted component before advancing across all 4 steps", async () => {
    localStorage.removeItem(TOUR_DONE_KEY);

    const rootRoute = createRootRoute({
      component: () => (
        <>
          <GuidedTour enabled={true} />
          <Outlet />
        </>
      ),
    });

    const routeMap: Record<string, ReactElement> = {
      "/": (
        <div data-tour="home-filter">
          <button type="button">Bulan ini</button>
        </div>
      ),
      "/kalkulator": (
        <div data-tour="calc-form">
          <input aria-label="Gaji" />
        </div>
      ),
      "/tracker": (
        <div data-tour="tracker-tabs">
          <button type="button">Jadwal &amp; Notifikasi</button>
        </div>
      ),
      "/chat": (
        <div data-tour="chat-input">
          <input aria-label="Tanya" />
        </div>
      ),
    };

    const routes = Object.entries(routeMap).map(([path, element]) =>
      createRoute({
        getParentRoute: () => rootRoute,
        path,
        component: () => element,
      }),
    );
    const router = createRouter({
      routeTree: rootRoute.addChildren(routes),
      history: createMemoryHistory({ initialEntries: ["/"] }),
      context: { queryClient: new QueryClient() },
    });

    render(<RouterProvider router={router} />);

    expect(await screen.findByText(/Tur Fitur \(1\/4\)/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Coba Dulu/i })).toBeDisabled();

    await waitFor(() => {
      fireEvent.click(screen.getByRole("button", { name: /Bulan ini/i }));
      expect(screen.getByRole("button", { name: /Lanjut: Kalkulator/i })).toBeEnabled();
    });
    fireEvent.click(screen.getByRole("button", { name: /Lanjut: Kalkulator/i }));
    await waitFor(() => {
      expect(screen.getByText(/Tur Fitur \(2\/4\)/)).toBeInTheDocument();
      expect(router.state.location.pathname).toBe("/kalkulator");
    });

    expect(screen.getByRole("button", { name: /Coba Dulu/i })).toBeDisabled();
    fireEvent.input(screen.getByLabelText("Gaji"), { target: { value: "10000000" } });
    fireEvent.click(await screen.findByRole("button", { name: /Lanjut: Tracker/i }));
    await waitFor(() => {
      expect(screen.getByText(/Tur Fitur \(3\/4\)/)).toBeInTheDocument();
      expect(router.state.location.pathname).toBe("/tracker");
    });

    expect(screen.getByRole("button", { name: /Coba Dulu/i })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /Jadwal/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Lanjut: Tanya AI/i }));
    await waitFor(() => {
      expect(screen.getByText(/Tur Fitur \(4\/4\)/)).toBeInTheDocument();
      expect(router.state.location.pathname).toBe("/chat");
    });

    expect(screen.getByRole("button", { name: /Coba Dulu/i })).toBeDisabled();
    fireEvent.input(screen.getByLabelText("Tanya"), { target: { value: "Apa itu nisab?" } });
    fireEvent.click(await screen.findByRole("button", { name: /Selesai & Mulai/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(router.state.location.pathname).toBe("/");
      expect(localStorage.getItem(TOUR_DONE_KEY)).toBe("1");
    });
  });
});
