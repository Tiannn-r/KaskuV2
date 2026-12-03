"use client";

import { useState, useEffect } from "react";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { BayarKasTab } from "@/components/dashboard/BayarKasTab";
import { PengeluaranTab } from "@/components/dashboard/PengeluaranTab";
import { RiwayatTab } from "@/components/dashboard/RiwayatTab";
import { Tabs } from "@/components/ui/Tabs";
import { Wallet, Receipt, History, Shield, Info, Download } from "lucide-react";

export function DashboardView({
  idKelas,
  kelasData,
  financialSummary,
  initialSiswa = [],
  initialKas = [],
  initialPengeluaran = [],
  currentUserRole = "guest",
}) {
  const [transaksiKas, setTransaksiKas] = useState(initialKas);
  const [pengeluaranList, setPengeluaranList] = useState(initialPengeluaran);

  // Sync state when props change
  useEffect(() => {
    setTransaksiKas(initialKas);
  }, [initialKas]);

  useEffect(() => {
    setPengeluaranList(initialPengeluaran);
  }, [initialPengeluaran]);

  // Kalkulasi agregasi keuangan
  const totalPemasukan =
    financialSummary?.total_pemasukan !== undefined
      ? financialSummary.total_pemasukan
      : transaksiKas.reduce((acc, curr) => acc + (Number(curr.nominal) || 0), 0);

  const totalPengeluaran =
    financialSummary?.total_pengeluaran !== undefined
      ? financialSummary.total_pengeluaran
      : pengeluaranList.reduce((acc, curr) => acc + (Number(curr.nominal) || 0), 0);

  const totalSaldo =
    financialSummary?.saldo_bersih !== undefined
      ? financialSummary.saldo_bersih
      : (kelasData?.saldo || 0) + totalPemasukan - totalPengeluaran;

  const canMutate = currentUserRole === "bendahara" || currentUserRole === "admin";

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. KELAS INFO HEADER BANNER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 text-xs font-semibold mb-1">
            Kelas {kelasData?.tingkat || "X"} • {kelasData?.jurusan || "Umum"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Kas {kelasData?.nama_kelas || "Kelas"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {kelasData?.wali_kelas || "Belum ditentukan"}
            </span>{" "}
            • {initialSiswa.length} Siswa
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Export Button */}
          <a
            href={`/api/export?id_kelas=${idKelas}&format=csv`}
            download
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-brand-600" />
            <span>Export CSV</span>
          </a>

          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-200/60 dark:border-slate-700">
            <span className="text-[11px] text-slate-400">Akses:</span>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 capitalize">
              {currentUserRole === "guest" ? "Siswa" : currentUserRole}
            </span>
          </div>
        </div>
      </div>

      {/* Role Notice Banner if not bendahara/admin */}
      {!canMutate ? (
        <div className="p-3.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 flex items-center gap-2.5 text-xs text-blue-800 dark:text-blue-300">
          <Info className="w-4 h-4 shrink-0" />
          <p>
            Mode baca ({currentUserRole === "walas" ? "Wali Kelas" : "Siswa"}). Input data hanya oleh Bendahara atau Admin.
          </p>
        </div>
      ) : null}

      {/* 2. SUMMARY STAT CARDS */}
      <SummaryCards
        saldo={totalSaldo}
        pemasukan={totalPemasukan}
        pengeluaran={totalPengeluaran}
      />

      {/* 3. COMPOUND TABS CONTAINER */}
      <Tabs defaultValue="bayar">
        <Tabs.List className="w-full sm:w-auto">
          <Tabs.Trigger value="bayar" icon={Wallet}>
            Bayar Kas
          </Tabs.Trigger>
          <Tabs.Trigger value="pengeluaran" icon={Receipt}>
            Pengeluaran
          </Tabs.Trigger>
          <Tabs.Trigger value="riwayat" icon={History}>
            Riwayat
          </Tabs.Trigger>
        </Tabs.List>

        {/* TAB 1: BAYAR KAS */}
        <Tabs.Content value="bayar">
          <BayarKasTab
            idKelas={idKelas}
            siswaList={initialSiswa}
            canMutate={canMutate}
          />
        </Tabs.Content>

        {/* TAB 2: PENGELUARAN */}
        <Tabs.Content value="pengeluaran">
          <PengeluaranTab
            idKelas={idKelas}
            pengeluaranList={pengeluaranList}
            canMutate={canMutate}
          />
        </Tabs.Content>

        {/* TAB 3: RIWAYAT */}
        <Tabs.Content value="riwayat">
          <RiwayatTab
            idKelas={idKelas}
            transaksiKas={transaksiKas}
            pengeluaranList={pengeluaranList}
          />
        </Tabs.Content>
      </Tabs>
    </div>
  );
}
