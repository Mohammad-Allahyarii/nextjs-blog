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

const TABLE_ROWS = 6;
const MOBILE_ROWS = [0, 1, 2];

/**
 * Mirrors the users page content: the filter bar, the table on desktop, the
 * stacked list on small screens and the pagination row inside one card.
 */
export default function UsersContentSkeleton() {
  return (
    <div
      aria-busy="true"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <div className="flex flex-col gap-3 border-b border-border bg-surface-notebook px-card py-3 md:flex-row md:flex-wrap md:items-end">
        <div className="w-full min-w-0 md:flex-1">
          <Skeleton className="h-control-md w-full max-lg:h-control-touch" />
        </div>
        <div className="grid grid-cols-1 gap-3 md:flex md:flex-wrap md:items-end">
          <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-44" />
          <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-36" />
        </div>
        <div className="grid grid-cols-1 gap-3 md:flex md:items-end">
          <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-32" />
        </div>
      </div>

      <div className="hidden md:block">
        <Table
          caption="در حال بارگذاری فهرست کاربران"
          className="table-fixed min-w-3xl"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>
                <Skeleton className="h-3 w-16" />
              </TableHead>
              <TableHead className="w-44">
                <Skeleton className="h-3 w-12" />
              </TableHead>
              <TableHead className="w-28">
                <Skeleton className="h-3 w-12" />
              </TableHead>
              <TableHead className="w-32">
                <Skeleton className="h-3 w-20" />
              </TableHead>
              <TableHead className="w-20">
                <div className="flex justify-end">
                  <Skeleton className="h-3 w-12" />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: TABLE_ROWS }).map((_, row) => (
              <TableRow key={row} className="hover:bg-transparent">
                <TableCell>
                  <div className="flex min-w-0 items-center gap-3">
                    <Skeleton className="size-10 shrink-0 rounded-chip" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <Skeleton className="h-4 w-28 max-w-full" />
                      <Skeleton className="h-3 w-40 max-w-full" />
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-24 rounded-chip" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-16 rounded-chip" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-24 max-w-full" />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end">
                    <Skeleton className="size-control-md max-lg:size-control-touch" />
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
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <Skeleton className="size-10 shrink-0 rounded-chip" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Skeleton className="h-4 w-28 max-w-full" />
                    <Skeleton className="h-3 w-40 max-w-full" />
                  </div>
                </div>
                <Skeleton className="size-control-md max-lg:size-control-touch" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-6 w-16 rounded-chip" />
                <Skeleton className="h-6 w-16 rounded-chip" />
                <Skeleton className="ms-auto h-4 w-20" />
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
