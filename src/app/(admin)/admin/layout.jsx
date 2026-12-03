import Link from "next/link";
import { cookies } from "next/headers";
import { Shield, LogOut, ArrowLeft, School } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { logoutAction } from "@/actions/authActions";
import { Logo } from "@/components/ui/Logo";

export default async function AdminLayout({ children }) {
  let adminProfile = null;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email, role")
        .eq("id", user.id)
        .single();
      adminProfile = profile;
    }
  } catch (err) {}

  if (!adminProfile) {
    try {
      const cookieStore = await cookies();
      const demoCookie = cookieStore.get("kasku_demo_user")?.value;
      if (demoCookie) {
        const parsed = JSON.parse(demoCookie);
        if (parsed.role === "admin") {
          adminProfile = {
            full_name: parsed.full_name || "Super Administrator",
            email: parsed.email || "admin@kasku.com",
            role: "admin",
          };
        }
      }
    } catch (err) {}
  }

  if (adminProfile?.full_name) {
    adminProfile.full_name = adminProfile.full_name.replace(/\s*\([^)]*\)/g, "").trim();
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo
              size="md"
              href="/admin"
              subtitle={
                adminProfile?.full_name
                  ? `Admin: ${adminProfile.full_name}`
                  : "Panel Admin"
              }
              priority
            />
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-brand-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 px-3 py-1.5 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portal Siswa</span>
            </Link>

            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400 text-xs font-semibold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Admin Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} KasKu Admin
      </footer>
    </div>
  );
}
