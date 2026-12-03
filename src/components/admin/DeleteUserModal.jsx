"use client";

import { useTransition, useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { deleteUserAction } from "@/actions/adminActions";

export function DeleteUserModal({ isOpen, onClose, user, onSuccess }) {
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");

  if (!user) return null;

  const handleDelete = () => {
    setErrorMsg("");
    startTransition(async () => {
      try {
        const res = await deleteUserAction(user.id);
        if (res.success) {
          if (onSuccess) {
            onSuccess(user.id);
          }
          onClose();
        } else {
          setErrorMsg(res.error || "Gagal menghapus pengguna.");
        }
      } catch (err) {
        setErrorMsg("Terjadi kegagalan jaringan saat menghapus pengguna.");
      }
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-md">
      <Modal.Header onClose={onClose}>
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <Modal.Title>Hapus Pengguna</Modal.Title>
          </div>
        </div>
      </Modal.Header>

      <Modal.Body className="space-y-4">
        {errorMsg ? (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-600 dark:text-rose-400">
            {errorMsg}
          </div>
        ) : null}

        <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/40 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
            Hapus akun <strong>{user.full_name}</strong> ({user.email})?
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={isPending}>
          Batal
        </Button>
        <Button
          type="button"
          variant="danger"
          size="sm"
          onClick={handleDelete}
          disabled={isPending}
        >
          <Trash2 className={`w-3.5 h-3.5 mr-1.5 ${isPending ? "animate-spin" : ""}`} />
          {isPending ? "Menghapus..." : "Hapus"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
