"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { verifyPinAction } from "@/actions/pinActions";
import { ArrowLeft, Delete, RotateCcw, Lock, Search, X, SlidersHorizontal } from "lucide-react";

export function PinPad({ initialKelas = [] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedClass, setSelectedClass] = useState(null);
  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isShake, setIsShake] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTingkat, setSelectedTingkat] = useState("ALL");

  // Handle number click
  const handleNumber = (num) => {
    if (pin.length < 4 && !isPending) {
      const nextPin = pin + num;
      setPin(nextPin);
      setErrorMsg("");

      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleDelete = () => {
    if (!isPending) {
      setPin((prev) => prev.slice(0, -1));
      setErrorMsg("");
    }
  };

  const handleClear = () => {
    if (!isPending) {
      setPin("");
      setErrorMsg("");
    }
  };

  const verifyPin = (pinToTest) => {
    startTransition(async () => {
      try {
        const res = await verifyPinAction({
          idKelas: selectedClass.id,
          pin: pinToTest,
        });

        if (res.success) {
          router.push(res.redirectUrl || `/kelas/${selectedClass.id}`);
          router.refresh();
        } else {
          setIsShake(true);
          setErrorMsg(res.error || "PIN kelas salah! Silakan coba lagi.");
          setTimeout(() => {
            setIsShake(false);
            setPin("");
          }, 600);
        }
      } catch (err) {
        setIsShake(true);
        setErrorMsg("Terjadi kegagalan komunikasi dengan server.");
        setTimeout(() => {
          setIsShake(false);
          setPin("");
        }, 600);
      }
    });
  };

  // Smart Filtered Kelas computation
  const filteredKelas = initialKelas.filter((k) => {
    // 1. Filter Tingkat Kelas (Semua, X, XI, XII)
    const matchesTingkat =
      selectedTingkat === "ALL" || k.tingkat === selectedTingkat;
    if (!matchesTingkat) return false;

    const rawQuery = searchQuery.trim().toLowerCase();
    if (!rawQuery) return true;

    const nama = (k.nama_kelas || "").toLowerCase();
    const jurusan = (k.jurusan || "").toLowerCase();
    const tingkat = (k.tingkat || "").toLowerCase();

    // Hapus gelar (Bpk., Ibu, Pak, Bu) agar huruf 'b' atau 'i' tidak mencocokkan seluruh wali kelas
    const cleanWali = (k.wali_kelas || "")
      .toLowerCase()
      .replace(/^(bpk\.?|ibu|pak|bu)\s+/i, "");

    // Pencarian tingkat berbasis angka (10 -> X, 11 -> XI, 12 -> XII)
    const numericToRoman = { "10": "x", "11": "xi", "12": "xii" };
    const romanQuery = numericToRoman[rawQuery];
    if (romanQuery) {
      return tingkat === romanQuery || nama.startsWith(romanQuery);
    }

    // Jika pengguna mengetik 1 huruf (misal: 'b', 'a', 'c', 'd')
    if (rawQuery.length === 1) {
      const isClassLetter =
        nama.endsWith(`-${rawQuery}`) ||
        nama.endsWith(` ${rawQuery}`) ||
        nama.split(/[- ]+/).includes(rawQuery);
      const isJurusanPrefix = jurusan.startsWith(rawQuery);
      const isTingkat = tingkat === rawQuery;
      return isClassLetter || isJurusanPrefix || isTingkat;
    }

    // Pencarian 2 karakter atau lebih
    const normNama = nama.replace(/[-_]/g, " ");
    const normQuery = rawQuery.replace(/[-_]/g, " ");

    const matchesNama = nama.includes(rawQuery) || normNama.includes(normQuery);
    const matchesJurusan = jurusan.includes(rawQuery);
    const matchesTingkatQuery = tingkat === rawQuery;
    const matchesWali = cleanWali.includes(rawQuery);

    return matchesNama || matchesJurusan || matchesTingkatQuery || matchesWali;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedTingkat("ALL");
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* STEP 1: PILIH KELAS */}
      {!selectedClass ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 shadow-kiosk border border-slate-100 dark:border-slate-800 transition-all duration-300">
          <div className="text-center mb-5">
            <div className="inline-flex items-center justify-center w-14 h-14 mb-2 drop-shadow-md">
              <Image
                src="/logo.png"
                alt="KasKu Logo"
                width={56}
                height={56}
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Pilih Kelas
            </h1>
          </div>

          {/* Search Bar Input */}
          <div className="relative mb-3 z-10">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="kiosk-search-input"
              name="kiosk-search"
              type="text"
              autoComplete="off"
              spellCheck="false"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setSearchQuery("");
              }}
              placeholder="Cari kelas, jurusan, wali..."
              className="w-full pl-9 pr-8 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all cursor-text"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                title="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>

          {/* Filter by Tingkat (Pills) */}
          <div className="flex items-center gap-1.5 mb-3 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 flex items-center gap-1 mr-1 flex-shrink-0">
              <SlidersHorizontal className="w-3 h-3" />
              Tingkat:
            </span>
            {[
              { id: "ALL", label: "Semua" },
              { id: "X", label: "X" },
              { id: "XI", label: "XI" },
              { id: "XII", label: "XII" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTingkat(tab.id)}
                className={`py-1 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedTingkat === tab.id
                    ? "bg-brand-600 text-white shadow-sm shadow-brand-500/30"
                    : "bg-slate-100 hover:bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Kelas List Area */}
          <div className="space-y-2 max-h-[230px] sm:max-h-[260px] overflow-y-auto pr-1">
            {filteredKelas.length > 0 ? (
              filteredKelas.map((k) => (
                <button
                  key={k.id}
                  onClick={() => {
                    setSelectedClass(k);
                    setPin("");
                    setErrorMsg("");
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-500 hover:bg-brand-50/50 dark:hover:bg-brand-950/20 text-left transition-all duration-150 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-brand-600 group-hover:text-white flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-300 transition-colors shadow-xs">
                      {k.tingkat}
                    </div>
                    <div>
                      <h3 className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                        {k.nama_kelas} ({k.jurusan})
                      </h3>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">
                        Wali: {k.wali_kelas || "Belum ditugaskan"}
                      </p>
                    </div>
                  </div>
                  <div className="text-slate-400 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                </button>
              ))
            ) : (
              <div className="py-8 text-center px-4">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
                  Kelas tidak ditemukan
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-brand-600 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/50 dark:text-brand-300 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              {filteredKelas.length}/{initialKelas.length} kelas
            </span>
            <span className="font-medium text-brand-600 dark:text-brand-400">
              PIN: 1234
            </span>
          </div>
        </div>
      ) : (
        /* STEP 2: MASUKKAN PIN NUMPAD */
        <div
          className={`bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-kiosk border border-slate-100 dark:border-slate-800 transition-all duration-300 ${
            isShake ? "animate-shake" : ""
          }`}
        >
          {/* Header Numpad */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => {
                setSelectedClass(null);
                setPin("");
                setErrorMsg("");
              }}
              className="p-2 -ml-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1 text-xs font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ganti Kelas</span>
            </button>
            <div className="text-xs font-semibold px-3 py-1 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 rounded-full">
              {selectedClass.nama_kelas} ({selectedClass.jurusan})
            </div>
          </div>

          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              PIN Kelas
            </h2>
          </div>

          {/* PIN Dots */}
          <div className="flex justify-center items-center gap-3.5 mb-4">
            {[1, 2, 3, 4].map((i) => {
              const isFilled = pin.length >= i;
              return (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-full transition-all duration-200 border-2 ${
                    isFilled
                      ? "bg-brand-600 border-brand-600 scale-110 shadow-sm shadow-brand-500/50"
                      : "bg-transparent border-slate-300 dark:border-slate-700"
                  }`}
                />
              );
            })}
          </div>

          {/* Error / Verifying Message */}
          <div className="h-6 text-center mb-3">
            {errorMsg ? (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {errorMsg}
              </p>
            ) : isPending ? (
              <p className="text-xs font-medium text-brand-600 dark:text-brand-400 animate-pulse">
                Memverifikasi...
              </p>
            ) : (
              <p className="text-[11px] text-slate-400">PIN: 1234</p>
            )}
          </div>

          {/* 3x4 Numpad Grid */}
          <div className="grid grid-cols-3 gap-2.5 max-w-[280px] mx-auto">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleNumber(num)}
                disabled={isPending}
                className="h-14 sm:h-16 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xl font-semibold text-slate-900 dark:text-white hover:bg-brand-600 hover:text-white hover:border-brand-600 active:scale-95 transition-all duration-150 flex items-center justify-center shadow-sm disabled:opacity-50"
              >
                {num}
              </button>
            ))}

            {/* Clear Button */}
            <button
              type="button"
              onClick={handleClear}
              disabled={isPending || pin.length === 0}
              className="h-14 sm:h-16 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all duration-150 flex items-center justify-center disabled:opacity-40"
              title="Clear"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            {/* Number 0 */}
            <button
              type="button"
              onClick={() => handleNumber("0")}
              disabled={isPending}
              className="h-14 sm:h-16 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xl font-semibold text-slate-900 dark:text-white hover:bg-brand-600 hover:text-white hover:border-brand-600 active:scale-95 transition-all duration-150 flex items-center justify-center shadow-sm disabled:opacity-50"
            >
              0
            </button>

            {/* Delete Button */}
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending || pin.length === 0}
              className="h-14 sm:h-16 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all duration-150 flex items-center justify-center disabled:opacity-40"
              title="Delete"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
