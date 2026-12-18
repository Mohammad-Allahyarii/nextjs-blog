import PaginationSkeleton from "@/src/components/ui/pagination-skeleton";
import Skeleton from "@/src/components/ui/skeleton";
import TableSkeleton from "@/src/components/ui/table-skeleton";

const TABLE_ROWS = 6;
const MOBILE_CARDS = [0, 1, 2, 3];
const SUGGESTED_CHIPS = [0, 1, 2];

type TaxonomyKind = "category" | "tag";

type TaxonomyContentSkeletonProps = {
  kind: TaxonomyKind;
};

/**
 * Mirrors the taxonomy page content: toolbar, the tag-only suggested filter,
 * the list in its table and card layouts, and the pagination row.
 */
export default function TaxonomyContentSkeleton({
  kind,
}: TaxonomyContentSkeletonProps) {
  const showsSuggested = kind === "tag";
  const columns = showsSuggested ? 5 : 4;

  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <Skeleton className="h-11 w-full md:max-w-sm" />
        <Skeleton className="h-11 w-36 max-w-full" />
      </div>

      {showsSuggested ? (
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {SUGGESTED_CHIPS.map((key) => (
            <Skeleton key={key} className="h-9 w-20 shrink-0 rounded-chip" />
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <TableSkeleton
          rows={TABLE_ROWS}
          columns={columns}
          className="hidden overflow-hidden rounded-card border border-border bg-surface shadow-card md:block"
        />
        <ul className="flex flex-col gap-3 md:hidden">
          {MOBILE_CARDS.map((key) => (
            <li key={key}>
              <article className="rounded-card border border-border bg-surface p-card shadow-card">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-5 w-1/3" />
                  </div>
                  <Skeleton className="size-9 shrink-0" />
                </div>

                {showsSuggested ? (
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-9 w-14 shrink-0 rounded-chip" />
                  </div>
                ) : null}

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-6 w-8" />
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
