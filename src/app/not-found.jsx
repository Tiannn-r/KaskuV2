import Link from "next/link";
import { HelpCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 text-center">
      <div className="w-16 h-16 rounded-3xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400 flex items-center justify-center mb-4 shadow-inner">
        <HelpCircle className="w-8 h-8" />
      </div>

      <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
        404
      </h1>
      <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-1">
        Halaman Tidak Ditemukan
      </h2>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1 mb-6 leading-relaxed">
        Halaman kas kelas atau rute yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>

      <Link href="/">
        <Button variant="primary" size="md">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali ke Portal KasKu
        </Button>
      </Link>
    </div>
  );
}
