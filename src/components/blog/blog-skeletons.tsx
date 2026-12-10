import PostCardSkeleton from "@/src/components/blog/post-card-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

const LIST_PLACEHOLDERS = [0, 1, 2, 3, 4, 5];

const PARAGRAPH_PLACEHOLDERS = [0, 1, 2, 3];

// The page header and the filters render outside this boundary, so the
// fallback only has to stand in for the grid.
export function BlogListSkeleton() {
  return (
    <div
      className="grid gap-grid md:grid-cols-2 lg:grid-cols-3"
      aria-hidden="true"
    >
      {LIST_PLACEHOLDERS.map((key) => (
        <PostCardSkeleton key={key} />
      ))}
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
