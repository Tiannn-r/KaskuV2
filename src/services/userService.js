import { createClient, createAdminClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MOCK_USERS, MOCK_KELAS } from "@/lib/mockData";

// In-memory store untuk persistensi sesi lokal / dev jika Supabase belum terhubung
let inMemoryUsers = [...MOCK_USERS];

/**
 * Service: Mengambil seluruh data pengguna terdaftar
 */
export async function getAllUsers() {
  if (!isSupabaseConfigured()) {
    return { data: inMemoryUsers, error: null, source: "mock" };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, id_kelas, created_at, kelas(nama_kelas, jurusan)")
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return { data: inMemoryUsers, error: null, source: "mock" };
    }

    const formatted = data.map((u) => ({
      id: u.id,
      email: u.email,
      full_name: u.full_name,
      role: u.role,
      id_kelas: u.id_kelas,
      nama_kelas: u.kelas?.nama_kelas || null,
      jurusan: u.kelas?.jurusan || null,
      created_at: u.created_at,
    }));

    return { data: formatted, error: null, source: "database" };
  } catch (err) {
    console.error("[userService.getAllUsers] Error:", err);
    return { data: inMemoryUsers, error: err.message, source: "mock" };
  }
}

/**
 * Service: Membuat akun pengguna baru oleh Super Admin
 */
export async function createAdminUser({ email, password, fullName, role, idKelas }) {
  if (!email || !fullName || !role) {
    return { data: null, error: "Email, nama lengkap, dan peran wajib diisi!" };
  }

  if (!isSupabaseConfigured()) {
    const newUser = {
      id: "u_" + Date.now(),
      email,
      full_name: fullName,
      role,
      id_kelas: role === "admin" ? null : idKelas || null,
      created_at: new Date().toISOString(),
    };
    inMemoryUsers = [newUser, ...inMemoryUsers];
    return { data: newUser, error: null };
  }

  try {
    const adminClient = await createAdminClient();

    // 1. Buat user di Supabase Auth Admin
    const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password: password || "Kasku123!",
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        role,
        id_kelas: role === "admin" ? null : idKelas || null,
      },
    });

    if (authError) {
      return { data: null, error: authError.message };
    }

    // 2. Insert ke profiles (biasanya auto-trigger, jika belum maka upsert)
    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .upsert({
        id: authUser.user.id,
        email,
        full_name: fullName,
        role,
        id_kelas: role === "admin" ? null : idKelas || null,
      })
      .select()
      .single();

    if (profileError) {
      console.warn("[createAdminUser] Warning profile upsert:", profileError.message);
    }

    return { data: profile || authUser.user, error: null };
  } catch (err) {
    console.error("[createAdminUser] Error:", err);
    return { data: null, error: err.message || "Gagal membuat pengguna di database." };
  }
}

/**
 * Service: Memperbarui data pengguna oleh Super Admin
 */
export async function updateAdminUser({ id, email, fullName, role, idKelas }) {
  if (!id || !fullName || !role) {
    return { data: null, error: "ID pengguna, nama lengkap, dan peran wajib diisi!" };
  }

  if (!isSupabaseConfigured()) {
    const index = inMemoryUsers.findIndex((u) => u.id === id);
    if (index === -1) {
      return { data: null, error: "Pengguna tidak ditemukan." };
    }
    inMemoryUsers[index] = {
      ...inMemoryUsers[index],
      email: email || inMemoryUsers[index].email,
      full_name: fullName,
      role,
      id_kelas: role === "admin" ? null : idKelas || null,
    };
    return { data: inMemoryUsers[index], error: null };
  }

  try {
    const adminClient = await createAdminClient();

    const { data, error } = await adminClient
      .from("profiles")
      .update({
        email,
        full_name: fullName,
        role,
        id_kelas: role === "admin" ? null : idKelas || null,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (err) {
    console.error("[updateAdminUser] Error:", err);
    return { data: null, error: err.message || "Gagal memperbarui data pengguna." };
  }
}

/**
 * Service: Menghapus pengguna oleh Super Admin
 */
export async function deleteAdminUser(id) {
  if (!id) {
    return { success: false, error: "ID pengguna wajib disertakan!" };
  }

  if (!isSupabaseConfigured()) {
    inMemoryUsers = inMemoryUsers.filter((u) => u.id !== id);
    return { success: true, error: null };
  }

  try {
    const adminClient = await createAdminClient();

    // Hapus dari profiles
    const { error: profileError } = await adminClient
      .from("profiles")
      .delete()
      .eq("id", id);

    // Hapus juga dari auth jika ada
    try {
      await adminClient.auth.admin.deleteUser(id);
    } catch {}

    if (profileError) {
      return { success: false, error: profileError.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error("[deleteAdminUser] Error:", err);
    return { success: false, error: err.message || "Gagal menghapus pengguna." };
  }
}
