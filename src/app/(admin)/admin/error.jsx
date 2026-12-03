"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminError({ error, reset }) {
  useEffect(() => {
    console.error("Admin dashboard error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center p-8 my-12 text-center rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20 max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400 flex items-center justify-center mb-3">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
        Gagal Memuat Panel Administrator
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
        Terjadi kesalahan saat memproses data master kelas. Silakan coba kembali.
      </p>
      <Button variant="primary" size="md" onClick={() => reset()}>
        <RotateCcw className="w-4 h-4 mr-2" />
        Muat Ulang
      </Button>
    </div>
  );
}
