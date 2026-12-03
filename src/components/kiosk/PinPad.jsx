"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { RotateCcw, ChevronRight, Search, X, SlidersHorizontal } from "lucide-react";

export function PinPad({ initialKelas = [] }) {
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTingkat, setSelectedTingkat] = useState("ALL");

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
              <Link
                key={k.id}
                href={`/kelas/${k.id}`}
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
                  <ChevronRight className="w-4 h-4" />
                </div>
              </Link>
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
            Akses langsung
          </span>
        </div>
      </div>
    </div>
  );
}
