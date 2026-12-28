import PaginationSkeleton from "@/src/components/ui/pagination-skeleton";
import Skeleton from "@/src/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { cn } from "@/src/lib/utils/ui.utils";

const TABLE_ROWS = 6;
const MOBILE_ROWS = [0, 1, 2];
const SUGGESTED_TABS = [0, 1, 2];

type TaxonomyKind = "category" | "tag";

type TaxonomyContentSkeletonProps = {
  kind: TaxonomyKind;
};

/**
 * Mirrors the taxonomy page content inside one card: the tag-only suggested
 * tabs, the search bar, the list in its table and stacked layouts, and the
 * pagination row.
 */
export default function TaxonomyContentSkeleton({
  kind,
}: TaxonomyContentSkeletonProps) {
  const showsSuggested = kind === "tag";

  return (
    <div
      aria-busy="true"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      {showsSuggested ? (
        <div className="border-b border-border px-card">
          <div className="no-scrollbar flex w-full max-w-full gap-6 overflow-x-auto md:w-fit">
            {SUGGESTED_TABS.map((key) => (
              <Skeleton key={key} className="h-control-touch w-16 shrink-0 rounded-none" />
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-b border-border bg-surface-notebook px-card py-3 md:flex-row md:items-end">
        <div className="w-full min-w-0 md:flex-1">
          <Skeleton className="h-control-md w-full max-lg:h-control-touch" />
        </div>
        <div className="grid grid-cols-1 gap-3 md:flex md:items-end">
          <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-24" />
        </div>
      </div>

      <div className="hidden md:block">
        <Table
          caption="در حال بارگذاری فهرست"
          className={cn(
            "table-fixed",
            showsSuggested ? "min-w-4xl" : "min-w-3xl",
          )}
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>
                <Skeleton className="h-3 w-16" />
              </TableHead>
              {showsSuggested ? (
                <TableHead className="w-36">
                  <Skeleton className="h-3 w-14" />
                </TableHead>
              ) : null}
              <TableHead className="w-44">
                <Skeleton className="h-3 w-24" />
              </TableHead>
              <TableHead className="w-28">
                <Skeleton className="h-3 w-20" />
              </TableHead>
              <TableHead className="w-20">
                <div className="flex justify-end">
                  <Skeleton className="h-3 w-14" />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: TABLE_ROWS }).map((_, row) => (
              <TableRow key={row} className="hover:bg-transparent">
                <TableCell>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <Skeleton className="h-4 w-32 max-w-full" />
                    <Skeleton className="h-3 w-48 max-w-full" />
                  </div>
                </TableCell>
                {showsSuggested ? (
                  <TableCell>
                    <Skeleton className="h-6 w-24 rounded-chip" />
                  </TableCell>
                ) : null}
                <TableCell>
                  <Skeleton className="h-4 w-28 max-w-full" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-10" />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end">
                    <Skeleton className="size-control-md" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col divide-y divide-rule-line md:hidden">
        {MOBILE_ROWS.map((key) => (
          <li key={key}>
            <div className="flex flex-col gap-3 p-4">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-32 max-w-full" />
                  <Skeleton className="h-3 w-48 max-w-full" />
                </div>
                <Skeleton className="size-control-touch shrink-0" />
              </div>

              <Skeleton className="h-10 w-full" />

              {showsSuggested ? (
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-6 w-24 shrink-0 rounded-chip" />
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-10" />
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="border-t border-border px-card py-4">
        <PaginationSkeleton />
      </div>
    </div>
  );
}
