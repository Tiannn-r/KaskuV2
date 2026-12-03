"use server";

import { recordKasPayment } from "@/services/kasService";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Controller: Pencatatan Setoran Kas Siswa
 */
export async function addKasPaymentAction(formData) {
  const siswaId = formData.get("siswaId")?.toString();
  const idKelas = formData.get("idKelas")?.toString();
  const nominal = Number(formData.get("nominal"));
  const catatan = formData.get("catatan")?.toString() || null;

  if (!siswaId || !idKelas) {
    return { success: false, error: "Siswa dan Kelas wajib dipilih!" };
  }

  if (!nominal || nominal < 1000) {
    return { success: false, error: "Nominal kas minimal Rp 1.000!" };
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await recordKasPayment({
      siswaId,
      idKelas,
      nominal,
      catatan,
      recordedBy: user?.id || null,
    });

    if (error) {
      return { success: false, error };
    }

    // Revalidasi cache halaman dashboard kelas
    revalidatePath(`/kelas/${idKelas}`);

    return {
      success: true,
      data,
      message: "Pembayaran kas berhasil disimpan!",
    };
  } catch (err) {
    console.error("[addKasPaymentAction] Error:", err);
    return { success: false, error: "Gagal menyimpan transaksi kas." };
  }
}
