"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

/**
 * Compound Modal Component
 * Manages overlay backdrop, keyboard dismiss, and modular children slots.
 */
export function Modal({ isOpen, onClose, children, className, maxWidth = "max-w-lg" }) {
  const overlayRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          "w-full bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200",
          maxWidth,
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

Modal.Header = function ModalHeader({ children, onClose, className }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800",
        className
      )}
    >
      <div>{children}</div>
      {onClose ? (
        <button
          onClick={onClose}
          type="button"
          className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Tutup modal"
        >
          <X className="w-5 h-5" />
        </button>
      ) : null}
    </div>
  );
};
Modal.Header.displayName = "Modal.Header";

Modal.Title = function ModalTitle({ children, className }) {
  return (
    <h3
      className={cn(
        "text-lg font-semibold text-slate-900 dark:text-slate-100",
        className
      )}
    >
      {children}
    </h3>
  );
};
Modal.Title.displayName = "Modal.Title";

Modal.Body = function ModalBody({ children, className }) {
  return <div className={cn("p-6 space-y-4", className)}>{children}</div>;
};
Modal.Body.displayName = "Modal.Body";

Modal.Footer = function ModalFooter({ children, className }) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800",
        className
      )}
    >
      {children}
    </div>
  );
};
Modal.Footer.displayName = "Modal.Footer";
