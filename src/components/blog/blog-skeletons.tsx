import PostCardSkeleton from "@/src/components/blog/post-card-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

const LIST_PLACEHOLDERS = [0, 1, 2, 3, 4, 5];

const PARAGRAPH_LINES = ["w-full", "w-full", "w-5/6", "w-full", "w-11/12", "w-2/3"];

const TAG_PLACEHOLDERS = [0, 1, 2];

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

// Mirrors the article column: header and meta, cover, body, tags and the
// action bar, all at the same reading width as the real blocks.
export function BlogPostSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-section-article"
    >
      <header className="mx-auto flex w-full max-w-reading flex-col items-start">
        <Skeleton className="mb-4 h-7 w-24 rounded-chip" />
        <Skeleton className="h-8 w-full md:h-12" />
        <Skeleton className="mb-6 h-8 w-2/3 md:h-12" />
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 shrink-0 rounded-chip" />
          <div className="flex flex-col">
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-5 w-32" />
          </div>
        </div>
      </header>

      <Skeleton className="mx-auto aspect-video w-4/5 rounded-card" />

      <div className="mx-auto flex w-full max-w-reading flex-col gap-3">
        {PARAGRAPH_LINES.map((width, index) => (
          <Skeleton key={index} className={`h-6 ${width}`} />
        ))}
      </div>

      <section className="mx-auto flex w-full max-w-reading flex-col gap-3">
        <Skeleton className="h-6 w-16" />
        <div className="flex flex-wrap gap-2">
          {TAG_PLACEHOLDERS.map((key) => (
            <Skeleton key={key} className="h-9 w-20 rounded-chip" />
          ))}
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-reading items-center justify-between gap-2 rounded-card bg-surface px-3 py-2 shadow-card sm:gap-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <Skeleton className="h-11 w-24 sm:h-9 sm:w-28" />
          <Skeleton className="size-11 rounded-control sm:size-9" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="hidden h-9 w-24 sm:block" />
          <Skeleton className="size-11 rounded-control sm:size-9" />
        </div>
      </div>
    </div>
  );
}
