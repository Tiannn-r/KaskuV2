/**
 * Mock Data Repository
 * Digunakan untuk visual rendering, prototype testing, dan data preview frontend
 * sebelum koneksi penuh ke Supabase PostgreSQL pada Tahap 3.
 */

export const MOCK_KELAS = [
  { id: "1", nama_kelas: "XII-A", jurusan: "RPL", tingkat: "XII", wali_kelas: "Bpk. Hendra S.Kom", pin: "1234", total_siswa: 36, saldo: 450000 },
  { id: "2", nama_kelas: "XII-B", jurusan: "TKJ", tingkat: "XII", wali_kelas: "Ibu Nurul M.Pd", pin: "2345", total_siswa: 34, saldo: 320000 },
  { id: "3", nama_kelas: "XII-C", jurusan: "AKL", tingkat: "XII", wali_kelas: "Bpk. Rahmat S.E", pin: "3456", total_siswa: 38, saldo: 580000 },
  { id: "4", nama_kelas: "XII-D", jurusan: "BDP", tingkat: "XII", wali_kelas: "Ibu Desi S.Pd", pin: "4567", total_siswa: 35, saldo: 210000 },
  { id: "5", nama_kelas: "XI-A", jurusan: "RPL", tingkat: "XI", wali_kelas: "Bpk. Bagus S.T", pin: "5678", total_siswa: 36, saldo: 640000 },
  { id: "6", nama_kelas: "XI-B", jurusan: "TKJ", tingkat: "XI", wali_kelas: "Ibu Siti M.Kom", pin: "6789", total_siswa: 32, saldo: 490000 },
  { id: "7", nama_kelas: "XI-C", jurusan: "AKL", tingkat: "XI", wali_kelas: "Bpk. Tri Wibowo", pin: "7890", total_siswa: 37, saldo: 310000 },
  { id: "8", nama_kelas: "XI-D", jurusan: "BDP", tingkat: "XI", wali_kelas: "Ibu Ratna S.E", pin: "8901", total_siswa: 34, saldo: 275000 },
  { id: "9", nama_kelas: "X-A", jurusan: "RPL", tingkat: "X", wali_kelas: "Bpk. Joko Susilo", pin: "9012", total_siswa: 36, saldo: 510000 },
  { id: "10", nama_kelas: "X-B", jurusan: "TKJ", tingkat: "X", wali_kelas: "Ibu Eka Wahyuni", pin: "0123", total_siswa: 35, saldo: 390000 },
  { id: "11", nama_kelas: "X-C", jurusan: "AKL", tingkat: "X", wali_kelas: "Bpk. Budi Pratama", pin: "1122", total_siswa: 36, saldo: 420000 },
  { id: "12", nama_kelas: "X-D", jurusan: "BDP", tingkat: "X", wali_kelas: "Ibu Lestari S.Pd", pin: "2233", total_siswa: 33, saldo: 180000 },
];

export const MOCK_SISWA = [
  { id: "s1", nis: "102301", nama_siswa: "Ahmad Fauzi", jenis_kelamin: "L", id_kelas: "1", total_bayar: 25000, status_lunas: true },
  { id: "s2", nis: "102302", nama_siswa: "Annisa Rahmawati", jenis_kelamin: "P", id_kelas: "1", total_bayar: 25000, status_lunas: true },
  { id: "s3", nis: "102303", nama_siswa: "Bayu Pratama", jenis_kelamin: "L", id_kelas: "1", total_bayar: 15000, status_lunas: false },
  { id: "s4", nis: "102304", nama_siswa: "Citra Dewi", jenis_kelamin: "P", id_kelas: "1", total_bayar: 25000, status_lunas: true },
  { id: "s5", nis: "102305", nama_siswa: "Dimas Anggara", jenis_kelamin: "L", id_kelas: "1", total_bayar: 10000, status_lunas: false },
  { id: "s6", nis: "102306", nama_siswa: "Eka Safitri", jenis_kelamin: "P", id_kelas: "1", total_bayar: 25000, status_lunas: true },
  { id: "s7", nis: "102307", nama_siswa: "Fajar Nugraha", jenis_kelamin: "L", id_kelas: "1", total_bayar: 20000, status_lunas: false },
  { id: "s8", nis: "102308", nama_siswa: "Gita Maharani", jenis_kelamin: "P", id_kelas: "1", total_bayar: 25000, status_lunas: true },
];

export const MOCK_TRANSAKSI_KAS = [
  { id: "t1", nis: "102301", nama_siswa: "Ahmad Fauzi", nominal: 5000, tanggal: "2026-11-17", status: "lunas" },
  { id: "t2", nis: "102302", nama_siswa: "Annisa Rahmawati", nominal: 5000, tanggal: "2026-11-17", status: "lunas" },
  { id: "t3", nis: "102304", nama_siswa: "Citra Dewi", nominal: 10000, tanggal: "2026-11-16", status: "lunas" },
  { id: "t4", nis: "102306", nama_siswa: "Eka Safitri", nominal: 5000, tanggal: "2026-11-15", status: "lunas" },
  { id: "t5", nis: "102308", nama_siswa: "Gita Maharani", nominal: 5000, tanggal: "2026-11-14", status: "lunas" },
];

export const MOCK_PENGELUARAN = [
  { id: "p1", deskripsi: "Beli spidol whiteboard & penghapus", nominal: 35000, tanggal: "2026-11-15", kategori: "Alat Tulis", bukti_nota_url: null },
  { id: "p2", deskripsi: "Fotokopi modul pembelajaran RPL", nominal: 25000, tanggal: "2026-11-12", kategori: "Akademik", bukti_nota_url: null },
  { id: "p3", deskripsi: "Beli galon air mineral & tisu kelas", nominal: 22000, tanggal: "2026-11-08", kategori: "Kebersihan", bukti_nota_url: null },
];

export const MOCK_USERS = [
  {
    id: "u1",
    email: "admin@kasku.com",
    full_name: "Administrator",
    role: "admin",
    id_kelas: null,
    created_at: "2026-01-01T08:00:00Z",
  },
  {
    id: "u2",
    email: "bendahara@kasku.com",
    full_name: "Bendahara Kas",
    role: "bendahara",
    id_kelas: "1",
    created_at: "2026-01-05T09:30:00Z",
  },
  {
    id: "u3",
    email: "walas@kasku.com",
    full_name: "Bpk. Hendra S.Kom",
    role: "walas",
    id_kelas: "1",
    created_at: "2026-01-08T10:15:00Z",
  },
  {
    id: "u4",
    email: "siswa@kasku.com",
    full_name: "Rizky Pratama",
    role: "siswa",
    id_kelas: "1",
    created_at: "2026-01-10T11:00:00Z",
  },
  {
    id: "u5",
    email: "bendahara.tkj@kasku.com",
    full_name: "Siti Rahma",
    role: "bendahara",
    id_kelas: "2",
    created_at: "2026-01-12T14:20:00Z",
  },
  {
    id: "u6",
    email: "walas.tkj@kasku.com",
    full_name: "Ibu Nurul M.Pd",
    role: "walas",
    id_kelas: "2",
    created_at: "2026-01-15T15:45:00Z",
  },
];
