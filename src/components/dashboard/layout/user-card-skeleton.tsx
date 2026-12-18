import Skeleton from "@/src/components/ui/skeleton";

/** Mirrors UserCard: the avatar link block and the logout icon button. */
export default function UserCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between gap-2 rounded-card p-2"
    >
      <div className="flex min-w-0 items-center gap-2">
        <Skeleton className="size-8 shrink-0 rounded-chip" />
        <div className="flex min-w-0 flex-col">
          <Skeleton className="h-6 w-24 max-w-full" />
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
      <Skeleton className="size-9 shrink-0 rounded-control" />
    </div>
  );
}
