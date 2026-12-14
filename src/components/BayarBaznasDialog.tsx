import { BookmarkPlus, CheckCircle2, Copy, ExternalLink, ShieldCheck, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BAZNAS_PAY_URL, rupiah } from "@/lib/zakat";

interface BayarBaznasDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kategoriLabel: string;
  nominal: number;
  onRecord: (status: "dibayar" | "direncanakan") => void;
}

export function BayarBaznasDialog({
  open,
  onOpenChange,
  kategoriLabel,
  nominal,
  onRecord,
}: BayarBaznasDialogProps) {
  const [copied, setCopied] = useState(false);
  const cleanNominal = Math.max(0, Math.round(nominal));

  const copyNominal = async () => {
    try {
      await navigator.clipboard.writeText(String(cleanNominal));
      setCopied(true);
      toast.success(`Nominal ${cleanNominal.toLocaleString("id-ID")} disalin.`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info(`Nominal Anda: ${rupiah(cleanNominal)}`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[400px] rounded-3xl p-5">
        <DialogHeader>
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Kanal Resmi BAZNAS RI
          </div>
          <DialogTitle className="mt-1 font-display text-lg">
            Tunaikan {kategoriLabel}
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            Pembayaran diproses langsung di portal resmi BAZNAS RI, lalu Anda dapat mencatatnya di
            Tracker ZakaTalk.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2 rounded-2xl border bg-secondary/65 p-3.5">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Nominal zakat Anda</p>
              <p className="font-display text-2xl font-bold text-primary">
                {rupiah(cleanNominal)}
              </p>
            </div>
            <button
              type="button"
              onClick={copyNominal}
              className="inline-flex items-center gap-1 rounded-xl border bg-card px-3 py-2 text-xs font-semibold text-foreground shadow-sm transition hover:bg-background"
            >
              <Copy className="h-3.5 w-3.5 text-primary" />
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>

          <ol className="space-y-1.5 rounded-2xl border bg-background/80 p-3 text-[11px] leading-relaxed text-muted-foreground">
            <li>
              <b className="text-foreground">1. Salin nominal</b> di atas agar mudah ditempel.
            </li>
            <li>
              <b className="text-foreground">2. Bayar di portal BAZNAS</b> (`bayarzakat.baznas.go.id/zakat`).
            </li>
            <li>
              <b className="text-foreground">3. Konfirmasi catat</b> di bawah setelah transaksi selesai.
            </li>
          </ol>

          <a
            href={BAZNAS_PAY_URL}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90 active:scale-[0.99]"
          >
            <Wallet className="h-4 w-4" />
            Buka bayarzakat.baznas.go.id
            <ExternalLink className="h-4 w-4" />
          </a>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onRecord("dibayar");
                onOpenChange(false);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2.5 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-500/15"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Sudah Dibayar
            </button>
            <button
              type="button"
              onClick={() => {
                onRecord("direncanakan");
                onOpenChange(false);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border bg-card px-3 py-2.5 text-[11px] font-semibold text-foreground transition hover:bg-secondary"
            >
              <BookmarkPlus className="h-3.5 w-3.5 text-primary" />
              Simpan Rencana
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
