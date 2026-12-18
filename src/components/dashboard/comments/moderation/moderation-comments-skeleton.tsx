import PaginationSkeleton from "@/src/components/ui/pagination-skeleton";
import Skeleton from "@/src/components/ui/skeleton";
import TableSkeleton from "@/src/components/ui/table-skeleton";

const TABS = [0, 1, 2, 3, 4];
const TABLE_ROWS = 6;
const MOBILE_CARDS = [0, 1, 2];

/**
 * Mirrors the moderation page content: the status tabs and search row, the
 * table on desktop, the card list on small screens and the pagination row.
 */
export default function ModerationCommentsSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <div className="flex flex-col gap-3">
        <div className="no-scrollbar flex w-full max-w-full gap-1 overflow-x-auto rounded-control border border-border bg-surface-muted p-1 md:w-fit">
          {TABS.map((key) => (
            <Skeleton key={key} className="h-9 w-16 shrink-0 rounded-control" />
          ))}
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="w-full min-w-0 md:flex-1">
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="grid grid-cols-1 gap-3 md:flex md:items-end">
            <Skeleton className="h-11 w-full md:w-24" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <TableSkeleton
          rows={TABLE_ROWS}
          columns={7}
          className="hidden overflow-hidden rounded-card border border-border bg-surface shadow-card md:block"
        />
        <ul className="flex flex-col gap-3 md:hidden">
          {MOBILE_CARDS.map((key) => (
            <li key={key}>
              <article className="rounded-card border border-border bg-surface p-card shadow-card">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-5 w-32 max-w-full" />
                  </div>
                  <Skeleton className="size-4 shrink-0 rounded" />
                </div>

                <div className="mt-3 flex flex-col gap-1">
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-5 w-1/2" />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Skeleton className="h-6 w-16 rounded-chip" />
                    <Skeleton className="h-5 w-24" />
                  </div>
                  <Skeleton className="h-5 w-16" />
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
                  <Skeleton className="h-9 w-14" />
                  <Skeleton className="h-9 w-14" />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>

      <PaginationSkeleton />
    </div>
  );
}
