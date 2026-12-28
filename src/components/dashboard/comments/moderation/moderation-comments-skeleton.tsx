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

const TABS = [0, 1, 2, 3, 4];
const TABLE_ROWS = 6;
const MOBILE_CARDS = [0, 1, 2];

/**
 * Mirrors the moderation page content: the status strip and search row, the
 * table on desktop, the stacked list on small screens and the pagination row
 * inside one card.
 */
export default function ModerationCommentsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <div className="border-b border-border px-card">
        <div className="no-scrollbar flex w-full max-w-full gap-6 overflow-x-auto md:w-fit">
          {TABS.map((key) => (
            <Skeleton key={key} className="h-control-touch w-16 shrink-0 rounded-none" />
          ))}
        </div>
      </div>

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
          caption="در حال بارگذاری فهرست دیدگاه‌ها"
          className="table-fixed min-w-5xl"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-12 px-3">
                <Skeleton className="size-icon-md rounded-sm" />
              </TableHead>
              <TableHead className="w-40">
                <Skeleton className="h-3 w-16" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-3 w-16" />
              </TableHead>
              <TableHead className="w-36">
                <Skeleton className="h-3 w-16" />
              </TableHead>
              <TableHead className="w-32">
                <Skeleton className="h-3 w-14" />
              </TableHead>
              <TableHead className="w-28">
                <Skeleton className="h-3 w-10" />
              </TableHead>
              <TableHead className="w-44 text-end">
                <Skeleton className="ms-auto h-3 w-14" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: TABLE_ROWS }).map((_, row) => (
              <TableRow key={row} className="hover:bg-transparent">
                <TableCell className="px-3">
                  <Skeleton className="size-icon-md rounded-sm" />
                </TableCell>
                <TableCell>
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Skeleton className="size-8 shrink-0 rounded-chip" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <Skeleton className="h-4 w-24 max-w-full" />
                      <Skeleton className="h-3 w-32 max-w-full" />
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-24 max-w-full" />
                </TableCell>
                <TableCell>
                  <div className="flex min-w-0 flex-col items-start gap-1">
                    <Skeleton className="h-6 w-20 rounded-chip" />
                    <Skeleton className="h-3 w-16 max-w-full" />
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20 max-w-full" />
                </TableCell>
                <TableCell>
                  <div className="flex flex-nowrap items-center justify-end gap-2">
                    <Skeleton className="h-control-sm w-14 shrink-0 max-lg:h-control-touch" />
                    <Skeleton className="h-control-sm w-12 shrink-0 max-lg:h-control-touch" />
                    <Skeleton className="size-control-md shrink-0 max-lg:size-control-touch" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col divide-y divide-rule-line md:hidden">
        {MOBILE_CARDS.map((key) => (
          <li key={key}>
            <div className="flex flex-col gap-3 p-4">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <Skeleton className="size-4 shrink-0 rounded" />
                  <Skeleton className="size-8 shrink-0 rounded-chip" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Skeleton className="h-4 w-24 max-w-full" />
                    <Skeleton className="h-3 w-32 max-w-full" />
                  </div>
                </div>
                <Skeleton className="h-6 w-20 shrink-0 rounded-chip" />
              </div>

              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>

              <Skeleton className="h-control-md w-full max-lg:h-control-touch" />

              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-16" />
              </div>

              <div className="flex items-center gap-2">
                <Skeleton className="h-control-sm flex-1 max-lg:h-control-touch" />
                <Skeleton className="h-control-sm flex-1 max-lg:h-control-touch" />
                <Skeleton className="size-control-touch shrink-0" />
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
