"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, Search, CheckCircle2, Wallet, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { addKasPaymentAction } from "@/actions/kasActions";
import { formatRupiah } from "@/lib/utils";

export function BayarKasTab({ idKelas, siswaList = [], canMutate = true }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedNis, setSelectedNis] = useState("");
  const [nominal, setNominal] = useState(5000);
  const [catatan, setCatatan] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [successToast, setSuccessToast] = useState("");
  const [errorToast, setErrorToast] = useState("");

  const PRESET_AMOUNTS = [2000, 5000, 10000, 20000, 50000];

  const handleSimpanPembayaran = (e) => {
    e.preventDefault();
    setErrorToast("");
    setSuccessToast("");

    if (!selectedNis) {
      setErrorToast("Silakan pilih siswa terlebih dahulu!");
      return;
    }

    if (!nominal || Number(nominal) < 1000) {
      setErrorToast("Nominal kas minimal Rp 1.000!");
      return;
    }

    const targetSiswa = siswaList.find((s) => s.nis === selectedNis || s.id === selectedNis);
    const siswaId = targetSiswa?.id || selectedNis;

    const formData = new FormData();
    formData.append("siswaId", siswaId);
    formData.append("idKelas", idKelas);
    formData.append("nominal", nominal.toString());
    if (catatan.trim()) formData.append("catatan", catatan.trim());

    startTransition(async () => {
      try {
        const res = await addKasPaymentAction(formData);
        if (res.success) {
          setSuccessToast(
            `Pembayaran ${formatRupiah(nominal)} untuk ${targetSiswa?.nama_siswa || "Siswa"} berhasil dicatat!`
          );
          setSelectedNis("");
          setCatatan("");
          // Revalidasi data Server Component
          router.refresh();
          setTimeout(() => setSuccessToast(""), 4000);
        } else {
          setErrorToast(res.error || "Gagal mencatat pembayaran kas.");
        }
      } catch (err) {
        setErrorToast("Terjadi kesalahan jaringan saat menyimpan transaksi.");
      }
    });
  };

  const filteredSiswa = siswaList.filter(
    (s) =>
      s.nama_siswa?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nis?.includes(searchQuery)
  );

  return (
    <div className={`grid grid-cols-1 ${canMutate ? "lg:grid-cols-12" : ""} gap-6`}>
      {/* LEFT: FORM INPUT BAYAR KAS (HANYA MUNCUL JIKA BENDAHARA / ADMIN) */}
      {canMutate ? (
        <div className="lg:col-span-5">
          <Card className="sticky top-20">
            <Card.Header>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <Card.Title>Catat Iuran</Card.Title>
                </div>
              </div>
            </Card.Header>

            <Card.Content>
              <form onSubmit={handleSimpanPembayaran} className="space-y-4">
                {successToast ? (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{successToast}</span>
                  </div>
                ) : null}

                {errorToast ? (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-2 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorToast}</span>
                  </div>
                ) : null}

                {/* Pilih Siswa */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Siswa
                  </label>
                  <select
                    value={selectedNis}
                    onChange={(e) => setSelectedNis(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    required
                  >
                    <option value="">Pilih siswa</option>
                    {siswaList.map((s) => (
                      <option key={s.id || s.nis} value={s.id || s.nis}>
                        {s.nis} - {s.nama_siswa} (Total: {formatRupiah(s.total_bayar)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Nominal Input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Nominal (Rp)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-xs font-semibold text-slate-400">
                      Rp
                    </span>
                    <input
                      type="number"
                      min="1000"
                      step="1000"
                      value={nominal}
                      onChange={(e) => setNominal(e.target.value)}
                      placeholder="5000"
                      className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white font-medium"
                      required
                    />
                  </div>

                  {/* Quick Presets */}
                  <div className="flex flex-wrap gap-1.5 pt-1.5">
                    {PRESET_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setNominal(amt)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                          Number(nominal) === amt
                            ? "bg-brand-50 border-brand-500 text-brand-700 dark:bg-brand-950 dark:text-brand-300"
                            : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        +{formatRupiah(amt)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Catatan */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Catatan
                  </label>
                  <input
                    type="text"
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Opsional"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full mt-2"
                  isLoading={isPending}
                >
                  <Wallet className="w-4 h-4 mr-2" />
                  Simpan
                </Button>
              </form>
            </Card.Content>
          </Card>
        </div>
      ) : null}

      {/* RIGHT: TABEL REKAP DAFTAR SISWA */}
      <div className={canMutate ? "lg:col-span-7" : "w-full"}>
        <Card>
          <Card.Header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <Card.Title>Daftar Siswa</Card.Title>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari siswa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </Card.Header>

          <Card.Content>
            <DataTable>
              <DataTable.Header>
                <tr>
                  <DataTable.Head>NIS</DataTable.Head>
                  <DataTable.Head>Nama Siswa</DataTable.Head>
                  <DataTable.Head>Total Iuran</DataTable.Head>
                  <DataTable.Head>Status</DataTable.Head>
                </tr>
              </DataTable.Header>
              <DataTable.Body>
                {filteredSiswa.length > 0 ? (
                  filteredSiswa.map((s) => (
                    <DataTable.Row key={s.id || s.nis}>
                      <DataTable.Cell className="font-mono text-xs text-slate-500">
                        {s.nis}
                      </DataTable.Cell>
                      <DataTable.Cell className="font-medium text-slate-800 dark:text-slate-200">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300">
                            {s.nama_siswa?.charAt(0) || "S"}
                          </div>
                          <span>{s.nama_siswa}</span>
                        </div>
                      </DataTable.Cell>
                      <DataTable.Cell className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatRupiah(s.total_bayar)}
                      </DataTable.Cell>
                      <DataTable.Cell>
                        {s.total_bayar >= 20000 ? (
                          <Badge variant="success" dot size="sm">
                            Lunas
                          </Badge>
                        ) : (
                          <Badge variant="warning" dot size="sm">
                            Kurang
                          </Badge>
                        )}
                      </DataTable.Cell>
                    </DataTable.Row>
                  ))
                ) : (
                  <DataTable.Empty colSpan={4} message="Tidak ada data" />
                )}
              </DataTable.Body>
            </DataTable>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
