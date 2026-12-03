"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("Global app error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 text-center">
      <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 flex items-center justify-center mb-4 shadow-inner">
        <AlertCircle className="w-8 h-8" />
      </div>

      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
        Terjadi Kesalahan Sistem
      </h1>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1.5 mb-6 leading-relaxed">
        Maaf, sistem mengalami kendala tak terduga. Silakan coba kembali atau kembali ke halaman utama.
      </p>

      <div className="flex items-center gap-3">
        <Button variant="primary" size="md" onClick={() => reset()}>
          <RotateCcw className="w-4 h-4 mr-2" />
          Coba Lagi
        </Button>
        <Link href="/">
          <Button variant="outline" size="md">
            <Home className="w-4 h-4 mr-2" />
            Beranda
          </Button>
        </Link>
      </div>
    </div>
  );
}
