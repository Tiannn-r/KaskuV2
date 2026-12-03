import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MOCK_SISWA } from "@/lib/mockData";

/**
 * Service Layer: Pengelolaan Master Data Siswa
 */
export async function getSiswaByKelas(idKelas, options = {}) {
  const { search = "", page = 1, limit = 50 } = options;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  if (!isSupabaseConfigured()) {
    let filtered = MOCK_SISWA.filter(
      (s) => s.id_kelas === idKelas || s.id_kelas === "1"
    );
    if (search.trim()) {
      filtered = filtered.filter(
        (s) =>
          s.nama_siswa.toLowerCase().includes(search.toLowerCase()) ||
          s.nis.includes(search)
      );
    }
    return { data: filtered, count: filtered.length, error: null, source: "mock" };
  }

  try {
    const supabase = await createClient();

    let query = supabase
      .from("siswa")
      .select("*, kas_transaksi(nominal, status)", { count: "exact" })
      .eq("id_kelas", idKelas)
      .eq("is_active", true)
      .order("nama_siswa", { ascending: true })
      .range(from, to);

    if (search.trim()) {
      query = query.or(`nama_siswa.ilike.%${search}%,nis.ilike.%${search}%`);
    }

    const { data, count, error } = await query;

    if (error || !data || data.length === 0) {
      let filtered = MOCK_SISWA.filter(
        (s) => s.id_kelas === idKelas || s.id_kelas === "1"
      );
      if (search.trim()) {
        filtered = filtered.filter(
          (s) =>
            s.nama_siswa.toLowerCase().includes(search.toLowerCase()) ||
            s.nis.includes(search)
        );
      }
      return { data: filtered, count: filtered.length, error: null, source: "mock" };
    }

    const enriched = data.map((s) => {
      const totalBayar = (s.kas_transaksi || [])
        .filter((k) => k.status === "lunas")
        .reduce((sum, item) => sum + (Number(item.nominal) || 0), 0);
      return {
        ...s,
        total_bayar: totalBayar,
        status_lunas: totalBayar >= 20000,
      };
    });

    return { data: enriched, count, error: null, source: "database" };
  } catch (err) {
    return { data: MOCK_SISWA, count: MOCK_SISWA.length, error: err.message, source: "mock" };
  }
}

export async function createSiswa(siswaData) {
  if (!isSupabaseConfigured()) {
    return { data: { id: "s_" + Date.now(), ...siswaData }, error: null };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("siswa")
      .insert([siswaData])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

export async function updateSiswa(id, siswaData) {
  if (!isSupabaseConfigured()) {
    return { data: { id, ...siswaData }, error: null };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("siswa")
      .update(siswaData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

export async function deleteSiswa(id) {
  if (!isSupabaseConfigured()) {
    return { data: { id, is_active: false }, error: null };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("siswa")
      .update({ is_active: false })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}
