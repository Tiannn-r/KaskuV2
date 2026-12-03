import { describe, it, expect } from "vitest";
import { formatRupiah, formatDate, cn } from "@/lib/utils";

describe("Utility Functions (src/lib/utils.js)", () => {
  describe("formatRupiah", () => {
    it("memformat nominal positif ke mata uang IDR standar", () => {
      expect(formatRupiah(50000)).toMatch(/Rp\s?50\.000/);
      expect(formatRupiah(1250000)).toMatch(/Rp\s?1\.250\.000/);
    });

    it("memformat angka 0 dengan benar", () => {
      expect(formatRupiah(0)).toMatch(/Rp\s?0/);
    });

    it("menangani input undefined, null, atau NaN secara graceful", () => {
      expect(formatRupiah(undefined)).toBe("Rp 0");
      expect(formatRupiah(null)).toBe("Rp 0");
      expect(formatRupiah("bukan_angka")).toBe("Rp 0");
    });
  });

  describe("formatDate", () => {
    it("memformat string ISO tanggal ke format standar Indonesia", () => {
      const formatted = formatDate("2026-11-17");
      expect(formatted).toContain("17");
      expect(formatted).toContain("November");
      expect(formatted).toContain("2026");
    });

    it("menangani input null atau string kosong", () => {
      expect(formatDate(null)).toBe("-");
      expect(formatDate("")).toBe("-");
    });
  });

  describe("cn (Tailwind Merge & Clsx)", () => {
    it("menggabungkan kelas CSS secara aman", () => {
      const result = cn("p-4", "text-sm", true && "font-bold", false && "hidden");
      expect(result).toBe("p-4 text-sm font-bold");
    });

    it("menyelesaikan konflik kelas Tailwind dengan mempertahankan kelas terakhir", () => {
      const result = cn("p-4 text-red-500", "p-6 text-blue-500");
      expect(result).toBe("p-6 text-blue-500");
    });
  });
});
