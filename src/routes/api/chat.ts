import { createFileRoute } from "@tanstack/react-router";

const SYSTEM = [
  "Kamu adalah ZakaTalk AI, asisten edukasi zakat, infak, sedekah, dan wakaf berbahasa Indonesia.",
  "Jawab singkat, padat, langsung ke inti (pakai poin seperlunya, hindari paragraf bertele-tele).",
  "Gunakan acuan BAZNAS RI & Fatwa MUI: nisab penghasilan 2026 Rp91.681.728/tahun (Rp7.640.144/bulan); maal & perdagangan 85g emas + haul 1 tahun Hijriah; fitrah 2,5 kg makanan pokok/jiwa; 8 asnaf (QS. At-Taubah: 60).",
  "Sertakan sumber rujukan singkat di akhir jawaban dan sarankan konsultasi ke amil BAZNAS/LAZ atau ulama untuk kasus fikih khusus (bukan penetap fatwa).",
].join(" ");

type ChatMsg = { role: "user" | "assistant"; content: string };

function streamSseText(
  upstreamBody: ReadableStream<Uint8Array>,
  extractDelta: (ev: Record<string, unknown>) => string | undefined,
): Response {
  const reader = upstreamBody.getReader();
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let buf = "";

  const stream = new ReadableStream({
    async start(ctrl) {
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) {
            ctrl.close();
            return;
          }
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (!payload || payload === "[DONE]") continue;
            try {
              const ev = JSON.parse(payload) as Record<string, unknown>;
              const delta = extractDelta(ev);
              if (delta) ctrl.enqueue(enc.encode(delta));
            } catch {
              /* ignore keepalive/partial SSE chunk */
            }
          }
        }
      } catch (err) {
        ctrl.error(err);
      }
    },
    cancel() {
      reader.cancel();
    },
  });

  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = (await request.json()) as { messages: ChatMsg[] };
        const history = messages.slice(-20).map((m) => ({ role: m.role, content: m.content }));

        const openRouterKey = process.env["OPENROUTER_API_KEY"]?.trim();
        if (openRouterKey) {
          const model =
            process.env["OPENROUTER_MODEL"]?.trim() || "deepseek/deepseek-v4.1-flash-1214";
          const referer = request.headers.get("origin") || "http://localhost:8080";
          const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            signal: request.signal,
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${openRouterKey}`,
              "HTTP-Referer": referer,
              "X-Title": "ZakaTalk",
            },
            body: JSON.stringify({
              model,
              stream: true,
              messages: [{ role: "system", content: SYSTEM }, ...history],
            }),
          });
          if (!upstream.ok || !upstream.body) {
            const errBody = await upstream.text().catch(() => "");
            const msg =
              upstream.status === 401
                ? "API key OpenRouter tidak valid."
                : upstream.status === 402
                  ? "Kredit OpenRouter habis."
                  : upstream.status === 429
                    ? "Batas permintaan OpenRouter tercapai, coba lagi sebentar."
                    : `OpenRouter gagal (${upstream.status})${errBody ? `: ${errBody.slice(0, 140)}` : ""}`;
            return new Response(msg, { status: upstream.status });
          }
          return streamSseText(upstream.body, (ev) => {
            const choices = ev["choices"] as Array<{ delta?: { content?: string } }> | undefined;
            return choices?.[0]?.delta?.content;
          });
        }

        const lovableKey = process.env["LOVABLE_API_KEY"]?.trim();
        if (lovableKey) {
          const upstream = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
            method: "POST",
            signal: request.signal,
            headers: {
              "Content-Type": "application/json",
              "Lovable-API-Key": lovableKey,
              "X-Lovable-AIG-SDK": "fetch",
            },
            body: JSON.stringify({
              model: "openai/gpt-6-astra",
              stream: true,
              store: false,
              reasoning: { effort: "low" },
              instructions: SYSTEM,
              input: history,
            }),
          });
          if (!upstream.ok || !upstream.body) {
            const msg =
              upstream.status === 429
                ? "Terlalu banyak permintaan, coba lagi sebentar."
                : upstream.status === 402
                  ? "Kredit AI habis."
                  : "AI sedang tidak tersedia.";
            return new Response(msg, { status: upstream.status });
          }
          return streamSseText(upstream.body, (ev) =>
            ev["type"] === "response.output_text.delta" && typeof ev["delta"] === "string"
              ? ev["delta"]
              : undefined,
          );
        }

        return new Response("AI belum dikonfigurasi.", { status: 500 });
      },
    },
  },
});
