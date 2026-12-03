import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Navbar */}
      <div className="max-w-4xl w-full mx-auto flex items-center justify-center py-2">
        <Logo size="md" subtitle="Kas Kelas" priority />
      </div>

      {/* Centered Auth Card Slot */}
      <div className="my-auto py-6">{children}</div>

      {/* Footer */}
      <div className="text-center text-xs text-slate-400 py-3">
        © {new Date().getFullYear()} KasKu
      </div>
    </div>
  );
}
