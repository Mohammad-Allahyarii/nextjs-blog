import PostCardSkeleton from "@/src/components/blog/post-card-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

const LIST_PLACEHOLDERS = [0, 1, 2, 3, 4, 5];

const PARAGRAPH_LINES = ["w-full", "w-full", "w-5/6", "w-full", "w-11/12", "w-2/3"];

const TAG_PLACEHOLDERS = [0, 1, 2];

const SEARCH_RESULT_PLACEHOLDERS = [0, 1, 2];

const CATEGORY_PLACEHOLDERS = [0, 1, 2, 3, 4, 5];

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

// Mirrors the category page: ruled header band, tag row and the post grid.
export function CategoryPageSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col gap-3 rounded-card border border-border bg-surface-notebook py-6 pe-6 ps-8 shadow-card md:gap-4 md:py-8 md:pe-8 md:ps-section">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-6 w-20 rounded-chip" />
        </div>
        <Skeleton className="h-8 w-56 md:h-11" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-2/3" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4">
        <Skeleton className="h-5 w-28" />
        {TAG_PLACEHOLDERS.concat([3, 4, 5]).map((key) => (
          <Skeleton key={key} className="h-11 w-24 rounded-chip md:h-9" />
        ))}
      </div>

      <BlogListSkeleton />
    </div>
  );
}

// Mirrors the categories index: ruled header band and the category cover tiles.
export function CategoriesPageSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6 md:gap-8">
      <p className="sr-only">در حال بارگذاری دسته‌بندی‌ها</p>

      <div className="flex flex-col gap-3 rounded-card border border-border bg-surface-notebook py-6 pe-6 ps-8 shadow-card md:gap-4 md:py-8 md:pe-8 md:ps-section">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-6 w-24 rounded-chip" />
        </div>
        <Skeleton className="h-8 w-56 md:h-11" />
        <Skeleton className="h-5 w-full md:w-2/3" />
      </div>

      <div aria-hidden="true" className="grid gap-grid sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORY_PLACEHOLDERS.map((key) => (
          <div
            key={key}
            className="flex flex-col rounded-card border border-border bg-surface shadow-card"
          >
            <div className="p-card pb-0">
              <Skeleton className="aspect-16/10 w-full rounded-control" />
            </div>
            <div className="flex flex-col gap-2 p-card">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="mt-2 h-4 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Mirrors the search page: large underlined field, result count and result rows.
export function SearchPageSkeleton() {
  return (
    <div
      aria-busy="true"
      className="mx-auto flex w-full max-w-4xl flex-col gap-6 md:gap-8"
    >
      <p className="sr-only">در حال بارگذاری نتایج جستجو</p>

      <div className="flex flex-col gap-4">
        <Skeleton className="h-4 w-28" />
        <div className="flex items-center gap-3 border-b-2 border-primary pb-1 md:pb-2">
          <Skeleton className="size-5 shrink-0 rounded-chip" />
          <Skeleton className="h-6 w-full rounded-none" />
        </div>
        <Skeleton className="h-5 w-48" />
      </div>

      <div aria-hidden="true" className="flex flex-col gap-grid">
        {SEARCH_RESULT_PLACEHOLDERS.map((key) => (
          <div
            key={key}
            className="flex flex-col gap-4 rounded-card border border-border bg-surface p-card shadow-card sm:grid sm:grid-cols-12 sm:items-center sm:gap-grid"
          >
            <Skeleton className="aspect-16/10 w-full rounded-control sm:col-span-4" />
            <div className="flex flex-col gap-2 sm:col-span-8">
              <Skeleton className="h-6 w-24 rounded-chip" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="mt-2 h-4 w-40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Mirrors the article page: header with lead and meta row, wide cover, body,
// tags and the related section, all at the same widths as the real blocks.
export function BlogPostSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section">
      <header className="mx-auto flex w-full max-w-reading flex-col gap-4 md:gap-6">
        <Skeleton className="h-9 w-24 rounded-chip" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-8 w-full md:h-12" />
          <Skeleton className="h-8 w-2/3 md:h-12" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </div>
        <div className="flex flex-col gap-4 border-t border-border pt-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-chip md:size-12" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-11 w-16 sm:h-10" />
            <Skeleton className="h-11 w-28 sm:h-10" />
          </div>
        </div>
      </header>

      <Skeleton className="mx-auto aspect-video w-full max-w-5xl rounded-card" />

      <div className="mx-auto flex w-full max-w-reading flex-col gap-3">
        {PARAGRAPH_LINES.map((width, index) => (
          <Skeleton key={index} className={`h-6 ${width}`} />
        ))}
      </div>

      <section className="mx-auto flex w-full max-w-reading flex-col gap-3 border-t border-border pt-6">
        <Skeleton className="h-6 w-16" />
        <div className="flex flex-wrap gap-2">
          {TAG_PLACEHOLDERS.map((key) => (
            <Skeleton key={key} className="h-11 w-20 rounded-chip md:h-9" />
          ))}
        </div>
      </section>
    </div>
  );
}
