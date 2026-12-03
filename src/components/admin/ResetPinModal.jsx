"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { resetPinAction } from "@/actions/adminActions";

export function ResetPinModal({ isOpen, onClose, selectedKelas, onPinResetSuccess }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [newPin, setNewPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleGenerateRandom = () => {
    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    setNewPin(randomPin);
    setErrorMsg("");
  };

  const handleSavePin = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!newPin || newPin.length !== 4 || isNaN(newPin)) {
      setErrorMsg("PIN harus berupa 4 digit angka!");
      return;
    }

    startTransition(async () => {
      try {
        const res = await resetPinAction({
          idKelas: selectedKelas?.id,
          newPin,
        });

        if (res.success) {
          setSuccessMsg(
            res.message ||
              `PIN kelas ${selectedKelas?.nama_kelas} berhasil diperbarui menjadi ${newPin}!`
          );
          onPinResetSuccess?.(selectedKelas.id, newPin);

          router.refresh();

          setTimeout(() => {
            setSuccessMsg("");
            setNewPin("");
            onClose();
          }, 1400);
        } else {
          setErrorMsg(res.error || "Gagal mengubah PIN kelas di server.");
        }
      } catch (err) {
        setErrorMsg("Terjadi kegagalan jaringan saat mereset PIN.");
      }
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <Modal.Header onClose={onClose}>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <Modal.Title>Reset PIN Kelas</Modal.Title>
            <p className="text-xs text-slate-500 mt-0.5">
              Kelas:{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {selectedKelas?.nama_kelas} ({selectedKelas?.jurusan})
              </span>
            </p>
          </div>
        </div>
      </Modal.Header>

      <form onSubmit={handleSavePin}>
        <Modal.Body>
          {successMsg ? (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          ) : null}

          {errorMsg ? (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              PIN Baru (4 Digit)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength="4"
                placeholder="1234"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                className="h-11 px-3.5 text-center text-lg tracking-widest font-mono font-bold rounded-xl border border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 w-full"
                required
                disabled={isPending}
              />
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleGenerateRandom}
                disabled={isPending}
                className="whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4 mr-1.5 text-amber-500" />
                Acak
              </Button>
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isPending}>
            Batal
          </Button>
          <Button variant="primary" size="sm" type="submit" isLoading={isPending}>
            Simpan
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
