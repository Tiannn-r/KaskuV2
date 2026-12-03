import { describe, it, expect } from "vitest";
import { addKasPaymentAction } from "@/actions/kasActions";
import { addPengeluaranAction } from "@/actions/pengeluaranActions";
import { verifyPinAction } from "@/actions/pinActions";
import { resetPinAction } from "@/actions/adminActions";
import { loginAction } from "@/actions/authActions";

describe("Server Actions Integration Tests (src/actions/)", () => {
  describe("addKasPaymentAction", () => {
    it("menolak eksekusi jika siswaId atau idKelas tidak disertakan", async () => {
      const formData = new FormData();
      formData.append("nominal", "5000");

      const res = await addKasPaymentAction(formData);
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/siswa dan kelas wajib/i);
    });

    it("menolak eksekusi jika nominal di bawah batas minimum Rp 1.000", async () => {
      const formData = new FormData();
      formData.append("siswaId", "s1");
      formData.append("idKelas", "1");
      formData.append("nominal", "800");

      const res = await addKasPaymentAction(formData);
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/minimal Rp 1\.000/i);
    });
  });

  describe("addPengeluaranAction", () => {
    it("menolak eksekusi jika deskripsi pengeluaran kosong", async () => {
      const formData = new FormData();
      formData.append("idKelas", "1");
      formData.append("deskripsi", "   ");
      formData.append("nominal", "25000");

      const res = await addPengeluaranAction(formData);
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/deskripsi/i);
    });

    it("menolak eksekusi jika nominal pengeluaran <= 0", async () => {
      const formData = new FormData();
      formData.append("idKelas", "1");
      formData.append("deskripsi", "Beli spidol");
      formData.append("nominal", "-10000");

      const res = await addPengeluaranAction(formData);
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/lebih besar dari Rp 0/i);
    });
  });

  describe("verifyPinAction", () => {
    it("menolak verifikasi jika digit PIN bukan 4 angka", async () => {
      const res1 = await verifyPinAction({ idKelas: "1", pin: "12" });
      expect(res1.success).toBe(false);

      const res2 = await verifyPinAction({ idKelas: "1", pin: "12345" });
      expect(res2.success).toBe(false);
    });
  });

  describe("resetPinAction", () => {
    it("menolak reset PIN jika PIN baru bukan 4 digit angka numerik", async () => {
      const res = await resetPinAction({ idKelas: "1", newPin: "abcd" });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/4 digit angka/i);
    });
  });

  describe("loginAction", () => {
    it("menolak login jika email atau password tidak diisi", async () => {
      const formData = new FormData();
      const res = await loginAction(formData);
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/wajib diisi/i);
    });

    it("berhasil login dengan akun demo bendahara dan mengarahkan ke halaman pilih kelas (/)", async () => {
      const formData = new FormData();
      formData.append("email", "bendahara@kasku.com");
      formData.append("password", "bendahara123");

      const res = await loginAction(formData);
      expect(res.success).toBe(true);
      expect(res.redirectUrl).toBe("/");
    });

    it("berhasil login dengan akun demo admin dan mengarahkan ke /admin", async () => {
      const formData = new FormData();
      formData.append("email", "admin@kasku.com");
      formData.append("password", "admin123");

      const res = await loginAction(formData);
      expect(res.success).toBe(true);
      expect(res.redirectUrl).toBe("/admin");
    });

    it("berhasil login dengan akun demo walas dan mengarahkan ke halaman pilih kelas (/)", async () => {
      const formData = new FormData();
      formData.append("email", "walas@kasku.com");
      formData.append("password", "walasWL123");

      const res = await loginAction(formData);
      expect(res.success).toBe(true);
      expect(res.redirectUrl).toBe("/");
    });

    it("berhasil login dengan akun demo siswa (user biasa) dan mengarahkan ke halaman pilih kelas (/) ", async () => {
      const formData = new FormData();
      formData.append("email", "siswa@kasku.com");
      formData.append("password", "siswa123");

      const res = await loginAction(formData);
      expect(res.success).toBe(true);
      expect(res.redirectUrl).toBe("/");
    });
  });
});
