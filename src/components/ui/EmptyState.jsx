import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";
import { Button } from "./Button";

/**
 * Accessible Empty State Component
 * Gives users an actionable, clear visual indicator when no records exist.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title = "Belum Ada Data",
  description = "Tidak ada catatan atau transaksi yang ditemukan pada kriteria ini.",
  actionLabel,
  onAction,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 my-4",
        className
      )}
    >
      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400 mb-3 shadow-inner">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">
        {title}
      </h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-4 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction ? (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
