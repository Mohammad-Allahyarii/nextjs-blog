import PaginationSkeleton from "@/src/components/ui/pagination-skeleton";
import Skeleton from "@/src/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/src/components/ui/table";

const TABLE_ROWS = 6;

/** Mirrors the audit log table: the filter bar, the table on desktop and pagination footer. */
export default function AuditLogContentSkeleton() {
  return (
    <div
      aria-busy="true"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <div className="flex flex-col gap-3 border-b border-border bg-surface-notebook px-card py-3">
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
          <div className="grid grid-cols-1 gap-3 md:flex md:flex-wrap md:items-end">
            <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-48" />
            <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-48" />
            <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-48" />
            <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-48" />
          </div>
          <div className="grid grid-cols-1 gap-3 md:flex md:items-end">
            <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-32" />
          </div>
        </div>
      </div>

      <div className="hidden md:block">
        <Table
          caption="در حال بارگذاری فهرست فعالیت‌ها"
          className="table-fixed"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>
                <Skeleton className="h-3 w-12" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-3 w-24" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-3 w-32" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-3 w-28" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-3 w-12" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: TABLE_ROWS }).map((_, row) => (
              <TableRow key={row} className="hover:bg-transparent">
                <TableCell>
                  <div className="flex min-w-0 flex-col gap-1">
                    <Skeleton className="h-4 w-24 max-w-full" />
                    <Skeleton className="h-3 w-32 max-w-full" />
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-24 rounded-full" />
                </TableCell>
                <TableCell>
                  <div className="flex min-w-0 flex-col gap-1">
                    <Skeleton className="h-4 w-28 max-w-full" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-40 max-w-full" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-28 max-w-full" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="border-t border-border px-card py-4">
        <PaginationSkeleton />
      </div>
    </div>
  );
}