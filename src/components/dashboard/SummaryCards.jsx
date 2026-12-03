import { Wallet, ArrowDownLeft, ArrowUpRight, TrendingUp } from "lucide-react";
import { formatRupiah } from "@/lib/utils";

export function SummaryCards({ saldo = 450000, pemasukan = 532000, pengeluaran = 82000 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
      {/* 1. TOTAL SALDO */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800 p-6 text-white shadow-card">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-white/80 uppercase tracking-wider">
            Saldo Kas
          </span>
          <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        <div className="text-2xl sm:text-3xl font-bold tracking-tight">
          {formatRupiah(saldo)}
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-white/80">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
          <span>Dana aktif</span>
        </div>
      </div>

      {/* 2. TOTAL PEMASUKAN */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Pemasukan
          </span>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 flex items-center justify-center">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          {formatRupiah(pemasukan)}
        </div>

        <div className="mt-3 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          Total iuran
        </div>
      </div>

      {/* 3. TOTAL PENGELUARAN */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Pengeluaran
          </span>
          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          {formatRupiah(pengeluaran)}
        </div>

        <div className="mt-3 text-xs text-rose-600 dark:text-rose-400 font-medium">
          Dana terpakai
        </div>
      </div>
    </div>
  );
}
