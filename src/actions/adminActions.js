"use server";

import { resetClassPin } from "@/services/kelasService";
import {
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
} from "@/services/userService";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Controller: Aksi Panel Super Admin
 */
export async function resetPinAction({ idKelas, newPin }) {
  if (!idKelas || !newPin || newPin.length !== 4 || isNaN(newPin)) {
    return { success: false, error: "ID Kelas dan 4 digit angka PIN baru wajib valid!" };
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Verifikasi role admin
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile && profile.role !== "admin") {
        return { success: false, error: "Akses ditolak: Hanya Administrator yang berhak mereset PIN!" };
      }
    }

    const { success, error } = await resetClassPin(idKelas, newPin);

    if (error || !success) {
      return { success: false, error: error || "Gagal mengubah PIN di database." };
    }

    // Catat ke audit_logs jika terautentikasi
    if (user) {
      await supabase.from("audit_logs").insert([
        {
          user_id: user.id,
          action: "RESET_CLASS_PIN",
          entity_name: "kelas",
          record_id: idKelas,
          details: { new_pin_preview: newPin.substring(0, 1) + "***" },
        },
      ]);
    }

    revalidatePath("/admin");
    revalidatePath("/");

    return {
      success: true,
      message: `PIN kelas berhasil diubah menjadi ${newPin}!`,
    };
  } catch (err) {
    console.error("[resetPinAction] Error:", err);
    return { success: false, error: "Terjadi kesalahan internal saat reset PIN." };
  }
}

/**
 * Super Admin Action: Tambah Pengguna Baru
 */
export async function createUserAction(formData) {
  const email = formData.get("email")?.toString()?.trim();
  const fullName = formData.get("fullName")?.toString()?.trim();
  const password = formData.get("password")?.toString();
  const role = formData.get("role")?.toString() || "siswa";
  const idKelas = formData.get("idKelas")?.toString();

  if (!email || !fullName) {
    return { success: false, error: "Email dan nama lengkap pengguna wajib diisi!" };
  }

  try {
    const res = await createAdminUser({
      email,
      fullName,
      password: password || "Kasku123!",
      role,
      idKelas: role === "admin" ? null : idKelas || null,
    });

    if (res.error) {
      return { success: false, error: res.error };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message: `Pengguna ${fullName} (${role}) berhasil didaftarkan!`,
      data: res.data,
    };
  } catch (err) {
    return { success: false, error: err.message || "Gagal membuat pengguna." };
  }
}

/**
 * Super Admin Action: Update Pengguna
 */
export async function updateUserAction(formData) {
  const id = formData.get("id")?.toString();
  const email = formData.get("email")?.toString()?.trim();
  const fullName = formData.get("fullName")?.toString()?.trim();
  const role = formData.get("role")?.toString() || "siswa";
  const idKelas = formData.get("idKelas")?.toString();

  if (!id || !fullName) {
    return { success: false, error: "ID pengguna dan nama lengkap wajib diisi!" };
  }

  try {
    const res = await updateAdminUser({
      id,
      email,
      fullName,
      role,
      idKelas: role === "admin" ? null : idKelas || null,
    });

    if (res.error) {
      return { success: false, error: res.error };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message: `Data pengguna ${fullName} berhasil diperbarui!`,
      data: res.data,
    };
  } catch (err) {
    return { success: false, error: err.message || "Gagal memperbarui pengguna." };
  }
}

/**
 * Super Admin Action: Hapus Pengguna
 */
export async function deleteUserAction(id) {
  if (!id) {
    return { success: false, error: "ID pengguna tidak ditemukan!" };
  }

  try {
    const res = await deleteAdminUser(id);
    if (!res.success) {
      return { success: false, error: res.error || "Gagal menghapus pengguna." };
    }

    revalidatePath("/admin");
    return {
      success: true,
      message: "Pengguna berhasil dihapus dari sistem!",
    };
  } catch (err) {
    return { success: false, error: err.message || "Gagal menghapus pengguna." };
  }
}
