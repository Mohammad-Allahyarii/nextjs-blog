import Skeleton from "@/src/components/ui/skeleton";

const LIST_PLACEHOLDERS = [0, 1, 2, 3, 4, 5];

const PARAGRAPH_PLACEHOLDERS = [0, 1, 2, 3];

export function BlogListSkeleton() {
  return (
    <div className="flex flex-col gap-section" aria-hidden="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>

      <div className="grid gap-grid sm:grid-cols-2 lg:grid-cols-3">
        {LIST_PLACEHOLDERS.map((key) => (
          <div
            key={key}
            className="flex flex-col overflow-hidden rounded-card bg-surface shadow-card"
          >
            <Skeleton className="aspect-16/10 w-full rounded-none" />
            <div className="flex flex-col gap-4 p-6">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-14 w-full rounded-none" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BlogPostSkeleton() {
  return (
    <div className="flex flex-col gap-grid" aria-hidden="true">
      <Skeleton className="h-5 w-28" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-4 w-56" />
      <Skeleton className="aspect-video w-full rounded-card" />
      {PARAGRAPH_PLACEHOLDERS.map((key) => (
        <Skeleton key={key} className="h-4 w-full" />
      ))}
    </div>
  );
}
