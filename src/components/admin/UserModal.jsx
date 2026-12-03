"use client";

import { useState, useEffect, useTransition } from "react";
import { User, Mail, Lock, UserPlus, Pencil, Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createUserAction, updateUserAction } from "@/actions/adminActions";

export function UserModal({
  isOpen,
  onClose,
  initialUser = null,
  kelasList = [],
  onSuccess,
}) {
  const [isPending, startTransition] = useTransition();
  const isEdit = !!initialUser;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("siswa");
  const [idKelas, setIdKelas] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (initialUser) {
      setFullName(initialUser.full_name || "");
      setEmail(initialUser.email || "");
      setPassword("");
      setRole(initialUser.role || "siswa");
      setIdKelas(initialUser.id_kelas ? String(initialUser.id_kelas) : "");
    } else {
      setFullName("");
      setEmail("");
      setPassword("kasku123");
      setRole("siswa");
      setIdKelas(kelasList[0]?.id ? String(kelasList[0].id) : "1");
    }
    setErrorMsg("");
  }, [initialUser, isOpen, kelasList]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    const formData = new FormData();
    if (isEdit) {
      formData.append("id", initialUser.id);
    }
    formData.append("fullName", fullName);
    formData.append("email", email);
    if (password) {
      formData.append("password", password);
    }
    formData.append("role", role);
    formData.append("idKelas", role === "admin" ? "" : idKelas);

    startTransition(async () => {
      try {
        const res = isEdit
          ? await updateUserAction(formData)
          : await createUserAction(formData);

        if (res.success) {
          if (onSuccess) {
            onSuccess(res.data, isEdit);
          }
          onClose();
        } else {
          setErrorMsg(res.error || "Gagal menyimpan data pengguna.");
        }
      } catch (err) {
        setErrorMsg("Terjadi kegagalan komunikasi dengan server.");
      }
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-md">
      {/* Modal Header */}
      <Modal.Header onClose={onClose}>
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            {isEdit ? <Pencil className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
          </div>
          <div>
            <Modal.Title>
              {isEdit ? "Edit Pengguna" : "Tambah Pengguna"}
            </Modal.Title>
          </div>
        </div>
      </Modal.Header>

      {/* Form Body & Footer */}
      <form onSubmit={handleSubmit}>
        <Modal.Body className="space-y-4">
          {errorMsg ? (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errorMsg}
            </div>
          ) : null}

          <Input
            label="Nama Lengkap"
            name="fullName"
            icon={User}
            placeholder="Budi Santoso"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <Input
            label="Email"
            name="email"
            type="email"
            icon={Mail}
            placeholder="nama@kasku.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label={isEdit ? "Kata Sandi Baru" : "Kata Sandi"}
            name="password"
            type="password"
            icon={Lock}
            placeholder={isEdit ? "Opsional" : "••••••••"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={!isEdit}
          />

          {/* Role Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Role
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "siswa", label: "Siswa" },
                { id: "bendahara", label: "Bendahara" },
                { id: "walas", label: "Wali Kelas" },
                { id: "admin", label: "Admin" },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all text-center ${
                    role === r.id
                      ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 ring-2 ring-brand-500/20"
                      : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Assigned Kelas Selection */}
          {role !== "admin" ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Kelas
              </label>
              <div className="relative">
                <select
                  value={idKelas}
                  onChange={(e) => setIdKelas(e.target.value)}
                  className="w-full h-10 px-3 pr-8 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required={role === "bendahara" || role === "walas"}
                >
                  <option value="">Pilih kelas</option>
                  {kelasList.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama_kelas} ({k.jurusan})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-xs text-indigo-700 dark:text-indigo-300">
              Akses penuh seluruh kelas.
            </div>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={isPending}>
            Batal
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={isPending}>
            <Check className={`w-3.5 h-3.5 mr-1.5 ${isPending ? "animate-spin" : ""}`} />
            {isPending ? "Menyimpan..." : "Simpan"}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
