import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MOCK_TRANSAKSI_KAS } from "@/lib/mockData";

/**
 * Service Layer: Pengelolaan Transaksi Kas Masuk (Iuran Siswa)
 */
export async function getKasByKelas(idKelas, options = {}) {
  const { page = 1, limit = 50 } = options;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  try {
    const supabase = await createClient();

    const { data, count, error } = await supabase
      .from("kas_transaksi")
      .select("*, siswa:siswa_id(nama_siswa, nis), recorded_by_profile:recorded_by(full_name)", { count: "exact" })
      .eq("id_kelas", idKelas)
      .order("tanggal", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error || !data || data.length === 0) {
      return { data: MOCK_TRANSAKSI_KAS, count: MOCK_TRANSAKSI_KAS.length, error: null, source: "mock" };
    }

    // Flatten relation for convenient frontend usage
    const flattened = data.map((item) => ({
      ...item,
      nama_siswa: item.siswa?.nama_siswa || "Siswa",
      nis: item.siswa?.nis || "-",
      recorded_by_name: item.recorded_by_profile?.full_name || "Bendahara",
    }));

    return { data: flattened, count, error: null, source: "database" };
  } catch (err) {
    console.error("[kasService.getKasByKelas] Error:", err);
    return { data: MOCK_TRANSAKSI_KAS, count: MOCK_TRANSAKSI_KAS.length, error: err.message, source: "mock" };
  }
}

export async function recordKasPayment({ siswaId, idKelas, nominal, catatan = null, recordedBy = null }) {
  try {
    if (!nominal || Number(nominal) < 1000) {
      throw new Error("Nominal setoran kas minimal Rp 1.000!");
    }

    if (!isSupabaseConfigured()) {
      return {
        data: {
          id: "tx-demo-" + Date.now(),
          siswa_id: siswaId,
          id_kelas: idKelas,
          nominal: Number(nominal),
          tanggal: new Date().toISOString().split("T")[0],
          status: "lunas",
          catatan,
          recorded_by: recordedBy,
          nama_siswa: "Siswa Terdaftar",
          nis: "12345",
        },
        error: null,
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("kas_transaksi")
      .insert([
        {
          siswa_id: siswaId,
          id_kelas: idKelas,
          nominal: Number(nominal),
          tanggal: new Date().toISOString().split("T")[0],
          status: "lunas",
          catatan,
          recorded_by: recordedBy,
        },
      ])
      .select("*, siswa:siswa_id(nama_siswa, nis)")
      .single();

    if (error) throw error;

    return {
      data: {
        ...data,
        nama_siswa: data.siswa?.nama_siswa,
        nis: data.siswa?.nis,
      },
      error: null,
    };
  } catch (err) {
    console.error("[kasService.recordKasPayment] Error:", err);
    return { data: null, error: err.message };
  }
}
