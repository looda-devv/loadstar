import { SkeletonRows, SkeletonStats } from "@/components/ui/Skeleton";

/** Streams in while a dashboard server component waits on the database. */
export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton h-4 w-56" />
      </div>
      <div className="skeleton h-32 w-full rounded-xl" />
      <SkeletonStats />
      <SkeletonRows count={3} />
    </div>
  );
}
