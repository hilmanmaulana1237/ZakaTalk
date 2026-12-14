import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { AppShell } from "../components/AppShell";
import { Toaster } from "../components/ui/sonner";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ZakaTalk — Aplikasi Zakat, Wealth & Wellbeing" },
      {
        name: "description",
        content:
          "ZakaTalk adalah aplikasi web & PWA untuk menghitung zakat (Penghasilan, Maal, Perdagangan, Fitrah) sesuai acuan BAZNAS 2026, mencatat tracker amal, pengingat jadwal zakat, direktori lembaga resmi, dan Tanya AI edukasi zakat.",
      },
      {
        name: "keywords",
        content:
          "ZakaTalk, zakatalk.web.id, aplikasi zakat, kalkulator zakat, BAZNAS 2026, zakat penghasilan, zakat maal, zakat fitrah, tracker amal, pengingat haul",
      },
      { name: "application-name", content: "ZakaTalk" },
      { name: "robots", content: "index, follow" },
      {
        name: "google-site-verification",
        content: "kdCMzZACit3qnnzyXuZjKfqxWY_pWYl5eFgwjjazdXk",
      },
      { name: "theme-color", content: "#0f5a46" },
      { property: "og:site_name", content: "ZakaTalk" },
      { property: "og:locale", content: "id_ID" },
      { property: "og:title", content: "ZakaTalk — Aplikasi Zakat, Wealth & Wellbeing" },
      {
        property: "og:description",
        content:
          "Hitung zakat dengan harga emas realtime & beras 38 provinsi, kelola tracker amal, atur jadwal pengingat, dan tanya AI zakat berbasis rujukan BAZNAS.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/icons/icon.svg", type: "image/svg+xml" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const ZAKATALK_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "ZakaTalk",
  alternateName: "ZakaTalk — Aplikasi Zakat, Wealth & Wellbeing",
  url: "https://zakatalk.web.id",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web, Android, iOS",
  inLanguage: "id-ID",
  softwareVersion: "1.9.0",
  description:
    "Aplikasi PWA kalkulator zakat BAZNAS 2026, tracker amal dengan ekspor PDF, jadwal pengingat zakat rutin, direktori lembaga resmi, dan asisten AI edukasi zakat.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "IDR",
  },
  publisher: {
    "@type": "Organization",
    name: "ZakaTalk — Kelompok 7 Teknik Informatika UIN Sunan Gunung Djati Bandung",
    url: "https://zakatalk.web.id",
  },
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <HeadContent />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ZAKATALK_JSON_LD }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <AppShell>
        <Outlet />
      </AppShell>
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  );
}
