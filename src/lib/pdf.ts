import { rupiah, type Catatan } from "./zakat";

export interface ZakatPdfOptions {
  kategori: string;
  statusText: string;
  isWajib: boolean;
  zakatNominal: number;
  ruleVersion: string;
  sourceName: string;
  rows: Array<{ label: string; value: string }>;
  steps: string[];
  fileName: string;
}

const EMERALD: [number, number, number] = [15, 90, 70];
const EMERALD_LIGHT: [number, number, number] = [242, 247, 244];
const GOLD: [number, number, number] = [212, 168, 67];
const CREAM: [number, number, number] = [251, 248, 240];
const INK: [number, number, number] = [24, 48, 40];
const MUTED: [number, number, number] = [100, 118, 112];
const BORDER: [number, number, number] = [220, 229, 224];

export async function downloadZakatPdf(opts: ZakatPdfOptions): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const margin = 16;
  const innerW = W - margin * 2;

  // Header Banner
  doc.setFillColor(...EMERALD);
  doc.rect(0, 0, W, 38, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 38, W, 2.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("ZAKATALK", margin, 17);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(218, 238, 230);
  doc.text("Aplikasi Zakat, Wealth & Wellbeing", margin, 24);

  // Badge kanan atas
  doc.setFillColor(24, 118, 92);
  doc.roundedRect(W - margin - 52, 10, 52, 10, 3, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("RINGKASAN ZAKAT", W - margin - 26, 16.5, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(218, 238, 230);
  doc.text(new Date().toLocaleString("id-ID"), W - margin, 28, { align: "right" });

  // Kartu Estimasi Utama
  let y = 50;
  doc.setFillColor(...EMERALD_LIGHT);
  doc.setDrawColor(...EMERALD);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, innerW, 38, 4, 4, "FD");

  doc.setTextColor(...MUTED);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(opts.kategori.toUpperCase(), margin + 7, y + 9);

  // Status pill
  const pillFill: [number, number, number] = opts.isWajib ? EMERALD : GOLD;
  doc.setFillColor(...pillFill);
  doc.roundedRect(W - margin - 54, y + 4.5, 47, 7, 3.5, 3.5, "F");
  doc.setTextColor(opts.isWajib ? 255 : 40, opts.isWajib ? 255 : 30, opts.isWajib ? 255 : 10);
  doc.setFontSize(7.5);
  doc.text(opts.isWajib ? "WAJIB ZAKAT" : "ESTIMASI", W - margin - 30.5, y + 9.2, {
    align: "center",
  });

  doc.setTextColor(...EMERALD);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(23);
  doc.text(rupiah(opts.zakatNominal), margin + 7, y + 22);

  doc.setTextColor(...INK);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(opts.statusText, margin + 7, y + 30);

  doc.setTextColor(...MUTED);
  doc.setFontSize(8);
  doc.text(`Aturan ${opts.ruleVersion} · ${opts.sourceName}`, margin + 7, y + 35);

  // Detail Perhitungan Table
  y += 48;
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Detail Parameter & Nilai", margin, y);
  y += 4;

  opts.rows.forEach((row, idx) => {
    const rowY = y + idx * 10;
    doc.setFillColor(
      idx % 2 === 0 ? 255 : 247,
      idx % 2 === 0 ? 255 : 250,
      idx % 2 === 0 ? 255 : 248,
    );
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.rect(margin, rowY, innerW, 10, "FD");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...MUTED);
    doc.text(row.label, margin + 4, rowY + 6.5);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...INK);
    doc.text(row.value, W - margin - 4, rowY + 6.5, { align: "right" });
  });

  y += opts.rows.length * 10 + 12;

  // Rincian Langkah Hitung
  const stepBoxHeight = Math.max(24, 14 + opts.steps.length * 7.5);
  doc.setFillColor(...CREAM);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(margin, y, innerW, stepBoxHeight, 3.5, 3.5, "FD");
  doc.setFillColor(...GOLD);
  doc.rect(margin, y, 2.2, stepBoxHeight, "F");

  doc.setTextColor(...EMERALD);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("Rincian Langkah Hitung", margin + 7, y + 8.5);

  doc.setTextColor(...INK);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  opts.steps.forEach((step, idx) => {
    const wrapped = doc.splitTextToSize(`${idx + 1}. ${step}`, innerW - 14) as string[];
    doc.text(wrapped[0] ?? "", margin + 7, y + 16 + idx * 7.5);
  });

  // Footer
  doc.setDrawColor(...BORDER);
  doc.line(margin, 274, W - margin, 274);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(
    "Catatan: Estimasi alat bantu ZakaTalk. Keputusan fikih khusus rujuk amil resmi BAZNAS/LAZ.",
    margin,
    280,
  );
  doc.setFont("helvetica", "bold");
  doc.text("ZakaTalk · Kelompok 7", W - margin, 280, { align: "right" });

  doc.save(opts.fileName);
}

