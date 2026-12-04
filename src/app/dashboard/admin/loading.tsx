import Skeleton from "@/src/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>

      {Array.from({ length: 3 }).map((_, section) => (
        <div key={section} className="flex flex-col gap-3">
          <Skeleton className="h-6 w-28" />
          <div className="grid gap-grid sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, card) => (
              <Skeleton key={card} className="h-28 w-full" />
            ))}
          </div>
        </div>
      ))}

      <Skeleton className="h-64 w-full" />
    </div>
  );
}
