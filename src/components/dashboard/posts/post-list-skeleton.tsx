import Skeleton from "@/src/components/ui/skeleton";
import TableSkeleton from "@/src/components/ui/table-skeleton";

const TABLE_ROWS = 6;
const MOBILE_CARDS = [0, 1, 2, 3];

/** Mirrors PostList: a table on desktop and cover cards on small screens. */
export default function PostListSkeleton() {
  return (
    <div className="flex flex-col">
      <TableSkeleton
        rows={TABLE_ROWS}
        columns={4}
        className="hidden md:block"
      />
      <ul className="flex flex-col gap-3 p-3.5 md:hidden">
        {MOBILE_CARDS.map((key) => (
          <li key={key}>
            <article className="flex flex-col gap-3 rounded-control border border-border bg-surface-notebook p-3.5">
              <div className="flex min-w-0 items-start gap-3">
                <Skeleton className="h-12 w-16 shrink-0" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule-line pt-2.5">
                <Skeleton className="h-6 w-16 rounded-chip" />
                <Skeleton className="h-4 w-24" />
              </div>

              <div className="flex justify-end">
                <Skeleton className="h-9 w-24" />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
