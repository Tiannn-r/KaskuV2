# Kredensial Akun & Akses Kelas KasKu

Dokumen ini berisi daftar kredensial akun demo/pengujian dan akses kelas yang digunakan pada aplikasi **KasKu** (`src/actions/authActions.js`, `src/lib/mockData.js`, dan `supabase/seed.sql`).

> **Catatan Keamanan:** Kredensial di bawah ini berlaku untuk **Mode Demo Lokal** (saat `NEXT_PUBLIC_SUPABASE_URL` belum dihubungkan ke proyek Supabase produksi atau masih menggunakan nilai placeholder di `.env.local`). Untuk lingkungan produksi dengan Supabase aktif, akun didaftarkan dan dikelola terpusat oleh Administrator melalui `/admin` atau Supabase Auth.

---

## 1. Akun Login Demo (`/login`)

Gunakan salah satu akun berikut pada halaman `/login` (atau klik tombol **Cepat Coba Peran (Demo Fill)** di halaman login):

| Peran | Nama Lengkap | Email | Kata Sandi | Tujuan Setelah Login | Hak Akses |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Administrator** | Administrator | `admin@kasku.com` | `admin123` | `/admin` | Kontrol penuh master kelas, CRUD akun pengguna, dan mutasi kas semua kelas |
| **Bendahara** | Bendahara Kas | `bendahara@kasku.com` | `bendahara123` | `/` | Memilih kelas lalu mengelola pencatatan iuran kas & pengeluaran kelas |
| **Wali Kelas** | Bpk. Hendra S.Kom | `walas@kasku.com` | `walasWL123` | `/` | Memilih kelas lalu memantau (*read-only*) saldo, iuran siswa, dan riwayat pengeluaran kelas |
| **Siswa** | Rizky Pratama | `siswa@kasku.com` *(alias: `user@kasku.com`)* | `siswa123` *(alias: `user123`)* | `/` | Memilih kelas dan melihat transparansi kas kelas (*read-only*) |

---

## 2. Daftar Data Pengguna Mock Tambahan (`MOCK_USERS`)

Data berikut juga terdaftar pada daftar pengguna di Panel Admin (`/admin` → tab **Kelola Pengguna (CRUD User)**) sebagai data awal:

| ID | Nama Lengkap | Email | Peran | Kelas | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `u5` | Siti Rahma | `bendahara.tkj@kasku.com` | `bendahara` | `XII-B` (`id_kelas: 2`) | Contoh data pengguna di daftar admin (belum memiliki kredensial login demo khusus di `loginAction`) |
| `u6` | Ibu Nurul M.Pd | `walas.tkj@kasku.com` | `walas` | `XII-B` (`id_kelas: 2`) | Contoh data pengguna di daftar admin (belum memiliki kredensial login demo khusus di `loginAction`) |

> **Info Pembuatan User Baru oleh Admin:**
> - Nilai default kata sandi pada form tambah pengguna di UI (`UserModal`) adalah `kasku123`.
> - Nilai fallback kata sandi di server (`userService` / `adminActions`) apabila tidak diisi adalah `Kasku123!`.

---

## 3. Akses Kelas (`/kelas/[id]`)

Pengguna yang sudah login dapat langsung mengklik kelas di halaman utama (`/`) untuk melihat kas kelas (`/kelas/[id]`) **tanpa perlu memasukkan PIN**. Hak ubah data (input iuran & pengeluaran) tetap hanya tersedia untuk peran **Bendahara** dan **Administrator**.

### Daftar Master Kelas (`MOCK_KELAS`)

| ID | Kelas | Tingkat | Jurusan | Wali Kelas |
| :--- | :--- | :--- | :--- | :--- |
| `1` | `XII-A` | XII | RPL | Bpk. Hendra S.Kom |
| `2` | `XII-B` | XII | TKJ | Ibu Nurul M.Pd |
| `3` | `XII-C` | XII | AKL | Bpk. Rahmat S.E |
| `4` | `XII-D` | XII | BDP | Ibu Desi S.Pd |
| `5` | `XI-A` | XI | RPL | Bpk. Bagus S.T |
| `6` | `XI-B` | XI | TKJ | Ibu Siti M.Kom |
| `7` | `XI-C` | XI | AKL | Bpk. Tri Wibowo |
| `8` | `XI-D` | XI | BDP | Ibu Ratna S.E |
| `9` | `X-A` | X | RPL | Bpk. Joko Susilo |
| `10` | `X-B` | X | TKJ | Ibu Eka Wahyuni |
| `11` | `X-C` | X | AKL | Bpk. Budi Pratama |
| `12` | `X-D` | X | BDP | Ibu Lestari S.Pd |
