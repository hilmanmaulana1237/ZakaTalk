import rawKnowledge from "./zakat-knowledge.json";

export interface KnowledgeSource {
  publisher: string;
  title: string;
  url: string;
  format: "pdf" | "html";
  sha256?: string;
  pages?: number;
}

export interface KnowledgeReference {
  source_id: string;
  locator: string;
  pdf_page?: number;
  url: string;
}

export interface KnowledgeChunk {
  id: string;
  topic: string;
  question: string;
  answer: string;
  text: string;
  references: KnowledgeReference[];
  year?: number;
  region?: string;
  variant?: string;
  idr_per_person?: number;
}

interface KnowledgeDataset {
  name: string;
  version: string;
  reviewed_on: string;
  sources: Record<string, KnowledgeSource>;
  retrieval: {
    index: string;
    rules: string[];
  };
  annual_parameters: {
    "2026": {
      income: {
        source_ids: string[];
        monthly_idr: number;
        annual_idr: number;
        scope: string;
      };
      fitrah: {
        source_ids: string[];
        province: string;
        ramadan_hijri: number;
        idr_per_person: Record<string, Record<string, number>>;
      };
    };
  };
  calculators: Record<string, unknown>;
  chunks: KnowledgeChunk[];
}

export const KNOWLEDGE_DATASET = rawKnowledge as KnowledgeDataset;

const SYNONYM_MAP: Record<string, string> = {
  nishab: "nisab",
  muzakki: "muzaki",
  mustahiq: "mustahik",
  profesi: "penghasilan",
  gaji: "penghasilan",
  maal: "mal",
  dagang: "perniagaan",
  perdagangan: "perniagaan",
  toko: "perniagaan",
  omzet: "perniagaan",
  sawah: "pertanian",
  padi: "gabah",
  kambing: "peternakan",
  sapi: "peternakan",
  unta: "peternakan",
  kab: "kabupaten",
};

const STOPWORDS = new Set([
  "apa",
  "itu",
  "yang",
  "dan",
  "di",
  "ke",
  "dari",
  "untuk",
  "atau",
  "pada",
  "berapa",
  "bagaimana",
  "jika",
  "bila",
  "apakah",
  "dengan",
  "tahun",
  "per",
  "orang",
  "dalam",
  "saya",
  "kamu",
  "ini",
  "terkait",
  "tentang",
]);

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w))
    .map((w) => SYNONYM_MAP[w] ?? w);
}

function extractYears(text: string): number[] {
  const matches = text.match(/\b20\d{2}\b/g);
  if (!matches) return [];
  return [...new Set(matches.map(Number))];
}

