"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  KeyRound,
  ExternalLink,
  School,
  Users,
  Wallet,
  Eye,
  EyeOff,
  UserPlus,
  Pencil,
  Trash2,
  ShieldCheck,
  UserCheck,
  Building,
  Mail,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ResetPinModal } from "@/components/admin/ResetPinModal";
import { UserModal } from "@/components/admin/UserModal";
import { DeleteUserModal } from "@/components/admin/DeleteUserModal";
import { formatRupiah } from "@/lib/utils";

export function AdminDashboardView({
  initialKelasList = [],
  schoolSummary,
  initialUserList = [],
}) {
  const [activeTab, setActiveTab] = useState("kelas"); // "kelas" | "users"

  // Kelas state
  const [kelasList, setKelasList] = useState(initialKelasList);
  const [searchKelas, setSearchKelas] = useState("");
  const [showPins, setShowPins] = useState({});
  const [selectedForReset, setSelectedForReset] = useState(null);

  // User Management state
  const [userList, setUserList] = useState(initialUserList);
  const [searchUser, setSearchUser] = useState("");
  const [selectedUserForEdit, setSelectedUserForEdit] = useState(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Toggle reveal PIN per kelas
  const togglePin = (id) => {
    setShowPins((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePinResetSuccess = (id, newPin) => {
    setKelasList((prev) =>
      prev.map((k) => (k.id === id ? { ...k, pin: newPin } : k))
    );
  };

  // User CRUD Handlers
  const handleOpenAddUser = () => {
    setSelectedUserForEdit(null);
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (user) => {
    setSelectedUserForEdit(user);
    setIsUserModalOpen(true);
  };

  const handleOpenDeleteUser = (user) => {
    setUserToDelete(user);
    setIsDeleteModalOpen(true);
  };

  const handleUserModalSuccess = (savedUser, isEdit) => {
    if (isEdit) {
      setUserList((prev) =>
        prev.map((u) => (u.id === savedUser.id ? { ...u, ...savedUser } : u))
      );
    } else {
      setUserList((prev) => [savedUser, ...prev]);
    }
  };

  const handleDeleteUserSuccess = (deletedId) => {
    setUserList((prev) => prev.filter((u) => u.id !== deletedId));
  };

  // Stats calculation
  const totalKelas = schoolSummary?.totalKelas || kelasList.length;
  const totalSiswa =
    schoolSummary?.totalSiswa ||
    kelasList.reduce((acc, k) => acc + (k.total_siswa || 0), 0);
  const totalSaldoSekolah =
    schoolSummary?.totalSaldoSekolah ||
    kelasList.reduce((acc, k) => acc + (k.saldo || 0), 0);

  // Filtered Kelas
  const filteredKelas = kelasList.filter(
    (k) =>
      k.nama_kelas?.toLowerCase().includes(searchKelas.toLowerCase()) ||
      k.jurusan?.toLowerCase().includes(searchKelas.toLowerCase()) ||
      k.wali_kelas?.toLowerCase().includes(searchKelas.toLowerCase())
  );

  // Filtered Users
  const filteredUsers = userList.filter((u) => {
    const q = searchUser.trim().toLowerCase();
    if (!q) return true;
    return (
      u.full_name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  const roleBadgeConfig = {
    admin: { label: "Administrator", variant: "brand" },
    bendahara: { label: "Bendahara", variant: "info" },
    walas: { label: "Wali Kelas", variant: "warning" },
    siswa: { label: "Siswa", variant: "success" },
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. ADMIN HEADER & QUICK STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Rombel
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {totalKelas} Kelas
            </div>
            <div className="text-[11px] text-brand-600 mt-0.5">X, XI, XII</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400 flex items-center justify-center">
            <School className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Pengguna
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {userList.length} Akun
            </div>
            <div className="text-[11px] text-indigo-600 mt-0.5">Staf & siswa</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Siswa
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {totalSiswa} Siswa
            </div>
            <div className="text-[11px] text-emerald-600 mt-0.5">Anggota rombel</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Saldo Kas
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {formatRupiah(totalSaldoSekolah)}
            </div>
            <div className="text-[11px] text-amber-600 mt-0.5">Total sekolah</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400 flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 2. ADMIN NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("kelas")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "kelas"
              ? "bg-brand-600 text-white shadow-sm shadow-brand-500/25"
              : "bg-white hover:bg-slate-100 text-slate-600 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
          }`}
        >
          <School className="w-4 h-4" />
          <span>Kelas & PIN</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === "kelas" ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800"
            }`}
          >
            {kelasList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "users"
              ? "bg-brand-600 text-white shadow-sm shadow-brand-500/25"
              : "bg-white hover:bg-slate-100 text-slate-600 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Pengguna</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === "users" ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800"
            }`}
          >
            {userList.length}
          </span>
        </button>
      </div>

      {/* 3. TAB 1: MASTER KELAS */}
      {activeTab === "kelas" && (
        <Card>
          <Card.Header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <Card.Title>Master Kelas & PIN</Card.Title>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari kelas / wali..."
                value={searchKelas}
                onChange={(e) => setSearchKelas(e.target.value)}
                className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </Card.Header>

          <Card.Content>
            <DataTable>
              <DataTable.Header>
                <tr>
                  <DataTable.Head>Kelas</DataTable.Head>
                  <DataTable.Head>Jurusan</DataTable.Head>
                  <DataTable.Head>Wali Kelas</DataTable.Head>
                  <DataTable.Head>PIN</DataTable.Head>
                  <DataTable.Head>Saldo</DataTable.Head>
                  <DataTable.Head className="text-right">Aksi</DataTable.Head>
                </tr>
              </DataTable.Header>
              <DataTable.Body>
                {filteredKelas.length > 0 ? (
                  filteredKelas.map((k) => (
                    <DataTable.Row key={k.id}>
                      <DataTable.Cell>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {k.nama_kelas}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Tingkat: {k.tingkat} • {k.total_siswa || 36} Siswa
                        </div>
                      </DataTable.Cell>

                      <DataTable.Cell>
                        <Badge variant="brand" size="sm">
                          {k.jurusan}
                        </Badge>
                      </DataTable.Cell>

                      <DataTable.Cell className="text-slate-700 dark:text-slate-300 font-medium">
                        {k.wali_kelas || "Belum ditugaskan"}
                      </DataTable.Cell>

                      <DataTable.Cell>
                        <div className="inline-flex items-center gap-1.5">
                          <code className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                            {showPins[k.id] ? k.pin || "••••" : "••••"}
                          </code>
                          <button
                            type="button"
                            onClick={() => togglePin(k.id)}
                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                            title={showPins[k.id] ? "Sembunyikan PIN" : "Tampilkan PIN"}
                          >
                            {showPins[k.id] ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </DataTable.Cell>

                      <DataTable.Cell className="font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {formatRupiah(k.saldo || 450000)}
                      </DataTable.Cell>

                      <DataTable.Cell className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedForReset(k)}
                          >
                            <KeyRound className="w-3.5 h-3.5 mr-1 text-brand-600" />
                            Reset PIN
                          </Button>

                          <Link href={`/kelas/${k.id}`}>
                            <Button variant="ghost" size="sm" title="Buka Dashboard Kas Kelas">
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        </div>
                      </DataTable.Cell>
                    </DataTable.Row>
                  ))
                ) : (
                  <DataTable.Empty
                    colSpan={6}
                    message="Kelas tidak ditemukan"
                  />
                )}
              </DataTable.Body>
            </DataTable>
          </Card.Content>
        </Card>
      )}

      {/* 4. TAB 2: KELOLA PENGGUNA (CRUD USER) */}
      {activeTab === "users" && (
        <Card>
          <Card.Header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <Card.Title>Manajemen Pengguna</Card.Title>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama / email..."
                  value={searchUser}
                  onChange={(e) => setSearchUser(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <Button variant="primary" size="sm" onClick={handleOpenAddUser}>
                <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                Tambah
              </Button>
            </div>
          </Card.Header>

          <Card.Content>
            <DataTable>
              <DataTable.Header>
                <tr>
                  <DataTable.Head>Nama</DataTable.Head>
                  <DataTable.Head>Email</DataTable.Head>
                  <DataTable.Head>Role</DataTable.Head>
                  <DataTable.Head>Kelas</DataTable.Head>
                  <DataTable.Head className="text-right">Aksi</DataTable.Head>
                </tr>
              </DataTable.Header>
              <DataTable.Body>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((u) => {
                    const assignedClass = kelasList.find(
                      (k) => String(k.id) === String(u.id_kelas)
                    );
                    const roleBadge = roleBadgeConfig[u.role] || {
                      label: u.role,
                      variant: "secondary",
                    };

                    return (
                      <DataTable.Row key={u.id}>
                        {/* Nama & Avatar */}
                        <DataTable.Cell>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 font-bold text-xs flex items-center justify-center">
                              {u.full_name?.charAt(0) || "U"}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {u.full_name}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                ID: {u.id}
                              </div>
                            </div>
                          </div>
                        </DataTable.Cell>

                        {/* Email */}
                        <DataTable.Cell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{u.email}</span>
                          </div>
                        </DataTable.Cell>

                        {/* Role */}
                        <DataTable.Cell>
                          <Badge variant={roleBadge.variant} size="sm">
                            {roleBadge.label}
                          </Badge>
                        </DataTable.Cell>

                        {/* Assigned Kelas */}
                        <DataTable.Cell>
                          {u.role === "admin" ? (
                            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Seluruh Sekolah
                            </span>
                          ) : assignedClass ? (
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                              {assignedClass.nama_kelas} ({assignedClass.jurusan})
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">
                              Belum ditugaskan
                            </span>
                          )}
                        </DataTable.Cell>

                        {/* Aksi */}
                        <DataTable.Cell className="text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenEditUser(u)}
                              title="Edit Data Pengguna"
                            >
                              <Pencil className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                            </Button>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenDeleteUser(u)}
                              title="Hapus Pengguna"
                              className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                              disabled={u.email === "admin@kasku.com"}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </DataTable.Cell>
                      </DataTable.Row>
                    );
                  })
                ) : (
                  <DataTable.Empty
                    colSpan={5}
                    message="Pengguna tidak ditemukan"
                  />
                )}
              </DataTable.Body>
            </DataTable>
          </Card.Content>
        </Card>
      )}

      {/* 5. MODALS */}
      {/* Reset PIN Modal */}
      <ResetPinModal
        isOpen={!!selectedForReset}
        onClose={() => setSelectedForReset(null)}
        selectedKelas={selectedForReset}
        onPinResetSuccess={handlePinResetSuccess}
      />

      {/* User Create & Edit Modal */}
      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        initialUser={selectedUserForEdit}
        kelasList={kelasList}
        onSuccess={handleUserModalSuccess}
      />

      {/* Delete User Modal */}
      <DeleteUserModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        user={userToDelete}
        onSuccess={handleDeleteUserSuccess}
      />
    </div>
  );
}
