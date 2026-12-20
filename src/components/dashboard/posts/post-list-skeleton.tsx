import Skeleton from "@/src/components/ui/skeleton";
import TableSkeleton from "@/src/components/ui/table-skeleton";

const TABLE_ROWS = 6;
const MOBILE_CARDS = [0, 1, 2, 3];

/** Mirrors PostList: a table on desktop and cover cards on small screens. */
export default function PostListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <TableSkeleton
        rows={TABLE_ROWS}
        columns={4}
        className="hidden overflow-hidden rounded-card border border-border bg-surface shadow-card md:block"
      />
      <ul className="flex flex-col gap-3 md:hidden">
        {MOBILE_CARDS.map((key) => (
          <li key={key}>
            <article className="rounded-card border border-border bg-surface p-card shadow-card">
              <div className="flex items-start gap-3">
                <Skeleton className="aspect-video w-24 shrink-0 rounded-control" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <Skeleton className="h-6 w-16 rounded-chip" />
                <Skeleton className="h-5 w-24" />
              </div>

              <div className="mt-2 flex justify-end">
                <Skeleton className="h-9 w-20" />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
