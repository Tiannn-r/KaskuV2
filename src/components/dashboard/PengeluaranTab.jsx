"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Receipt, Plus, Upload, CheckCircle2, Image as ImageIcon, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { addPengeluaranAction } from "@/actions/pengeluaranActions";
import { formatRupiah, formatDate } from "@/lib/utils";

export function PengeluaranTab({ idKelas, pengeluaranList = [], canMutate = true }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deskripsi, setDeskripsi] = useState("");
  const [nominal, setNominal] = useState("");
  const [kategori, setKategori] = useState("Alat Tulis");
  const [selectedFile, setSelectedFile] = useState(null);
  const [successToast, setSuccessToast] = useState("");
  const [errorToast, setErrorToast] = useState("");
  const fileInputRef = useRef(null);

  // Modal Preview Nota
  const [previewNota, setPreviewNota] = useState(null);

  const KATEGORI_OPTIONS = [
    "Alat Tulis",
    "Kebersihan",
    "Akademik",
    "Kegiatan & Acara",
    "Sosial & Duka",
    "Operasional",
  ];

  const handleSimpanPengeluaran = (e) => {
    e.preventDefault();
    setErrorToast("");
    setSuccessToast("");

    if (!deskripsi.trim()) {
      setErrorToast("Deskripsi pengeluaran wajib diisi!");
      return;
    }

    if (!nominal || Number(nominal) <= 0) {
      setErrorToast("Nominal pengeluaran harus lebih dari 0!");
      return;
    }

    const formData = new FormData();
    formData.append("idKelas", idKelas);
    formData.append("deskripsi", deskripsi.trim());
    formData.append("nominal", nominal.toString());
    formData.append("kategori", kategori);
    if (selectedFile) {
      formData.append("buktiNota", selectedFile);
    }

    startTransition(async () => {
      try {
        const res = await addPengeluaranAction(formData);
        if (res.success) {
          setSuccessToast(`Pengeluaran ${formatRupiah(nominal)} berhasil dicatat!`);
          setDeskripsi("");
          setNominal("");
          setSelectedFile(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
          // Revalidasi data Server Component
          router.refresh();
          setTimeout(() => setSuccessToast(""), 4000);
        } else {
          setErrorToast(res.error || "Gagal mencatat pengeluaran kas.");
        }
      } catch (err) {
        setErrorToast("Terjadi kesalahan jaringan saat menyimpan pengeluaran.");
      }
    });
  };

  return (
    <div className={`grid grid-cols-1 ${canMutate ? "lg:grid-cols-12" : ""} gap-6`}>
      {/* FORM INPUT PENGELUARAN (BENDAHARA / ADMIN) */}
      {canMutate ? (
        <div className="lg:col-span-5">
          <Card className="sticky top-20">
            <Card.Header>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <Card.Title>Catat Pengeluaran</Card.Title>
                </div>
              </div>
            </Card.Header>

            <Card.Content>
              <form onSubmit={handleSimpanPengeluaran} className="space-y-4">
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

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Deskripsi
                  </label>
                  <input
                    type="text"
                    placeholder="Keperluan belanja"
                    value={deskripsi}
                    onChange={(e) => setDeskripsi(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Kategori
                  </label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {KATEGORI_OPTIONS.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>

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
                      min="100"
                      placeholder="0"
                      value={nominal}
                      onChange={(e) => setNominal(e.target.value)}
                      className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white font-medium"
                      required
                    />
                  </div>
                </div>

                {/* Upload Nota Dropzone */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Bukti Nota
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="nota-upload"
                  />
                  <label
                    htmlFor="nota-upload"
                    className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-3.5 text-center hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors block"
                  >
                    <Upload className="w-5 h-5 mx-auto text-slate-400 mb-1" />
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                      {selectedFile ? selectedFile.name : "Unggah nota"}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {selectedFile
                        ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                        : "Maks 5 MB"}
                    </p>
                  </label>
                </div>

                <Button
                  type="submit"
                  variant="danger"
                  size="lg"
                  className="w-full mt-2"
                  isLoading={isPending}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Simpan
                </Button>
              </form>
            </Card.Content>
          </Card>
        </div>
      ) : null}

      {/* DAFTAR RIWAYAT PENGELUARAN */}
      <div className={canMutate ? "lg:col-span-7" : "w-full"}>
        <Card>
          <Card.Header>
            <Card.Title>Daftar Pengeluaran</Card.Title>
          </Card.Header>

          <Card.Content>
            <DataTable>
              <DataTable.Header>
                <tr>
                  <DataTable.Head>Tanggal</DataTable.Head>
                  <DataTable.Head>Deskripsi & Kategori</DataTable.Head>
                  <DataTable.Head>Nominal</DataTable.Head>
                  <DataTable.Head>Nota</DataTable.Head>
                </tr>
              </DataTable.Header>
              <DataTable.Body>
                {pengeluaranList.length > 0 ? (
                  pengeluaranList.map((p) => (
                    <DataTable.Row key={p.id}>
                      <DataTable.Cell className="text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(p.tanggal)}
                      </DataTable.Cell>
                      <DataTable.Cell>
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {p.deskripsi}
                        </div>
                        <div className="mt-0.5">
                          <Badge variant="neutral" size="sm">
                            {p.kategori || "Umum"}
                          </Badge>
                        </div>
                      </DataTable.Cell>
                      <DataTable.Cell className="font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap">
                        - {formatRupiah(p.nominal)}
                      </DataTable.Cell>
                      <DataTable.Cell>
                        <button
                          type="button"
                          onClick={() => setPreviewNota(p)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-brand-600 hover:border-brand-500 text-xs inline-flex items-center gap-1 transition-colors"
                          title="Lihat Bukti Nota"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Nota</span>
                        </button>
                      </DataTable.Cell>
                    </DataTable.Row>
                  ))
                ) : (
                  <DataTable.Empty colSpan={4} message="Belum ada pengeluaran" />
                )}
              </DataTable.Body>
            </DataTable>
          </Card.Content>
        </Card>
      </div>

      {/* MODAL PREVIEW NOTA */}
      <Modal isOpen={!!previewNota} onClose={() => setPreviewNota(null)}>
        <Modal.Header onClose={() => setPreviewNota(null)}>
          <Modal.Title>Bukti Pengeluaran Kas</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {previewNota ? (
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {previewNota.deskripsi}
                </div>
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Kategori: {previewNota.kategori}</span>
                  <span className="font-semibold text-rose-600">{formatRupiah(previewNota.nominal)}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Tanggal: {formatDate(previewNota.tanggal)}
                </div>
              </div>

              {/* Render Image or Placeholder */}
              {previewNota.bukti_nota_url ? (
                <div className="relative w-full h-64 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewNota.bukti_nota_url}
                    alt={previewNota.deskripsi}
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-full h-52 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center bg-slate-100/50 dark:bg-slate-800/30 text-slate-400">
                  <ImageIcon className="w-12 h-12 mb-2 text-slate-300 dark:text-slate-600" />
                  <p className="text-xs font-medium">Nota Tervalidasi</p>
                </div>
              )}
            </div>
          ) : null}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" size="sm" onClick={() => setPreviewNota(null)}>
            Tutup
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
