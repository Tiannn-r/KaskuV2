import Link from "next/link";
import { cookies } from "next/headers";
import { GraduationCap, LogOut, ArrowLeftRight, User, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { logoutAction } from "@/actions/authActions";
import { clearKioskAction } from "@/actions/pinActions";
import { Logo } from "@/components/ui/Logo";

export default async function DashboardLayout({ children }) {
  let userProfile = null;
  let isKiosk = false;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role, email")
        .eq("id", user.id)
        .single();

      userProfile = profile || { full_name: user.email, role: "bendahara" };
    } else {
      isKiosk = true;
    }
  } catch (err) {
    isKiosk = true;
  }

  // Fallback demo user cookie jika Supabase tidak terhubung
  if (!userProfile) {
    try {
      const cookieStore = await cookies();
      const demoCookie = cookieStore.get("kasku_demo_user")?.value;
      if (demoCookie) {
        let parsed = null;
        try {
          parsed = JSON.parse(demoCookie);
        } catch {
          try {
            parsed = JSON.parse(decodeURIComponent(demoCookie));
          } catch {}
        }

        if (parsed) {
          userProfile = {
            full_name: parsed.full_name || parsed.email,
            role: parsed.role || "bendahara",
            email: parsed.email,
          };
          isKiosk = false;
        }
      }
    } catch (err) {}
  }

  // Sanitasi bersih: hapus seluruh tanda kurung dan teks berlebih seperti "(Siswa / User Biasa)"
  if (userProfile?.full_name) {
    const originalName = userProfile.full_name;
    userProfile.full_name = userProfile.full_name.replace(/\s*\([^)]*\)/g, "").trim();
    if (originalName !== userProfile.full_name) {
      try {
        const cookieStore = await cookies();
        const demoCookie = cookieStore.get("kasku_demo_user")?.value;
        if (demoCookie) {
          let parsed;
          try {
            parsed = JSON.parse(decodeURIComponent(demoCookie));
          } catch {
            parsed = JSON.parse(demoCookie);
          }
          parsed.full_name = userProfile.full_name;
          cookieStore.set("kasku_demo_user", JSON.stringify(parsed), {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 8,
          });
        }
      } catch (e) {}
    }
  }

  const roleLabels = {
    admin: "Admin",
    walas: "Wali Kelas",
    bendahara: "Bendahara",
    siswa: "Siswa",
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Top Main Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Left Brand & Title */}
          <div className="flex items-center gap-3">
            <Logo size="md" subtitle="Kas Kelas" priority />
          </div>

          {/* Right User & Actions */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <form action={clearKioskAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 hover:text-brand-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-brand-400 dark:hover:bg-slate-800 transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Ganti Kelas</span>
              </button>
            </form>

            {/* User Profile Pill */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300 flex items-center justify-center text-xs font-semibold">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                  {userProfile?.full_name || "Siswa"}
                </div>
                <div className="text-[10px] text-slate-400 leading-tight">
                  {userProfile ? roleLabels[userProfile.role] || userProfile.role : "Siswa"}
                </div>
              </div>
            </div>

            {userProfile ? (
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-900/50 text-xs font-semibold transition-colors"
                  title="Keluar Akun"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 text-brand-600 hover:bg-brand-100 dark:bg-brand-950/40 dark:text-brand-300 text-xs font-semibold transition-colors"
              >
                <span>Masuk</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} KasKu
      </footer>
    </div>
  );
}
