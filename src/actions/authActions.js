"use server";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

/**
 * Controller: Autentikasi Pengguna (Login, Register, Logout)
 */
export async function loginAction(formData) {
  const email = formData.get("email")?.toString()?.trim();
  const password = formData.get("password")?.toString();

  if (!email || !password) {
    return { success: false, error: "Email dan kata sandi wajib diisi!" };
  }

  // 1. Fallback Otomatis Mode Demo Lokal (Jika Supabase Belum Terhubung)
  if (!isSupabaseConfigured()) {
    let role = "bendahara";
    let targetUrl = "/kelas/1";
    let fullName = "Bendahara Kas";

    if (email === "admin@kasku.com" && password === "admin123") {
      role = "admin";
      targetUrl = "/admin";
      fullName = "Administrator";
    } else if (email === "walas@kasku.com" && password === "walasWL123") {
      role = "walas";
      targetUrl = "/kelas/1";
      fullName = "Bpk. Hendra S.Kom";
    } else if (email === "bendahara@kasku.com" && password === "bendahara123") {
      role = "bendahara";
      targetUrl = "/kelas/1";
      fullName = "Bendahara Kas";
    } else if (
      (email === "siswa@kasku.com" || email === "user@kasku.com") &&
      (password === "siswa123" || password === "user123")
    ) {
      role = "siswa";
      targetUrl = "/";
      fullName = "Rizky Pratama";
    } else {
      return {
        success: false,
        error: "Kredensial tidak cocok. Hanya akun resmi yang didaftarkan Administrator yang dapat masuk.",
      };
    }

    try {
      const cookieStore = await cookies();
      cookieStore.set(
        "kasku_demo_user",
        JSON.stringify({ email, role, full_name: fullName, id_kelas: "1" }),
        {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 8, // 8 jam
        }
      );
    } catch (e) {
      // Diluar request context (misal: Unit Test)
    }

    try {
      revalidatePath("/", "layout");
    } catch (e) {}
    return { success: true, redirectUrl: targetUrl };
  }

  // 2. Mode Produksi Supabase Auth
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    // Ambil profile pengguna untuk penentuan rute tujuan
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, id_kelas")
      .eq("id", data.user.id)
      .single();

    revalidatePath("/", "layout");

    const targetUrl =
      profile?.role === "admin"
        ? "/admin"
        : profile?.role === "siswa"
        ? "/"
        : profile?.id_kelas
        ? `/kelas/${profile.id_kelas}`
        : "/";

    return { success: true, redirectUrl: targetUrl };
  } catch (err) {
    console.error("[loginAction] Error:", err);
    // Jika koneksi Supabase gagal (network unreachable), fallback ke demo
    if (
      email === "admin@kasku.com" ||
      email === "bendahara@kasku.com" ||
      email === "walas@kasku.com" ||
      email === "siswa@kasku.com"
    ) {
      const role = email.includes("admin")
        ? "admin"
        : email.includes("walas")
        ? "walas"
        : email.includes("siswa")
        ? "siswa"
        : "bendahara";
      const targetUrl = role === "admin" ? "/admin" : role === "siswa" ? "/" : "/kelas/1";
      const fullName =
        role === "admin"
          ? "Administrator"
          : role === "walas"
          ? "Bpk. Hendra S.Kom"
          : role === "siswa"
          ? "Rizky Pratama"
          : "Bendahara Kas";

      const cookieStore = await cookies();
      cookieStore.set(
        "kasku_demo_user",
        JSON.stringify({ email, role, full_name: fullName, id_kelas: "1" }),
        { httpOnly: true, path: "/", maxAge: 60 * 60 * 8 }
      );
      return { success: true, redirectUrl: targetUrl };
    }
    return { success: false, error: "Gagal terhubung ke server autentikasi." };
  }
}

export async function registerAction() {
  return {
    success: false,
    error: "Pendaftaran mandiri dinonaktifkan. Seluruh akun didaftarkan terpusat oleh Administrator.",
  };
}

export async function logoutAction() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete("kasku_demo_user");
    cookieStore.delete("kasku_kiosk_class_id");

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      await supabase.auth.signOut();
    }
  } catch (err) {
    console.error("[logoutAction] Error:", err);
  }

  revalidatePath("/", "layout");
  redirect("/login");
}
