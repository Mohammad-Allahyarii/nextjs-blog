import AuditLogActionBadge from "@/src/components/dashboard/audit-log/audit-log-action-badge";
import AuditLogDetails from "@/src/components/dashboard/audit-log/audit-log-details";
import { AUDIT_ACTION_CONFIG } from "@/src/lib/constants/audit-log.constants";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";
import { cn } from "@/src/lib/utils/ui.utils";
import { formatDateTime } from "@/src/lib/utils/format-date";

type AuditLogCardListProps = {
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
  if (action === "user:set-role" && meta && typeof meta === "object") {
    const m = meta as Record<string, unknown>;
    const from = typeof m.from === "string" ? m.from : "-";
    const to = typeof m.to === "string" ? m.to : "-";
    return <span>{from} ← {to}</span>;
  }

  if (action === "tag:merge" && meta && typeof meta === "object") {
    const m = meta as Record<string, unknown>;
    const sourceName = typeof m.sourceName === "string" ? m.sourceName : "-";
    return <span>{sourceName} ادغام شد با</span>;
  }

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

  const config = AUDIT_ACTION_CONFIG[action as keyof typeof AUDIT_ACTION_CONFIG];
  return <span>{config?.label ?? action}</span>;
}

/** Stacked rows inside the list card for small screens. */
export default function AuditLogCardList({
  items,
  className,
}: AuditLogCardListProps) {
  return (
    <ul className={cn("flex flex-col divide-y divide-rule-line", className)}>
      {items.map((item) => {
        const actorName = item.actor?.name ?? "ناشناس";
        const actorInitial = actorName[0] ?? "?";

        return (
          <li key={item.id}>
            <article className="flex min-w-0 flex-col gap-3 p-4 bg-surface">
              {/* Header: avatar + name + role | action chip */}
              <div className="flex min-w-0 items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative size-9 shrink-0 overflow-hidden rounded-full bg-surface-notebook">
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
                <AuditLogActionBadge action={item.action} withIcon className="shrink-0" />
              </div>

              {/* Target description */}
              <p className="break-words text-body-sm text-foreground leading-relaxed">
                <TargetDescription
                  action={item.action}
                  meta={item.meta}
                />
              </p>

              {/* Details */}
              <AuditLogDetails meta={item.meta} />

              {/* Footer: time */}
              <div className="pt-2.5 border-t border-rule-line flex items-center justify-between gap-2 text-label-sm text-muted-foreground tabular-nums">
                <time
                  dateTime={item.createdAt}
                  title={item.createdAt}
                  className="whitespace-nowrap"
                >
                  {formatDateTime(item.createdAt)}
                </time>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}