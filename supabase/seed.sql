-- ==============================================================================
-- KASKU DIGITAL - SEED MASTER DATA INITIALIZATION
-- ==============================================================================

-- 1. SEED DATA KELAS (12 Kelas dengan PIN ter-enkripsi bcrypt)
-- PIN default: '1234' untuk demo/testing
INSERT INTO public.kelas (id, nama_kelas, tingkat, jurusan, wali_kelas, pin_hash)
VALUES
    ('c1111111-1111-1111-1111-111111111111', 'XII-A', 'XII', 'RPL', 'Bpk. Hendra S.Kom', crypt('1234', gen_salt('bf'))),
    ('c2222222-2222-2222-2222-222222222222', 'XII-B', 'XII', 'TKJ', 'Ibu Nurul M.Pd', crypt('2345', gen_salt('bf'))),
    ('c3333333-3333-3333-3333-333333333333', 'XII-C', 'XII', 'AKL', 'Bpk. Rahmat S.E', crypt('3456', gen_salt('bf'))),
    ('c4444444-4444-4444-4444-444444444444', 'XII-D', 'XII', 'BDP', 'Ibu Desi S.Pd', crypt('4567', gen_salt('bf'))),
    ('c5555555-5555-5555-5555-555555555555', 'XI-A', 'XI', 'RPL', 'Bpk. Bagus S.T', crypt('5678', gen_salt('bf'))),
    ('c6666666-6666-6666-6666-666666666666', 'XI-B', 'XI', 'TKJ', 'Ibu Siti M.Kom', crypt('6789', gen_salt('bf'))),
    ('c7777777-7777-7777-7777-777777777777', 'XI-C', 'XI', 'AKL', 'Bpk. Tri Wibowo', crypt('7890', gen_salt('bf'))),
    ('c8888888-8888-8888-8888-888888888888', 'XI-D', 'XI', 'BDP', 'Ibu Ratna S.E', crypt('8901', gen_salt('bf'))),
    ('c9999999-9999-9999-9999-999999999999', 'X-A', 'X', 'RPL', 'Bpk. Joko Susilo', crypt('9012', gen_salt('bf'))),
    ('caaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'X-B', 'X', 'TKJ', 'Ibu Eka Wahyuni', crypt('0123', gen_salt('bf'))),
    ('cbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'X-C', 'X', 'AKL', 'Bpk. Budi Pratama', crypt('1122', gen_salt('bf'))),
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'X-D', 'X', 'BDP', 'Ibu Lestari S.Pd', crypt('2233', gen_salt('bf')))
ON CONFLICT (nama_kelas) DO NOTHING;

-- 2. SEED DATA SISWA (Sample siswa di Kelas XII-A RPL)
INSERT INTO public.siswa (id, nis, nama_siswa, jenis_kelamin, id_kelas)
VALUES
    ('s1111111-1111-1111-1111-111111111111', '102301', 'Ahmad Fauzi', 'L', 'c1111111-1111-1111-1111-111111111111'),
    ('s2222222-2222-2222-2222-222222222222', '102302', 'Annisa Rahmawati', 'P', 'c1111111-1111-1111-1111-111111111111'),
    ('s3333333-3333-3333-3333-333333333333', '102303', 'Bayu Pratama', 'L', 'c1111111-1111-1111-1111-111111111111'),
    ('s4444444-4444-4444-4444-444444444444', '102304', 'Citra Dewi', 'P', 'c1111111-1111-1111-1111-111111111111'),
    ('s5555555-5555-5555-5555-555555555555', '102305', 'Dimas Anggara', 'L', 'c1111111-1111-1111-1111-111111111111'),
    ('s6666666-6666-6666-6666-666666666666', '102306', 'Eka Safitri', 'P', 'c1111111-1111-1111-1111-111111111111'),
    ('s7777777-7777-7777-7777-777777777777', '102307', 'Fajar Nugraha', 'L', 'c1111111-1111-1111-1111-111111111111'),
    ('s8888888-8888-8888-8888-888888888888', '102308', 'Gita Maharani', 'P', 'c1111111-1111-1111-1111-111111111111')
ON CONFLICT (nis) DO NOTHING;

-- 3. SEED TRANSAKSI KAS MASUK
INSERT INTO public.kas_transaksi (siswa_id, id_kelas, nominal, tanggal, status, catatan)
VALUES
    ('s1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 15000, CURRENT_DATE - INTERVAL '5 days', 'lunas', 'Iuran Kas Minggu ke-1'),
    ('s2222222-2222-2222-2222-222222222222', 'c1111111-1111-1111-1111-111111111111', 20000, CURRENT_DATE - INTERVAL '4 days', 'lunas', 'Iuran Kas Minggu ke-1 & 2'),
    ('s3333333-3333-3333-3333-333333333333', 'c1111111-1111-1111-1111-111111111111', 10000, CURRENT_DATE - INTERVAL '3 days', 'lunas', 'Iuran Kas Minggu ke-1'),
    ('s4444444-4444-4444-4444-444444444444', 'c1111111-1111-1111-1111-111111111111', 25000, CURRENT_DATE - INTERVAL '2 days', 'lunas', 'Iuran Kas Bulan November'),
    ('s1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 10000, CURRENT_DATE, 'lunas', 'Iuran Kas Tambahan');

-- 4. SEED PENGELUARAN KAS
INSERT INTO public.pengeluaran (id_kelas, deskripsi, nominal, kategori, tanggal)
VALUES
    ('c1111111-1111-1111-1111-111111111111', 'Beli spidol whiteboard & penghapus kelas', 35000, 'Alat Tulis', CURRENT_DATE - INTERVAL '3 days'),
    ('c1111111-1111-1111-1111-111111111111', 'Fotokopi modul latihan ujian RPL', 25000, 'Akademik', CURRENT_DATE - INTERVAL '2 days'),
    ('c1111111-1111-1111-1111-111111111111', 'Isi ulang galon air & tisu meja guru', 22000, 'Kebersihan', CURRENT_DATE - INTERVAL '1 day');
