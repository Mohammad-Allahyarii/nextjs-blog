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
import { AUDIT_ACTION_CONFIG } from "@/src/lib/constants/audit-log.constants";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";
import { cn } from "@/src/lib/utils/ui.utils";
import { formatDateTime } from "@/src/lib/utils/format-date";

type AuditLogTableProps = {
  items: AuditLogListItem[];
  className?: string;
};

function TargetDescription({
  action,
  meta,
}: {
  action: string;
  meta: unknown;
}) {
  // Role change: show from→to from meta
  if (action === "user:set-role" && meta && typeof meta === "object") {
    const m = meta as Record<string, unknown>;
    const from = typeof m.from === "string" ? m.from : "-";
    const to = typeof m.to === "string" ? m.to : "-";
    return <span>{from} ← {to}</span>;
  }

  // Tag merge: source → target
  if (action === "tag:merge" && meta && typeof meta === "object") {
    const m = meta as Record<string, unknown>;
    const sourceName = typeof m.sourceName === "string" ? m.sourceName : "-";
    const targetId = typeof m.targetId === "number" ? String(m.targetId) : "-";
    return <span>{sourceName} ادغام شد با {targetId}</span>;
  }

  // Settings update: describe the changed setting
  if (action === "settings:update" && meta && typeof meta === "object") {
    const m = meta as Record<string, unknown>;
    const parts: string[] = [];
    if (m.requirePostApproval && typeof m.requirePostApproval === "object") {
      const v = (m.requirePostApproval as Record<string, unknown>).to;
      parts.push(v ? "فعال‌سازی تأیید مقاله" : "غیرفعال کردن تأیید مقاله");
    }
    if (m.requireCommentApproval && typeof m.requireCommentApproval === "object") {
      const v = (m.requireCommentApproval as Record<string, unknown>).to;
      parts.push(v ? "فعال‌سازی تأیید نظر" : "غیرفعال کردن تأیید نظر");
    }
    if (parts.length > 0) return <span>{parts.join("، ")}</span>;
  }

  // Default: use the action label from config
  const config = AUDIT_ACTION_CONFIG[action as keyof typeof AUDIT_ACTION_CONFIG];
  return <span>{config?.label ?? action}</span>;
}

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
          <TableHead>جزئیات</TableHead>
          <TableHead className="font-medium">زمان</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => {
          const actorName = item.actor?.name ?? "ناشناس";
          const actorInitial = actorName[0] ?? "?";

          return (
            <TableRow key={item.id}>
              {/* Actor column: avatar + name + role */}
              <TableCell>
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative size-8 shrink-0 overflow-hidden rounded-full bg-surface-notebook">
                    {item.actor?.image ? (
                      <img
                        src={item.actor.image}
                        alt={item.actor.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center text-primary">
                        {actorInitial}
                      </span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-label-md text-foreground">
                      {actorName}
                    </span>
                    {item.actor?.role && (
                      <span className="truncate text-label-sm text-subtle-foreground">
                        {item.actor.role}
                      </span>
                    )}
                  </div>
                </div>
              </TableCell>

              {/* Action column: pill chip with icon */}
              <TableCell>
                <AuditLogActionBadge action={item.action} withIcon />
              </TableCell>

              {/* Target column: Persian description */}
              <TableCell>
                <span className="break-words text-body-sm text-foreground">
                  <TargetDescription action={item.action} meta={item.meta} />
                </span>
              </TableCell>

              {/* Details column */}
              <TableCell className="min-w-0">
                <AuditLogDetails meta={item.meta} />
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