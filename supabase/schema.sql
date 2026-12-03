-- ==============================================================================
-- KASKU DIGITAL - DATABASE SCHEMA & RELATIONS (SUPABASE POSTGRESQL)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUM TYPES
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('admin', 'walas', 'bendahara');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'kas_status') THEN
        CREATE TYPE kas_status AS ENUM ('lunas', 'pending', 'dibatalkan');
    END IF;
END $$;

-- 3. TABEL: KELAS
CREATE TABLE IF NOT EXISTS public.kelas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama_kelas VARCHAR(50) NOT NULL UNIQUE,
    tingkat VARCHAR(10) NOT NULL,            -- 'X', 'XI', 'XII'
    jurusan VARCHAR(50) NOT NULL,            -- 'RPL', 'TKJ', 'AKL', 'BDP', dll
    wali_kelas VARCHAR(150),                 -- Nama wali kelas pengampu
    pin_hash VARCHAR(255) NOT NULL,          -- Hashed PIN menggunakan crypt(..., gen_salt('bf'))
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABEL: PROFILES (Sinkronisasi auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    role user_role NOT NULL DEFAULT 'bendahara',
    id_kelas UUID REFERENCES public.kelas(id) ON DELETE SET NULL,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABEL: SISWA
CREATE TABLE IF NOT EXISTS public.siswa (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nis VARCHAR(30) NOT NULL UNIQUE,
    nama_siswa VARCHAR(150) NOT NULL,
    jenis_kelamin VARCHAR(1) CHECK (jenis_kelamin IN ('L', 'P')),
    id_kelas UUID NOT NULL REFERENCES public.kelas(id) ON DELETE RESTRICT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABEL: KAS_TRANSAKSI (Iuran Pemasukan)
CREATE TABLE IF NOT EXISTS public.kas_transaksi (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    siswa_id UUID NOT NULL REFERENCES public.siswa(id) ON DELETE RESTRICT,
    id_kelas UUID NOT NULL REFERENCES public.kelas(id) ON DELETE RESTRICT,
    nominal BIGINT NOT NULL CHECK (nominal >= 1000), -- Menggantikan Trigger lama BatasiNominalKas
    tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
    status kas_status NOT NULL DEFAULT 'lunas',
    catatan TEXT,
    recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABEL: PENGELUARAN (Beban Biaya Kelas)
CREATE TABLE IF NOT EXISTS public.pengeluaran (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_kelas UUID NOT NULL REFERENCES public.kelas(id) ON DELETE RESTRICT,
    deskripsi VARCHAR(255) NOT NULL,
    nominal BIGINT NOT NULL CHECK (nominal > 0),
    kategori VARCHAR(50) NOT NULL DEFAULT 'Operasional',
    tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
    bukti_nota_url TEXT,
    recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TABEL: AUDIT_LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_name VARCHAR(50) NOT NULL,
    record_id UUID,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- INDEXING PERFORMA QUERY
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_siswa_kelas ON public.siswa(id_kelas);
CREATE INDEX IF NOT EXISTS idx_siswa_nama ON public.siswa(nama_siswa);
CREATE INDEX IF NOT EXISTS idx_kas_kelas_tanggal ON public.kas_transaksi(id_kelas, tanggal DESC);
CREATE INDEX IF NOT EXISTS idx_kas_siswa ON public.kas_transaksi(siswa_id);
CREATE INDEX IF NOT EXISTS idx_pengeluaran_kelas_tanggal ON public.pengeluaran(id_kelas, tanggal DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_kelas ON public.profiles(id_kelas);

-- ==============================================================================
-- DATABASE TRIGGERS & AUTOMATION
-- ==============================================================================

-- Trigger: Sinkronisasi User baru dari auth.users ke public.profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role, id_kelas)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'Pengguna Baru'),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'bendahara'),
        CASE 
            WHEN (NEW.raw_user_meta_data->>'id_kelas') IS NOT NULL 
            THEN (NEW.raw_user_meta_data->>'id_kelas')::UUID 
            ELSE NULL 
        END
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        role = EXCLUDED.role,
        updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: Auto Update Timestamp updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_kelas_updated_at ON public.kelas;
CREATE TRIGGER update_kelas_updated_at BEFORE UPDATE ON public.kelas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_siswa_updated_at ON public.siswa;
CREATE TRIGGER update_siswa_updated_at BEFORE UPDATE ON public.siswa FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==============================================================================
-- STORED PROCEDURES / RPC FUNCTIONS
-- ==============================================================================

-- 1. Verifikasi PIN Kelas (Kiosk PIN Auth)
CREATE OR REPLACE FUNCTION public.verify_class_pin(p_id_kelas UUID, p_pin TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    v_pin_hash TEXT;
BEGIN
    SELECT pin_hash INTO v_pin_hash FROM public.kelas WHERE id = p_id_kelas;
    IF v_pin_hash IS NULL THEN
        RETURN FALSE;
    END IF;
    RETURN (v_pin_hash = crypt(p_pin, v_pin_hash));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Reset / Ubah PIN Kelas (Bcrypt hash)
CREATE OR REPLACE FUNCTION public.reset_class_pin(p_id_kelas UUID, p_new_pin TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE public.kelas 
    SET pin_hash = crypt(p_new_pin, gen_salt('bf')),
        updated_at = NOW()
    WHERE id = p_id_kelas;
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Agregasi Rekapitulasi Keuangan Kelas (Single Query)
CREATE OR REPLACE FUNCTION public.get_class_financial_summary(p_id_kelas UUID)
RETURNS JSONB AS $$
DECLARE
    v_pemasukan BIGINT;
    v_pengeluaran BIGINT;
    v_total_siswa INT;
    v_nama_kelas TEXT;
    v_jurusan TEXT;
BEGIN
    SELECT COALESCE(SUM(nominal), 0) INTO v_pemasukan 
    FROM public.kas_transaksi 
    WHERE id_kelas = p_id_kelas AND status = 'lunas';

    SELECT COALESCE(SUM(nominal), 0) INTO v_pengeluaran 
    FROM public.pengeluaran 
    WHERE id_kelas = p_id_kelas;

    SELECT COUNT(*) INTO v_total_siswa 
    FROM public.siswa 
    WHERE id_kelas = p_id_kelas AND is_active = TRUE;

    SELECT nama_kelas, jurusan INTO v_nama_kelas, v_jurusan 
    FROM public.kelas 
    WHERE id = p_id_kelas;

    RETURN jsonb_build_object(
        'id_kelas', p_id_kelas,
        'nama_kelas', v_nama_kelas,
        'jurusan', v_jurusan,
        'total_pemasukan', v_pemasukan,
        'total_pengeluaran', v_pengeluaran,
        'saldo_bersih', (v_pemasukan - v_pengeluaran),
        'total_siswa', v_total_siswa
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.kelas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.siswa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kas_transaksi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengeluaran ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper RLS Functions
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'admin'
    );
$$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_user_class_id()
RETURNS UUID AS $$
    SELECT id_kelas FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- POLICIES: KELAS
DROP POLICY IF EXISTS "Publik dapat membaca daftar kelas" ON public.kelas;
CREATE POLICY "Publik dapat membaca daftar kelas" ON public.kelas FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin mengelola kelas" ON public.kelas;
CREATE POLICY "Admin mengelola kelas" ON public.kelas FOR ALL USING (public.is_admin());

-- POLICIES: PROFILES
DROP POLICY IF EXISTS "Pengguna dapat membaca profil sendiri" ON public.profiles;
CREATE POLICY "Pengguna dapat membaca profil sendiri" ON public.profiles FOR SELECT USING (
    auth.uid() = id OR public.is_admin()
);

DROP POLICY IF EXISTS "Pengguna dapat update profil sendiri" ON public.profiles;
CREATE POLICY "Pengguna dapat update profil sendiri" ON public.profiles FOR UPDATE USING (
    auth.uid() = id
);

-- POLICIES: SISWA
DROP POLICY IF EXISTS "Publik & Anggota Kelas dapat melihat daftar siswa" ON public.siswa;
CREATE POLICY "Publik & Anggota Kelas dapat melihat daftar siswa" ON public.siswa FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin dan Bendahara Kelas dapat mengelola siswa" ON public.siswa;
CREATE POLICY "Admin dan Bendahara Kelas dapat mengelola siswa" ON public.siswa FOR ALL USING (
    public.is_admin() OR 
    (public.get_user_class_id() = id_kelas)
);

-- POLICIES: KAS TRANSAKSI
DROP POLICY IF EXISTS "Semua orang dapat membaca data kas" ON public.kas_transaksi;
CREATE POLICY "Semua orang dapat membaca data kas" ON public.kas_transaksi FOR SELECT USING (true);

DROP POLICY IF EXISTS "Bendahara & Admin dapat menambah kas" ON public.kas_transaksi;
CREATE POLICY "Bendahara & Admin dapat menambah kas" ON public.kas_transaksi FOR INSERT WITH CHECK (
    public.is_admin() OR 
    (public.get_user_class_id() = id_kelas)
);

DROP POLICY IF EXISTS "Admin dapat memodifikasi transaksi kas" ON public.kas_transaksi;
CREATE POLICY "Admin dapat memodifikasi transaksi kas" ON public.kas_transaksi FOR UPDATE USING (public.is_admin());

-- POLICIES: PENGELUARAN
DROP POLICY IF EXISTS "Semua orang dapat membaca pengeluaran" ON public.pengeluaran;
CREATE POLICY "Semua orang dapat membaca pengeluaran" ON public.pengeluaran FOR SELECT USING (true);

DROP POLICY IF EXISTS "Bendahara & Admin dapat menambah pengeluaran" ON public.pengeluaran;
CREATE POLICY "Bendahara & Admin dapat menambah pengeluaran" ON public.pengeluaran FOR INSERT WITH CHECK (
    public.is_admin() OR 
    (public.get_user_class_id() = id_kelas)
);

DROP POLICY IF EXISTS "Admin dapat menghapus pengeluaran" ON public.pengeluaran;
CREATE POLICY "Admin dapat menghapus pengeluaran" ON public.pengeluaran FOR DELETE USING (public.is_admin());

-- ==============================================================================
-- STORAGE BUCKETS (BUKTI NOTA / STRUK BELANJA)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('receipts', 'receipts', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS
DROP POLICY IF EXISTS "Publik dapat melihat bukti nota" ON storage.objects;
CREATE POLICY "Publik dapat melihat bukti nota" ON storage.objects FOR SELECT USING (bucket_id = 'receipts');

DROP POLICY IF EXISTS "Staf dapat mengunggah bukti nota" ON storage.objects;
CREATE POLICY "Staf dapat mengunggah bukti nota" ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = 'receipts' AND auth.role() = 'authenticated'
);
