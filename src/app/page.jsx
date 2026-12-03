import { getAllKelas } from "@/services/kelasService";
import { PinPad } from "@/components/kiosk/PinPad";
import { ShieldCheck, BookOpen, Users, Sparkles, User, LogOut, Shield } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { logoutAction } from "@/actions/authActions";

export const revalidate = 0; // Dynamic Server Component

export default async function HomePage() {
  const { data: kelasList } = await getAllKelas();

  // Ambil profil pengguna yang sedang login
  let currentUser = null;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role, email")
        .eq("id", user.id)
        .single();
      currentUser = profile || { full_name: user.email, role: "siswa" };
    }
  } catch (err) {}

  if (!currentUser) {
    try {
      const cookieStore = await cookies();
      const demoCookie = cookieStore.get("kasku_demo_user")?.value;
      if (demoCookie) {
        try {
          currentUser = JSON.parse(demoCookie);
        } catch {
          try {
            currentUser = JSON.parse(decodeURIComponent(demoCookie));
          } catch {}
        }
      }
    } catch (e) {}
  }

  // Bersihkan teks berlebih seperti "(Siswa / User Biasa)" atau "(...)" dari nama
  if (currentUser?.full_name && currentUser.full_name.includes("(")) {
    currentUser.full_name = currentUser.full_name.replace(/\s*\([^)]*\)/g, "").trim();
    try {
      const cookieStore = await cookies();
      cookieStore.set("kasku_demo_user", JSON.stringify(currentUser), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 8,
      });
    } catch (e) {}
  }

  const cleanFullName = (currentUser?.full_name || "Siswa")
    .replace(/\s*\([^)]*\)/g, "")
    .trim();

  const roleBadges = {
    admin: { label: "Admin" },
    walas: { label: "Wali Kelas" },
    bendahara: { label: "Bendahara" },
    siswa: { label: "Siswa" },
  };

  const currentBadge = roleBadges[currentUser?.role] || roleBadges.siswa;

  return (
    <main className="h-screen max-h-screen overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-800 text-white flex flex-col justify-between p-3 sm:p-5">
      {/* Top Navbar */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-1.5 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 flex items-center justify-center drop-shadow-md">
            <Image
              src="/logo.png"
              alt="KasKu Logo"
              width={40}
              height={40}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <div>
            <span className="font-bold tracking-tight text-lg leading-none">KasKu</span>
            <span className="hidden sm:inline-block text-[11px] text-white/80 ml-2 font-medium bg-white/15 px-2 py-0.5 rounded-full">
              v2.0
            </span>
          </div>
        </div>

        {/* Authenticated User Status & Logout */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15">
            <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              <User className="w-3.5 h-3.5" />
            </div>
            <div className="text-left">
              <div className="text-xs font-semibold leading-tight text-white whitespace-nowrap">
                {cleanFullName || "Siswa"}
              </div>
              <div className="text-[10px] text-white/75 leading-tight whitespace-nowrap">
                {currentBadge.label}
              </div>
            </div>
          </div>

          {currentUser?.role === "admin" && (
            <Link
              href="/admin"
              className="text-xs font-semibold bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Panel Admin</span>
            </Link>
          )}

          <form action={logoutAction}>
            <button
              type="submit"
              className="text-xs font-semibold bg-white/10 hover:bg-rose-600 text-white px-3 py-2 rounded-xl border border-white/20 transition-all flex items-center gap-1.5"
              title="Keluar dari akun"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </form>
        </div>
      </header>

      {/* Main Hero & Kiosk Form */}
      <div className="max-w-6xl w-full mx-auto my-auto py-2 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center overflow-hidden">
        {/* Left Column: Value Proposition */}
        <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
            Kas Kelas Terbuka <br className="hidden sm:block" />
            <span className="text-blue-200">& Akuntabel.</span>
          </h1>

          <p className="text-xs sm:text-sm text-white/80 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
            Pantau saldo, iuran siswa, dan pengeluaran setiap kelas secara langsung.
          </p>

          {/* Quick Feature Badges */}
          <div className="grid grid-cols-3 gap-2.5 pt-2 max-w-md mx-auto lg:mx-0">
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl p-2.5 text-left">
              <ShieldCheck className="w-4 h-4 text-emerald-300 mb-1" />
              <div className="font-semibold text-xs text-white">Aman</div>
              <div className="text-[10px] text-white/60 mt-0.5">RBAC & RLS</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl p-2.5 text-left">
              <Users className="w-4 h-4 text-blue-300 mb-1" />
              <div className="font-semibold text-xs text-white">Terdata</div>
              <div className="text-[10px] text-white/60 mt-0.5">Rekap iuran</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl p-2.5 text-left">
              <BookOpen className="w-4 h-4 text-amber-300 mb-1" />
              <div className="font-semibold text-xs text-white">Transparan</div>
              <div className="text-[10px] text-white/60 mt-0.5">Nota digital</div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Kiosk Card */}
        <div className="lg:col-span-5 w-full flex justify-center">
          <PinPad initialKelas={kelasList || []} />
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto py-2 text-center text-[11px] text-white/60 flex-shrink-0">
        © {new Date().getFullYear()} KasKu
      </footer>
    </main>
  );
}
