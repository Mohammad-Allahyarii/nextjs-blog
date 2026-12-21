import Skeleton from "@/src/components/ui/skeleton";

// Mirrors the card box: padded card, 16:10 cover, chip, two title lines, two
// excerpt lines and the meta row, so the grid keeps its height while the posts
// stream in.
export default function PostCardSkeleton() {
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
