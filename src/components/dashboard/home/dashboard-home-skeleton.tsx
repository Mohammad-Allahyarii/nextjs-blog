import Skeleton from "@/src/components/ui/skeleton";

/** Shown while the home data loads; the boxes follow the real grid. */
export default function DashboardHomeSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <Skeleton className="h-8 w-48 max-w-full" />

      <div className="grid grid-cols-2 gap-grid lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-24 w-full" />
        ))}
      </div>

      <Skeleton className="h-40 w-full" />

      <div className="grid gap-grid lg:grid-cols-2">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}