function extractFitrahMentions(query: string): {
  matchedRegions: string[];
  isAmbiguousRegion: boolean;
  needsVariant?: { region: string; variants: string[] };
  unsupportedRegion?: string;
} {
  const q = query.toLowerCase();
  const isFitrahQuery = q.includes("fitrah") || q.includes("beras") || q.includes("ramadan");
  if (!isFitrahQuery) {
    return { matchedRegions: [], isAmbiguousRegion: false };
  }

  const allRegions = Object.keys(KNOWLEDGE_DATASET.annual_parameters["2026"].fitrah.idr_per_person);
  const exact = allRegions.filter((r) => q.includes(r.toLowerCase()));
  if (exact.length > 0) {
    const picked = exact[0]!;
    const variantsMap = KNOWLEDGE_DATASET.annual_parameters["2026"].fitrah.idr_per_person[picked]!;
    const variants = Object.keys(variantsMap);
    if (variants.length > 1 && !variants.some((v) => q.includes(v.toLowerCase()))) {
      return {
        matchedRegions: exact,
        isAmbiguousRegion: false,
        needsVariant: { region: picked, variants },
      };
    }
    return { matchedRegions: exact, isAmbiguousRegion: false };
  }

  // Cek nama kota/kabupaten tanpa prefiks (mis. "Bandung" ambigu antara Kota/Kab/KBB)
  const stems = new Set<string>();
  for (const r of allRegions) {
    const clean = r.toLowerCase().replace(/^(kota|kabupaten)\s+/, "");
    const firstWord = clean.split(/\s+/)[0]!;
    if (q.includes(clean) || (firstWord.length > 4 && q.includes(firstWord))) {
      stems.add(r);
    }
  }

  if (stems.size > 1) {
    return { matchedRegions: [...stems], isAmbiguousRegion: true };
  }
  if (stems.size === 1) {
    const [only] = [...stems];
    const variants = Object.keys(
      KNOWLEDGE_DATASET.annual_parameters["2026"].fitrah.idr_per_person[only!]!,
    );
    if (variants.length > 1 && !variants.some((v) => q.includes(v.toLowerCase()))) {
      return {
        matchedRegions: [only!],
        isAmbiguousRegion: false,
        needsVariant: { region: only!, variants },
      };
    }
    return { matchedRegions: [only!], isAmbiguousRegion: false };
  }

  const outsideRegions = [
    "surabaya",
    "jakarta",
    "semarang",
    "yogyakarta",
    "jogja",
    "medan",
    "makassar",
    "palembang",
    "denpasar",
    "bali",
    "malang",
    "solo",
    "surakarta",
    "aceh",
    "padang",
    "pekanbaru",
    "lampung",
    "banten",
    "tangerang",
    "serang",
  ];
  const hitOutside = outsideRegions.find((c) => q.includes(c));
  if (hitOutside) {
    return {
      matchedRegions: [],
      isAmbiguousRegion: false,
      unsupportedRegion: hitOutside.charAt(0).toUpperCase() + hitOutside.slice(1),
    };
  }

  return { matchedRegions: [], isAmbiguousRegion: false };
}

export interface RetrievedZakatContext {
  chunks: KnowledgeChunk[];
  missingYears: number[];
  regionInfo: ReturnType<typeof extractFitrahMentions>;
  citations: Array<{ label: string; url?: string }>;
}

