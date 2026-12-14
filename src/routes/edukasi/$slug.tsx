import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  ExternalLink,
  Scale,
  ScrollText,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/AppShell";
import { FadeUp } from "@/components/Motion";
import { BAZNAS_GUIDE_LIST, getBaznasGuide } from "@/lib/baznas-guides";
import { BAZNAS_PAY_URL } from "@/lib/zakat";

export const Route = createFileRoute("/edukasi/$slug")({
  head: ({ params }) => {
    const g = getBaznasGuide(params.slug);
    return {
      meta: [
        { title: `${g.title} — Pengetahuan Zakat ZakaTalk` },
        { name: "description", content: g.pengertian.slice(0, 155) },
        { property: "og:title", content: `${g.title} — ZakaTalk` },
        { property: "og:description", content: g.subtitle },
        { property: "og:url", content: `https://zakatalk.web.id/edukasi/${g.slug}` },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `https://zakatalk.web.id/edukasi/${g.slug}` }],
    };
  },
  component: EdukasiDetailPage,
});

function EdukasiDetailPage() {
  const { slug } = Route.useParams();
  const guide = getBaznasGuide(slug);

  return (
    <div className="pb-6">
      <PageHeader title={guide.title} sub={guide.subtitle} badge="Referensi BAZNAS RI" />

      <div className="space-y-4 p-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/kalkulator"
            search={{ tab: guide.kategori }}
            className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-3 py-2 text-xs font-semibold text-foreground shadow-sm transition hover:bg-secondary"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-primary" />
            Kembali ke Kalkulator
          </Link>
          <a
            href={guide.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-primary/25 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/15"
          >
            baznas.go.id
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {/* Navigasi Cepat Semua Jenis Zakat BAZNAS */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {BAZNAS_GUIDE_LIST.map((item) => {
            const active = item.slug === guide.slug;
            return (
              <Link
                key={item.slug}
                to="/edukasi/$slug"
                params={{ slug: item.slug }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "surface-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.shortLabel}
              </Link>
            );
          })}
        </div>

        <FadeUp index={0}>
          <section className="surface-card rounded-3xl p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold">
              <BookOpen className="h-4 w-4 text-primary" />
              Pengertian
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">{guide.pengertian}</p>
          </section>
        </FadeUp>

        <FadeUp index={1}>
          <section className="rounded-3xl border border-primary/25 bg-secondary/70 p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-primary">
              <Scale className="h-4 w-4" />
              Rumus &amp; Contoh Hitung
            </h2>
            <div className="mt-2.5 rounded-2xl border bg-card p-3 font-mono text-xs font-semibold text-foreground">
              {guide.rumus}
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
              <b className="text-foreground">Contoh BAZNAS:</b> {guide.contoh}
            </p>
          </section>
        </FadeUp>

        <FadeUp index={2}>
          <section className="surface-card rounded-3xl p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Syarat Wajib
            </h2>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-foreground/90">
              {guide.syarat.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </FadeUp>

        {guide.extraList && (
          <FadeUp index={3}>
            <section className="surface-card rounded-3xl p-4 sm:p-5">
              <h2 className="font-display text-base font-bold">{guide.extraListTitle}</h2>
              <ul className="mt-2.5 grid gap-1.5 text-xs text-foreground/90">
                {guide.extraList.map((item) => (
                  <li key={item} className="rounded-xl bg-secondary/65 px-3 py-2 font-medium">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </FadeUp>
        )}

        <FadeUp index={4}>
          <section className="surface-card rounded-3xl p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold">
              <ScrollText className="h-4 w-4 text-primary" />
              Dalil &amp; Landasan
            </h2>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-muted-foreground">
              {guide.dalil.map((d) => (
                <li key={d} className="rounded-2xl bg-secondary/50 p-3 text-foreground/90">
                  {d}
                </li>
              ))}
            </ul>
          </section>
        </FadeUp>

        <FadeUp index={5}>
          <section className="surface-card rounded-3xl p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold">
              <Wallet className="h-4 w-4 text-primary" />
              Cara Menunaikan
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{guide.caraBayar}</p>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <a
                href={BAZNAS_PAY_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-3 text-xs font-bold text-accent-foreground shadow-sm transition hover:bg-accent/90 sm:col-span-2"
              >
                <Wallet className="h-3.5 w-3.5" />
                Bayar {guide.kategori} di bayarzakat.baznas.go.id
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <Link
                to="/kalkulator"
                search={{ tab: guide.kategori }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-3 text-xs font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90"
              >
                <Calculator className="h-3.5 w-3.5" />
                Hitung Zakat {guide.kategori}
              </Link>
              <a
                href={guide.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border bg-background px-4 py-3 text-xs font-semibold text-foreground transition hover:bg-secondary"
              >
                Sumber Resmi BAZNAS
                <ExternalLink className="h-3.5 w-3.5 text-primary" />
              </a>
            </div>
          </section>
        </FadeUp>
      </div>
    </div>
  );
}
