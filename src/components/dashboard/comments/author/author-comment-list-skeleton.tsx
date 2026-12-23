import Skeleton from "@/src/components/ui/skeleton";

const LIST_ITEMS = [0, 1, 2];

/** Mirrors AuthorCommentList: one row per comment inside the comments card. */
export default function AuthorCommentListSkeleton() {
  return (
    <div
      aria-busy="true"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <ul className="flex flex-col divide-y divide-rule-line">
        {LIST_ITEMS.map((key) => (
          <li key={key}>
            <div className="flex flex-col gap-3 p-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <Skeleton className="size-8 shrink-0 rounded-chip" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Skeleton className="h-4 w-24 max-w-full" />
                  <Skeleton className="h-3 w-20 max-w-full" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-1/2" />
              </div>

              <Skeleton className="h-10 w-full" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
