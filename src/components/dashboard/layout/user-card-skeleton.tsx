import Skeleton from "@/src/components/ui/skeleton";

/** Mirrors UserCard: the avatar block and the logout icon button. */
export default function UserCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between gap-1 rounded-card p-1"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 p-1">
        <Skeleton className="size-8 shrink-0 rounded-chip" />
        <div className="flex min-w-0 flex-col">
          <Skeleton className="h-6 w-24 max-w-full" />
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
      <Skeleton className="size-control-sm shrink-0 rounded-control max-lg:size-control-touch" />
    </div>
  );
}
