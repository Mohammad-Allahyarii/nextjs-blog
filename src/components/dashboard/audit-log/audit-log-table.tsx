import Link from "next/link";

import AuditLogDetails from "@/src/components/dashboard/audit-log/audit-log-details";
import CheckIcon from "@/src/components/icons/check-icon";
import CloseIcon from "@/src/components/icons/close-icon";
import EditDocumentIcon from "@/src/components/icons/edit-document-icon";
import EditNoteIcon from "@/src/components/icons/edit-note-icon";
import SettingsIcon from "@/src/components/icons/settings-icon";
import UserIcon from "@/src/components/icons/user-icon";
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
import { buildAuditLogHref } from "@/src/lib/utils/audit-log-hrefs";
import { cn } from "@/src/lib/utils/ui.utils";
import { formatDateTime } from "@/src/lib/utils/format-date";

type AuditLogTableProps = {
  items: AuditLogListItem[];
  className?: string;
};

type AuditLogSearchParams = {
  page?: number;
  actor?: string;
  action?: string;
  targetType?: string;
  targetId?: string;
  from?: string;
  to?: string;
};

function TargetDescription({
  action,
  targetType,
  meta,
}: {
  action: string;
  targetType: string;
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

function ActionIcon({ icon }: { icon: string }) {
  switch (icon) {
    case "check":
    case "check_circle":
      return <CheckIcon className="size-3.5" />;
    case "close":
      return <CloseIcon className="size-3.5" />;
    case "edit":
    case "edit_note":
      return <EditNoteIcon className="size-3.5" />;
    case "settings":
      return <SettingsIcon className="size-3.5" />;
    case "user":
      return <UserIcon className="size-3.5" />;
    default:
      return null;
  }
}

function ActionChip({ action }: { action: string }) {
  const config = AUDIT_ACTION_CONFIG[action as keyof typeof AUDIT_ACTION_CONFIG];
  const label = config?.label ?? action;
  const tone = config?.tone ?? "neutral";
  const icon = config?.icon ?? "edit";

  const toneClasses =
    tone === "primary-soft"
      ? "bg-primary-soft text-primary-soft-foreground"
      : tone === "danger-soft"
        ? "bg-danger-soft text-danger-soft-foreground"
        : "bg-surface-subtle text-on-surface";

  const isRoleChange = action === "user:set-role";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-label-sm! font-medium",
        toneClasses,
      )}
    >
      {isRoleChange ? (
        <span
          className="size-2 rounded-full bg-warning"
          aria-hidden="true"
        />
      ) : (
        <ActionIcon icon={icon} />
      )}
      {label}
    </span>
  );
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
                <ActionChip action={item.action} />
              </TableCell>

              {/* Target column: Persian description */}
              <TableCell>
                <span className="break-words text-body-sm text-foreground">
                  <TargetDescription
                    action={item.action}
                    targetType={item.targetType}
                    meta={item.meta}
                  />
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