export async function downloadTrackerPdf(
  items: Catatan[],
  filterLabel: string,
  totalNominal: number,
): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const margin = 15;
  const innerW = W - margin * 2;

  const drawHeader = (pageNum: number) => {
    doc.setFillColor(...EMERALD);
    doc.rect(0, 0, W, 34, "F");
    doc.setFillColor(...GOLD);
    doc.rect(0, 34, W, 2, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("ZAKATALK — LAPORAN AMAL", margin, 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(218, 238, 230);
    doc.text(
      `Filter: ${filterLabel} · Dicetak ${new Date().toLocaleDateString("id-ID")}`,
      margin,
      24,
    );
    doc.text(`Hal. ${pageNum}`, W - margin, 24, { align: "right" });
  };

  drawHeader(1);

  // Summary strip
  let y = 44;
  doc.setFillColor(...EMERALD_LIGHT);
  doc.setDrawColor(...EMERALD);
  doc.roundedRect(margin, y, innerW, 20, 3.5, 3.5, "FD");

  doc.setTextColor(...MUTED);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.text("TOTAL AMAL TERCATAT", margin + 6, y + 7.5);
  doc.text("JUMLAH TRANSAKSI", W - margin - 6, y + 7.5, { align: "right" });

  doc.setTextColor(...EMERALD);
  doc.setFontSize(15);
  doc.text(rupiah(totalNominal), margin + 6, y + 15.5);
  doc.text(`${items.length} catatan`, W - margin - 6, y + 15.5, { align: "right" });

  // Table header
  y += 28;
  const cols = [26, 22, 34, 38, 24, 36]; // sum = 180mm
  const drawTableHead = (topY: number) => {
    doc.setFillColor(...EMERALD);
    doc.rect(margin, topY, innerW, 9, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    const headers = ["Tanggal", "Jenis", "Nominal", "Lembaga", "Status", "Keterangan"];
    let x = margin + 3;
    headers.forEach((h, i) => {
      doc.text(h, x, topY + 6);
      x += cols[i]!;
    });
  };

  drawTableHead(y);
  y += 9;

  let page = 1;
  items.forEach((item, idx) => {
    if (y > 266) {
      doc.addPage();
      page += 1;
      drawHeader(page);
      y = 44;
      drawTableHead(y);
      y += 9;
    }
    doc.setFillColor(
      idx % 2 === 0 ? 255 : 247,
      idx % 2 === 0 ? 255 : 250,
      idx % 2 === 0 ? 255 : 248,
    );
    doc.setDrawColor(...BORDER);
    doc.rect(margin, y, innerW, 9, "FD");

    doc.setTextColor(...INK);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);

    const cells = [
      item.tanggal,
      item.jenis,
      rupiah(item.nominal),
      (item.lembaga || "Langsung").slice(0, 18),
      item.status === "direncanakan" ? "Rencana" : "Dibayar",
      (item.ket || "-").slice(0, 18),
    ];
    let x = margin + 3;
    cells.forEach((c, i) => {
      doc.setFont("helvetica", i === 2 ? "bold" : "normal");
      doc.text(c, x, y + 6);
      x += cols[i]!;
    });
    y += 9;
  });

  doc.setDrawColor(...BORDER);
  doc.line(margin, 276, W - margin, 276);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("Catatan pribadi pengguna ZakaTalk (bukan bukti konfirmasi lembaga).", margin, 282);
  doc.text("ZakaTalk · Kelompok 7", W - margin, 282, { align: "right" });

  doc.save(`zakatalk-laporan-amal-${new Date().toISOString().slice(0, 10)}.pdf`);
}
