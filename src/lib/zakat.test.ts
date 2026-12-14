import { describe, it, expect } from "vitest";
import {
  BAZNAS_2026_NISAB_BULANAN,
  BAZNAS_2026_NISAB_TAHUNAN,
  advanceJadwalDate,
  getDueStatus,
  loadCatatan,
  loadJadwal,
  nisabMaal,
  zakatFitrah,
  zakatMaal,
  zakatPenghasilan,
  zakatPerdagangan,
} from "./zakat";
import { matchCuratedZakatFaq } from "./knowledge";
import { findProvinceById, getProvinceRicePrice, PROVINSI_BERAS_LIST } from "./market";

describe("zakat", () => {
  it("nisab = 85 gram emas", () => expect(nisabMaal(1_000_000)).toBe(85_000_000));
  it("maal di atas nisab kena 2,5%", () =>
    expect(zakatMaal(100_000_000, 0, 0, 0, 1_000_000).zakat).toBe(2_500_000));
  it("maal di bawah nisab tidak wajib", () =>
    expect(zakatMaal(80_000_000, 0, 0, 0, 1_000_000).wajib).toBe(false));
  it("maal mencapai nisab namun haul belum terpenuhi tidak wajib", () => {
    const res = zakatMaal(100_000_000, 0, 0, 0, 1_000_000, false);
    expect(res.wajib).toBe(false);
    expect(res.statusKode).toBe("tunggu-haul");
    expect(res.zakat).toBe(0);
  });
  it("penghasilan dibandingkan nisab bulanan", () => {
    expect(zakatPenghasilan(10_000_000, 0, 1_200_000).wajib).toBe(true); // nisab 8,5jt
    expect(zakatPenghasilan(8_000_000, 0, 1_200_000).wajib).toBe(false);
  });
  it("penghasilan acuan BAZNAS 2026 memakai nisab resmi Rp7.640.144/bln & Rp91.681.728/thn", () => {
    const diBawah = zakatPenghasilan(7_640_000, 0, 2_400_000, "baznas-2026", "bulanan");
    expect(diBawah.nisab).toBe(BAZNAS_2026_NISAB_BULANAN);
    expect(diBawah.wajib).toBe(false);

    const diAtas = zakatPenghasilan(10_000_000, 0, 2_400_000, "baznas-2026", "bulanan");
    expect(diAtas.wajib).toBe(true);
    expect(diAtas.zakat).toBe(250_000);

    const tahunan = zakatPenghasilan(91_681_728, 0, 2_400_000, "baznas-2026", "tahunan");
    expect(tahunan.nisab).toBe(BAZNAS_2026_NISAB_TAHUNAN);
    expect(tahunan.wajib).toBe(true);
  });
  it("perdagangan menghitung aset lancar dikurangi utang jangka pendek", () => {
    const res = zakatPerdagangan(80_000_000, 25_000_000, 15_000_000, 20_000_000, 1_000_000, true);
    expect(res.dasar).toBe(100_000_000);
    expect(res.wajib).toBe(true);
    expect(res.zakat).toBe(2_500_000);
  });
  it("fitrah 2,5 kg per jiwa", () =>
    expect(zakatFitrah(4, 15000)).toEqual({ beras: 10, zakat: 150000 }));
  it("curated FAQ menyertakan rujukan untuk pertanyaan nisab 2026", () => {
    const res = matchCuratedZakatFaq("Berapa nisab zakat penghasilan 2026?");
    expect(res.answer).toContain("Rp7.640.144");
    expect(res.citations.length).toBeGreaterThan(0);
  });
  it("harga beras berbasis provinsi mencakup seluruh 38 provinsi + nasional", () => {
    const jabar = findProvinceById("jabar");
    const pappeg = findProvinceById("pappeg");
    expect(PROVINSI_BERAS_LIST.length).toBe(39);
    expect(getProvinceRicePrice(pappeg, "medium")).toBeGreaterThan(
      getProvinceRicePrice(jabar, "medium"),
    );
    expect(zakatFitrah(2, getProvinceRicePrice(jabar, "medium")).zakat).toBe(71_500);
  });
  it("jadwal zakat mendeteksi jatuh tempo hari ini, terlewat, dan memajukan jadwal", () => {
    expect(getDueStatus("2026-12-14", "2026-12-14").status).toBe("hari-ini");
    expect(getDueStatus("2026-12-12", "2026-12-14").status).toBe("terlewat");
    expect(getDueStatus("2026-12-18", "2026-12-14").status).toBe("segera");
    expect(advanceJadwalDate("2026-12-14", "bulanan")).toBe("2027-01-14");
    expect(advanceJadwalDate("2026-12-14", "tahunan")).toBe("2027-12-14");
  });
  it("data awal catatan dan jadwal kosong saat cache perangkat belum terisi", () => {
    localStorage.clear();
    expect(loadCatatan()).toEqual([]);
    expect(loadJadwal()).toEqual([]);
  });
});
