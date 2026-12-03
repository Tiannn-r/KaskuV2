import { getKelasById } from "@/services/kelasService";
import { getClassFinancialSummary } from "@/services/dashboardService";
import { getSiswaByKelas } from "@/services/siswaService";
import { getKasByKelas } from "@/services/kasService";
import { getPengeluaranByKelas } from "@/services/pengeluaranService";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { notFound } from "next/navigation";

export const revalidate = 0; // Dynamic Server Component

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { data: kelas } = await getKelasById(id);
  return {
    title: `Kas ${kelas?.nama_kelas || "Kelas"} (${kelas?.jurusan || "-"})`,
    description: `Buku kas digital dan transparansi iuran siswa kelas ${kelas?.nama_kelas || ""}`,
  };
}

export default async function KelasDashboardPage({ params, searchParams }) {
  const { id } = await params;
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams?.q || "";
  const page = Number(resolvedParams?.page) || 1;

  // 1. Ambil data profil & role user yang sedang login
  let currentUserRole = "guest";
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, id_kelas")
        .eq("id", user.id)
        .single();
      currentUserRole = profile?.role || "bendahara";
    }
  } catch (err) {
    currentUserRole = "guest";
  }

  // Fallback demo user cookie jika Supabase tidak terhubung
  if (currentUserRole === "guest") {
    try {
      const cookieStore = await cookies();
      const demoCookie = cookieStore.get("kasku_demo_user")?.value;
      if (demoCookie) {
        const parsed = JSON.parse(demoCookie);
        currentUserRole = parsed.role || "bendahara";
      }
    } catch (err) {}
  }

  // 2. Fetch data secara paralel via Service Layer
  const [kelasRes, summaryRes, siswaRes, kasRes, pengeluaranRes] = await Promise.all([
    getKelasById(id),
    getClassFinancialSummary(id),
    getSiswaByKelas(id, { search: searchQuery, page, limit: 50 }),
    getKasByKelas(id, { page, limit: 50 }),
    getPengeluaranByKelas(id, { page, limit: 50 }),
  ]);

  if (!kelasRes.data) {
    notFound();
  }

  return (
    <DashboardView
      idKelas={id}
      kelasData={kelasRes.data}
      financialSummary={summaryRes.data}
      initialSiswa={siswaRes.data || []}
      initialKas={kasRes.data || []}
      initialPengeluaran={pengeluaranRes.data || []}
      currentUserRole={currentUserRole}
      searchQuery={searchQuery}
    />
  );
}
