import Skeleton from "@/src/components/ui/skeleton";

// Mirrors the card box: 16:10 cover, chip, two title lines and one meta line,
// so the grid keeps its height while the posts stream in.
export default function PostCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-card bg-surface shadow-card"
    >
      <Skeleton className="aspect-16/10 w-full rounded-none" />
      <div className="flex flex-col gap-4 p-6">
        <Skeleton className="h-6 w-20" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </div>
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}
