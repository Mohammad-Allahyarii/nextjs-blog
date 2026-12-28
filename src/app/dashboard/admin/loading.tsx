import AdminOverviewSkeleton from "@/src/components/dashboard/admin/admin-overview-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center justify-between gap-2 lg:hidden">
            <Skeleton className="h-6 w-16 rounded-chip" />
            <Skeleton className="h-5 w-32" />
          </div>
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-5 w-72 max-w-full" />
        </div>
        <Skeleton className="hidden h-5 w-32 lg:block" />
      </div>
      <AdminOverviewSkeleton />
    </div>
  );
}
