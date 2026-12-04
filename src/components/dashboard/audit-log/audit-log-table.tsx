import Link from "next/link";

import AuditLogActionBadge from "@/src/components/dashboard/audit-log/audit-log-action-badge";
import AuditLogDetails from "@/src/components/dashboard/audit-log/audit-log-details";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import {
  AUDIT_TARGET_TYPE_LABELS,
  isAuditTargetType,
} from "@/src/lib/constants/audit-log.constants";
import { getAuditTargetHref } from "@/src/lib/db/audit-log";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";
import { buildAuditLogHref } from "@/src/lib/utils/audit-log-hrefs";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";
import type { AuditLogSearchParams } from "@/src/lib/validations/audit-log.schema";

type AuditLogTableProps = {
  items: AuditLogListItem[];
  params: AuditLogSearchParams;
  className?: string;
};

export default function AuditLogTable({
  items,
  params,
  className,
}: AuditLogTableProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-card border border-border bg-surface shadow-card",
        className,
      )}
    >
      <Table caption="گزارش فعالیت‌ها">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[16%]">زمان</TableHead>
            <TableHead className="w-[20%]">کاربر</TableHead>
            <TableHead className="w-[16%]">فعالیت</TableHead>
            <TableHead className="w-[20%]">هدف</TableHead>
            <TableHead>جزئیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            // The target link is built only by getAuditTargetHref, and the
            // filter link is only offered for a type this build knows.
            const targetHref = getAuditTargetHref(
              item.targetType,
              item.targetId,
            );
            const knownTargetType = isAuditTargetType(item.targetType)
              ? item.targetType
              : null;
            const targetTypeLabel = knownTargetType
              ? AUDIT_TARGET_TYPE_LABELS[knownTargetType]
              : item.targetType;

            return (
              <TableRow key={item.id}>
                <TableCell className="whitespace-nowrap text-body-sm text-muted-foreground">
                  <time dateTime={item.createdAt} title={item.createdAt}>
                    {formatDate(item.createdAt)}
                  </time>
                </TableCell>
                <TableCell>
                  {item.actor ? (
                    <div className="flex min-w-0 flex-col">
                      <Link
                        href={buildAuditLogHref(params, {
                          actor: item.actor.id,
                        })}
                        className="focus-ring truncate rounded-control text-body-sm font-medium text-foreground hover:underline"
                      >
                        {item.actor.name}
                      </Link>
                      <span
                        dir="ltr"
                        className="truncate text-label text-muted-foreground"
                      >
                        {item.actor.email}
                      </span>
                    </div>
                  ) : (
                    <span className="text-body-sm text-muted-foreground">
                      نامشخص
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <AuditLogActionBadge action={item.action} />
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="text-body-sm text-foreground">
                      {targetTypeLabel}{" "}
                      <span
                        dir="ltr"
                        className="text-label text-muted-foreground"
                      >
                        {item.targetId}
                      </span>
                    </span>
                    {targetHref ? (
                      <Link
                        href={targetHref}
                        className="focus-ring w-fit rounded-control text-label text-primary hover:underline"
                      >
                        مشاهده‌ی هدف
                      </Link>
                    ) : null}
                    {knownTargetType ? (
                      <Link
                        href={buildAuditLogHref(params, {
                          targetType: knownTargetType,
                          targetId: item.targetId,
                        })}
                        className="focus-ring w-fit rounded-control text-label text-muted-foreground hover:text-foreground"
                      >
                        فیلتر این هدف
                      </Link>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>
                  <AuditLogDetails meta={item.meta} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
