import AuditLogActionBadge from "@/src/components/dashboard/audit-log/audit-log-action-badge";
import AuditLogDetails from "@/src/components/dashboard/audit-log/audit-log-details";
import AuditLogTarget from "@/src/components/dashboard/audit-log/audit-log-target";
import Avatar from "@/src/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";
import { getRoleLabel } from "@/src/lib/types/user.types";
import { cn } from "@/src/lib/utils/ui.utils";
import { formatDateTime } from "@/src/lib/utils/format-date";

type AuditLogTableProps = {
  items: AuditLogListItem[];
  className?: string;
};

export default function AuditLogTable({
  items,
  className,
}: AuditLogTableProps) {
  return (
    <Table
      caption="گزارش فعالیت‌ها"
      className={cn("table-fixed", className)}
    >
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="font-medium">عامل</TableHead>
          <TableHead className="font-medium">رویداد</TableHead>
          <TableHead className="font-medium">هدف</TableHead>
          <TableHead className="font-medium">جزئیات</TableHead>
          <TableHead className="font-medium">زمان</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => {
          const actorName = item.actor?.name ?? "ناشناس";
          const actorRole = getRoleLabel(item.actor?.role);

          return (
            <TableRow key={item.id}>
              {/* Actor column: avatar + name + role */}
              <TableCell>
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar
                    name={actorName}
                    src={item.actor?.image ?? null}
                    size="sm"
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-label-md text-foreground">
                      {actorName}
                    </span>
                    {actorRole ? (
                      <span className="truncate text-label-sm text-subtle-foreground">
                        {actorRole}
                      </span>
                    ) : null}
                  </div>
                </div>
              </TableCell>

              {/* Action column: pill chip with icon */}
              <TableCell>
                <AuditLogActionBadge action={item.action} withIcon />
              </TableCell>

              {/* Target column: resolved target name, linked when reachable */}
              <TableCell>
                <AuditLogTarget
                  targetName={item.targetName}
                  targetHref={item.targetHref}
                  className="break-words text-body-sm text-foreground"
                />
              </TableCell>

              {/* Details column */}
              <TableCell className="min-w-0">
                <AuditLogDetails meta={item.meta} action={item.action} />
              </TableCell>

              {/* Time column: Persian date + time */}
              <TableCell>
                <time
                  dateTime={item.createdAt}
                  title={item.createdAt}
                  className="whitespace-nowrap text-body-sm text-muted-foreground tabular-nums"
                >
                  {formatDateTime(item.createdAt)}
                </time>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
