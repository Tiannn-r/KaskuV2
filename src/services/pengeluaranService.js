import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MOCK_PENGELUARAN } from "@/lib/mockData";

/**
 * Service Layer: Pengelolaan Beban Pengeluaran Kas & Bukti Nota
 */
export async function getPengeluaranByKelas(idKelas, options = {}) {
  const { page = 1, limit = 50 } = options;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  try {
    const supabase = await createClient();

    const { data, count, error } = await supabase
      .from("pengeluaran")
      .select("*, recorded_by_profile:recorded_by(full_name)", { count: "exact" })
      .eq("id_kelas", idKelas)
      .order("tanggal", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error || !data || data.length === 0) {
      return { data: MOCK_PENGELUARAN, count: MOCK_PENGELUARAN.length, error: null, source: "mock" };
    }

    const formatted = data.map((item) => ({
      ...item,
      recorded_by_name: item.recorded_by_profile?.full_name || "Bendahara",
    }));

    return { data: formatted, count, error: null, source: "database" };
  } catch (err) {
    console.error("[pengeluaranService.getPengeluaranByKelas] Error:", err);
    return { data: MOCK_PENGELUARAN, count: MOCK_PENGELUARAN.length, error: err.message, source: "mock" };
  }
}

export async function uploadReceiptFile(file) {
  try {
    if (!file) return { url: null, error: null };

    if (!isSupabaseConfigured()) {
      return {
        url: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&q=80",
        error: null,
      };
    }

    const supabase = await createClient();
    const fileExt = file.name ? file.name.split(".").pop() : "jpg";
    const fileName = `nota_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `receipts/${fileName}`;

    const { data, error } = await supabase.storage
      .from("receipts")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const { data: publicData } = supabase.storage
      .from("receipts")
      .getPublicUrl(filePath);

    return { url: publicData.publicUrl, error: null };
  } catch (err) {
    console.error("[pengeluaranService.uploadReceiptFile] Error:", err);
    return { url: null, error: err.message };
  }
}

export async function recordPengeluaran({
  idKelas,
  deskripsi,
  nominal,
  kategori = "Operasional",
  tanggal = null,
  buktiNotaUrl = null,
  recordedBy = null,
}) {
  try {
    if (!deskripsi?.trim()) {
      throw new Error("Deskripsi pengeluaran wajib diisi!");
    }
    if (!nominal || Number(nominal) <= 0) {
      throw new Error("Nominal pengeluaran harus lebih dari Rp 0!");
    }

    if (!isSupabaseConfigured()) {
      return {
        data: {
          id: "out-demo-" + Date.now(),
          id_kelas: idKelas,
          deskripsi: deskripsi.trim(),
          nominal: Number(nominal),
          kategori,
          tanggal: tanggal || new Date().toISOString().split("T")[0],
          bukti_nota_url: buktiNotaUrl,
          recorded_by: recordedBy,
        },
        error: null,
      };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("pengeluaran")
      .insert([
        {
          id_kelas: idKelas,
          deskripsi: deskripsi.trim(),
          nominal: Number(nominal),
          kategori,
          tanggal: tanggal || new Date().toISOString().split("T")[0],
          bukti_nota_url: buktiNotaUrl,
          recorded_by: recordedBy,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (err) {
    console.error("[pengeluaranService.recordPengeluaran] Error:", err);
    return { data: null, error: err.message };
  }
}
