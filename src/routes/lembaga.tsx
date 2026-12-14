import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type CSSProperties } from "react";
import {
  BadgeCheck,
  BookOpen,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  Search,
} from "lucide-react";
import { PageHeader } from "@/components/AppShell";
import { FadeUp } from "@/components/Motion";
import { AYAT_LANDASAN, EDUKASI_TOPICS, LEMBAGA_LIST, type KategoriLembaga } from "@/lib/knowledge";
import { BAZNAS_PAY_URL } from "@/lib/zakat";

export const Route = createFileRoute("/lembaga")({
  head: () => ({
    meta: [
      { title: "Lembaga & Edukasi — ZakaTalk" },
      { name: "description", content: "Direktori BAZNAS & LAZ resmi serta panduan ringkas zakat." },
      { property: "og:title", content: "Lembaga & Edukasi — ZakaTalk" },
      { property: "og:description", content: "Direktori BAZNAS, LAZ resmi, dan materi ZISWAF." },
      { property: "og:url", content: "https://zakatalk.web.id/lembaga" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://zakatalk.web.id/lembaga" }],
  }),
  component: Lembaga,
});

const KATEGORI_FILTER: Array<KategoriLembaga | "Semua"> = [
  "Semua",
  "BAZNAS",
  "LAZ Nasional",
  "Lembaga Wakaf",
];

function Lembaga() {
  const [kategori, setKategori] = useState<KategoriLembaga | "Semua">("Semua");
  const [search, setSearch] = useState("");
  const [openTopic, setOpenTopic] = useState<string>(EDUKASI_TOPICS[0]!.id);

  const filteredLembaga = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LEMBAGA_LIST.filter((l) => kategori === "Semua" || l.kategori === kategori).filter(
      (l) =>
        !q ||
        l.nama.toLowerCase().includes(q) ||
        l.program.some((p) => p.toLowerCase().includes(q)),
    );
  }, [kategori, search]);

  return (
    <div className="pb-6">
      <PageHeader
        title="Lembaga & Edukasi"
        sub="Lembaga penyalur zakat resmi dan panduan singkat zakat"
        badge="Terverifikasi 14 Des 2026"
      />

      <div className="space-y-4 p-4">
        <FadeUp index={0} className="space-y-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari lembaga atau program…"
              className="w-full rounded-2xl border bg-card py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {KATEGORI_FILTER.map((kat) => (
              <button
                key={kat}
                type="button"
                onClick={() => setKategori(kat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  kategori === kat
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "surface-card text-muted-foreground"
                }`}
              >
                {kat}
              </button>
            ))}
          </div>
        </FadeUp>

        <section className="space-y-3">
          {filteredLembaga.map((l, idx) => (
            <div
              key={l.id}
              style={{ "--stagger": idx } as CSSProperties}
              className="animate-fade-up surface-card interactive-card flex flex-col justify-between rounded-3xl p-4 sm:p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
                      {l.kategori}
                    </span>
                    <h2 className="mt-1.5 font-display text-lg font-bold">{l.nama}</h2>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {l.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{l.deskripsi}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {l.program.map((p) => (
                    <span
                      key={p}
                      className="rounded-lg bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <span className="text-[11px] text-muted-foreground">Cek: {l.verifiedAt}</span>
                <div className="flex items-center gap-1.5">
                  {l.id === "baznas" && (
                    <a
                      href={BAZNAS_PAY_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl bg-accent px-3 py-2 text-xs font-bold text-accent-foreground hover:bg-accent/90"
                    >
                      Bayar Zakat
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    Situs Resmi
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </section>

        <div className="space-y-5">
          <FadeUp index={1} className="space-y-2.5">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <GraduationCap className="h-5 w-5 text-primary" />
              Edukasi Singkat
            </h2>
            {EDUKASI_TOPICS.map((topic) => {
              const isOpen = openTopic === topic.id;
              return (
                <div key={topic.id} className="surface-card overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setOpenTopic(isOpen ? "" : topic.id)}
                    className="flex w-full items-center justify-between gap-3 p-3.5 text-left"
                  >
                    <div>
                      <p className="text-sm font-bold">{topic.judul}</p>
                      <p className="text-xs text-muted-foreground">{topic.ringkas}</p>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-primary transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="animate-page-enter border-t bg-background/60 px-4 py-3 text-xs">
                      <ul className="list-disc space-y-1 pl-4 text-foreground/90">
                        {topic.detail.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                      <p className="mt-2 text-[11px] font-semibold text-primary">
                        Sumber: {topic.rujukan}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </FadeUp>

          <FadeUp index={2} className="space-y-2.5">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <BookOpen className="h-5 w-5 text-primary" />
              Dalil Al-Qur&apos;an
            </h2>
            {AYAT_LANDASAN.map((x) => (
              <div
                key={x.sumber}
                className="rounded-2xl border border-accent/40 border-l-4 border-l-accent bg-secondary p-4 shadow-sm"
              >
                <p className="text-xs font-bold text-primary">
                  {x.sumber} · {x.judul}
                </p>
                <p className="mt-1 text-xs italic leading-relaxed text-foreground">“{x.teks}”</p>
              </div>
            ))}
          </FadeUp>
        </div>
      </div>
    </div>
  );
}
