import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  ArrowUpRight,
  BookOpenCheck,
  ExternalLink,
  Flag,
  RotateCcw,
  SendHorizontal,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { matchCuratedZakatFaq } from "@/lib/knowledge";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Tanya AI Zakat — ZakaTalk" },
      {
        name: "description",
        content: "Tanya jawab ringkas seputar zakat dengan AI & sumber rujukan.",
      },
      { property: "og:title", content: "Tanya AI Zakat — ZakaTalk" },
      { property: "og:description", content: "Asisten edukasi zakat berbasis rujukan." },
      { property: "og:url", content: "https://zakatalk.web.id/chat" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://zakatalk.web.id/chat" }],
  }),
  component: Chat,
});

type Citation = { label: string; url?: string };
type M = {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  localFallback?: boolean;
  reported?: boolean;
};

const SARAN = [
  "Nisab penghasilan 2026?",
  "Apa itu nisab & haul?",
  "Siapa 8 asnaf zakat?",
  "Bedanya maal & perdagangan?",
];

const CHAT_KEY = "zakatalk-chat-history";

const INITIAL_MSG: M = {
  id: "welcome",
  role: "assistant",
  content: "Assalamu'alaikum! Tanyakan seputar **zakat, nisab, haul, atau 8 asnaf** di sini.",
  citations: [{ label: "BAZNAS RI", url: "https://baznas.go.id" }],
};

function loadChatHistory(): M[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CHAT_KEY) || "null") as M[] | null;
    return Array.isArray(raw) && raw.length > 0 ? raw : [INITIAL_MSG];
  } catch {
    return [INITIAL_MSG];
  }
}

