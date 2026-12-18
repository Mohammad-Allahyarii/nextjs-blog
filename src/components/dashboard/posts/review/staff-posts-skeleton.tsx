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

const TABS = [0, 1, 2, 3, 4, 5];
const TABLE_ROWS = 6;
const MOBILE_CARDS = [0, 1, 2, 3];

/**
 * Mirrors the staff posts page content: the status strip and search row, the
 * table on desktop, the card list on small screens and the pagination row.
 */
export default function StaffPostsSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <div className="flex flex-col gap-3">
        <div className="no-scrollbar flex w-full max-w-full gap-1 overflow-x-auto rounded-control border border-border bg-surface-muted p-1 md:w-fit">
          {TABS.map((key) => (
            <Skeleton key={key} className="h-9 w-20 shrink-0 rounded-control" />
          ))}
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="w-full min-w-0 md:flex-1">
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="grid grid-cols-1 gap-3 md:flex md:items-end">
            <Skeleton className="h-11 w-full md:w-32" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="hidden overflow-hidden rounded-card border border-border bg-surface shadow-card md:block">
          <Table
            caption="در حال بارگذاری فهرست مقاله‌ها"
            className="table-fixed min-w-4xl"
          >
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="whitespace-nowrap">
                  <Skeleton className="h-3 w-12" />
                </TableHead>
                <TableHead className="w-36 whitespace-nowrap">
                  <Skeleton className="h-3 w-16" />
                </TableHead>
                <TableHead className="w-36 whitespace-nowrap">
                  <Skeleton className="h-3 w-16" />
                </TableHead>
                <TableHead className="w-36 whitespace-nowrap">
                  <Skeleton className="h-3 w-24" />
                </TableHead>
                <TableHead className="w-64 whitespace-nowrap text-end">
                  <Skeleton className="ms-auto h-3 w-16" />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: TABLE_ROWS }).map((_, row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  <TableCell className="py-4">
                    <div className="flex min-w-0 flex-col gap-1">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Skeleton className="size-8 shrink-0 rounded-chip" />
                      <Skeleton className="h-4 w-20 max-w-full" />
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <Skeleton className="h-6 w-20 rounded-chip" />
                  </TableCell>
                  <TableCell className="py-4">
                    <Skeleton className="h-4 w-24 max-w-full" />
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex flex-nowrap items-center justify-end gap-2">
                      <Skeleton className="h-9 w-16 shrink-0" />
                      <Skeleton className="h-9 w-32 shrink-0" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <ul className="flex flex-col gap-3 md:hidden">
          {MOBILE_CARDS.map((key) => (
            <li key={key}>
              <article className="rounded-card border border-border bg-surface p-card shadow-card">
                <div className="flex min-w-0 flex-col gap-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  <Skeleton className="h-6 w-20 rounded-chip" />
                  <Skeleton className="h-4 w-24" />
                </div>

                <div className="mt-3 flex min-w-0 items-center gap-2.5">
                  <Skeleton className="size-8 shrink-0 rounded-chip" />
                  <Skeleton className="h-4 w-24 max-w-full" />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Skeleton className="h-9 flex-1" />
                  <Skeleton className="h-9 flex-1" />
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
