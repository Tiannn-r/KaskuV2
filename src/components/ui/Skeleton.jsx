import { cn } from "@/lib/utils";

/**
 * Skeleton Loader Component
 * Pre-reserves layout geometry to eliminate Cumulative Layout Shift (CLS < 0.1).
 */
export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800",
        className
      )}
      {...props}
    />
  );
}

Skeleton.Card = function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-200/80 p-6 bg-white dark:bg-slate-900 dark:border-slate-800 space-y-4">
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-3 w-48" />
    </div>
  );
};

Skeleton.Table = function SkeletonTable({ rows = 5 }) {
  return (
    <div className="w-full rounded-2xl border border-slate-200/80 bg-white p-4 dark:bg-slate-900 dark:border-slate-800 space-y-3">
      <Skeleton className="h-9 w-full rounded-lg" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
};
