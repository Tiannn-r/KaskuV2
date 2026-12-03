import { NextResponse } from "next/server";
import { getClassFinancialSummary } from "@/services/dashboardService";
import { getKasByKelas } from "@/services/kasService";
import { getPengeluaranByKelas } from "@/services/pengeluaranService";

/**
 * API Route: Generator Ekspor Rekap Keuangan Kas Kelas
 * Endpoint: GET /api/export?id_kelas=...&format=json
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const idKelas = searchParams.get("id_kelas") || "1";
    const format = searchParams.get("format") || "json";

    const [summaryRes, kasRes, pengeluaranRes] = await Promise.all([
      getClassFinancialSummary(idKelas),
      getKasByKelas(idKelas, { limit: 100 }),
      getPengeluaranByKelas(idKelas, { limit: 100 }),
    ]);

    const reportData = {
      timestamp: new Date().toISOString(),
      metadata: summaryRes.data,
      kas_masuk: kasRes.data,
      pengeluaran: pengeluaranRes.data,
    };

    if (format === "csv") {
      // Simple CSV export format
      let csv = "Tipe,Tanggal,Keterangan,Nominal\n";
      kasRes.data.forEach((k) => {
        csv += `Kas Masuk,${k.tanggal},"${k.nama_siswa} (${k.nis})",${k.nominal}\n`;
      });
      pengeluaranRes.data.forEach((p) => {
        csv += `Pengeluaran,${p.tanggal},"${p.deskripsi} (${p.kategori})",-${p.nominal}\n`;
      });

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="rekap_kas_${summaryRes.data?.nama_kelas || idKelas}.csv"`,
        },
      });
    }

    return NextResponse.json({
      status: "success",
      data: reportData,
    });
  } catch (err) {
    console.error("[API /api/export] Error:", err);
    return NextResponse.json(
      { status: "error", message: "Gagal memproses ekspor laporan kas." },
      { status: 500 }
    );
  }
}
