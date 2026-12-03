"use server";

import { recordPengeluaran, uploadReceiptFile } from "@/services/pengeluaranService";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Controller: Pencatatan Pengeluaran Kas & Bukti Nota
 */
export async function addPengeluaranAction(formData) {
  const idKelas = formData.get("idKelas")?.toString();
  const deskripsi = formData.get("deskripsi")?.toString()?.trim();
  const nominal = Number(formData.get("nominal"));
  const kategori = formData.get("kategori")?.toString() || "Operasional";
  const fileNota = formData.get("buktiNota");

  if (!idKelas) {
    return { success: false, error: "ID Kelas wajib disertakan!" };
  }

  if (!deskripsi) {
    return { success: false, error: "Deskripsi pengeluaran wajib diisi!" };
  }

  if (!nominal || nominal <= 0) {
    return { success: false, error: "Nominal pengeluaran harus lebih besar dari Rp 0!" };
  }

  try {
    let buktiNotaUrl = null;

    // Upload nota jika disertakan
    if (fileNota && typeof fileNota === "object" && fileNota.size > 0) {
      const uploadRes = await uploadReceiptFile(fileNota);
      if (!uploadRes.error) {
        buktiNotaUrl = uploadRes.url;
      }
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await recordPengeluaran({
      idKelas,
      deskripsi,
      nominal,
      kategori,
      buktiNotaUrl,
      recordedBy: user?.id || null,
    });

    if (error) {
      return { success: false, error };
    }

    revalidatePath(`/kelas/${idKelas}`);

    return {
      success: true,
      data,
      message: "Pengeluaran kas berhasil dicatat!",
    };
  } catch (err) {
    console.error("[addPengeluaranAction] Error:", err);
    return { success: false, error: "Gagal mencatat pengeluaran kas." };
  }
}
