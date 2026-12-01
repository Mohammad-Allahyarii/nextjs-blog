import Skeleton from "@/src/components/ui/skeleton";

const METADATA_ROWS = 6;

export default function StaffPostDetailSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-grid">
      <div className="rounded-card border border-border bg-surface p-card">
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: METADATA_ROWS }).map((_, index) => (
            <div key={index} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </div>

      <Skeleton className="aspect-video w-full rounded-card" />

      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}
