import StaffPostsSkeleton from "@/src/components/dashboard/posts/review/staff-posts-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-5 w-64 max-w-full" />
      </div>

      <StaffPostsSkeleton />
    </div>
  );
}
