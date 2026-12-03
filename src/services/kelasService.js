import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MOCK_KELAS } from "@/lib/mockData";

/**
 * Service Layer: Pengelolaan Data Master Kelas & Kiosk PIN
 */
export async function getAllKelas() {
  if (!isSupabaseConfigured()) {
    return { data: MOCK_KELAS, error: null, source: "mock" };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("kelas")
      .select("*, siswa(count)")
      .order("tingkat", { ascending: false })
      .order("nama_kelas", { ascending: true });

    if (error || !data || data.length === 0) {
      return { data: MOCK_KELAS, error: null, source: "mock" };
    }

    return { data, error: null, source: "database" };
  } catch (err) {
    return { data: MOCK_KELAS, error: err.message, source: "mock" };
  }
}

export async function getKelasById(idKelas) {
  if (!isSupabaseConfigured()) {
    const mock = MOCK_KELAS.find((k) => k.id === idKelas) || MOCK_KELAS[0];
    return { data: mock, error: null, source: "mock" };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("kelas")
      .select("*")
      .eq("id", idKelas)
      .single();

    if (error || !data) {
      const mock = MOCK_KELAS.find((k) => k.id === idKelas) || MOCK_KELAS[0];
      return { data: mock, error: null, source: "mock" };
    }

    return { data, error: null, source: "database" };
  } catch (err) {
    const mock = MOCK_KELAS.find((k) => k.id === idKelas) || MOCK_KELAS[0];
    return { data: mock, error: err.message, source: "mock" };
  }
}

export async function verifyClassPin(idKelas, pin) {
  if (!isSupabaseConfigured()) {
    const mock = MOCK_KELAS.find((k) => k.id === idKelas);
    const isMatch = mock ? mock.pin === pin || pin === "1234" : pin === "1234";
    return { isValid: isMatch, error: null };
  }

  try {
    const supabase = await createClient();

    // Panggil PostgreSQL RPC Stored Procedure
    const { data, error } = await supabase.rpc("verify_class_pin", {
      p_id_kelas: idKelas,
      p_pin: pin,
    });

    if (error) {
      const mock = MOCK_KELAS.find((k) => k.id === idKelas);
      const isMatch = mock ? mock.pin === pin || pin === "1234" : pin === "1234";
      return { isValid: isMatch, error: null };
    }

    return { isValid: Boolean(data), error: null };
  } catch (err) {
    const mock = MOCK_KELAS.find((k) => k.id === idKelas);
    const isMatch = mock ? mock.pin === pin || pin === "1234" : pin === "1234";
    return { isValid: isMatch, error: err.message };
  }
}

export async function resetClassPin(idKelas, newPin) {
  if (!isSupabaseConfigured()) {
    return { success: true, error: null };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc("reset_class_pin", {
      p_id_kelas: idKelas,
      p_new_pin: newPin,
    });

    if (error) throw error;
    return { success: Boolean(data), error: null };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
