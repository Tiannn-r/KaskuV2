import { getAllKelas } from "@/services/kelasService";
import { getSchoolSummary } from "@/services/dashboardService";
import { getAllUsers } from "@/services/userService";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";

export const revalidate = 0; // Dynamic Server Component

export const metadata = {
  title: "Admin Panel - Manajemen Kas & Akun Pengguna",
  description: "Super Administrator Control Panel untuk manajemen kelas, keamanan PIN, dan CRUD akun pengguna KasKu",
};

export default async function AdminPage() {
  const [kelasListRes, schoolSummary, usersRes] = await Promise.all([
    getAllKelas(),
    getSchoolSummary(),
    getAllUsers(),
  ]);

  return (
    <AdminDashboardView
      initialKelasList={kelasListRes.data || []}
      schoolSummary={schoolSummary}
      initialUserList={usersRes.data || []}
    />
  );
}
