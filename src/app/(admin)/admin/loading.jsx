import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminLoading() {
  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Quick stats skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <Skeleton.Card />
        <Skeleton.Card />
        <Skeleton.Card />
      </div>

      {/* Table skeleton */}
      <Skeleton.Table rows={8} />
    </div>
  );
}
