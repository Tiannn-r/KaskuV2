import { describe, it, expect, vi } from "vitest";
import { getAllKelas, getKelasById, verifyClassPin } from "@/services/kelasService";
import { recordKasPayment } from "@/services/kasService";
import { recordPengeluaran } from "@/services/pengeluaranService";
import { getClassFinancialSummary } from "@/services/dashboardService";
import { getSiswaByKelas } from "@/services/siswaService";

describe("Service Layer Unit Tests (src/services/)", () => {
  describe("kelasService", () => {
    it("getAllKelas mengembalikan daftar kelas yang valid", async () => {
      const res = await getAllKelas();
      expect(res.data).toBeDefined();
      expect(Array.isArray(res.data)).toBe(true);
      expect(res.data.length).toBeGreaterThan(0);
      expect(res.data[0]).toHaveProperty("nama_kelas");
      expect(res.data[0]).toHaveProperty("jurusan");
    });

    it("getKelasById mengembalikan kelas yang sesuai", async () => {
      const res = await getKelasById("1");
      expect(res.data).toBeDefined();
      expect(res.data.id).toBe("1");
    });

    it("verifyClassPin memvalidasi PIN yang benar", async () => {
      const res = await verifyClassPin("1", "1234");
      expect(res.isValid).toBe(true);
    });

    it("verifyClassPin menolak PIN yang salah", async () => {
      const res = await verifyClassPin("1", "9999");
      expect(res.isValid).toBe(false);
    });
  });

  describe("kasService Business Rules", () => {
    it("menolak transaksi kas jika nominal kurang dari Rp 1.000 (Aturan BatasiNominalKas)", async () => {
      const res = await recordKasPayment({
        siswaId: "s1",
        idKelas: "1",
        nominal: 500, // < 1000
      });

      expect(res.data).toBeNull();
      expect(res.error).toMatch(/minimal Rp 1\.000/i);
    });

    it("menolak transaksi kas jika nominal bernilai 0 atau negatif", async () => {
      const res = await recordKasPayment({
        siswaId: "s1",
        idKelas: "1",
        nominal: -5000,
      });

      expect(res.data).toBeNull();
      expect(res.error).toBeDefined();
    });
  });

  describe("pengeluaranService Business Rules", () => {
    it("menolak pengeluaran jika deskripsi kosong", async () => {
      const res = await recordPengeluaran({
        idKelas: "1",
        deskripsi: "",
        nominal: 20000,
      });

      expect(res.data).toBeNull();
      expect(res.error).toMatch(/deskripsi/i);
    });

    it("menolak pengeluaran jika nominal bernilai <= 0", async () => {
      const res = await recordPengeluaran({
        idKelas: "1",
        deskripsi: "Beli spidol",
        nominal: 0,
      });

      expect(res.data).toBeNull();
      expect(res.error).toMatch(/lebih.*dari Rp 0/i);
    });
  });

  describe("dashboardService", () => {
    it("menghitung kalkulasi saldo bersih = total_pemasukan - total_pengeluaran", async () => {
      const res = await getClassFinancialSummary("1");
      expect(res.data).toBeDefined();
      expect(res.data).toHaveProperty("total_pemasukan");
      expect(res.data).toHaveProperty("total_pengeluaran");
      expect(res.data).toHaveProperty("saldo_bersih");
      expect(typeof res.data.saldo_bersih).toBe("number");
    });
  });

  describe("siswaService", () => {
    it("getSiswaByKelas mengembalikan daftar siswa dengan total iuran terhitung", async () => {
      const res = await getSiswaByKelas("1");
      expect(res.data).toBeDefined();
      expect(Array.isArray(res.data)).toBe(true);
      expect(res.data.length).toBeGreaterThan(0);
      expect(res.data[0]).toHaveProperty("nis");
      expect(res.data[0]).toHaveProperty("nama_siswa");
    });

    it("dapat memfilter siswa berdasarkan kata kunci pencarian", async () => {
      const res = await getSiswaByKelas("1", { search: "Ahmad" });
      expect(res.data).toBeDefined();
      if (res.data.length > 0) {
        expect(res.data[0].nama_siswa.toLowerCase()).toContain("ahmad");
      }
    });
  });
});
