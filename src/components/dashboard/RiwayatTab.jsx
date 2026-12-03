"use client";

import { useState } from "react";
import { History, Search, ArrowDownLeft, ArrowUpRight, Filter, Download } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatRupiah, formatDate } from "@/lib/utils";

export function RiwayatTab({ transaksiKas = [], pengeluaranList = [] }) {
  const [filterType, setFilterType] = useState("all"); // 'all' | 'masuk' | 'keluar'
  const [search, setSearch] = useState("");

  // Normalize and combine both lists into a single chronological stream
  const allActivities = [
    ...transaksiKas.map((k) => ({
      id: k.id,
      type: "masuk",
      title: `Iuran Kas - ${k.nama_siswa}`,
      subtitle: `NIS: ${k.nis}`,
      nominal: k.nominal,
      tanggal: k.tanggal,
    })),
    ...pengeluaranList.map((p) => ({
      id: p.id,
      type: "keluar",
      title: p.deskripsi,
      subtitle: `Kategori: ${p.kategori || "Operasional"}`,
      nominal: p.nominal,
      tanggal: p.tanggal,
    })),
  ].sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());

  const filteredActivities = allActivities.filter((item) => {
    if (filterType !== "all" && item.type !== filterType) return false;
    if (search && !item.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <Card>
      <Card.Header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <History className="w-5 h-5" />
          </div>
          <div>
            <Card.Title>Riwayat Kas</Card.Title>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Type Buttons */}
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl gap-1">
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filterType === "all"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-semibold"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setFilterType("masuk")}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filterType === "masuk"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm font-semibold"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Kas Masuk
            </button>
            <button
              onClick={() => setFilterType("keluar")}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filterType === "keluar"
                  ? "bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm font-semibold"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Pengeluaran
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-48">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari transaksi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-8 pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
      </Card.Header>

      <Card.Content>
        <DataTable>
          <DataTable.Header>
            <tr>
              <DataTable.Head>Tipe</DataTable.Head>
              <DataTable.Head>Tanggal</DataTable.Head>
              <DataTable.Head>Keterangan</DataTable.Head>
              <DataTable.Head>Nominal</DataTable.Head>
            </tr>
          </DataTable.Header>
          <DataTable.Body>
            {filteredActivities.length > 0 ? (
              filteredActivities.map((act) => (
                <DataTable.Row key={act.id}>
                  <DataTable.Cell>
                    {act.type === "masuk" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-lg border border-emerald-200/50">
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        Masuk
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 rounded-lg border border-rose-200/50">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        Keluar
                      </span>
                    )}
                  </DataTable.Cell>
                  <DataTable.Cell className="text-xs text-slate-500 whitespace-nowrap">
                    {formatDate(act.tanggal)}
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      {act.title}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {act.subtitle}
                    </div>
                  </DataTable.Cell>
                  <DataTable.Cell className="font-bold whitespace-nowrap">
                    <span
                      className={
                        act.type === "masuk"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }
                    >
                      {act.type === "masuk" ? "+" : "-"} {formatRupiah(act.nominal)}
                    </span>
                  </DataTable.Cell>
                </DataTable.Row>
              ))
            ) : (
              <DataTable.Empty
                colSpan={4}
                message="Belum ada transaksi"
              />
            )}
          </DataTable.Body>
        </DataTable>
      </Card.Content>
    </Card>
  );
}
