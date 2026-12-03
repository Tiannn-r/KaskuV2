"use server";

import { verifyClassPin } from "@/services/kelasService";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Controller: Verifikasi PIN Kiosk Kelas
 */
export async function verifyPinAction({ idKelas, pin }) {
  if (!idKelas || !pin || pin.length !== 4) {
    return { success: false, error: "ID Kelas dan 4 digit PIN wajib diisi!" };
  }

  try {
    const { isValid, error } = await verifyClassPin(idKelas, pin);

    if (error) {
      return { success: false, error: "Terjadi kesalahan saat memverifikasi PIN." };
    }

    if (!isValid) {
      return { success: false, error: "PIN kelas salah! Silakan coba lagi." };
    }

    // Set HTTP-Only Cookie untuk sesi Kiosk
    const cookieStore = await cookies();
    cookieStore.set("kasku_kiosk_class_id", idKelas, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 8, // 8 Jam
      path: "/",
    });

    return { success: true, redirectUrl: `/kelas/${idKelas}` };
  } catch (err) {
    console.error("[verifyPinAction] Error:", err);
    return { success: false, error: "Gagal memproses verifikasi PIN." };
  }
}

export async function clearKioskAction() {
  const cookieStore = await cookies();
  cookieStore.delete("kasku_kiosk_class_id");
  redirect("/");
}