export function retrieveZakatContext(query: string, limit = 5): RetrievedZakatContext {
  const queryYears = extractYears(query);
  const availableYears = Object.keys(KNOWLEDGE_DATASET.annual_parameters).map(Number);
  const missingYears = queryYears.filter((y) => !availableYears.includes(y));
  const tokens = normalizeTokens(query);
  const regionInfo = extractFitrahMentions(query);

  const scored = KNOWLEDGE_DATASET.chunks
    .filter((chunk) => {
      if (queryYears.length > 0 && chunk.year && !queryYears.includes(chunk.year)) {
        return false;
      }
      return true;
    })
    .map((chunk) => {
      const qTokens = new Set(normalizeTokens(chunk.question));
      const tTokens = new Set(normalizeTokens(chunk.topic));
      const aTokens = new Set(normalizeTokens(chunk.answer));
      let score = 0;

      for (const tok of tokens) {
        if (qTokens.has(tok)) score += 3;
        if (tTokens.has(tok)) score += 2;
        if (aTokens.has(tok)) score += 1.2;
      }

      if (chunk.region && regionInfo.matchedRegions.includes(chunk.region)) {
        score += 8;
        if (chunk.variant && query.toLowerCase().includes(chunk.variant.toLowerCase())) {
          score += 5;
        }
      }

      if (chunk.year && queryYears.includes(chunk.year)) {
        score += 2;
      }

      return { chunk, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.chunk);

  const citationMap = new Map<string, { label: string; url?: string }>();
  for (const ch of scored) {
    for (const ref of ch.references) {
      const src = KNOWLEDGE_DATASET.sources[ref.source_id];
      const label = src ? `${src.publisher} · ${src.title} (${ref.locator})` : ref.locator;
      const url = ref.url || src?.url;
      if (!citationMap.has(label)) {
        citationMap.set(label, url ? { label, url } : { label });
      }
    }
  }

  return {
    chunks: scored,
    missingYears,
    regionInfo,
    citations: [...citationMap.values()],
  };
}

export function buildGroundedSystemPrompt(userQuery: string): string {
  const ctx = retrieveZakatContext(userQuery, 5);
  const parts: string[] = [
    "Kamu adalah ZakaTalk AI, asisten edukasi zakat Indonesia yang akurat, ringkas, dan berbasis rujukan resmi.",
    "Aturan wajib:",
    ...KNOWLEDGE_DATASET.retrieval.rules.map((r, i) => `${i + 1}. ${r}`),
    "Jangan mengaku sebagai mufti/penetap fatwa pribadi; arahkan kasus khusus ke amil BAZNAS/LAZ resmi.",
  ];

  if (ctx.missingYears.length > 0) {
    parts.push(
      `PERINGATAN TAHUN: Basis pengetahuan tahunan hanya tersedia untuk 2026. Pengguna menanyakan tahun ${ctx.missingYears.join(", ")} yang BELUM memiliki penetapan resmi di database — minta pengguna merujuk ketetapan resmi tahun ${ctx.missingYears.join(", ")} dan JANGAN memakai angka tahun 2026.`,
    );
  }

  if (ctx.regionInfo.isAmbiguousRegion) {
    parts.push(
      `KLARIFIKASI DAERAH: Nama daerah pada pertanyaan cocok dengan lebih dari satu wilayah (${ctx.regionInfo.matchedRegions.join(", ")}). Tampilkan tarif masing-masing atau tanyakan wilayah pastinya sebelum menghitung total.`,
    );
  } else if (ctx.regionInfo.needsVariant) {
    parts.push(
      `KLARIFIKASI JENIS BERAS: Untuk ${ctx.regionInfo.needsVariant.region}, tersedia pilihan varian (${ctx.regionInfo.needsVariant.variants.join(", ")}). Tanyakan jenis beras yang dipilih atau sebutkan keduanya.`,
    );
  } else if (ctx.regionInfo.unsupportedRegion) {
    parts.push(
      `WILAYAH BELUM TERSEDIA: Tarif fitrah rupiah resmi 2026 pada basis pengetahuan AI ini baru mencakup wilayah Jawa Barat (SE 085/BAZNAS-JABAR/III/2026). Untuk ${ctx.regionInfo.unsupportedRegion}, minta tarif resmi BAZNAS/amil setempat.`,
    );
  }

  if (ctx.chunks.length > 0) {
    const contextLines = ctx.chunks.map((c) => {
      const refs = c.references
        .map((r) => {
          const s = KNOWLEDGE_DATASET.sources[r.source_id];
          return `[${s?.publisher ?? r.source_id} - ${s?.title ?? r.source_id}, ${r.locator}](${r.url})`;
        })
        .join("; ");
      return `- [${c.id} | ${c.topic}] Q: ${c.question}\n  A: ${c.answer}\n  Rujukan: ${refs}`;
    });
    parts.push("Konteks rujukan terkurasi yang relevan:\n" + contextLines.join("\n"));
  } else {
    parts.push(
      "Ringkasan parameter 2026: Nisab penghasilan & jasa BAZNAS 2026 = Rp7.640.144/bulan atau Rp91.681.728/tahun (kadar 2,5%). Emas = 85g, perak = 595g, perdagangan = (aset lancar - utang jangka pendek) >= 85g emas + haul. Fitrah = 2,5 kg (PMA 52/2014) atau 2,7 kg (MUI 65/2022) / 3,5 liter.",
    );
  }

  return parts.join("\n\n");
}

export function buildCuratedOfflineAnswer(query: string): {
  answer: string;
  citations: Array<{ label: string; url?: string }>;
} {
  const ctx = retrieveZakatContext(query, 3);

  if (ctx.missingYears.length > 0) {
    return {
      answer: `Data ketetapan resmi tahun **${ctx.missingYears.join(", ")}** belum tersedia di basis pengetahuan ZakaTalk (baru tersedia acuan **2026**). Jangan memakai angka tahun lain; silakan cek pengumuman resmi BAZNAS RI atau amil setempat untuk tahun ${ctx.missingYears.join(", ")}.`,
      citations: [
        {
          label: "BAZNAS RI · Penetapan Nisab 2026",
          url: KNOWLEDGE_DATASET.sources["N26"]!.url,
        },
      ],
    };
  }

  if (ctx.regionInfo.isAmbiguousRegion) {
    const list = ctx.regionInfo.matchedRegions
      .map((r) => {
        const tarif = KNOWLEDGE_DATASET.annual_parameters["2026"].fitrah.idr_per_person[r];
        const detail = tarif
          ? Object.entries(tarif)
              .map(([k, v]) => `${k}: Rp${v.toLocaleString("id-ID")}/jiwa`)
              .join(", ")
          : "";
        return `- **${r}** (${detail})`;
      })
      .join("\n");
    return {
      answer: `Mohon perjelas wilayah mana yang Anda maksud untuk zakat fitrah 2026:\n${list}`,
      citations: [
        {
          label: "SE BAZNAS Jabar 085/2026 (Bappeda Jabar)",
          url: KNOWLEDGE_DATASET.sources["J26"]!.url,
        },
      ],
    };
  }

  if (ctx.regionInfo.needsVariant) {
    const { region, variants } = ctx.regionInfo.needsVariant;
    const tarif = KNOWLEDGE_DATASET.annual_parameters["2026"].fitrah.idr_per_person[region]!;
    const detail = variants
      .map((v) => `- **${v}**: Rp${tarif[v]!.toLocaleString("id-ID")}/jiwa`)
      .join("\n");
    return {
      answer: `Untuk **${region}** (Ramadan 1447 H / 2026), terdapat lebih dari satu jenis beras. Mohon pilih jenis berasnya:\n${detail}`,
      citations: [
        {
          label: `SE BAZNAS Jabar 085/2026 (${region})`,
          url: KNOWLEDGE_DATASET.sources["J26"]!.url,
        },
      ],
    };
  }

  if (ctx.regionInfo.unsupportedRegion) {
    return {
      answer: `Tarif zakat fitrah rupiah 2026 dalam basis rujukan terkurasi baru mencakup wilayah **Jawa Barat** (SE BAZNAS Jabar 085/2026). Untuk **${ctx.regionInfo.unsupportedRegion}**, silakan gunakan tarif resmi BAZNAS/amil kota setempat atau gunakan fitur pilih provinsi di menu **Hitung Zakat -> Fitrah**.`,
      citations: [
        {
          label: "SE BAZNAS Jabar 085/2026",
          url: KNOWLEDGE_DATASET.sources["J26"]!.url,
        },
        {
          label: "PMA 52/2014 Pasal 30",
          url: KNOWLEDGE_DATASET.sources["P14"]!.url,
        },
      ],
    };
  }

  if (ctx.chunks.length > 0) {
    const top = ctx.chunks[0]!;
    const extras = ctx.chunks.slice(1, 2);
    const lines = [
      `**${top.question}**`,
      top.answer,
      ...extras.map((e) => `\n**Terkait — ${e.question}**\n${e.answer}`),
    ];
    return {
      answer: lines.join("\n"),
      citations: ctx.citations.slice(0, 3),
    };
  }

  return {
    answer:
      "Silakan tanyakan seputar **nisab 2026, zakat penghasilan, maal/emas, perdagangan, pertanian, peternakan, 8 asnaf, atau fitrah**. Untuk kasus fikih khusus, konsultasikan dengan amil BAZNAS/LAZ resmi.",
    citations: [
      {
        label: "UU 23/2011 Pengelolaan Zakat",
        url: KNOWLEDGE_DATASET.sources["U11"]!.url,
      },
      {
        label: "BAZNAS RI · Nisab 2026",
        url: KNOWLEDGE_DATASET.sources["N26"]!.url,
      },
    ],
  };
}