function Chat() {
  const [msgs, setMsgs] = useState<M[]>([INITIAL_MSG]);
  const [hydrated, setHydrated] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMsgs(loadChatHistory());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(msgs.slice(-40)));
    } catch {
      /* ignore */
    }
  }, [msgs, hydrated]);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const kirim = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const userMsg: M = { id: crypto.randomUUID(), role: "user", content: trimmed };
    const assistantId = crypto.randomUUID();
    const next = [...msgs, userMsg];
    setMsgs([...next, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const curated = matchCuratedZakatFaq(trimmed);
      setMsgs([
        ...next,
        {
          id: assistantId,
          role: "assistant",
          content: curated.answer,
          citations: curated.citations,
          localFallback: true,
        },
      ]);
      setBusy(false);
      return;
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.slice(1).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text();
        if (res.status === 500 && errText.includes("AI belum dikonfigurasi")) {
          const curated = matchCuratedZakatFaq(trimmed);
          setMsgs([
            ...next,
            {
              id: assistantId,
              role: "assistant",
              content: curated.answer,
              citations: curated.citations,
              localFallback: true,
            },
          ]);
          return;
        }
        throw new Error(errText || "AI sedang tidak tersedia.");
      }

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs([...next, { id: assistantId, role: "assistant", content: acc }]);
      }
    } catch (e) {
      const msg = (e as Error).message || "";
      const isNetworkErr =
        (typeof navigator !== "undefined" && !navigator.onLine) ||
        e instanceof TypeError ||
        /fetch|network|offline/i.test(msg);
      if (isNetworkErr) {
        const curated = matchCuratedZakatFaq(trimmed);
        setMsgs([
          ...next,
          {
            id: assistantId,
            role: "assistant",
            content: curated.answer,
            citations: curated.citations,
            localFallback: true,
          },
        ]);
      } else {
        setMsgs([
          ...next,
          {
            id: assistantId,
            role: "assistant",
            content: `⚠️ ${msg || "Gagal menghubungi AI."}`,
          },
        ]);
      }
    } finally {
      setBusy(false);
    }
  };

  const laporkan = (id: string) => {
    setMsgs((prev) => prev.map((m) => (m.id === id ? { ...m, reported: true } : m)));
    toast.success("Jawaban ditandai untuk tinjauan.");
  };

  return (
    <div className="flex min-h-[calc(100vh-8.5rem)] flex-col pb-20">
      <PageHeader
        title="Tanya AI"
        sub="Edukasi zakat cepat & berbasis rujukan"
        badge="DeepSeek V4.1 Flash"
      />

      <div className="flex items-center justify-between gap-2 border-b bg-secondary/50 px-4 py-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 truncate">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="truncate">Bukan fatwa resmi · rujuk amil BAZNAS/LAZ</span>
        </span>
        {msgs.length > 1 && (
          <button
            type="button"
            onClick={() => setMsgs([INITIAL_MSG])}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border bg-card px-2.5 py-0.5 font-semibold text-foreground"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* Area Percakapan */}
      <div className="flex-1 space-y-3.5 p-4">
        {msgs.map((m) => (
          <div
            key={m.id}
            className={`animate-fade-up ${
              m.role === "user" ? "flex justify-end" : "flex items-start gap-2.5"
            }`}
          >
            {m.role === "assistant" && (
              <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Sparkles className="h-4 w-4" />
              </span>
            )}

            <div
              className={
                m.role === "user"
                  ? "max-w-[82%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground shadow-sm"
                  : "surface-card min-w-0 flex-1 space-y-2 rounded-2xl rounded-tl-md px-4 py-3 text-sm leading-relaxed"
              }
            >
              {m.role === "assistant" ? (
                <>
                  {m.localFallback && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-primary">
                      <BookOpenCheck className="h-3 w-3" />
                      Referensi Lokal
                    </span>
                  )}

                  {m.content ? (
                    <div className="space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 py-1" aria-label="Mengetik">
                      <span className="animate-dot-1 h-2 w-2 rounded-full bg-primary" />
                      <span className="animate-dot-2 h-2 w-2 rounded-full bg-primary" />
                      <span className="animate-dot-3 h-2 w-2 rounded-full bg-primary" />
                    </div>
                  )}

                  {m.citations && m.citations.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 border-t pt-2">
                      {m.citations.map((c) =>
                        c.url ? (
                          <a
                            key={c.label}
                            href={c.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-semibold text-primary hover:underline"
                          >
                            {c.label}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ) : (
                          <span
                            key={c.label}
                            className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-semibold"
                          >
                            {c.label}
                          </span>
                        ),
                      )}
                    </div>
                  )}

                  {m.content && m.id !== "welcome" && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={m.reported}
                        onClick={() => laporkan(m.id)}
                        className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-destructive disabled:opacity-60"
                      >
                        <Flag className="h-3 w-3" />
                        {m.reported ? "Dilaporkan" : "Laporkan"}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                m.content
              )}
            </div>
          </div>
        ))}

        {msgs.length === 1 && (
          <div data-tour="chat-quick" className="space-y-2 pt-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Pertanyaan Cepat
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SARAN.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent("zakatalk-tour-tried", { detail: "chat-input" }),
                    );
                    kirim(s);
                  }}
                  className="surface-card interactive-card flex items-center justify-between gap-2 rounded-2xl p-3 text-left text-xs font-semibold text-foreground transition hover:border-primary/40 disabled:opacity-50"
                >
                  <span className="leading-snug">{s}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-primary" />
                </button>
              ))}
            </div>
          </div>
        )}
        <div ref={end} />
      </div>

      {/* Input Bar Tepat di Atas Bottom Nav */}
      <div
        data-tour="chat-input"
        className="fixed bottom-[calc(6.65rem+env(safe-area-inset-bottom))] left-1/2 z-20 w-[calc(100%-1.5rem)] max-w-[416px] -translate-x-1/2"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            kirim(input);
          }}
          className="surface-card flex items-center gap-2 rounded-2xl border bg-card/95 p-1.5 pl-4 shadow-soft backdrop-blur-md"
        >
          <input
            aria-label="Pertanyaan"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanya soal zakat…"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Kirim pertanyaan"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm transition active:scale-95 disabled:opacity-40"
          >
            <SendHorizontal className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
