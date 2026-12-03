import { Skeleton } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Header Banner Skeleton */}
      <div className="p-6 rounded-2xl border border-slate-200/80 bg-white dark:bg-slate-900 dark:border-slate-800 space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48" />
      </div>

      {/* 3 Summary Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <Skeleton.Card />
        <Skeleton.Card />
        <Skeleton.Card />
      </div>

      {/* Tabs & Table Skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-10 w-72 rounded-xl" />
        <Skeleton.Table rows={5} />
      </div>
    </div>
  );
}
