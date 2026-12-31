import Skeleton from "@/src/components/ui/skeleton";

type PostCardSkeletonProps = {
  /** `featured` mirrors the large home card with the cover beside the text. */
  variant?: "default" | "featured";
};

// Mirrors the card box: padded card, 16:10 cover, chip, two title lines, two
// excerpt lines and the meta row, so the grid keeps its height while the posts
// stream in.
export default function PostCardSkeleton({
  variant = "default",
}: PostCardSkeletonProps) {
  if (variant === "featured") {
    return (
      <div
        aria-hidden="true"
        className="flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card lg:grid lg:grid-cols-12"
      >
        <div className="relative aspect-video w-full overflow-hidden bg-surface-muted lg:order-2 lg:col-span-5 lg:aspect-auto lg:self-stretch">
          <Skeleton className="size-full rounded-none" />
        </div>
        <div className="flex flex-1 flex-col gap-4 p-card lg:order-1 lg:col-span-7 lg:p-featured">
          <Skeleton className="h-6 w-24 rounded-chip" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-4 rounded-card border border-border bg-surface p-card shadow-card"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="aspect-16/10 w-full rounded-control" />
        <Skeleton className="h-6 w-24 rounded-chip" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-border pt-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-28" />
      </div>
    </div>
  );
}
